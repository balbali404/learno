"""
Learno AI - Raspberry Pi Recording Server
This runs on the Raspberry Pi to handle recording commands from the FastAPI server.

Install on Raspberry Pi:
    pip install flask sounddevice soundfile numpy requests

Run:
    python raspberry_pi_server.py
"""

import os
import threading
import time
from datetime import datetime
from typing import Optional, Dict
from flask import Flask, request, jsonify
import numpy as np
import requests

try:
    import sounddevice as sd
    import soundfile as sf
except ImportError:
    sd = None
    sf = None

# =============================================================================
# Configuration - CHANGE THESE VALUES
# =============================================================================

RECORDINGS_DIR = os.path.expanduser("~/learno_recordings")
os.makedirs(RECORDINGS_DIR, exist_ok=True)

SAMPLE_RATE = 16000
CHANNELS = 1

# =====================================================
# FASTAPI SERVER URL - Where to send recordings
# =====================================================
FASTAPI_URL = "http://192.168.1.100:8000"  # CHANGE THIS to your FastAPI server IP

# =============================================================================
# Flask App
# =============================================================================

app = Flask(__name__)

# =============================================================================
# Recording Manager
# =============================================================================

class RecordingManager:
    def __init__(self):
        self.active_recordings: Dict[str, dict] = {}
        self.lock = threading.Lock()

    def start_recording(self, session_id: str, duration_seconds: Optional[int] = None) -> dict:
        """Start recording for a session."""
        with self.lock:
            if session_id in self.active_recordings:
                return {
                    "success": False,
                    "error": f"Recording already active for session {session_id}"
                }

            recording_path = os.path.join(
                RECORDINGS_DIR,
                f"{session_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.wav"
            )

            # Create recording state
            self.active_recordings[session_id] = {
                "path": recording_path,
                "duration": duration_seconds,
                "started_at": datetime.now().isoformat(),
                "status": "recording",
                "audio_data": [],
                "stop_event": threading.Event()
            }

            # Start recording thread
            thread = threading.Thread(
                target=self._record_thread,
                args=(session_id,),
                daemon=True
            )
            thread.start()

            return {
                "success": True,
                "session_id": session_id,
                "recording_path": recording_path,
                "message": "Recording started"
            }

    def stop_recording(self, session_id: str, send_to_server: bool = True) -> dict:
        """Stop recording for a session and optionally send to FastAPI."""
        with self.lock:
            if session_id not in self.active_recordings:
                return {
                    "success": False,
                    "error": f"No active recording for session {session_id}"
                }

            recording = self.active_recordings[session_id]
            recording["stop_event"].set()

        # Wait outside lock for thread to finish
        time.sleep(1.0)

        with self.lock:
            if session_id in self.active_recordings:
                recording_path = self.active_recordings[session_id]["path"]
                del self.active_recordings[session_id]
            else:
                return {"success": False, "error": "Recording already cleaned up"}

        # Send to FastAPI in background thread
        if send_to_server and os.path.exists(recording_path):
            thread = threading.Thread(
                target=send_recording_to_fastapi,
                args=(session_id, recording_path),
                daemon=True
            )
            thread.start()

        return {
            "success": True,
            "session_id": session_id,
            "recording_path": recording_path,
            "message": "Recording stopped, sending to server..."
        }

    def pause_recording(self, session_id: str) -> dict:
        """Pause recording."""
        with self.lock:
            if session_id not in self.active_recordings:
                return {"success": False, "error": "No active recording"}

            self.active_recordings[session_id]["status"] = "paused"
            return {"success": True, "message": "Recording paused"}

    def resume_recording(self, session_id: str) -> dict:
        """Resume recording."""
        with self.lock:
            if session_id not in self.active_recordings:
                return {"success": False, "error": "No active recording"}

            self.active_recordings[session_id]["status"] = "recording"
            return {"success": True, "message": "Recording resumed"}

    def get_status(self, session_id: str) -> dict:
        """Get recording status."""
        with self.lock:
            if session_id not in self.active_recordings:
                return {
                    "active": False,
                    "session_id": session_id
                }

            rec = self.active_recordings[session_id]
            return {
                "active": True,
                "session_id": session_id,
                "status": rec["status"],
                "started_at": rec["started_at"],
                "path": rec["path"],
                "duration_recorded": len(rec["audio_data"]) / SAMPLE_RATE if rec["audio_data"] else 0
            }

    def _record_thread(self, session_id: str):
        """Recording thread using sounddevice."""
        if sd is None or sf is None:
            print("sounddevice/soundfile not available - simulating recording")
            self._simulate_recording(session_id)
            return

        try:
            rec = self.active_recordings.get(session_id)
            if not rec:
                return

            duration = rec["duration"]
            stop_event = rec["stop_event"]

            # Use input stream for continuous recording
            audio_chunks = []

            def callback(indata, frames, time_info, status):
                if status:
                    print(f"Recording status: {status}")
                if rec["status"] == "recording":
                    audio_chunks.append(indata.copy())

            with sd.InputStream(
                samplerate=SAMPLE_RATE,
                channels=CHANNELS,
                dtype='float32',
                callback=callback
            ):
                start_time = time.time()

                while not stop_event.is_set():
                    time.sleep(0.1)

                    # Check duration limit
                    if duration and (time.time() - start_time) >= duration:
                        break

            # Save audio
            if audio_chunks:
                audio = np.concatenate(audio_chunks, axis=0)
                rec["audio_data"] = audio
                sf.write(rec["path"], audio, SAMPLE_RATE)
                print(f"Saved recording: {rec['path']}")

        except Exception as e:
            print(f"Recording error: {e}")
            if session_id in self.active_recordings:
                self.active_recordings[session_id]["status"] = "error"
                self.active_recordings[session_id]["error"] = str(e)

    def _simulate_recording(self, session_id: str):
        """Simulate recording when sounddevice not available (for testing)."""
        rec = self.active_recordings.get(session_id)
        if not rec:
            return

        duration = rec["duration"] or 60
        stop_event = rec["stop_event"]

        start_time = time.time()
        while not stop_event.is_set():
            time.sleep(0.5)
            if (time.time() - start_time) >= duration:
                break

        # Create silence file for testing
        silence = np.zeros(int(duration * SAMPLE_RATE), dtype=np.float32)
        if sf:
            sf.write(rec["path"], silence, SAMPLE_RATE)
        rec["audio_data"] = silence
        print(f"Simulated recording saved: {rec['path']}")


