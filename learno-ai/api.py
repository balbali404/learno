"""
Learno AI - FastAPI Backend
Real-time classroom recording processing.

Architecture:
- Express.js calls FastAPI POST endpoints to start/stop sessions
- FastAPI sends data TO Express.js webhook
- Raspberry Pi records locally and uploads audio to FastAPI
- FastAPI processes audio and sends results to Express.js webhook
"""

import os
import math
import sys
import json
import asyncio
import tempfile
import shutil
from datetime import datetime
from typing import Optional, List, Dict, Any
from enum import Enum
from collections import deque

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, BackgroundTasks, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
import httpx
import sounddevice as sd
import soundfile as sf
import numpy as np

class LocalBackgroundRecorder:
    def __init__(self):
        self.stream = None
        self.frames = []
        self.is_recording = False
        self.sample_rate = 16000
        self.noise_queue: Optional[asyncio.Queue] = None
        self.loop: Optional[asyncio.AbstractEventLoop] = None
    
    def callback(self, indata, frames_count, time_info, status):
        if not self.is_recording:
            return
        
        frame = indata.copy()
        self.frames.append(frame)
        
        if self.noise_queue and self.loop:
            try:
                rms = float(np.sqrt(np.mean(np.square(frame.astype(np.float32)))))
                self.loop.call_soon_threadsafe(self._queue_noise_level, rms)
            except Exception:
                # Keep recording even if monitoring fails
                pass
            
    def _queue_noise_level(self, rms: float):
        if self.noise_queue is None:
            return
        try:
            self.noise_queue.put_nowait(rms)
        except Exception:
            pass

    def start(self, noise_queue: asyncio.Queue = None, loop: asyncio.AbstractEventLoop = None):
        self.frames = []
        self.is_recording = True
        self.noise_queue = noise_queue
        self.loop = loop
        self.stream = sd.InputStream(
            samplerate=self.sample_rate, 
            channels=1, 
            dtype='int16', 
            callback=self.callback
        )
        self.stream.start()
        
    def stop(self, output_path: str):
        self.is_recording = False
        self.loop = None
        self.noise_queue = None
        if self.stream:
            self.stream.stop()
            self.stream.close()
            self.stream = None
            
        if not self.frames:
            return None
            
        audio_np = np.concatenate(self.frames, axis=0)
        sf.write(output_path, audio_np, self.sample_rate, subtype="PCM_16")
        return output_path

local_recorder = LocalBackgroundRecorder()

# Add project root to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# =============================================================================
# Configuration - CHANGE THESE VALUES
# =============================================================================

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
RECORDINGS_DIR = os.path.join(os.path.dirname(__file__), "recordings")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(RECORDINGS_DIR, exist_ok=True)

# =====================================================
# EXPRESS.JS WEBHOOK - FastAPI sends data here
# =====================================================
EXPRESS_WEBHOOK_URL = "http://localhost:4000/api/learno/webhook"  # CHANGE THIS
EXPRESS_WEBHOOK_KEY = "saif"  # CHANGE THIS

# =============================================================================
# FastAPI App
# =============================================================================

app = FastAPI(
    title="Learno AI API",
    description="Classroom audio processing - receives recordings and sends results to Express.js",
    version="1.0.0"
)

# CORS for Express.js/Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============================================================================
# Model Preloading at Startup
# =============================================================================

@app.on_event("startup")
async def preload_models():
    """Preload ML models at server startup for faster processing."""
    import asyncio
    
    print("\n" + "=" * 60)
    print("🎓 LEARNO AI - PRELOADING MODELS AT STARTUP")
    print("=" * 60 + "\n")
    
    # Run model loading in a thread to not block the event loop
    loop = asyncio.get_event_loop()
    
    # Preload diarization models
    def load_diarization():
        from diarization.pipeline import preload_all_models
        preload_all_models()
    
    # Preload Whisper model (large-v3-turbo on GPU for dialect support)
    def load_whisper():
        from transcription import preload_whisper_model
        preload_whisper_model("large-v3-turbo")  # Best for Tunisian/Arabic dialects
    
    # Load both in parallel threads
    await asyncio.gather(
        loop.run_in_executor(None, load_diarization),
        loop.run_in_executor(None, load_whisper),
    )
    from transcription import get_whisper_device_label
    whisper_device = get_whisper_device_label("large-v3-turbo")
    print("\n" + "=" * 60)
    print(f"ALL MODELS PRELOADED - SERVER READY ({whisper_device})")
    print("=" * 60 + "\n")
    return
    
    print("\n" + "=" * 60)
    print("✅ ALL MODELS PRELOADED - SERVER READY (GPU)")
    print("=" * 60 + "\n")

# =============================================================================
# Models
# =============================================================================

class SessionStatus(str, Enum):
    PENDING = "pending"
    RECORDING = "recording"
    WAITING_UPLOAD = "waiting_upload"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class StartSessionRequest(BaseModel):
    """Request from Express.js to start a session."""
    session_id: str
    professor_id: str  # teacherId from Prisma
    timetable_id: str
    class_id: Optional[str] = None    # For Prisma Session.classId
    subject_id: Optional[str] = None  # For Prisma Session.subjectId
    course_name: Optional[str] = None  # Display name (not stored in Session)
    room_id: Optional[str] = None
    scheduled_duration_minutes: int = 60
    auto_start: bool = False  # True if auto-triggered after 5 sec countdown
    grade_level: int = 10  # Student grade level for lesson generation
    student_age: Optional[int] = None  # Optional explicit age

class StopSessionRequest(BaseModel):
    """Request from Express.js to stop a session."""
    session_id: str
    reason: Optional[str] = "manual"
    force: bool = False

class AnalyzeSessionRequest(BaseModel):
    """Request to summarize a processed session."""
    session_id: str
    session_json_path: Optional[str] = None

class WebhookPayload(BaseModel):
    """Payload sent TO Express.js webhook."""
    event: str
    session_id: str
    timestamp: str
    data: Dict[str, Any]

class AlertType(str, Enum):
    TEACHER_DOMINATING = "teacher_dominating"
    LONG_SILENCE = "long_silence"
    BACKGROUND_NOISE = "background_noise"
    LOW_ENGAGEMENT = "low_engagement"
    SESSION_STARTED = "session_started"
    SESSION_ENDED = "session_ended"
    PROCESSING_COMPLETE = "processing_complete"
    RECORDING_RECEIVED = "recording_received"

class Alert(BaseModel):
    alert_type: AlertType
    session_id: str
    message: str
    severity: str = "info"  # info, warning, critical
    data: Optional[Dict[str, Any]] = None
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

# =============================================================================
# In-Memory Session Store (replace with DB in production)
# =============================================================================

active_sessions: Dict[str, Dict[str, Any]] = {}
session_alerts: Dict[str, List[Alert]] = {}
session_results: Dict[str, Dict[str, Any]] = {}

# =============================================================================
# WebSocket Manager for Real-time Updates
# =============================================================================

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = []
        self.active_connections[session_id].append(websocket)

    def disconnect(self, websocket: WebSocket, session_id: str):
        if session_id in self.active_connections:
            self.active_connections[session_id].remove(websocket)

    async def send_to_session(self, session_id: str, message: dict):
        if session_id in self.active_connections:
            for connection in self.active_connections[session_id]:
                try:
                    await connection.send_json(message)
                except:
                    pass

    async def broadcast(self, message: dict):
        for session_id in self.active_connections:
            await self.send_to_session(session_id, message)

manager = ConnectionManager()

# =============================================================================
# Teacher Connection Manager - For auto-start/stop features
# =============================================================================

