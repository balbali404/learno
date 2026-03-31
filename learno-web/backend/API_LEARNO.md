# Learno AI Module API Documentation

**Base URL:** `http://localhost:4000/api/learno`

---

## Webhook (No JWT Auth)

### 1. Webhook Handler
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/learno/webhook` |
| **Auth** | Bearer token (WEBHOOK_SECRET) |

**Header:**
```
Authorization: Bearer <WEBHOOK_SECRET>
```

**Request Body:**
```json
{
  "event": "processing_complete | processing_failed | alert | processing_started",
  "session_id": "string",
  "timestamp": "string (ISO)",
  "data": { /* event-specific data */ }
}
```

**Response:**
```json
{
  "success": true,
  "event": "processing_complete"
}
```

---

## Session Management (Teacher Only)

### 2. Start Session
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/learno/sessions/start` |
| **Auth** | Required (TEACHER) |

**Request Body:**
```json
{
  "timetableId": "string (required)",
  "classId": "string (optional)",
  "subjectId": "string (optional)",
  "courseName": "string (optional)",
  "roomId": "string (optional)",
  "scheduledDurationMinutes": "number (default: 60)",
  "autoStart": "boolean (default: false)"
}
```

**Response (201):**
```json
{
  "success": true,
  "session": {
    "id": "session_id",
    "status": "RECORDING",
    "startType": "MANUAL",
    "actualStart": "2024-01-15T09:00:00.000Z"
  }
}
```

---

### 3. Stop Session
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/learno/sessions/stop` |
| **Auth** | Required (TEACHER) |

**Request Body:**
```json
{
  "sessionId": "string (required)",
  "reason": "string (optional, default: 'manual')"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "session_id",
  "status": "waiting_upload"
}
```

---

### 4. Get Sessions
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/learno/sessions` |
| **Auth** | Required (TEACHER) |

**Response:**
```json
[
  {
    "id": "session_id",
    "teacherId": "teacher_id",
    "status": "COMPLETED",
    "teacherRatio": 0.72,
    "studentRatio": 0.18,
    "engagementScore": 75,
    "engagementBand": "good",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "class": { "id": "class_id", "name": "Grade 5A" },
    "subject": { "id": "subject_id", "name": "Mathematics" },
    "_count": { "alerts": 2 }
  }
]
```

---

### 5. Get Session Detail
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/learno/sessions/:sessionId` |
| **Auth** | Required (TEACHER) |

**Response:**
```json
{
  "id": "session_id",
  "teacherId": "teacher_id",
  "timetableId": "timetable_id",
  "classId": "class_id",
  "subjectId": "subject_id",
  "status": "COMPLETED",
  "startType": "MANUAL",
  "actualStart": "2024-01-15T09:00:00.000Z",
  "actualEnd": "2024-01-15T10:30:00.000Z",
  "durationMinutes": 90,
  "teacherRatio": 0.72,
  "studentRatio": 0.18,
  "teacherMinutes": 64.8,
  "studentMinutes": 16.2,
  "engagementScore": 75,
  "engagementBand": "good",
  "silenceCount": 5,
  "longestSilenceSec": 15.5,
  "totalSilenceSec": 45.2,
  "transcriptText": "Full transcription...",
  "lessonPdfPath": "/path/to/lesson.pdf",
  "advicePdfPath": "/path/to/advice.pdf",
  "processedAt": "2024-01-15T10:45:00.000Z",
  "class": { "id": "class_id", "name": "Grade 5A" },
  "subject": { "id": "subject_id", "name": "Mathematics" },
  "timetable": { "..." },
  "recording": { "..." },
  "lessonSummary": {
    "title": "Lesson Title",
    "summary": "Brief summary...",
    "fullContent": "Full lesson content...",
    "wordCount": 1500,
    "estimatedReadMinutes": 8,
    "pdfPath": "/path/to/lesson.pdf"
  },
  "teacherAdvice": {
    "overallScore": 75,
    "overallFeedback": "Good session overall...",
    "recommendations": ["Increase student participation", "..."],
    "pdfPath": "/path/to/advice.pdf"
  },
  "alerts": [
    {
      "id": "alert_id",
      "alertType": "TEACHER_DOMINATING",
      "message": "Teacher talk time exceeds 85%",
      "severity": "WARNING",
      "data": { "teacher_ratio": 0.875 },
      "createdAt": "2024-01-15T09:30:00.000Z"
    }
  ]
}
```

---

### 6. Get Session Alerts
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/learno/sessions/:sessionId/alerts` |
| **Auth** | Required (TEACHER) |

**Response:**
```json
[
  {
    "id": "alert_id",
    "sessionId": "session_id",
    "alertType": "TEACHER_DOMINATING",
    "message": "Teacher talk time exceeds 85%",
    "severity": "WARNING",
    "data": { "teacher_ratio": 0.875 },
    "createdAt": "2024-01-15T09:30:00.000Z"
  }
]
```

---

## Socket.IO Events for Learno AI

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `learno:session_complete` | `{ sessionId, engagementScore, engagementBand, teacherRatio, studentRatio }` | AI session processing complete |
| `learno:session_failed` | `{ sessionId, error }` | AI session processing failed |
| `learno:alert` | `{ sessionId, alertType, message, severity, data }` | Real-time AI alert |

---

## Enums

### Session Status
```typescript
type SessionStatus = "PENDING" | "RECORDING" | "WAITING_UPLOAD" | "PROCESSING" | "COMPLETED" | "FAILED"
```

### Alert Types
```typescript
type AlertType = "TEACHER_DOMINATING" | "LONG_SILENCE" | "LOW_ENGAGEMENT" | 
                 "SESSION_STARTED" | "SESSION_ENDED" | "PROCESSING_COMPLETE" | "RECORDING_RECEIVED"
```

### Alert Severity
```typescript
type Severity = "INFO" | "WARNING" | "CRITICAL"
```