# Global recording manager
recording_manager = RecordingManager()

# =============================================================================
# Send Recording to FastAPI
# =============================================================================

def send_recording_to_fastapi(session_id: str, recording_path: str):
    """Send the recorded audio file to FastAPI server for processing."""
    try:
        if not os.path.exists(recording_path):
            print(f"Recording file not found: {recording_path}")
            return False

        url = f"{FASTAPI_URL}/recording/upload/{session_id}"

        with open(recording_path, "rb") as f:
            files = {"file": (os.path.basename(recording_path), f, "audio/wav")}
            response = requests.post(url, files=files, timeout=60)

        if response.status_code == 200:
            print(f"Recording sent to FastAPI successfully: {session_id}")
            return True
        else:
            print(f"Failed to send recording: {response.status_code} - {response.text}")
            return False

    except Exception as e:
        print(f"Error sending recording to FastAPI: {e}")
        return False

# =============================================================================
# API Endpoints
# =============================================================================

@app.route("/")
def index():
    return jsonify({
        "service": "Learno AI Raspberry Pi Recording Server",
        "version": "1.0.0",
        "status": "running"
    })

@app.route("/health")
def health():
    return jsonify({
        "status": "healthy",
        "sounddevice_available": sd is not None,
        "soundfile_available": sf is not None,
        "recordings_dir": RECORDINGS_DIR,
        "active_recordings": len(recording_manager.active_recordings)
    })

@app.route("/recording", methods=["POST"])
def control_recording():
    """Main recording control endpoint."""
    data = request.get_json()

    if not data:
        return jsonify({"success": False, "error": "No JSON data"}), 400

    action = data.get("action")
    session_id = data.get("session_id")
    duration = data.get("duration_seconds")
    send_to_server = data.get("send_to_server", True)  # Default: send to FastAPI

    if not session_id:
        return jsonify({"success": False, "error": "session_id required"}), 400

    if action == "start":
        result = recording_manager.start_recording(session_id, duration)
    elif action == "stop":
        result = recording_manager.stop_recording(session_id, send_to_server)
    elif action == "pause":
        result = recording_manager.pause_recording(session_id)
    elif action == "resume":
        result = recording_manager.resume_recording(session_id)
    else:
        return jsonify({"success": False, "error": f"Unknown action: {action}"}), 400

    return jsonify(result)

@app.route("/recording/status/<session_id>", methods=["GET"])
def get_recording_status(session_id: str):
    """Get recording status for a session."""
    status = recording_manager.get_status(session_id)
    return jsonify(status)

@app.route("/recordings", methods=["GET"])
def list_recordings():
    """List all recordings."""
    recordings = []
    for filename in os.listdir(RECORDINGS_DIR):
        if filename.endswith(".wav"):
            path = os.path.join(RECORDINGS_DIR, filename)
            recordings.append({
                "filename": filename,
                "path": path,
                "size_mb": os.path.getsize(path) / (1024 * 1024),
                "created_at": datetime.fromtimestamp(os.path.getctime(path)).isoformat()
            })
    return jsonify({"recordings": recordings})

@app.route("/recording/<session_id>/download", methods=["GET"])
def download_recording(session_id: str):
    """Download a recording file."""
    from flask import send_file

    # Find the recording file
    for filename in os.listdir(RECORDINGS_DIR):
        if filename.startswith(session_id) and filename.endswith(".wav"):
            path = os.path.join(RECORDINGS_DIR, filename)
            return send_file(path, as_attachment=True)

    return jsonify({"error": f"Recording not found for session {session_id}"}), 404

# =============================================================================
# Run
# =============================================================================

if __name__ == "__main__":
    print("=" * 60)
    print("Learno AI - Raspberry Pi Recording Server")
    print("=" * 60)
    print(f"Recordings directory: {RECORDINGS_DIR}")
    print(f"Sample rate: {SAMPLE_RATE} Hz")
    print(f"FastAPI server: {FASTAPI_URL}")
    print(f"Sounddevice available: {sd is not None}")
    print(f"Soundfile available: {sf is not None}")
    print()
    print("Endpoints:")
    print("  POST /recording          - Start/Stop/Pause/Resume")
    print("  GET  /recording/status   - Get recording status")
    print("  GET  /recordings         - List all recordings")
    print()

    app.run(host="0.0.0.0", port=5000, debug=False)