class TeacherConnectionManager:
    """Manages WebSocket connections for teachers and handles auto-start/stop."""
    
    def __init__(self):
        self.teacher_connections: Dict[str, WebSocket] = {}  # teacher_id -> websocket
        self.teacher_sessions: Dict[str, str] = {}  # teacher_id -> active session_id
        self.session_timers: Dict[str, asyncio.Task] = {}  # session_id -> auto-stop task
        self.pending_auto_start: Dict[str, str] = {}  # teacher_id -> timetable_id
        
    async def connect(self, websocket: WebSocket, teacher_id: str):
        await websocket.accept()
        self.teacher_connections[teacher_id] = websocket
        print(f"👨‍🏫 Teacher {teacher_id} connected via WebSocket")
        
    def disconnect(self, teacher_id: str):
        if teacher_id in self.teacher_connections:
            del self.teacher_connections[teacher_id]
        print(f"👨‍🏫 Teacher {teacher_id} disconnected")
        
    async def send_to_teacher(self, teacher_id: str, message: dict):
        if teacher_id in self.teacher_connections:
            try:
                await self.teacher_connections[teacher_id].send_json(message)
                return True
            except Exception as e:
                print(f"Failed to send to teacher {teacher_id}: {e}")
                return False
        return False
    
    def is_connected(self, teacher_id: str) -> bool:
        return teacher_id in self.teacher_connections
    
    def set_active_session(self, teacher_id: str, session_id: str):
        self.teacher_sessions[teacher_id] = session_id
        
    def get_active_session(self, teacher_id: str) -> Optional[str]:
        return self.teacher_sessions.get(teacher_id)
    
    def clear_active_session(self, teacher_id: str):
        if teacher_id in self.teacher_sessions:
            del self.teacher_sessions[teacher_id]

    def set_pending_auto_start(self, teacher_id: str, timetable_id: str):
        self.pending_auto_start[teacher_id] = timetable_id

    def clear_pending_auto_start(self, teacher_id: str):
        if teacher_id in self.pending_auto_start:
            del self.pending_auto_start[teacher_id]

    def has_pending_auto_start(self, teacher_id: str, timetable_id: str) -> bool:
        return self.pending_auto_start.get(teacher_id) == timetable_id

    def has_any_pending_auto_start(self, teacher_id: str) -> bool:
        return teacher_id in self.pending_auto_start

    async def send_alert(self, teacher_id: str, message: str, alert_type: str = "alert"):
        await self.send_to_teacher(teacher_id, {
            "type": alert_type,
            "message": message,
        })

teacher_manager = TeacherConnectionManager()

# =============================================================================
# Auto Session Scheduler
# =============================================================================

async def fetch_teacher_timetable(teacher_id: str) -> List[Dict[str, Any]]:
    """Fetch today's timetable for a teacher from Express.js."""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"http://localhost:4000/api/learno/timetable/{teacher_id}",
                headers={"Authorization": f"Bearer {EXPRESS_WEBHOOK_KEY}"},
                timeout=5.0
            )
            if response.status_code == 200:
                return response.json().get("timetable", [])
    except Exception as e:
        print(f"Failed to fetch timetable for {teacher_id}: {e}")
    return []

def parse_time_to_minutes(time_str: str) -> int:
    """Convert HH:MM or ISO datetime to minutes since midnight."""
    try:
        if "T" in time_str:
            # ISO format datetime
            dt = datetime.fromisoformat(time_str.replace("Z", "+00:00"))
            return dt.hour * 60 + dt.minute
        else:
            # HH:MM format
            parts = time_str.split(":")
            return int(parts[0]) * 60 + int(parts[1])
    except:
        return -1

async def check_upcoming_session(teacher_id: str) -> Optional[Dict[str, Any]]:
    """Check if there's a session starting within 2 minutes for this teacher."""
    timetable = await fetch_teacher_timetable(teacher_id)
    if not timetable:
        return None
    
    now = datetime.now()
    current_minutes = now.hour * 60 + now.minute
    current_day = now.strftime("%A").upper()  # MONDAY, TUESDAY, etc.
    
    for entry in timetable:
        entry_day = entry.get("day", "").upper()
        if entry_day != current_day:
            continue
            
        start_minutes = parse_time_to_minutes(entry.get("startTime", ""))
        if start_minutes < 0:
            continue
            
        # Check if session starts within next 2 minutes
        diff = start_minutes - current_minutes
        if 0 <= diff <= 2:
            return entry
    
    return None

def has_teacher_live_session(teacher_id: str) -> bool:
    """True if teacher currently has a non-terminal active session in FastAPI memory."""
    for session in active_sessions.values():
        if session.get("professor_id") != teacher_id:
            continue
        status = session.get("status")
        if status in [SessionStatus.RECORDING, SessionStatus.WAITING_UPLOAD, SessionStatus.PROCESSING]:
            return True
    return False

async def auto_start_countdown(teacher_id: str, timetable_entry: Dict[str, Any]):
    """Send countdown alerts and auto-start session."""
    timetable_id = timetable_entry.get("id")
    if has_teacher_live_session(teacher_id):
        await teacher_manager.send_to_teacher(teacher_id, {
            "type": "auto_start_cancelled",
            "message": "Auto-start skipped because you already have an active session.",
        })
        return

    if timetable_id:
        # Prevent duplicate countdown tasks for the same teacher/timetable.
        if teacher_manager.has_pending_auto_start(teacher_id, timetable_id):
            return
        if teacher_manager.has_any_pending_auto_start(teacher_id):
            return
        teacher_manager.set_pending_auto_start(teacher_id, timetable_id)

    session_id = f"auto_{teacher_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

    try:
        # Send initial alert
        await teacher_manager.send_to_teacher(teacher_id, {
            "type": "auto_start_alert",
            "message": "Session starting in 5 seconds...",
            "countdown": 5,
            "seconds": 5,
            "timetable": timetable_entry
        })

        # Countdown from 5 to 1
        for i in range(5, 0, -1):
            await asyncio.sleep(1)
            if timetable_id and not teacher_manager.has_pending_auto_start(teacher_id, timetable_id):
                await teacher_manager.send_to_teacher(teacher_id, {
                    "type": "auto_start_cancelled",
                    "message": "Auto-start cancelled",
                })
                return

            remaining = i - 1
            await teacher_manager.send_to_teacher(teacher_id, {
                "type": "auto_start_countdown",
                "countdown": remaining,
                "seconds": remaining,
                "message": f"Starting in {remaining}..." if i > 1 else "Starting now!"
            })

        if has_teacher_live_session(teacher_id):
            await teacher_manager.send_to_teacher(teacher_id, {
                "type": "auto_start_cancelled",
                "message": "Auto-start skipped because another session is already active.",
            })
            return

        async with httpx.AsyncClient() as client:
            response = await client.post(
                "http://localhost:4000/api/learno/sessions/start",
                json={
                    "timetableId": timetable_entry.get("id"),
                    "classId": timetable_entry.get("classId"),
                    "subjectId": timetable_entry.get("subjectId"),
                    "autoStart": True
                },
                headers={
                    "Authorization": f"Bearer {EXPRESS_WEBHOOK_KEY}",
                    "Content-Type": "application/json"
                },
                timeout=10.0
            )

            if response.status_code in [200, 201]:
                result = response.json()
                await teacher_manager.send_to_teacher(teacher_id, {
                    "type": "session_auto_started",
                    "session_id": result.get("session", {}).get("id"),
                    "message": "Session started automatically!"
                })
                await send_to_express_webhook(WebhookPayload(
                    event="alert",
                    session_id=result.get("session", {}).get("id") or session_id,
                    timestamp=datetime.utcnow().isoformat(),
                    data={
                        "alert_type": "session_started",
                        "session_id": result.get("session", {}).get("id") or session_id,
                        "message": "Session auto-started by timetable.",
                        "severity": "info",
                        "data": {"auto_start": True}
                    }
                ))
            else:
                await teacher_manager.send_to_teacher(teacher_id, {
                    "type": "auto_start_failed",
                    "message": "Failed to auto-start session",
                    "error": f"HTTP {response.status_code}",
                })
    except Exception as e:
        await teacher_manager.send_to_teacher(teacher_id, {
            "type": "auto_start_failed",
            "error": str(e),
            "message": "Failed to auto-start session"
        })
    finally:
        if timetable_id and teacher_manager.has_pending_auto_start(teacher_id, timetable_id):
            teacher_manager.clear_pending_auto_start(teacher_id)

