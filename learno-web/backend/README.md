# Learno Web Backend

Express + Prisma backend for Learno Smart Digital Classroom.

This service is the platform orchestration layer between:
- frontend clients (`learno-web/learn`, and legacy `/app`)
- PostgreSQL data storage
- AI processing service (`learno-ai`, FastAPI)

---

## Executive Overview

The backend handles:
- authentication and role-based access control
- school operations (teachers, students, timetable, enrollments)
- student learning lifecycle (lessons, progress, XP, achievements)
- realtime messaging and notifications
- classroom session lifecycle and webhook ingestion from FastAPI
- admin-grade analytics and operational supervision

Core entrypoint: `src/server.ts`

---

## Runtime Architecture

```text
learn frontend (Next.js)        legacy frontend (/app)
          |                              |
          +------ HTTP + Socket.IO ------+
                         |
                 learno-web/backend
            (Express + Prisma + Socket.IO)
               |                     |
               |                     +---- outbound calls to FastAPI
               v
           PostgreSQL
               ^
               |
      webhook events from FastAPI
```

Default local URLs:
- API base: `http://localhost:4000/api`
- Health: `GET /api/health`
- Legacy static frontend: `http://localhost:4000/app`

---

## Stack

- Node.js + TypeScript (ESM)
- Express 5
- Prisma + PostgreSQL (`@prisma/adapter-pg`)
- Socket.IO
- JWT + bcrypt
- Zod request validation

`package.json` scripts:
- `npm run dev` -> `tsx watch src/server.ts`
- `npm run build` -> `tsc`
- `npm start` -> `node dist/server.js`

---

## Module Boundaries

Route mounting is defined in `src/server.ts`:
- `/api/auth`
- `/api/school`
- `/api/teacher`
- `/api/guardian`
- `/api/messages`
- `/api/learno`
- `/api/student`
- `/api/admin`

### Auth (`src/modules/auth`)

Responsibilities:
- login/register
- access token issuance
- refresh token rotation and revocation
- profile/password management
- user-scoped notifications

### School (`src/modules/school`)

`SCHOOL_ADMIN` operations:
- manage co-admins and teachers
- manage classes/subjects/timetable
- review and handle enrollment requests
- list/remove students

### Teacher (`src/modules/teacher`)

`TEACHER` operations:
- dashboard and timetable views
- class/student visibility
- notification/settings/profile management
- create students

### Guardian (`src/modules/guardian`)

`GUARDIAN` operations:
- school/class lookup for enrollment form
- student enrollment creation
- linked student detail/progress

### Student (`src/modules/student`)

Mixed teacher/student operations:
- teacher-side lesson draft approve/reject
- lesson listing/detail
- student dashboard, XP, progress, quiz stats, engagement
- lesson/chapter completion flows
- achievements and settings

### Messages (`src/modules/message`)

Authenticated messaging:
- participants and conversation management
- message send/read lifecycle
- unread counts

### Learno (`src/modules/learno`)

AI integration module:
- webhook ingestion from FastAPI
- teacher session start/stop
- session history/detail/alerts for teacher
- teacher lesson list/approve/pdf
- timetable endpoint for FastAPI auto-start logic

### Admin (`src/modules/admin`)

`SCHOOL_ADMIN` / `SUPER_ADMIN` operations:
- dashboard analytics, alerts, reports
- student/teacher deep views
- session history/detail
- admin-triggered session start/stop

---

## Endpoint Map

Below are canonical endpoint groups (full path = mount prefix + route path).

### Auth (`/api/auth`)

- `POST /login`
- `POST /register`
- `POST /refresh-token`
- `POST /logout`
- `GET /me`
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `PUT /profile`
- `PUT /password`

### School (`/api/school`)

- `POST /co-admins`
- `POST /teachers`
- `GET /teachers`
- `DELETE /teachers/:id`
- `GET /enrollments/pending`
- `POST /enrollments/handle`
- `GET /students`
- `DELETE /students/:id`
- `POST /classes`
- `GET /classes`
- `DELETE /classes/:id`
- `POST /subjects`
- `GET /subjects`
- `DELETE /subjects/:id`
- `POST /timetable`
- `GET /timetable`
- `DELETE /timetable/:id`

