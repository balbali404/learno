# Learno SDC - Express.js Backend API Documentation

## Overview
Complete API documentation for the Learno SDC Express.js backend.

**Base URL:** `http://localhost:4000/api`

---

## Documentation Files

| Module | File | Description |
|--------|------|-------------|
| Auth | [API_AUTH.md](./API_AUTH.md) | Authentication, registration, profile management |
| School | [API_SCHOOL.md](./API_SCHOOL.md) | School administration (SCHOOL_ADMIN only) |
| Teacher | [API_TEACHER.md](./API_TEACHER.md) | Teacher dashboard, classes, students |
| Messages | [API_MESSAGES.md](./API_MESSAGES.md) | Real-time messaging between users |
| Learno AI | [API_LEARNO.md](./API_LEARNO.md) | AI session management and webhooks |

---

## Authentication
All authenticated routes require JWT Bearer token in header:
```
Authorization: Bearer <accessToken>
```

Refresh token is stored in HTTP-only cookie `refreshToken`.

---

## Roles
| Role | Description |
|------|-------------|
| `SUPER_ADMIN` | Platform administrator |
| `SCHOOL_ADMIN` | School administrator |
| `TEACHER` | Teacher |
| `STUDENT` | Student |
| `GUARDIAN` | Parent/Guardian |

---

## Health Check

### GET `/api/health`
| Property | Value |
|----------|-------|
| **Auth** | None |

**Response:**
```json
{
  "status": "ok",
  "uptime": 12345.67,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Socket.IO Events

**Connection:** `ws://localhost:4000`

**Auth:** Send JWT token via:
```javascript
const socket = io("http://localhost:4000", {
  auth: { token: "your_access_token" }
});
```

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `conversation:join` | `conversationId: string` | Join conversation room |
| `conversation:leave` | `conversationId: string` | Leave conversation room |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `Message` object | New message in joined conversation |
| `message:notification` | `Message` object | New message notification |
| `message:read` | `{ messageId, conversationId }` | Message marked as read |
| `learno:session_complete` | `{ sessionId, engagementScore, engagementBand, teacherRatio, studentRatio }` | AI session processing complete |
| `learno:session_failed` | `{ sessionId, error }` | AI session processing failed |
| `learno:alert` | `{ sessionId, alertType, message, severity, data }` | Real-time AI alert |

---

## Enums Reference

### Roles
```typescript
type Role = "SUPER_ADMIN" | "SCHOOL_ADMIN" | "TEACHER" | "STUDENT" | "GUARDIAN"
```

### Days
```typescript
type Day = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY"
```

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

### Message Status
```typescript
type MessageStatus = "SENT" | "DELIVERED" | "READ"
```

### Enrollment Status
```typescript
type EnrollmentStatus = "PENDING" | "APPROVED" | "REJECTED"
```

---

## Error Response Format

All errors follow this format:
```json
{
  "message": "Error description"
}
```

Or with validation errors:
```json
{
  "message": "Validation error",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

---

**Last Updated:** 2026-03-31

## 2. Register (Guardian Only)
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/register` |
| **Auth** | None |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)"
}
```

**Success Response (201):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "cuid",
    "fullName": "Jane Parent",
    "email": "jane@example.com",
    "role": "GUARDIAN",
    "schoolId": null
  }
}
```

**Error:** `409` - Email already in use

---

## 3. Refresh Token
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/refresh-token` |
| **Auth** | None (uses cookie) |

**Request:** Requires `refreshToken` HTTP-only cookie

**Success Response (200):**
```json
{
  "accessToken": "new_access_token"
}
```

**Error:** `401` - Invalid or expired refresh token

---

## 4. Logout
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/logout` |
| **Auth** | Required |

**Success Response (200):**
```json
{
  "message": "Logged out successfully."
}
```

---