async def auto_stop_session(session_id: str, teacher_id: str, duration_minutes: int):
    """Background task to auto-stop session after scheduled duration."""
    try:
        # Wait for the session duration
        await asyncio.sleep(duration_minutes * 60)
        
        # Check if session is still active
        if session_id not in active_sessions:
            return
        
        if active_sessions[session_id].get("status") != SessionStatus.RECORDING:
            return
        
        # Send auto-stop alert
        await teacher_manager.send_to_teacher(teacher_id, {
            "type": "auto_stop_alert",
            "message": "Session time is up! Stopping in 5 seconds...",
            "countdown": 5,
            "session_id": session_id
        })
        
        await manager.send_to_session(session_id, {
            "type": "auto_stop_alert",
            "message": "Session time is up! Stopping in 5 seconds...",
            "countdown": 5
        })
        
        # Countdown from 5 to 1
        for i in range(5, 0, -1):
            await asyncio.sleep(1)
            
            # Check if manually stopped during countdown
            if session_id not in active_sessions:
                return
            if active_sessions[session_id].get("status") != SessionStatus.RECORDING:
                return
                
            await teacher_manager.send_to_teacher(teacher_id, {
                "type": "auto_stop_countdown",
                "countdown": i - 1,
                "message": f"Stopping in {i-1}..." if i > 1 else "Stopping now!"
            })
        
        # Final check before auto-stop
        if session_id not in active_sessions:
            return
        if active_sessions[session_id].get("status") != SessionStatus.RECORDING:
            return
        
        # Auto-stop the session
        print(f"⏱️ Auto-stopping session {session_id} after {duration_minutes} minutes")
        
        # Stop the recording
        active_sessions[session_id]["status"] = SessionStatus.WAITING_UPLOAD
        active_sessions[session_id]["stopped_at"] = datetime.utcnow().isoformat()
        active_sessions[session_id]["stop_reason"] = "auto_timeout"
        
        # Stop local recording and get the file
        session_data = active_sessions[session_id]
        recording_path = generate_recording_filename(session_data)
        saved_path = local_recorder.stop(recording_path)
        
        if saved_path:
            active_sessions[session_id]["recording_path"] = saved_path
            
            # Start background processing
            asyncio.create_task(
                process_audio_background(session_id, saved_path, session_data)
            )
            
            await add_alert(
                session_id,
                AlertType.SESSION_ENDED,
                "Session auto-stopped after scheduled duration",
                severity="info",
                data={"reason": "auto_timeout", "duration_minutes": duration_minutes}
            )
        
        # Clear teacher session
        teacher_manager.clear_active_session(teacher_id)
        
        await teacher_manager.send_to_teacher(teacher_id, {
            "type": "session_auto_stopped",
            "session_id": session_id,
            "message": "Session stopped automatically!"
        })
        
    except asyncio.CancelledError:
        print(f"Auto-stop task cancelled for session {session_id}")
    except Exception as e:
        print(f"Error in auto-stop for session {session_id}: {e}")

def generate_recording_filename(session_data: Dict[str, Any]) -> str:
    """Generate a descriptive filename for the recording."""
    teacher_id = session_data.get("professor_id", "unknown")
    class_id = session_data.get("class_id", "")
    subject_id = session_data.get("subject_id", "")
    course_name = session_data.get("course_name", "session")
    
    # Clean up the course name for filename
    safe_course = "".join([c if c.isalnum() else "_" for c in (course_name or "session")]).strip("_")
    
    # Build filename parts
    date_str = datetime.now().strftime("%Y%m%d")
    time_str = datetime.now().strftime("%H%M%S")
    
    # Format: teacherId_date_subject_class_time.wav
    parts = [teacher_id[:8] if teacher_id else "unknown"]  # First 8 chars of teacher ID
    parts.append(date_str)
    
    if subject_id:
        parts.append(subject_id[:8])  # First 8 chars of subject ID
    if class_id:
        parts.append(class_id[:8])  # First 8 chars of class ID
    
    parts.append(time_str)
    
    filename = "_".join(parts) + ".wav"
    return os.path.join(RECORDINGS_DIR, filename)

# =============================================================================
# Helper Functions
# =============================================================================

async def send_to_express_webhook(payload: WebhookPayload):
    """Send data TO Express.js webhook."""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                EXPRESS_WEBHOOK_URL,
                json=payload.model_dump(),
                headers={
                    "Authorization": f"Bearer {EXPRESS_WEBHOOK_KEY}",
                    "Content-Type": "application/json"
                },
                timeout=10.0
            )
            return response.status_code == 200
    except Exception as e:
        print(f"Express webhook error: {e}")
        return False

async def add_alert(session_id: str, alert_type: AlertType, message: str,
                    severity: str = "info", data: dict = None):
    """Add alert and send via webhook + WebSocket."""
    alert = Alert(
        alert_type=alert_type,
        session_id=session_id,
        message=message,
        severity=severity,
        data=data
    )

    if session_id not in session_alerts:
        session_alerts[session_id] = []
    session_alerts[session_id].append(alert)

    # Send via WebSocket
    await manager.send_to_session(session_id, {
        "type": "alert",
        "alert": alert.model_dump()
    })

    # Send via webhook
    await send_to_express_webhook(WebhookPayload(
        event="alert",
        session_id=session_id,
        timestamp=datetime.utcnow().isoformat(),
        data=alert.model_dump()
    ))

def rms_to_dbfs(rms: float, ref: float = 32768.0) -> float:
    """Convert RMS (int16 domain) to dBFS."""
    if rms <= 0:
        return -120.0
    return 20.0 * np.log10(max(rms / ref, 1e-9))


async def monitor_startup_noise(session_id: str, 
                                loud_threshold_dbfs: float = -38.0,
                                speech_threshold_dbfs: float = -50.0,
                                sustain_count: int = 4,
                                alert_cooldown_sec: float = 25.0):
    """
    Monitor microphone RMS levels throughout session and raise alerts for:
    - Loud noise/yelling (above loud_threshold)
    - Fast/overlapping speech (high variance in speech range)
    """
    print(f"🎤 [NOISE MONITOR] Starting for session {session_id}")
    
    noise_queue = local_recorder.noise_queue
    if noise_queue is None:
        print("❌ [NOISE MONITOR] No noise queue available!")
        return

    loud_window = deque(maxlen=sustain_count)
    speech_window = deque(maxlen=20)  # Track more samples for variance
    loop = asyncio.get_event_loop()
    sample_count = 0
    last_loud_alert = 0.0
    last_speech_alert = 0.0

    while True:
        status = active_sessions.get(session_id, {}).get("status")
        if status != SessionStatus.RECORDING:
            print(f"⏹️ [NOISE MONITOR] Session ended, stopping monitor")
            break

        try:
            rms = await asyncio.wait_for(noise_queue.get(), timeout=2.0)
        except asyncio.TimeoutError:
            continue
        except Exception as e:
            print(f"❌ [NOISE MONITOR] Error: {e}")
            break

        dbfs = rms_to_dbfs(rms)
        sample_count += 1
        current_time = loop.time()
        
        if sample_count % 100 == 0:
            print(f"🔊 [NOISE] #{sample_count}: {dbfs:.1f} dBFS")

        # === LOUD NOISE DETECTION ===
        is_loud = dbfs >= loud_threshold_dbfs
        loud_window.append(is_loud)
        
        if (len(loud_window) == sustain_count and all(loud_window) 
            and (current_time - last_loud_alert) >= alert_cooldown_sec):
            print(f"🚨 [LOUD NOISE] {dbfs:.1f} dBFS - Very loud!")
            await add_alert(
                session_id,
                AlertType.BACKGROUND_NOISE,
                f"🔊 Very loud noise detected ({dbfs:.1f} dBFS) - possible yelling or disruption",
                severity="warning",
                data={"dbfs": round(dbfs, 1), "type": "loud_noise"}
            )
            last_loud_alert = current_time
            loud_window.clear()

        # === FAST/OVERLAPPING SPEECH DETECTION ===
        # Track speech-level samples (between ambient and loud)
        is_speech = speech_threshold_dbfs <= dbfs < loud_threshold_dbfs
        speech_window.append(dbfs if is_speech else -80.0)
        
        if len(speech_window) == 20:
            # Calculate variance - high variance = rapid changes = fast/overlapping speech
            speech_samples = [s for s in speech_window if s > -80.0]
            if len(speech_samples) >= 15:  # Mostly speech
                variance = np.var(speech_samples)
                mean_level = np.mean(speech_samples)
                
                # High variance (>30) with decent volume = chaotic/fast speech
                if (variance > 30 and mean_level > -48 
                    and (current_time - last_speech_alert) >= alert_cooldown_sec):
                    print(f"🚨 [FAST SPEECH] variance={variance:.1f}, mean={mean_level:.1f} dBFS")
                    await add_alert(
                        session_id,
                        AlertType.BACKGROUND_NOISE,
                        f"🗣️ Rapid or overlapping speech detected - possible student chatter",
                        severity="info",
                        data={"variance": round(variance, 1), "mean_dbfs": round(mean_level, 1), "type": "fast_speech"}
                    )
                    last_speech_alert = current_time
                    speech_window.clear()
    
    print(f"✅ [NOISE MONITOR] Finished after {sample_count} samples")