### Teacher (`/api/teacher`)

- `GET /dashboard`
- `GET /classes`
- `GET /classes/:classId/students`
- `GET /students`
- `GET /timetable`
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `GET /settings`
- `PATCH /settings`
- `GET /profile`
- `PATCH /profile`
- `POST /students`

### Guardian (`/api/guardian`)

- `GET /schools`
- `GET /schools/:schoolId/classes`
- `POST /students`
- `GET /students`
- `GET /students/:studentId`
- `GET /students/:studentId/progress`

### Messages (`/api/messages`)

- `GET /participants`
- `GET /conversations`
- `POST /conversations`
- `GET /conversations/:id/messages`
- `POST /conversations/:id/messages`
- `PATCH /:id/read`
- `GET /unread-count`

### Learno (`/api/learno`)

Unauthenticated JWT-wise, but webhook-secret protected inside controller:
- `POST /webhook`
- `GET /timetable/:teacherId`

Teacher-protected:
- `POST /sessions/start`
- `POST /sessions/stop`
- `GET /sessions`
- `GET /sessions/:sessionId`
- `GET /sessions/:sessionId/alerts`
- `GET /lessons`
- `POST /lessons/:lessonId/approve`
- `GET /lessons/:lessonId/pdf`

### Student (`/api/student`)

Teacher actions:
- `GET /lessons/drafts`
- `POST /lessons/approve`
- `POST /lessons/reject`

Shared:
- `GET /lessons`
- `GET /lessons/:lessonId`

Student actions:
- `GET /dashboard`
- `GET /xp`
- `GET /progress`
- `GET /quiz-stats`
- `GET /engagement`
- `POST /lessons/start`
- `POST /chapters/complete`
- `POST /lessons/rate`
- `POST /brain-challenge/complete`
- `GET /profile`
- `GET /settings`
- `PATCH /settings`
- `GET /achievements`
- `GET /achievements/unlocked`
- `PATCH /achievements/:achievementId/seen`

### Admin (`/api/admin`)

- `GET /dashboard`
- `GET /students`
- `GET /students/:studentId`
- `GET /teachers`
- `GET /teachers/:teacherId`
- `GET /analytics`
- `GET /alerts`
- `PATCH /alerts/:alertId/resolve`
- `GET /reports`
- `GET /sessions`
- `GET /sessions/:sessionId`
- `POST /sessions/start`
- `POST /sessions/stop`

---

## Auth and Security Model

Implemented primarily in:
- `src/modules/auth/auth.controller.ts`
- `src/core/middleware/auth.middleware.ts`
- `src/core/middleware/rbac.ts`
- `src/core/middleware/validateRequest.ts`

Behavior:
- Access token: JWT bearer token used for protected REST and Socket.IO auth
- Refresh token: httpOnly cookie (`refreshToken`) with strict sameSite
- Refresh token persistence: stored hashed in DB
- Refresh rotation: new token issued and stored on each refresh
- Reuse detection: refresh mismatch revokes stored token
- Role controls: `checkRole(...)` middleware at route level
- Input validation: Zod schemas and centralized validate middleware

Current code assumptions to note:
- CORS and Socket.IO origins are localhost-only by default (`src/server.ts`, `src/core/socket.ts`)
- production deployments should externalize and tighten origin configuration

---

## Realtime Model (Socket.IO)

Socket server: `src/core/socket.ts`

Connection flow:
- client sends JWT access token via `handshake.auth.token`
- server verifies JWT and stores decoded identity on socket
- socket joins `user:{userId}`
- socket can join/leave `conversation:{conversationId}` rooms

Observed event family used across backend/frontend:
- `message:new`
- `message:notification`
- `message:read`
- `learno:alert`
- `learno:session_complete`
- `learno:session_failed`
- `lesson:approved`
- `xp:earned`

