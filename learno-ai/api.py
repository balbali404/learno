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
import sys
import json
import asyncio
import tempfile
import shutil
from datetime import datetime
from typing import Optional, List, Dict, Any
from enum import Enum

from fastapi import FastAPI, HTTPException, UploadFile, File, BackgroundTasks, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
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
    
    def callback(self, indata, frames_count, time_info, status):
        if self.is_recording:
            self.frames.append(indata.copy())
            
    def start(self):
        self.frames = []
        self.is_recording = True
        self.stream = sd.InputStream(
            samplerate=self.sample_rate, 
            channels=1, 
            dtype='int16', 
            callback=self.callback
        )
        self.stream.start()
        
    def stop(self, output_path: str):
        self.is_recording = False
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

class WebhookPayload(BaseModel):
    """Payload sent TO Express.js webhook."""
    event: str
    session_id: str
    timestamp: str
    data: Dict[str, Any]

class AlertType(str, Enum):
    TEACHER_DOMINATING = "teacher_dominating"
    LONG_SILENCE = "long_silence"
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
        alert_flags = json_data.get("alert_flags", {})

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

        if teacher_wav and os.path.exists(teacher_wav):
            from transcription import transcribe_teacher_audio
            whisper_result = transcribe_teacher_audio(teacher_wav, model_size="small")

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

        output_dir = os.path.dirname(audio_path)
        base_name = os.path.splitext(os.path.basename(audio_path))[0]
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
        engagement_obj = json_data.get("advanced_metrics", {}).get("engagement_score", {})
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

            # Transcription NLP metadata
            "transcriptionMeta": whisper_result.get("transcription_meta") if whisper_result else None,

            # Generated files
            "lessonPdfPath": lesson_pdf_path,
            "lessonJsonPath": lesson_json_path,
            "advicePdfPath": advice_pdf_path,
            "adviceSummary": advice_summary,
            "adviceText": advice_text,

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
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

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
        local_recorder.start()
        recording_msg = "Local PC microphone recording started."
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
        raise HTTPException(404, f"Session {session_id} not found")

    # Update session status
    active_sessions[session_id]["status"] = SessionStatus.WAITING_UPLOAD
    active_sessions[session_id]["stopped_at"] = datetime.utcnow().isoformat()
    active_sessions[session_id]["stop_reason"] = request.reason

    # Stop local recording and process
    try:
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        course_name = active_sessions[session_id].get("course_name", "session")
        safe_course_name = "".join([c if c.isalnum() else "_" for c in course_name]).strip("_")
        
        recording_filename = f"{safe_course_name}_{timestamp}.wav"
        recording_path = os.path.join(RECORDINGS_DIR, recording_filename)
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
async def upload_audio(session_id: str, file: UploadFile = File(...),
                       background_tasks: BackgroundTasks = None):
    """
    Upload pre-recorded audio file for processing.
    Useful for prototype testing without Raspberry Pi.
    """
    if not file.filename.endswith(('.wav', '.mp3', '.m4a', '.ogg', '.flac')):
        raise HTTPException(400, "Invalid audio format")

    # Create session if not exists
    if session_id not in active_sessions:
        active_sessions[session_id] = {
            "professor_id": "uploaded",
            "timetable_id": None,
            "course_name": "Uploaded Recording",
            "status": SessionStatus.PENDING,
            "started_at": datetime.utcnow().isoformat(),
            "recording_path": None
        }

    # Save uploaded file
    upload_path = os.path.join(UPLOAD_DIR, f"{session_id}_{file.filename}")

    with open(upload_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    active_sessions[session_id]["recording_path"] = upload_path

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