async def process_audio_background(session_id: str, audio_path: str, session_data: dict):
    """Background task to process audio and send real-time updates."""
    try:
        # Update status
        active_sessions[session_id]["status"] = SessionStatus.PROCESSING
        await manager.send_to_session(session_id, {
            "type": "status",
            "status": "processing",
            "message": "Processing audio..."
        })

        # Send webhook
        await send_to_express_webhook(WebhookPayload(
            event="processing_started",
            session_id=session_id,
            timestamp=datetime.utcnow().isoformat(),
            data={"audio_path": audio_path}
        ))

        # ── Minimum duration check ───────────────────────────
        try:
            import soundfile as _sf
            info = _sf.info(audio_path)
            audio_duration_sec = info.duration
            print(f"🎵 Audio duration: {audio_duration_sec:.1f}s ({info.samplerate}Hz, {info.channels}ch)")
        except Exception as e:
            audio_duration_sec = 0
            print(f"⚠️ Could not read audio info: {e}")

        MIN_DURATION_SEC = 5
        if audio_duration_sec < MIN_DURATION_SEC:
            error_msg = f"Recording too short ({audio_duration_sec:.1f}s). Minimum is {MIN_DURATION_SEC}s for analysis."
            print(f"❌ {error_msg}")
            active_sessions[session_id]["status"] = SessionStatus.FAILED

            await manager.send_to_session(session_id, {
                "type": "error",
                "message": error_msg
            })

            await send_to_express_webhook(WebhookPayload(
                event="processing_failed",
                session_id=session_id,
                timestamp=datetime.utcnow().isoformat(),
                data={"error": error_msg, "duration_sec": audio_duration_sec}
            ))
            return
        # ─────────────────────────────────────────────────────

        # Step 1: Diarization
        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "diarization",
            "progress": 10,
            "message": "Running speaker diarization..."
        })

        from diarization.session import process_session
        session_result = process_session(audio_path, intro_duration=60, save_json=True)

        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "diarization",
            "progress": 40,
            "message": "Diarization complete"
        })

        # Check for alerts
        json_data = session_result.get("json", {})
        session_json_path = session_result.get("json_path")
        alert_flags = json_data.get("alert_flags", {})
        advanced_metrics = json_data.get("advanced_metrics", {})

        if alert_flags.get("teacher_dominating"):
            await add_alert(
                session_id,
                AlertType.TEACHER_DOMINATING,
                f"Teacher talk time exceeds 85% ({json_data.get('teacher_ratio', 0)*100:.1f}%)",
                severity="warning",
                data={"teacher_ratio": json_data.get("teacher_ratio")}
            )

        if alert_flags.get("long_silence_found"):
            await add_alert(
                session_id,
                AlertType.LONG_SILENCE,
                f"Long silence detected ({alert_flags.get('longest_silence_sec', 0):.1f}s)",
                severity="info",
                data={"silence_gaps": json_data.get("silence_gaps")}
            )

        # Step 2: Transcription
        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "transcription",
            "progress": 50,
            "message": "Transcribing audio..."
        })

        teacher_wav = session_result.get("teacher_recap_path")
        whisper_result = None
        output_dir = os.path.dirname(audio_path)
        base_name = os.path.splitext(os.path.basename(audio_path))[0]
        whisper_json_path = os.path.join(output_dir, f"{base_name}_Whisper.json")
        whisper_words_json_path = os.path.join(output_dir, f"{base_name}_Whisper_words.json")

        if teacher_wav and os.path.exists(teacher_wav):
            from transcription import transcribe_teacher_audio
            # Use large-v3-turbo with auto language detection
            # Arabic will automatically use Tunisian dialect prompts
            whisper_result = transcribe_teacher_audio(
                teacher_wav, 
                model_size="large-v3-turbo",
                out_json_path=whisper_json_path,
                out_words_json_path=whisper_words_json_path,
                # language=None enables auto-detection (French, English, Arabic, etc.)
                # For Arabic, Tunisian dialect is used automatically
            )

        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "transcription",
            "progress": 70,
            "message": "Transcription complete"
        })

        # Step 3: Generate Lesson PDF and JSON
        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "pdf_generation",
            "progress": 75,
            "message": "Generating lesson PDF..."
        })

        lesson_pdf_path = None
        lesson_json_path = None
        lesson_data = None
        advice_pdf_path = None

        # Get grade level from session data
        grade_level = session_data.get("grade_level", 10)
        student_age = session_data.get("student_age")

        if whisper_result:
            from gemini import generate_lesson_pdf_and_json
            
            # Generate both PDF and JSON for student dashboard
            lesson_result = generate_lesson_pdf_and_json(
                whisper_result=whisper_result,
                audio_file=audio_path,
                output_dir=output_dir,
                session_id=session_id,
                teacher_id=session_data.get("professor_id"),
                class_id=session_data.get("class_id"),
                subject_id=session_data.get("subject_id"),
                grade_level=grade_level,
            )
            
            lesson_pdf_path = lesson_result.get("lessonPdfPath")
            lesson_json_path = lesson_result.get("lessonJsonPath")
            lesson_data = lesson_result.get("lessonData")

        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "lesson_json",
            "progress": 85,
            "message": "Lesson JSON generated for student dashboard"
        })

        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "advice_generation",
            "progress": 90,
            "message": "Generating teacher advice insights..."
        })

        # We don't save the advice_pdf_path anymore for advice_text, but we keep it matching if we do
        advice_pdf_path = os.path.join(output_dir, f"{base_name}_Advice.pdf")
        
        from gemini import generate_advice_text, extract_advice_points
        advice_text = generate_advice_text(json_data, os.path.basename(audio_path))
        advice_summary = extract_advice_points(advice_text)

        # Complete
        await manager.send_to_session(session_id, {
            "type": "progress",
            "step": "complete",
            "progress": 100,
            "message": "Processing complete!"
        })

        # Build final result - matches Prisma Session model
        # Extract engagement score (object -> int + band)
        engagement_obj = advanced_metrics.get("engagement_score", {}) if isinstance(advanced_metrics, dict) else {}
        engagement_score = engagement_obj.get("score", 0) if isinstance(engagement_obj, dict) else 0
        engagement_band = engagement_obj.get("band", "unknown") if isinstance(engagement_obj, dict) else "unknown"

        # Summarize silence gaps (don't send every gap, just summary)
        silence_gaps = json_data.get("silence_gaps", [])
        silence_count = len(silence_gaps)
        longest_silence = max((gap.get("duration", 0) for gap in silence_gaps), default=0.0)
        total_silence = sum(gap.get("duration", 0) for gap in silence_gaps)

        final_result = {
            # Session identifiers (camelCase for Express/Prisma)
            "sessionId": session_id,
            "teacherId": session_data.get("professor_id"),
            "timetableId": session_data.get("timetable_id"),
            "classId": session_data.get("class_id"),      # From session data
            "subjectId": session_data.get("subject_id"),  # From session data

            # Talk time metrics
            "teacherRatio": json_data.get("teacher_ratio"),
            "studentRatio": json_data.get("student_ratio"),
            "teacherMinutes": json_data.get("teacher_minutes"),
            "studentMinutes": json_data.get("student_minutes"),

            # Engagement (extracted from object)
            "engagementScore": engagement_score,
            "engagementBand": engagement_band,

            # Silence summary (not individual gaps)
            "silenceCount": silence_count,
            "longestSilenceSec": round(longest_silence, 2),
            "totalSilenceSec": round(total_silence, 2),

            # Transcription
            "transcriptText": whisper_result.get("text") if whisper_result else None,
            "transcriptJsonPath": whisper_json_path if whisper_result else None,
            "whisperWordsJsonPath": whisper_words_json_path if whisper_result else None,
            "whisperWordExtract": whisper_result.get("word_extract") if whisper_result else None,

            # Transcription NLP metadata
            "transcriptionMeta": whisper_result.get("transcription_meta") if whisper_result else None,

            # Generated files
            "lessonPdfPath": lesson_pdf_path,
            "lessonJsonPath": lesson_json_path,
            "advicePdfPath": advice_pdf_path,
            "adviceSummary": advice_summary,
            "adviceText": advice_text,

            # Session analysis helpers
            "sessionJsonPath": session_json_path,
            "advancedMetrics": advanced_metrics,
            "alertFlags": alert_flags,

            # Lesson data for student dashboard (chapters, XP, etc.)
            "lessonData": lesson_data,

            # Alerts for SessionAlert table
            "alerts": [a.model_dump() for a in session_alerts.get(session_id, [])],

            # Timestamp
            "processedAt": datetime.utcnow().isoformat()
        }

        session_results[session_id] = final_result
        active_sessions[session_id]["status"] = SessionStatus.COMPLETED

        # Send completion webhook
        await send_to_express_webhook(WebhookPayload(
            event="processing_complete",
            session_id=session_id,
            timestamp=datetime.utcnow().isoformat(),
            data=final_result
        ))

        await add_alert(
            session_id,
            AlertType.PROCESSING_COMPLETE,
            "Session processing completed successfully",
            severity="info",
            data={"lesson_pdf": lesson_pdf_path, "advice_pdf": advice_pdf_path}
        )

    except Exception as e:
        import traceback
        error_msg = str(e)
        error_trace = traceback.format_exc()

        active_sessions[session_id]["status"] = SessionStatus.FAILED
        active_sessions[session_id]["error"] = error_msg
        active_sessions[session_id]["traceback"] = error_trace
        session_results[session_id] = {
            "sessionId": session_id,
            "error": error_msg,
            "traceback": error_trace
        }

        await manager.send_to_session(session_id, {
            "type": "error",
            "message": error_msg,
            "traceback": error_trace
        })

        await send_to_express_webhook(WebhookPayload(
            event="processing_failed",
            session_id=session_id,
            timestamp=datetime.utcnow().isoformat(),
            data={"error": error_msg}
        ))

        await add_alert(
            session_id,
            AlertType.PROCESSING_COMPLETE,
            f"Processing failed: {error_msg}",
            severity="critical",
            data={"error": error_msg}
        )

