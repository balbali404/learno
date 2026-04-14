# Learno Web Backend

`learno-web/backend` is the core API and orchestration service for Learno.

It provides REST APIs, authentication, role-based access control, realtime events, data persistence, and AI/session integration.

## Backend Responsibilities

- Auth and account/session management
- RBAC for student, teacher, guardian, school admin, and super admin
- School operations (teachers, students, classes, subjects, timetable)
- Student lesson/progress/XP workflows
- Messaging and notifications
- Learno session lifecycle and webhook processing from AI service
- Admin analytics and session monitoring APIs
- Socket.IO realtime updates

## Stack

- Node.js + TypeScript
- Express 5
- Prisma ORM + PostgreSQL
- Socket.IO
- JWT + bcrypt
- Zod validation

## Route Modules

Mounted in `src/server.ts`:

- `/api/auth`
- `/api/school`
- `/api/teacher`
- `/api/guardian`
- `/api/messages`
- `/api/learno`
- `/api/student`
- `/api/admin`
- `/api/neuro`

## Security and Access Model

- Bearer access token authentication (`authenticate` middleware)
- Refresh token flow with secure cookie + DB hash storage
- Role authorization (`checkRole` middleware)
- Zod request validation (`validate` middleware)
- Webhook secret guard for AI callback endpoints
- Socket handshake JWT verification
- Centralized error handler

## Realtime

Socket server (`src/core/socket.ts`) supports:

- user-scoped rooms
- conversation rooms
- class/session rooms
- message and session-related event delivery

## AI and Session Integration

- Backend starts/stops sessions and forwards to FastAPI
- AI service sends webhook events to backend
- Backend persists outputs (session/alerts/lessons) and emits realtime updates
- Admin and teacher dashboards consume this data

## IoT / Environment Telemetry

- Environment ingest job stores classroom sensor readings
- Supports real sensor source plus synthetic fallback when sensor data is unavailable
- Admin dashboard consumes live and trend environment data

## Local Development

### Prerequisites

- Node.js 20+
- PostgreSQL

### Install

```bash
npm install
```

### Configure

Copy `.env.example` to `.env` and set required values:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `WEBHOOK_SECRET`
- optional integration values (`FASTAPI_URL`, sensor values)

### Prisma

```bash
npx prisma migrate dev
npx prisma generate
```

Optional seed:

```bash
npx tsx prisma/seed.ts
```

### Run

```bash
npm run dev
```

Build:

```bash
npm run build
npm start
```

## Key Docs

- API reference: `API_DOCS.md`
- Data model diagram notes: `ERD.md`
- Full backend architecture/security document: `all.md`
