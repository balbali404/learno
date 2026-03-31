# Learno AI - API Documentation

## Overview
This document describes all API endpoints for the Learno AI backend system.

---

## Base URL
- **FastAPI Server**: `http://localhost:8000`
- **Raspberry Pi Server**: `http://localhost:5000` (or Pi IP address)

---

## Authentication
- **Webhook Auth**: Bearer token `saif` (configurable in `EXPRESS_WEBHOOK_KEY`)
- All endpoints support CORS for any origin

---

# 🔷 FastAPI Server (api.py) - Main Backend

## General Endpoints

### 1. Health Check
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /` |
| **Description** | Root endpoint - API info |
| **Auth** | None |

**Response:**
```json
{
  "message": "Learno AI API",
  "version": "1.0.0"
}
```

---

### 2. Health Status
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /health` |
| **Description** | Health check with timestamp |
| **Auth** | None |

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Session Control (Called by Express.js/Frontend)

### 3. Start Session
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /session/start` |
| **Description** | Start a new classroom recording session |
| **Auth** | None |
| **Called by** | Express.js when professor starts a lesson |

**Request Body:**
```json
{
  "session_id": "string (required) - Unique session identifier",
  "professor_id": "string (required) - teacherId from Prisma",
  "timetable_id": "string (required) - Timetable entry ID",
  "class_id": "string (optional) - For Prisma Session.classId",
  "subject_id": "string (optional) - For Prisma Session.subjectId",
  "course_name": "string (optional) - Display name",
  "room_id": "string (optional) - Room identifier",
  "scheduled_duration_minutes": "number (default: 60)",
  "auto_start": "boolean (default: false) - True if auto-triggered"
}
```

**Response:**
```json
{
  "success": true,
  "session_id": "session_abc123",
  "status": "recording",
  "message": "Session started. Local PC microphone recording started."
}
```

**Error Response (400):**
```json
{
  "detail": "Session session_abc123 already active"
}
```

---

### 4. Stop Session
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /session/stop` |
| **Description** | Stop a recording session and start processing |
| **Auth** | None |
| **Called by** | Express.js when professor ends the lesson |

**Request Body:**
```json
{
  "session_id": "string (required) - Session to stop",
  "reason": "string (optional, default: 'manual') - Stop reason"
}
```

**Response:**
```json
{
  "success": true,
  "session_id": "session_abc123",
  "status": "waiting_upload",
  "message": "Session stopped. Audio processing started from local mic."
}
```

**Error Response (404):**
```json
{
  "detail": "Session session_abc123 not found"
}
```

---

## Recording Upload Endpoints

### 5. Upload from Raspberry Pi
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /recording/upload/{session_id}` |
| **Description** | Raspberry Pi sends recorded audio here |
| **Auth** | None |
| **Called by** | Raspberry Pi server |
| **Content-Type** | `multipart/form-data` |

**Path Parameter:**
- `session_id`: string - Session identifier

**Form Data:**
- `file`: Audio file (`.wav`, `.mp3`, `.m4a`, `.ogg`, `.flac`)

**Response:**
```json
{
  "success": true,
  "session_id": "session_abc123",
  "recording_path": "/path/to/recording.wav",
  "message": "Recording received, processing started"
}
```

---

### 6. Upload Pre-recorded Audio
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /upload/{session_id}` |
| **Description** | Upload pre-recorded audio for testing |
| **Auth** | None |
| **Called by** | Frontend/Testing tools |
| **Content-Type** | `multipart/form-data` |

**Path Parameter:**
- `session_id`: string - Session identifier (creates session if not exists)

**Form Data:**
- `file`: Audio file (`.wav`, `.mp3`, `.m4a`, `.ogg`, `.flac`)

**Response:**
```json
{
  "success": true,
  "session_id": "session_abc123",
  "audio_path": "/uploads/session_abc123_recording.wav",
  "message": "Upload successful, processing started"
}
```

---

## Session Data Retrieval