# =============================================================================
# API Endpoints
# =============================================================================

@app.get("/")
async def root():
    return {"message": "Learno AI API", "version": "1.0.0"}

@app.get("/health")
async def health():
    """Health check with model status."""
    from diarization.pipeline import are_models_loaded
    from transcription import is_whisper_loaded, get_whisper_device_label
    
    diarization_ready = are_models_loaded()
    whisper_model_size = "large-v3-turbo"
    whisper_ready = is_whisper_loaded(whisper_model_size)
    all_ready = diarization_ready and whisper_ready
    
    return {
        "status": "healthy" if all_ready else "warming_up",
        "models": {
            "diarization": "ready" if diarization_ready else "loading",
            "whisper": "ready" if whisper_ready else "loading",
            "whisper_model": whisper_model_size,
            "whisper_device": get_whisper_device_label(whisper_model_size) if whisper_ready else None,
        },
        "ready_for_processing": all_ready,
        "timestamp": datetime.utcnow().isoformat()
    }

# -----------------------------------------------------------------------------
# File Serving (for PDFs and JSON files)
# -----------------------------------------------------------------------------

@app.get("/files/{file_path:path}")
async def serve_file(file_path: str):
    """
    Serve generated files (PDFs, JSONs) from recordings directory.
    """
    # Security: Only allow files from recordings directory
    full_path = os.path.abspath(file_path)
    recordings_abs = os.path.abspath(RECORDINGS_DIR)
    
    # Check if file is within allowed directories
    if not (full_path.startswith(recordings_abs) or full_path.startswith(os.path.abspath(UPLOAD_DIR))):
        # Also check if the path itself is valid
        if not os.path.exists(full_path):
            raise HTTPException(404, "File not found")
        # Allow if it's a valid path that exists (for direct paths from lessonData)
    
    if not os.path.exists(full_path):
        raise HTTPException(404, "File not found")
    
    # Determine content type
    if full_path.endswith('.pdf'):
        media_type = "application/pdf"
    elif full_path.endswith('.json'):
        media_type = "application/json"
    elif full_path.endswith('.wav'):
        media_type = "audio/wav"
    else:
        media_type = "application/octet-stream"
    
    return FileResponse(full_path, media_type=media_type)

# -----------------------------------------------------------------------------
# Session Control (Called by Express.js)
# -----------------------------------------------------------------------------

@app.post("/session/start")
async def start_session(request: StartSessionRequest):
    """
    POST action called by Express.js when professor starts a lesson.
    Creates session and waits for Raspberry Pi to upload recording.
    """
    session_id = request.session_id

    if session_id in active_sessions:
        raise HTTPException(400, f"Session {session_id} already active")

    # Store session data
    active_sessions[session_id] = {
        "professor_id": request.professor_id,
        "timetable_id": request.timetable_id,
        "class_id": request.class_id,
        "subject_id": request.subject_id,
        "course_name": request.course_name,
        "room_id": request.room_id,
        "scheduled_duration": request.scheduled_duration_minutes,
        "auto_start": request.auto_start,
        "grade_level": request.grade_level,
        "student_age": request.student_age,
        "status": SessionStatus.RECORDING,
        "started_at": datetime.utcnow().isoformat(),
        "recording_path": None
    }

    # Start local testing recording
    try:
        loop = asyncio.get_event_loop()
        noise_queue = asyncio.Queue()
        local_recorder.start(noise_queue=noise_queue, loop=loop)
        print(f"🎙️ Started recording for session {session_id}, launching noise monitor...")
        asyncio.create_task(monitor_startup_noise(session_id))
        recording_msg = "Local PC microphone recording started."
        
        # Schedule auto-stop if duration is set
        if request.scheduled_duration_minutes > 0:
            auto_stop_task = asyncio.create_task(
                auto_stop_session(
                    session_id,
                    request.professor_id,
                    request.scheduled_duration_minutes
                )
            )
            teacher_manager.session_timers[session_id] = auto_stop_task
            teacher_manager.set_active_session(request.professor_id, session_id)
            
    except Exception as e:
        recording_msg = f"Failed to start local recording: {e}"

    # Send session started alert to Express.js
    await add_alert(
        session_id,
        AlertType.SESSION_STARTED,
        f"Session started for {request.course_name}",
        severity="info",
        data={"auto_start": request.auto_start, "professor_id": request.professor_id}
    )

    return {
        "success": True,
        "session_id": session_id,
        "status": "recording",
        "message": f"Session started. {recording_msg}"
    }

