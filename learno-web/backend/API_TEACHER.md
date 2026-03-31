# Teacher Module API Documentation

**Base URL:** `http://localhost:4000/api/teacher`

**Auth Required:** `TEACHER` role

---

### 1. Get Dashboard
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/dashboard` |

**Response:**
```json
{
  "teacher": {
    "id": "teacher_id",
    "fullName": "Teacher Name",
    "email": "teacher@school.com",
    "role": "TEACHER",
    "schoolId": "school_id",
    "profile": { "avatarUrl": null, "phone": null, "bio": null },
    "school": { "id": "school_id", "name": "ABC School" }
  },
  "unreadNotifications": 3,
  "unreadMessages": 2,
  "nextSession": {
    "id": "timetable_id",
    "day": "MONDAY",
    "startTime": "...",
    "endTime": "...",
    "class": { "id": "class_id", "name": "Grade 5A" },
    "subject": { "id": "subject_id", "name": "Mathematics" }
  },
  "totalClasses": 5
}
```

---

### 2. Get Classes
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/classes` |

**Response:**
```json
[
  {
    "id": "class_id",
    "name": "Grade 5A",
    "studentCount": 25,
    "subjects": ["Mathematics", "Science"],
    "schedules": [
      { "day": "MONDAY", "startTime": "...", "endTime": "..." }
    ]
  }
]
```

---

### 3. Get Class Students
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/classes/:classId/students` |

**Response:**
```json
[
  {
    "id": "enrollment_id",
    "seatNumber": 15,
    "student": {
      "id": "student_id",
      "fullName": "Student Name",
      "email": "student@example.com",
      "profile": { "avatarUrl": null }
    }
  }
]
```

**Error:** `403` - You do not teach this class

---

### 4. Get All Students
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/students` |

**Response:**
```json
[
  {
    "id": "enrollment_id",
    "student": {
      "id": "student_id",
      "fullName": "Student Name",
      "email": "student@example.com",
      "profile": { "avatarUrl": null }
    },
    "class": { "id": "class_id", "name": "Grade 5A" }
  }
]
```

---

### 5. Get Timetable
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/timetable` |

**Response:**
```json
[
  {
    "id": "timetable_id",
    "day": "MONDAY",
    "startTime": "1970-01-01T09:00:00.000Z",
    "endTime": "1970-01-01T10:30:00.000Z",
    "class": { "id": "class_id", "name": "Grade 5A" },
    "subject": { "id": "subject_id", "name": "Mathematics" }
  }
]
```

---

### 6. Get Notifications
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/notifications` |

**Response:**
```json
[
  {
    "id": "notification_id",
    "type": "AI_ALERT",
    "title": "Session Processing Complete",
    "message": "Your classroom session has been analyzed...",
    "read": false,
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
]
```

---

### 7. Mark Notification as Read
| Property | Value |
|----------|-------|
| **Endpoint** | `PATCH /api/teacher/notifications/:id/read` |

**Response:**
```json
{
  "id": "notification_id",
  "read": true,
  "..."
}
```

---

### 8. Get Settings
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/settings` |

**Response:**
```json
{
  "id": "pref_id",
  "userId": "teacher_id",
  "urgentAlerts": true,
  "environmentWarnings": true,
  "sessionSummaries": true,
  "weeklyReports": false,
  "soundAlerts": true
}
```

---

### 9. Update Settings
| Property | Value |
|----------|-------|
| **Endpoint** | `PATCH /api/teacher/settings` |

**Request Body:**
```json
{
  "urgentAlerts": "boolean (optional)",
  "environmentWarnings": "boolean (optional)",
  "sessionSummaries": "boolean (optional)",
  "weeklyReports": "boolean (optional)",
  "soundAlerts": "boolean (optional)"
}
```

**Response:** Updated settings object

---

### 10. Get Profile
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/teacher/profile` |

**Response:**
```json
{
  "id": "teacher_id",
  "fullName": "Teacher Name",
  "email": "teacher@school.com",
  "role": "TEACHER",
  "schoolId": "school_id",
  "profile": {
    "avatarUrl": "https://...",
    "phone": "+1234567890",
    "bio": "Experienced math teacher..."
  },
  "school": {
    "id": "school_id",
    "name": "ABC School"
  }
}
```

---

### 11. Update Profile
| Property | Value |
|----------|-------|
| **Endpoint** | `PATCH /api/teacher/profile` |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars, optional)",
  "avatarUrl": "string (valid URL, optional)",
  "phone": "string (optional)",
  "bio": "string (max 500 chars, optional)"
}
```

**Response:**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "teacher_id",
    "fullName": "Updated Name",
    "email": "teacher@school.com",
    "profile": {
      "avatarUrl": "https://...",
      "phone": "+1234567890",
      "bio": "Updated bio..."
    }
  }
}
```

---

### 12. Create Student
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/teacher/students` |

Creates a student in a class that the teacher teaches. The student is auto-approved.

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)",
  "dateOfBirth": "ISO date string (e.g., '2012-03-20')",
  "classId": "string (required)"
}
```

**Success Response (201):**
```json
{
  "message": "Student created and enrolled successfully",
  "student": {
    "id": "student_id",
    "fullName": "Student Name",
    "email": "student@example.com",
    "role": "STUDENT",
    "dateOfBirth": "2012-03-20T00:00:00.000Z",
    "schoolId": "school_id"
  },
  "enrollment": {
    "id": "enrollment_id",
    "classId": "class_id",
    "status": "APPROVED"
  }
}
```

**Error Responses:**
- `400` - Email already exists
- `403` - You do not teach this class
- `404` - Class not found in your school