### 7. Get Session
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /session/{session_id}` |
| **Description** | Get full session data, results, and alerts |
| **Auth** | None |

**Response:**
```json
{
  "session": {
    "professor_id": "prof_123",
    "timetable_id": "tt_001",
    "class_id": "class_101",
    "subject_id": "subj_ml",
    "course_name": "Machine Learning",
    "room_id": "A101",
    "scheduled_duration": 60,
    "auto_start": false,
    "status": "completed",
    "started_at": "2024-01-15T09:00:00.000Z",
    "recording_path": "/recordings/ML_20240115.wav"
  },
  "result": {
    "sessionId": "session_abc123",
    "teacherId": "prof_123",
    "timetableId": "tt_001",
    "classId": "class_101",
    "subjectId": "subj_ml",
    "teacherRatio": 0.72,
    "studentRatio": 0.18,
    "teacherMinutes": 43.2,
    "studentMinutes": 10.8,
    "engagementScore": 75,
    "engagementBand": "good",
    "silenceCount": 5,
    "longestSilenceSec": 15.5,
    "totalSilenceSec": 45.2,
    "transcriptText": "Full transcription of teacher speech...",
    "transcriptionMeta": { /* NLP metadata */ },
    "lessonPdfPath": "/recordings/lesson.pdf",
    "advicePdfPath": "/recordings/advice.pdf",
    "adviceSummary": ["Point 1", "Point 2"],
    "adviceText": "Full advice text...",
    "alerts": [ /* Alert objects */ ],
    "processedAt": "2024-01-15T10:30:00.000Z"
  },
  "alerts": [
    {
      "alert_type": "session_started",
      "session_id": "session_abc123",
      "message": "Session started for Machine Learning",
      "severity": "info",
      "data": {},
      "timestamp": "2024-01-15T09:00:00.000Z"
    }
  ]
}
```

---

### 8. Get Session Alerts
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /session/{session_id}/alerts` |
| **Description** | Get all alerts for a session |
| **Auth** | None |

**Response:**
```json
{
  "alerts": [
    {
      "alert_type": "teacher_dominating",
      "session_id": "session_abc123",
      "message": "Teacher talk time exceeds 85% (87.5%)",
      "severity": "warning",
      "data": { "teacher_ratio": 0.875 },
      "timestamp": "2024-01-15T10:15:00.000Z"
    },
    {
      "alert_type": "long_silence",
      "session_id": "session_abc123",
      "message": "Long silence detected (45.2s)",
      "severity": "info",
      "data": { "silence_gaps": [...] },
      "timestamp": "2024-01-15T10:20:00.000Z"
    }
  ]
}
```

**Alert Types:**
- `teacher_dominating` - Teacher talk > 85%
- `long_silence` - Extended silence detected
- `low_engagement` - Low student engagement
- `session_started` - Session began
- `session_ended` - Session ended
- `processing_complete` - Audio processing finished
- `recording_received` - Recording uploaded

---

### 9. Get Session Result
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /session/{session_id}/result` |
| **Description** | Get only the processing result |
| **Auth** | None |

**Response:**
```json
{
  "sessionId": "session_abc123",
  "teacherId": "prof_123",
  "timetableId": "tt_001",
  "classId": "class_101",
  "subjectId": "subj_ml",
  "teacherRatio": 0.72,
  "studentRatio": 0.18,
  "teacherMinutes": 43.2,
  "studentMinutes": 10.8,
  "engagementScore": 75,
  "engagementBand": "good",
  "silenceCount": 5,
  "longestSilenceSec": 15.5,
  "totalSilenceSec": 45.2,
  "transcriptText": "Full transcription...",
  "transcriptionMeta": {
    "language": "en",
    "segments": 45,
    "keywords": ["machine learning", "neural network"]
  },
  "lessonPdfPath": "/recordings/session_abc123_Lesson.pdf",
  "advicePdfPath": "/recordings/session_abc123_Advice.pdf",
  "adviceSummary": [
    "Increase student participation",
    "Reduce continuous talking segments"
  ],
  "adviceText": "Full formatted advice...",
  "alerts": [ /* Alert objects */ ],
  "processedAt": "2024-01-15T10:30:00.000Z"
}
```

---

### 10. List All Sessions
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /sessions` |
| **Description** | List all active and completed sessions |
| **Auth** | None |