@app.post("/session/stop")
async def stop_session(request: StopSessionRequest, background_tasks: BackgroundTasks):
    """
    POST action called by Express.js when professor ends the lesson.
    Marks session as waiting for recording upload from Raspberry Pi.
    """
    session_id = request.session_id

    if session_id not in active_sessions:
        if request.force:
            return {
                "success": True,
                "session_id": session_id,
                "status": "not_found",
                "message": "Session not found in FastAPI; treated as already stopped."
            }
        raise HTTPException(404, f"Session {session_id} not found")

    session_data = active_sessions[session_id]
    teacher_id = session_data.get("professor_id")

    # Cancel auto-stop timer if exists
    if session_id in teacher_manager.session_timers:
        teacher_manager.session_timers[session_id].cancel()
        del teacher_manager.session_timers[session_id]

    if request.force:
        previous_status = session_data.get("status")
        previous_status_value = (
            previous_status.value
            if isinstance(previous_status, SessionStatus)
            else str(previous_status)
        )

        session_data["status"] = SessionStatus.FAILED
        session_data["stopped_at"] = datetime.utcnow().isoformat()
        session_data["stop_reason"] = request.reason or "force_stop"
        session_data["forced_stop"] = True

        # If recorder is still running, stop it immediately without processing.
        if previous_status == SessionStatus.RECORDING:
            try:
                recording_path = generate_recording_filename(session_data)
                saved_path = local_recorder.stop(recording_path)
                if saved_path:
                    session_data["recording_path"] = saved_path
            except Exception as e:
                print(f"Error force-stopping local recording: {e}")

        if teacher_id:
            if teacher_manager.get_active_session(teacher_id) == session_id:
                teacher_manager.clear_active_session(teacher_id)
            teacher_manager.clear_pending_auto_start(teacher_id)
            await teacher_manager.send_to_teacher(teacher_id, {
                "type": "session_force_stopped",
                "session_id": session_id,
                "message": "Session force-stopped."
            })

        await add_alert(
            session_id,
            AlertType.SESSION_ENDED,
            "Session force-stopped.",
            severity="warning",
            data={
                "reason": request.reason or "force_stop",
                "forced": True,
                "previous_status": previous_status_value,
            }
        )

        return {
            "success": True,
            "session_id": session_id,
            "status": "failed",
            "message": "Session force-stopped."
        }

    # Update session status
    active_sessions[session_id]["status"] = SessionStatus.WAITING_UPLOAD
    active_sessions[session_id]["stopped_at"] = datetime.utcnow().isoformat()
    active_sessions[session_id]["stop_reason"] = request.reason

    # Stop local recording and process
    try:
        session_data = active_sessions[session_id]
        recording_path = generate_recording_filename(session_data)
        saved_path = local_recorder.stop(recording_path)
        
        if saved_path:
            active_sessions[session_id]["recording_path"] = saved_path
            active_sessions[session_id]["upload_at"] = datetime.utcnow().isoformat()

            # Start background processing automatically (skip Raspberry Pi upload)
            background_tasks.add_task(
                process_audio_background,
                session_id,
                saved_path,
                active_sessions[session_id]
            )
            
            await add_alert(
                session_id,
                AlertType.RECORDING_RECEIVED,
                "Local PC recording stopped, starting processing...",
                severity="info",
                data={"recording_path": saved_path}
            )
    except Exception as e:
        print(f"Error stopping local recording: {e}")

    # Notify Express.js
    await add_alert(
        session_id,
        AlertType.SESSION_ENDED,
        f"Session ended. Processing audio...",
        severity="info",
        data={"reason": request.reason}
    )

    return {
        "success": True,
        "session_id": session_id,
        "status": "waiting_upload",
        "message": "Session stopped. Audio processing started from local mic."
    }

# -----------------------------------------------------------------------------
# Receive Recording from Raspberry Pi
# -----------------------------------------------------------------------------