---

## FastAPI Integration Flow

Primary integration code:
- `src/modules/learno/learno.controller.ts`
- `src/modules/admin/admin.controller.ts`

### Outbound from backend to FastAPI

- `POST {FASTAPI_URL}/session/start`
- `POST {FASTAPI_URL}/session/stop`

### Inbound webhook from FastAPI to backend

- `POST /api/learno/webhook`
- authorization required: `Authorization: Bearer {WEBHOOK_SECRET}`

Handled events:
- `processing_started`
- `processing_complete`
- `processing_failed`
- `alert`

`processing_complete` path can create/update:
- `Session`
- `LessonSummary`
- draft `Lesson` + `Chapter[]`
- `TeacherAdvice`
- `SessionAlert[]`
- teacher notifications

Socket notifications are also emitted to teacher room for live UX updates.

---

## Practical Flows

### Teacher session lifecycle

1. Teacher triggers `POST /api/learno/sessions/start`.
2. Backend creates session state and forwards to FastAPI `/session/start`.
3. Teacher stops session via `POST /api/learno/sessions/stop`.
4. FastAPI processes audio and sends webhook events to `/api/learno/webhook`.
5. Backend stores outputs, creates alerts/notifications, and emits realtime events.

### Lesson publishing lifecycle

1. FastAPI webhook `processing_complete` includes generated lesson payload.
2. Backend stores lesson as `DRAFT` with chapter rows.
3. Teacher reviews drafts via lesson endpoints.
4. Teacher approves lesson, backend marks it available to students.
5. Students consume lessons and progress contributes to XP/achievements.

### Guardian enrollment lifecycle

1. Guardian creates a student enrollment request via guardian endpoints.
2. School admin reviews pending enrollments.
3. School admin approves/rejects and can assign seat number.
4. Approved student appears in school and guardian learning views.

---

## Data Model Scope

Schema file: `prisma/schema.prisma`

Coverage includes:
- multi-tenant school entities and user RBAC
- timetable and academic structure
- guardian/student relationships + enrollments
- messaging + notification preferences
- AI session + alerts + webhook logs
- lesson/chapter lifecycle and approval status
- student progress, XP, achievements, focus sessions

Prisma configuration: `prisma.config.ts`

---

## Local Development Setup

### 1) Prerequisites

- Node.js 20+
- PostgreSQL
- optional but recommended: running `learno-ai` on localhost for full integration

### 2) Install dependencies

```bash
npm install
```

### 3) Configure environment

Copy `.env.example` to `.env` and set at least:
- `NODE_ENV`
- `PORT`
- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_EXPIRES_IN`
- `COOKIE_MAX_AGE_MS`
- `SALT_ROUNDS`
- `WEBHOOK_SECRET`

Also recommended:
- `FASTAPI_URL` (defaults in code to `http://localhost:8000`)

### 4) Prisma migrate + generate

```bash
npx prisma migrate dev
npx prisma generate
```

### 5) Optional seed

```bash
npx tsx prisma/seed.ts
```

Seed creates sample users and baseline school/class/timetable data.

### 6) Run backend

```bash
npm run dev
```

Production-style local run:

```bash
npm run build
npm start
```

---

## Testing and Diagnostics

- Health check: `GET /api/health`
- Webhook test script: `npm run test:webhooks`

Note: `scripts/test-webhooks.ts` appears to reference older endpoint conventions; verify or update it before relying on automated webhook tests.

---

## Troubleshooting

- `401` on protected routes: check bearer access token and role constraints.
- Repeated logout/refresh failures: verify refresh cookie is being set/sent with credentials.
- Webhook `401 Invalid webhook secret`: ensure FastAPI uses same `WEBHOOK_SECRET` as backend.
- Session start/stop failures: ensure `FASTAPI_URL` is reachable from backend process.
- Missing realtime updates: ensure socket client sends valid access token in auth payload.
- CORS/cookie issues across ports: align frontend origin with backend CORS and cookie settings.