**Response:**
```json
{
  "active": {
    "session_abc123": {
      "professor_id": "prof_123",
      "status": "processing",
      "started_at": "2024-01-15T09:00:00.000Z"
    }
  },
  "completed": ["session_xyz789", "session_def456"]
}
```

---

## Timetable

### 11. Get Current Timetable
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /timetable/current` |
| **Description** | Get current/upcoming scheduled sessions |
| **Auth** | None |

**Response:**
```json
{
  "current_time": "2024-01-15T08:45:00.000Z",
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
```

---

## WebSocket (Real-time Updates)

### 12. WebSocket Connection
| Property | Value |
|----------|-------|
| **Endpoint** | `WS /ws/{session_id}` |
| **Description** | Real-time session updates via WebSocket |
| **Auth** | None |

**Connect:** `ws://localhost:8000/ws/session_abc123`

**Incoming Messages (Server → Client):**

1. **Session State (on connect):**
```json
{
  "type": "session_state",
  "session": { /* session object */ },
  "alerts": [ /* alert objects */ ]
}
```

2. **Status Update:**
```json
{
  "type": "status",
  "status": "processing",
  "message": "Processing audio..."
}
```

3. **Progress Update:**
```json
{
  "type": "progress",
  "step": "diarization",
  "progress": 40,
  "message": "Diarization complete"
}
```

Progress steps: `diarization` → `transcription` → `pdf_generation` → `advice_generation` → `complete`

4. **Alert:**
```json
{
  "type": "alert",
  "alert": {
    "alert_type": "teacher_dominating",
    "message": "Teacher talk time exceeds 85%",
    "severity": "warning",
    "data": { "teacher_ratio": 0.875 }
  }
}
```

5. **Error:**
```json
{
  "type": "error",
  "message": "Processing failed: ...",
  "traceback": "..."
}
```

**Outgoing Messages (Client → Server):**

1. **Ping/Pong:**
```json
{ "type": "ping" }
// Response: { "type": "pong" }
```

2. **Get Status:**
```json
{ "type": "get_status" }
// Response: { "type": "status", "session": {...}, "result": {...} }
```

---

# 🔷 Raspberry Pi Server (raspberry_pi_server.py)

## Endpoints

### 1. Index
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /` |
| **Description** | Server info |

**Response:**
```json
{
  "service": "Learno AI Raspberry Pi Recording Server",
  "version": "1.0.0",
  "status": "running"
}
```

---

### 2. Health Check
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /health` |
| **Description** | Server health and capabilities |

**Response:**
```json
{
  "status": "healthy",
  "sounddevice_available": true,
  "soundfile_available": true,
  "recordings_dir": "/home/pi/learno_recordings",
  "active_recordings": 1
}
```

---

### 3. Recording Control
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /recording` |
| **Description** | Start/Stop/Pause/Resume recording |

**Request Body:**
```json
{
  "action": "start | stop | pause | resume",
  "session_id": "string (required)",
  "duration_seconds": "number (optional) - Auto-stop after duration",
  "send_to_server": "boolean (default: true) - Send to FastAPI after stop"
}
```

**Response (Start):**
```json
{
  "success": true,
  "session_id": "session_abc123",
  "recording_path": "/home/pi/learno_recordings/session_abc123_20240115_090000.wav",
  "message": "Recording started"
}
```

**Response (Stop):**
```json
{
  "success": true,
  "session_id": "session_abc123",
  "recording_path": "/home/pi/learno_recordings/session_abc123_20240115_090000.wav",
  "message": "Recording stopped, sending to server..."
}
```

---

### 4. Get Recording Status
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /recording/status/{session_id}` |
| **Description** | Get status of a specific recording |

**Response (Active):**
```json
{
  "active": true,
  "session_id": "session_abc123",
  "status": "recording",
  "started_at": "2024-01-15T09:00:00.000Z",
  "path": "/home/pi/learno_recordings/session_abc123.wav",
  "duration_recorded": 1234.5
}
```

**Response (Inactive):**
```json
{
  "active": false,
  "session_id": "session_abc123"
}
```

---

### 5. List All Recordings
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /recordings` |
| **Description** | List all saved recordings |

**Response:**
```json
{
  "recordings": [
    {
      "filename": "session_abc123_20240115_090000.wav",
      "path": "/home/pi/learno_recordings/session_abc123_20240115_090000.wav",
      "size_mb": 45.2,
      "created_at": "2024-01-15T09:00:00.000Z"
    }
  ]
}
```

---

### 6. Download Recording
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /recording/{session_id}/download` |
| **Description** | Download a recording file |
| **Response** | Audio file (WAV) |

---

# 🔷 Webhook Events (Sent TO Express.js)

The FastAPI server sends webhooks to: `http://localhost:4000/api/learno/webhook`

**Headers:**
```
Authorization: Bearer saif
Content-Type: application/json
```

**Payload Structure:**
```json
{
  "event": "event_name",
  "session_id": "session_abc123",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "data": { /* event-specific data */ }
}
```

**Events:**

| Event | Description |
|-------|-------------|
| `alert` | Real-time alert triggered |
| `processing_started` | Audio processing began |
| `processing_complete` | Processing finished successfully |
| `processing_failed` | Processing failed |

---

# 🔷 Session Status Flow

```
PENDING → RECORDING → WAITING_UPLOAD → PROCESSING → COMPLETED
                                                  ↘ FAILED
```

| Status | Description |
|--------|-------------|
| `pending` | Session created but not started |
| `recording` | Currently recording audio |
| `waiting_upload` | Waiting for Raspberry Pi upload |
| `processing` | Audio is being processed |
| `completed` | Processing finished successfully |
| `failed` | Processing failed |

---

# 🔷 Data Types Reference

## Session Result (Prisma-compatible)
```typescript
interface SessionResult {
  sessionId: string;
  teacherId: string;
  timetableId: string;
  classId?: string;
  subjectId?: string;
  
  teacherRatio: number;      // 0.0 - 1.0
  studentRatio: number;      // 0.0 - 1.0
  teacherMinutes: number;
  studentMinutes: number;
  
  engagementScore: number;   // 0 - 100
  engagementBand: string;    // "low" | "medium" | "good" | "excellent"
  
  silenceCount: number;
  longestSilenceSec: number;
  totalSilenceSec: number;
  
  transcriptText?: string;
  transcriptionMeta?: object;
  
  lessonPdfPath?: string;
  advicePdfPath?: string;
  adviceSummary?: string[];
  adviceText?: string;
  
  alerts: Alert[];
  processedAt: string;       // ISO timestamp
}
```

## Alert
```typescript
interface Alert {
  alert_type: "teacher_dominating" | "long_silence" | "low_engagement" | 
              "session_started" | "session_ended" | "processing_complete" | "recording_received";
  session_id: string;
  message: string;
  severity: "info" | "warning" | "critical";
  data?: object;
  timestamp: string;
}
```

---

# 🔷 Quick Start Examples

## Start a Session (JavaScript/Fetch)
```javascript
const response = await fetch('http://localhost:8000/session/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    session_id: 'session_' + Date.now(),
    professor_id: 'prof_123',
    timetable_id: 'tt_001',
    course_name: 'Machine Learning 101'
  })
});
const data = await response.json();
```

## Connect WebSocket (JavaScript)
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/session_abc123');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'progress') {
    console.log(`Progress: ${data.progress}% - ${data.message}`);
  }
  
  if (data.type === 'alert') {
    console.log(`Alert: ${data.alert.message}`);
  }
};
```

## Upload Audio File (JavaScript/FormData)
```javascript
const formData = new FormData();
formData.append('file', audioFile);

const response = await fetch('http://localhost:8000/upload/session_abc123', {
  method: 'POST',
  body: formData
});
```

---

**Last Updated:** Auto-generated from api.py and raspberry_pi_server.py