@app.post("/recording/upload/{session_id}")
async def receive_recording_from_pi(
    session_id: str,
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None
):
    """
    Raspberry Pi sends the recorded audio file here after lesson ends.
    This endpoint receives the file and starts processing.
    """
    # Create session if not exists (for direct upload without start)
    if session_id not in active_sessions:
        active_sessions[session_id] = {
            "professor_id": "raspberry_pi",
            "timetable_id": None,
            "course_name": "Direct Upload",
            "status": SessionStatus.WAITING_UPLOAD,
            "started_at": datetime.utcnow().isoformat(),
            "recording_path": None
        }

    if not file.filename.endswith(('.wav', '.mp3', '.m4a', '.ogg', '.flac')):
        raise HTTPException(400, "Invalid audio format")

    # Save the recording
    recording_path = os.path.join(RECORDINGS_DIR, f"{session_id}_{file.filename}")

    with open(recording_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    active_sessions[session_id]["recording_path"] = recording_path
    active_sessions[session_id]["upload_at"] = datetime.utcnow().isoformat()

    # Notify Express.js that recording received
    await add_alert(
        session_id,
        AlertType.RECORDING_RECEIVED,
        "Recording received from Raspberry Pi, starting processing...",
        severity="info",
        data={
            "recording_path": recording_path,
            "file_size_mb": os.path.getsize(recording_path) / (1024 * 1024)
        }
    )

    # Start background processing
    if background_tasks:
        background_tasks.add_task(
            process_audio_background,
            session_id,
            recording_path,
            active_sessions[session_id]
        )

    return {
        "success": True,
        "session_id": session_id,
        "recording_path": recording_path,
        "message": "Recording received, processing started"
    }

# -----------------------------------------------------------------------------
# File Upload (for prototype / pre-recorded files)
# -----------------------------------------------------------------------------

@app.post("/upload/{session_id}")
async def upload_audio(
    session_id: str,
    file: UploadFile = File(...),
    professor_id: Optional[str] = Form(None),
    timetable_id: Optional[str] = Form(None),
    class_id: Optional[str] = Form(None),
    subject_id: Optional[str] = Form(None),
    course_name: Optional[str] = Form(None),
    room_id: Optional[str] = Form(None),
    grade_level: int = Form(10),
    student_age: Optional[int] = Form(None),
    background_tasks: BackgroundTasks = None,
):
    """
    Upload pre-recorded audio file for processing.
    Useful for prototype testing without Raspberry Pi.
    """
    if not file.filename.endswith(('.wav', '.mp3', '.m4a', '.ogg', '.flac')):
        raise HTTPException(400, "Invalid audio format")

    # Create session if not exists
    if session_id not in active_sessions:
        active_sessions[session_id] = {
            "professor_id": professor_id or "uploaded",
            "timetable_id": timetable_id,
            "class_id": class_id,
            "subject_id": subject_id,
            "course_name": course_name or "Uploaded Recording",
            "room_id": room_id,
            "grade_level": grade_level,
            "student_age": student_age,
            "status": SessionStatus.PENDING,
            "started_at": datetime.utcnow().isoformat(),
            "recording_path": None,
            "source": "dashboard_upload",
        }

    # Allow metadata updates if session already exists
    session_data = active_sessions[session_id]
    if professor_id:
        session_data["professor_id"] = professor_id
    if timetable_id:
        session_data["timetable_id"] = timetable_id
    if class_id:
        session_data["class_id"] = class_id
    if subject_id:
        session_data["subject_id"] = subject_id
    if course_name:
        session_data["course_name"] = course_name
    if room_id:
        session_data["room_id"] = room_id
    if grade_level is not None:
        session_data["grade_level"] = grade_level
    if student_age is not None:
        session_data["student_age"] = student_age

    # Save uploaded file
    upload_path = os.path.join(UPLOAD_DIR, f"{session_id}_{file.filename}")

    with open(upload_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    active_sessions[session_id]["recording_path"] = upload_path
    active_sessions[session_id]["status"] = SessionStatus.WAITING_UPLOAD
    active_sessions[session_id]["upload_at"] = datetime.utcnow().isoformat()

    # Start processing
    if background_tasks:
        background_tasks.add_task(
            process_audio_background,
            session_id,
            upload_path,
            active_sessions[session_id]
        )

    return {
        "success": True,
        "session_id": session_id,
        "audio_path": upload_path,
        "message": "Upload successful, processing started"
    }

# -----------------------------------------------------------------------------
# Session Data
# -----------------------------------------------------------------------------

@app.get("/session/{session_id}")
async def get_session(session_id: str):
    """Get session data and status."""
    if session_id not in active_sessions:
        raise HTTPException(404, f"Session {session_id} not found")

    session = active_sessions[session_id]
    result = session_results.get(session_id)

    return {
        "session": session,
        "result": result,
        "alerts": [a.model_dump() for a in session_alerts.get(session_id, [])]
    }

@app.get("/session/{session_id}/alerts")
async def get_session_alerts(session_id: str):
    """Get all alerts for a session."""
    return {"alerts": [a.model_dump() for a in session_alerts.get(session_id, [])]}

@app.get("/session/{session_id}/result")
async def get_session_result(session_id: str):
    """Get processing result for a session."""
    if session_id not in session_results:
        raise HTTPException(404, f"Result for session {session_id} not found")
    return session_results[session_id]

@app.get("/sessions")
async def list_sessions():
    """List all sessions."""
    return {
        "active": active_sessions,
        "completed": list(session_results.keys())
    }

# -----------------------------------------------------------------------------
# Session Analysis (Admin trigger)
# -----------------------------------------------------------------------------

def _summarize_engagement(score: Optional[float], band: Optional[str]) -> str:
    if score is None:
        return "Engagement score unavailable."
    score_value = float(score)
    if band:
        return f"Engagement is {band} ({score_value:.1f}/100)."
    if score_value >= 75:
        return f"Engagement is high ({score_value:.1f}/100)."
    if score_value >= 50:
        return f"Engagement is moderate ({score_value:.1f}/100)."
    return f"Engagement is low ({score_value:.1f}/100)."


def _summarize_stress(score: Optional[float], band: Optional[str]) -> str:
    if score is None:
        return "Stress indicators unavailable."
    score_value = float(score)
    if band:
        return f"Stress indicators are {band} ({score_value:.1f}/100)."
    if score_value >= 70:
        return f"Stress indicators are high ({score_value:.1f}/100)."
    if score_value >= 45:
        return f"Stress indicators are moderate ({score_value:.1f}/100)."
    return f"Stress indicators are low ({score_value:.1f}/100)."


def _safe_float(value: Any, default: float = 0.0) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default
    if math.isnan(number) or math.isinf(number):
        return default
    return number


def _pick_value(payload: Dict[str, Any], *keys: str) -> Any:
    for key in keys:
        if key in payload:
            return payload.get(key)
    return None


async def check_missed_session(teacher_id: str) -> Optional[Dict[str, Any]]:
    """Check for a session that ended within 10 minutes without auto start."""
    timetable = await fetch_teacher_timetable(teacher_id)
    if not timetable:
        return None

    now = datetime.now()
    current_minutes = now.hour * 60 + now.minute
    current_day = now.strftime("%A").upper()

    for entry in timetable:
        entry_day = entry.get("day", "").upper()
        if entry_day != current_day:
            continue

        end_minutes = parse_time_to_minutes(entry.get("endTime", ""))
        if end_minutes < 0:
            continue

        diff = current_minutes - end_minutes
        if 0 <= diff <= 10:
            return entry

    return None


async def notify_session_missed(teacher_id: str, timetable_entry: Dict[str, Any]):
    try:
        await teacher_manager.send_to_teacher(teacher_id, {
            "type": "session_missed",
            "message": "A scheduled session just ended without starting.",
            "timetable": timetable_entry,
        })
    except Exception:
        pass

    session_id = f"missed_{teacher_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

    await send_to_express_webhook(WebhookPayload(
        event="alert",
        session_id=session_id,
        timestamp=datetime.utcnow().isoformat(),
        data={
            "alert_type": "session_ended",
            "session_id": session_id,
            "message": "Scheduled session missed (auto start did not occur).",
            "severity": "warning",
            "data": {
                "timetable_id": timetable_entry.get("id"),
                "class_id": timetable_entry.get("classId"),
                "subject_id": timetable_entry.get("subjectId"),
                "missed": True,
            },
        },
    ))


def _collect_alerts(metrics: Dict[str, Any], alert_flags: Dict[str, Any]) -> List[Dict[str, Any]]:
    alerts: List[Dict[str, Any]] = []
    if alert_flags.get("teacher_dominating"):
        alerts.append({
            "type": "TEACHER_DOMINATING",
            "severity": "WARNING",
            "message": "Teacher talk time dominates the session.",
        })
    if alert_flags.get("long_silence_found"):
        longest = alert_flags.get("longest_silence_sec", 0)
        alerts.append({
            "type": "LONG_SILENCE",
            "severity": "INFO",
            "message": f"Long silence detected ({longest:.1f}s).",
        })

    wait_times = metrics.get("wait_times", {}) if isinstance(metrics, dict) else {}
    if wait_times:
        avg_wait = wait_times.get("avg_teacher_to_student_wait", 0)
        if avg_wait >= 6:
            alerts.append({
                "type": "SLOW_STUDENT_RESPONSE",
                "severity": "INFO",
                "message": f"Average wait time is {avg_wait:.1f}s.",
            })

    overlap = metrics.get("overlap", {}) if isinstance(metrics, dict) else {}
    if overlap:
        overlap_ratio = overlap.get("overlap_ratio", 0)
        if overlap_ratio >= 0.15:
            alerts.append({
                "type": "OVERLAP_CROSSTALK",
                "severity": "WARNING",
                "message": "High overlapping speech detected.",
            })

    pace = metrics.get("speaking_pace", {}) if isinstance(metrics, dict) else {}
    if pace and pace.get("teacher_consistently_fast"):
        alerts.append({
            "type": "FAST_PACING",
            "severity": "INFO",
            "message": "Teacher pacing is consistently fast.",
        })

    return alerts


def _compute_stress(metrics: Dict[str, Any]) -> Dict[str, Any]:
    overlap = metrics.get("overlap", {}) if isinstance(metrics, dict) else {}
    interruptions = metrics.get("interruptions", {}) if isinstance(metrics, dict) else {}
    pace = metrics.get("speaking_pace", {}) if isinstance(metrics, dict) else {}
    energy = metrics.get("energy", {}) if isinstance(metrics, dict) else {}
    wait_times = metrics.get("wait_times", {}) if isinstance(metrics, dict) else {}

    overlap_ratio = _safe_float(overlap.get("overlap_ratio"))
    interruptions_count = sum(_safe_float(value) for value in interruptions.values())
    fast_ratio = _safe_float(pace.get("teacher_fast_segment_ratio"))
    high_energy_count = _safe_float(energy.get("high_energy_zone_count"))
    avg_wait = _safe_float(wait_times.get("avg_teacher_to_student_wait"))

    overlap_score = min(overlap_ratio / 0.2, 1.0) * 35.0
    interruption_score = min(interruptions_count / 8.0, 1.0) * 25.0
    pace_score = min(fast_ratio, 1.0) * 20.0
    energy_score = min(high_energy_count / 6.0, 1.0) * 20.0

    score = overlap_score + interruption_score + pace_score + energy_score
    if avg_wait >= 6.0:
        score += 5.0

    score = max(0.0, min(100.0, round(score, 1)))

    if score >= 70:
        band = "high"
    elif score >= 45:
        band = "medium"
    else:
        band = "low"

    return {
        "score": score,
        "band": band,
        "summary": _summarize_stress(score, band),
    }


def _build_session_analysis(session_payload: Dict[str, Any]) -> Dict[str, Any]:
    advanced_metrics = session_payload.get("advanced_metrics") or session_payload.get("advancedMetrics") or {}
    engagement = advanced_metrics.get("engagement_score", {}) if isinstance(advanced_metrics, dict) else {}
    engagement_score = engagement.get("score") if isinstance(engagement, dict) else None
    engagement_band = engagement.get("band") if isinstance(engagement, dict) else None
    alert_flags = session_payload.get("alert_flags") or session_payload.get("alertFlags") or {}
    if not isinstance(alert_flags, dict):
        alert_flags = {}

    alerts = _collect_alerts(advanced_metrics, alert_flags)
    stress = _compute_stress(advanced_metrics)

    talking_balance = advanced_metrics.get("turn_taking", {}).get("teacher_to_teacher_ratio")
    wait_times = advanced_metrics.get("wait_times", {})
    interruptions = advanced_metrics.get("interruptions", {})
    overlap = advanced_metrics.get("overlap", {})
    pace = advanced_metrics.get("speaking_pace", {})

    analysis = {
        "sessionId": _pick_value(session_payload, "session_id", "sessionId"),
        "engagementScore": engagement_score,
        "engagementBand": engagement_band,
        "summary": _summarize_engagement(engagement_score, engagement_band),
        "stressScore": stress["score"],
        "stressBand": stress["band"],
        "stressSummary": stress["summary"],
        "signals": {
            "teacherRatio": _pick_value(session_payload, "teacher_ratio", "teacherRatio"),
            "studentRatio": _pick_value(session_payload, "student_ratio", "studentRatio"),
            "teacherMinutes": _pick_value(session_payload, "teacher_minutes", "teacherMinutes"),
            "studentMinutes": _pick_value(session_payload, "student_minutes", "studentMinutes"),
        },
        "metrics": {
            "talkBalance": talking_balance,
            "waitTimes": wait_times,
            "interruptions": interruptions,
            "overlap": overlap,
            "speakingPace": pace,
            "sessionPhases": advanced_metrics.get("session_phases"),
            "energy": advanced_metrics.get("energy"),
        },
        "alerts": alerts,
    }

    return analysis


@app.post("/session/analyze")
async def analyze_session(request: AnalyzeSessionRequest):
    """
    Analyze a processed session and return a condensed summary.
    """
    session_id = request.session_id

    payload: Optional[Dict[str, Any]] = None
    if request.session_json_path:
        try:
            with open(request.session_json_path, "r", encoding="utf-8") as fh:
                payload = json.load(fh)
        except Exception as exc:
            raise HTTPException(404, f"Session JSON not found: {exc}") from exc

    if payload is None:
        payload = session_results.get(session_id)

    if payload is None:
        raise HTTPException(404, f"Session {session_id} not found")

    analysis = _build_session_analysis(payload)
    return {
        "success": True,
        "analysis": analysis,
    }

# -----------------------------------------------------------------------------
# Real-time WebSocket
# -----------------------------------------------------------------------------

@app.websocket("/ws/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    """
    WebSocket for real-time updates.
    Connect from Express.js/Next.js to receive live progress and alerts.
    """
    await manager.connect(websocket, session_id)

    try:
        # Send current session state
        if session_id in active_sessions:
            await websocket.send_json({
                "type": "session_state",
                "session": active_sessions[session_id],
                "alerts": [a.model_dump() for a in session_alerts.get(session_id, [])]
            })

        # Keep connection alive and receive messages
        while True:
            data = await websocket.receive_json()

            # Handle ping/pong
            if data.get("type") == "ping":
                await websocket.send_json({"type": "pong"})

            # Handle status request
            elif data.get("type") == "get_status":
                if session_id in active_sessions:
                    await websocket.send_json({
                        "type": "status",
                        "session": active_sessions[session_id],
                        "result": session_results.get(session_id)
                    })

    except WebSocketDisconnect:
        manager.disconnect(websocket, session_id)

# -----------------------------------------------------------------------------
# Teacher WebSocket - For auto-start/stop notifications
# -----------------------------------------------------------------------------

@app.websocket("/ws/teacher/{teacher_id}")
async def teacher_websocket_endpoint(websocket: WebSocket, teacher_id: str):
    """
    WebSocket for teacher dashboard.
    - On connect: Check timetable for upcoming sessions
    - If session is scheduled soon: Send alert and countdown for auto-start
    - During session: Send auto-stop countdown when time is up
    """
    await teacher_manager.connect(websocket, teacher_id)
    
    try:
        # Send connection confirmation
        await websocket.send_json({
            "type": "connected",
            "teacher_id": teacher_id,
            "message": "Connected to Learno AI",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Check for upcoming sessions on connect
        upcoming_session = await check_upcoming_session(teacher_id)
        if upcoming_session:
            timetable_id = upcoming_session.get("id")
            can_schedule_auto_start = (
                not has_teacher_live_session(teacher_id)
                and not teacher_manager.has_any_pending_auto_start(teacher_id)
                and not (
                    timetable_id
                    and teacher_manager.has_pending_auto_start(teacher_id, timetable_id)
                )
            )
            if can_schedule_auto_start:
                # Session starting soon - initiate auto-start
                await websocket.send_json({
                    "type": "upcoming_session",
                    "message": "You have a session starting now!",
                    "timetable": upcoming_session
                })
                # Start the countdown in background
                asyncio.create_task(auto_start_countdown(teacher_id, upcoming_session))
        else:
            missed_session = await check_missed_session(teacher_id)
            if missed_session:
                await notify_session_missed(teacher_id, missed_session)
        
        # Check if teacher has an active session
        active_session_id = teacher_manager.get_active_session(teacher_id)
        if active_session_id and active_session_id in active_sessions:
            await websocket.send_json({
                "type": "active_session",
                "session_id": active_session_id,
                "session": active_sessions[active_session_id]
            })
        
        # Keep connection alive and receive messages
        while True:
            data = await websocket.receive_json()
            
            # Handle ping/pong
            if data.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
                upcoming = await check_upcoming_session(teacher_id)
                if upcoming:
                    timetable_id = upcoming.get("id")
                    can_schedule_auto_start = (
                        not has_teacher_live_session(teacher_id)
                        and not teacher_manager.has_any_pending_auto_start(teacher_id)
                        and not (
                            timetable_id
                            and teacher_manager.has_pending_auto_start(teacher_id, timetable_id)
                        )
                    )
                    if can_schedule_auto_start:
                        await websocket.send_json({
                            "type": "upcoming_session",
                            "message": "You have a session starting now!",
                            "timetable": upcoming,
                        })
                        asyncio.create_task(auto_start_countdown(teacher_id, upcoming))
                else:
                    missed = await check_missed_session(teacher_id)
                    if missed:
                        await notify_session_missed(teacher_id, missed)
            
            # Handle manual session start
            elif data.get("type") == "start_session":
                # Teacher can manually trigger session start from WS
                await websocket.send_json({
                    "type": "ack",
                    "message": "Use POST /session/start endpoint"
                })
            
            # Handle manual session stop
            elif data.get("type") == "stop_session":
                session_id = data.get("session_id")
                if session_id:
                    # Cancel auto-stop timer
                    if session_id in teacher_manager.session_timers:
                        teacher_manager.session_timers[session_id].cancel()
                    await websocket.send_json({
                        "type": "ack",
                        "message": "Use POST /session/stop endpoint"
                    })
            
            # Handle cancel auto-start
            elif data.get("type") == "cancel_auto_start":
                teacher_manager.clear_pending_auto_start(teacher_id)
                await websocket.send_json({
                    "type": "auto_start_cancelled",
                    "message": "Auto-start cancelled"
                })
            
            # Handle extend session (prevent auto-stop)
            elif data.get("type") == "extend_session":
                session_id = data.get("session_id")
                extend_minutes = data.get("minutes", 15)
                
                if session_id in teacher_manager.session_timers:
                    # Cancel current timer
                    teacher_manager.session_timers[session_id].cancel()
                    
                    # Create new timer with extended duration
                    new_task = asyncio.create_task(
                        auto_stop_session(session_id, teacher_id, extend_minutes)
                    )
                    teacher_manager.session_timers[session_id] = new_task
                    
                    await websocket.send_json({
                        "type": "session_extended",
                        "session_id": session_id,
                        "extended_minutes": extend_minutes,
                        "message": f"Session extended by {extend_minutes} minutes"
                    })
            
            # Check for upcoming/missed sessions
            elif data.get("type") == "check_timetable":
                upcoming = await check_upcoming_session(teacher_id)
                missed = await check_missed_session(teacher_id)
                await websocket.send_json({
                    "type": "timetable_check",
                    "upcoming_session": upcoming,
                    "missed_session": missed,
                })
                if missed:
                    await notify_session_missed(teacher_id, missed)
    
    except WebSocketDisconnect:
        teacher_manager.disconnect(teacher_id)
        
    except Exception as e:
        print(f"Teacher WebSocket error for {teacher_id}: {e}")
        teacher_manager.disconnect(teacher_id)

# -----------------------------------------------------------------------------
# Timetable Integration
# -----------------------------------------------------------------------------

@app.get("/timetable/current")
async def get_current_timetable():
    """
    Get current/upcoming sessions from timetable.
    This would be called by Express.js or the system to check schedules.
    """
    # TODO: Implement database query
    # For now return mock data
    return {
        "current_time": datetime.utcnow().isoformat(),
        "sessions": [
            {
                "id": "tt_001",
                "professor_id": "prof_123",
                "course_name": "Machine Learning",
                "room": "A101",
                "start_time": "09:00",
                "end_time": "10:30",
                "status": "scheduled"
            }
        ]
    }

# =============================================================================
# Run
# =============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