## 5. Get Current User
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/auth/me` |
| **Auth** | Required |

**Success Response (200):**
```json
{
  "user": {
    "id": "cuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "TEACHER",
    "dateOfBirth": "1990-05-15T00:00:00.000Z",
    "age": 35,
    "schoolId": "school_id",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "school": { "id": "school_id", "name": "ABC School" },
    "profile": { 
      "id": "profile_id",
      "userId": "user_id",
      "avatarUrl": "https://example.com/avatar.jpg",
      "phone": "+1234567890",
      "bio": "Teacher bio here"
    }
  }
}
```

> **Note:** `age` is automatically calculated from `dateOfBirth`.

---

## 6. Update Profile
| Property | Value |
|----------|-------|
| **Endpoint** | `PUT /api/auth/profile` |
| **Auth** | Required |

**Request Body:** (all fields optional)
```json
{
  "fullName": "string (min 2 chars)",
  "dateOfBirth": "ISO date string (e.g., '1990-05-15' or '1990-05-15T00:00:00.000Z')",
  "avatarUrl": "string (valid URL) or null",
  "phone": "string or null",
  "bio": "string (max 500 chars) or null"
}
```

**Success Response (200):**
```json
{
  "message": "Profile updated successfully.",
  "user": {
    "id": "cuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "TEACHER",
    "dateOfBirth": "1990-05-15T00:00:00.000Z",
    "age": 35,
    "schoolId": "school_id",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "school": { "id": "school_id", "name": "ABC School" },
    "profile": {
      "id": "profile_id",
      "userId": "user_id",
      "avatarUrl": "https://example.com/avatar.jpg",
      "phone": "+1234567890",
      "bio": "Updated bio"
    }
  }
}
```

---

## 7. Change Password
| Property | Value |
|----------|-------|
| **Endpoint** | `PUT /api/auth/password` |
| **Auth** | Required |

**Request Body:**
```json
{
  "currentPassword": "string (required)",
  "newPassword": "string (required)"
}
```

**Success Response (200):**
```json
{
  "message": "Password changed successfully. Please log in again."
}
```

**Error Responses:**
- `401` - Current password is incorrect
- `404` - User not found

> **Note:** After changing password, the user's refresh token is invalidated and they must log in again.

---

# 🔷 School Module (`/api/school`)

**Auth Required:** `SCHOOL_ADMIN` role

## Co-Admins

### 1. Add Co-Admin
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/co-admins` |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)"
}
```

**Response (201):**
```json
{
  "message": "Co-admin created successfully.",
  "admin": {
    "id": "admin_id",
    "fullName": "Co Admin",
    "email": "coadmin@school.com",
    "role": "SCHOOL_ADMIN",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

## Teachers

### 2. Add Teacher
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/teachers` |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)"
}
```

**Response (201):**
```json
{
  "message": "Teacher created successfully.",
  "teacher": {
    "id": "teacher_id",
    "fullName": "Teacher Name",
    "email": "teacher@school.com",
    "role": "TEACHER",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

### 3. Get Teachers
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/teachers` |

**Response:**
```json
{
  "teachers": [
    {
      "id": "teacher_id",
      "fullName": "Teacher Name",
      "email": "teacher@school.com",
      "role": "TEACHER",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "profile": { "avatarUrl": null, "phone": null }
    }
  ],
  "total": 1
}
```

---

### 4. Remove Teacher
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/teachers/:id` |

**Response:**
```json
{
  "message": "Teacher removed successfully."
}
```

---

## Enrollments

### 5. Get Pending Enrollments
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/enrollments/pending` |

**Response:**
```json
{
  "enrollments": [
    {
      "id": "enrollment_id",
      "status": "PENDING",
      "student": {
        "id": "student_id",
        "fullName": "Student Name",
        "email": "student@example.com",
        "dateOfBirth": "2012-03-20T00:00:00.000Z"
      },
      "class": { "id": "class_id", "name": "Grade 5A" }
    }
  ],
  "total": 1
}
```

---

### 6. Handle Enrollment
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/enrollments/handle` |

**Request Body:**
```json
{
  "enrollmentId": "string (required)",
  "action": "APPROVED | REJECTED",
  "seatNumber": "number (required when APPROVED)"
}
```

**Response (APPROVED):**
```json
{
  "message": "Enrollment approved.",
  "enrollment": {
    "id": "enrollment_id",
    "status": "APPROVED",
    "seatNumber": 15,
    "student": { "id": "student_id", "fullName": "Student Name" },
    "class": { "id": "class_id", "name": "Grade 5A" }
  }
}
```

**Response (REJECTED):**
```json
{
  "message": "Enrollment rejected."
}
```

---

## Students

### 7. Get Students
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/students` |

**Response:**
```json
{
  "students": [
    {
      "id": "student_id",
      "fullName": "Student Name",
      "email": "student@example.com",
      "role": "STUDENT",
      "dateOfBirth": "2012-03-20T00:00:00.000Z",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "enrollment": [
        {
          "status": "APPROVED",
          "seatNumber": 15,
          "class": { "id": "class_id", "name": "Grade 5A" }
        }
      ]
    }
  ],
  "total": 1
}
```

---

### 8. Remove Student
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/students/:id` |

**Response:**
```json
{
  "message": "Student removed successfully."
}
```

---

## Classes

### 9. Create Class
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/classes` |

**Request Body:**
```json
{
  "name": "string (required)"
}
```

**Response (201):**
```json
{
  "message": "Class created successfully.",
  "class": {
    "id": "class_id",
    "name": "Grade 5A",
    "schoolId": "school_id",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

### 10. Get Classes
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/classes` |

**Response:**
```json
{
  "classes": [
    {
      "id": "class_id",
      "name": "Grade 5A",
      "schoolId": "school_id",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "_count": { "students": 25 }
    }
  ],
  "total": 1
}
```

---

### 11. Delete Class
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/classes/:id` |

**Response:**
```json
{
  "message": "Class deleted successfully."
}
```

---

## Subjects

### 12. Create Subject
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/subjects` |

**Request Body:**
```json
{
  "name": "string (required)"
}
```

**Response (201):**
```json
{
  "message": "Subject created successfully.",
  "subject": {
    "id": "subject_id",
    "name": "Mathematics",
    "schoolId": "school_id"
  }
}
```

---

### 13. Get Subjects
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/subjects` |

**Response:**
```json
{
  "subjects": [
    { "id": "subject_id", "name": "Mathematics", "schoolId": "school_id" }
  ],
  "total": 1
}
```

---

### 14. Delete Subject
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/subjects/:id` |

**Response:**
```json
{
  "message": "Subject deleted successfully."
}
```

---

## Timetable

### 15. Create Timetable Entry
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/timetable` |

**Request Body:**
```json
{
  "teacherId": "string (required)",
  "classId": "string (required)",
  "subjectId": "string (required)",
  "day": "MONDAY | TUESDAY | WEDNESDAY | THURSDAY | FRIDAY | SATURDAY | SUNDAY",
  "startTime": "string (HH:MM format, e.g., '09:00')",
  "endTime": "string (HH:MM format, e.g., '10:30')"
}
```

**Response (201):**
```json
{
  "message": "Timetable entry created.",
  "timetable": {
    "id": "timetable_id",
    "day": "MONDAY",
    "startTime": "1970-01-01T09:00:00.000Z",
    "endTime": "1970-01-01T10:30:00.000Z",
    "teacher": { "id": "teacher_id", "fullName": "Teacher Name" },
    "class": { "id": "class_id", "name": "Grade 5A" },
    "subject": { "id": "subject_id", "name": "Mathematics" }
  }
}
```

---

### 16. Get Timetable
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/timetable` |

**Response:**
```json
{
  "timetable": [
    {
      "id": "timetable_id",
      "day": "MONDAY",
      "startTime": "1970-01-01T09:00:00.000Z",
      "endTime": "1970-01-01T10:30:00.000Z",
      "teacher": { "id": "teacher_id", "fullName": "Teacher Name" },
      "class": { "id": "class_id", "name": "Grade 5A" },
      "subject": { "id": "subject_id", "name": "Mathematics" }
    }
  ],
  "total": 1
}
```

---

### 17. Delete Timetable Entry
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/timetable/:id` |

**Response:**
```json
{
  "message": "Timetable entry deleted successfully."
}
```

---

# 🔷 Teacher Module (`/api/teacher`)

**Auth Required:** `TEACHER` role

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
    "class": { ... },
    "subject": { ... }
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
  ...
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

---

# 🔷 Messages Module (`/api/messages`)

**Auth Required:** Any authenticated user

### 1. Get Conversations
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/messages/conversations` |

**Response:**
```json
[
  {
    "id": "conversation_id",
    "otherUser": {
      "id": "user_id",
      "fullName": "Other User",
      "role": "TEACHER",
      "profile": { "avatarUrl": null }
    },
    "lastMessage": {
      "id": "message_id",
      "content": "Hello!",
      "senderId": "user_id",
      "createdAt": "2024-01-15T10:00:00.000Z"
    },
    "lastMessageAt": "2024-01-15T10:00:00.000Z"
  }
]
```

---

### 2. Start Conversation
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/messages/conversations` |

**Request Body:**
```json
{
  "participantId": "string (required, other user's ID)"
}
```

**Response (200):**
```json
{
  "id": "conversation_id",
  "participantA": "user_id_1",
  "participantB": "user_id_2",
  "lastMessageAt": null,
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

**Errors:**
- `400` - Cannot start conversation with yourself
- `403` - Cross-school messaging not allowed
- `404` - User not found

---

### 3. Get Messages
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/messages/conversations/:id/messages` |

**Response:**
```json
[
  {
    "id": "message_id",
    "conversationId": "conversation_id",
    "senderId": "user_id",
    "content": "Hello!",
    "status": "SENT",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
]
```

**Error:** `403` - You don't have access to this conversation

---

### 4. Send Message
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/messages/conversations/:id/messages` |

**Request Body:**
```json
{
  "content": "string (required, non-empty)"
}
```

**Response (201):**
```json
{
  "id": "message_id",
  "conversationId": "conversation_id",
  "senderId": "user_id",
  "content": "Hello!",
  "status": "SENT",
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

---

### 5. Mark Message as Read
| Property | Value |
|----------|-------|
| **Endpoint** | `PATCH /api/messages/:id/read` |

**Response:**
```json
{
  "id": "message_id",
  "status": "READ",
  ...
}
```

---

### 6. Get Unread Count
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/messages/unread-count` |

**Response:**
```json
{
  "unreadCount": 5
}
```

---

# 🔷 Learno AI Module (`/api/learno`)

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
  "timetable": { ... },
  "recording": { ... },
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

# 🔷 Socket.IO Events

**Connection:** `ws://localhost:4000`

**Auth:** Send JWT token via:
```javascript
const socket = io("http://localhost:4000", {
  auth: { token: "your_access_token" }
});
```

## Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `conversation:join` | `conversationId: string` | Join conversation room |
| `conversation:leave` | `conversationId: string` | Leave conversation room |

## Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `Message` object | New message in joined conversation |
| `message:notification` | `Message` object | New message notification |
| `message:read` | `{ messageId, conversationId }` | Message marked as read |
| `learno:session_complete` | `{ sessionId, engagementScore, engagementBand, teacherRatio, studentRatio }` | AI session processing complete |
| `learno:session_failed` | `{ sessionId, error }` | AI session processing failed |
| `learno:alert` | `{ sessionId, alertType, message, severity, data }` | Real-time AI alert |

---

# 🔷 Enums Reference

## Roles
```typescript
type Role = "SUPER_ADMIN" | "SCHOOL_ADMIN" | "TEACHER" | "STUDENT" | "GUARDIAN"
```

## Days
```typescript
type Day = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY"
```

## Session Status
```typescript
type SessionStatus = "PENDING" | "RECORDING" | "WAITING_UPLOAD" | "PROCESSING" | "COMPLETED" | "FAILED"
```

## Alert Types
```typescript
type AlertType = "TEACHER_DOMINATING" | "LONG_SILENCE" | "LOW_ENGAGEMENT" | 
                 "SESSION_STARTED" | "SESSION_ENDED" | "PROCESSING_COMPLETE" | "RECORDING_RECEIVED"
```

## Alert Severity
```typescript
type Severity = "INFO" | "WARNING" | "CRITICAL"
```

## Message Status
```typescript
type MessageStatus = "SENT" | "DELIVERED" | "READ"
```

## Enrollment Status
```typescript
type EnrollmentStatus = "PENDING" | "APPROVED" | "REJECTED"
```

---

# 🔷 Error Response Format

All errors follow this format:
```json
{
  "message": "Error description"
}
```

Or with validation errors:
```json
{
  "message": "Validation error",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

---

**Last Updated:** Generated from Express.js backend source code
