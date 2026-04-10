# Learno Learn Frontend

`learno-web/learn` is the primary user-facing web app for Learno.

It is a Next.js 16 + React 19 role-based dashboard frontend that connects to:
- `learno-web/backend` for REST APIs and Socket.IO events
- `learno-ai` FastAPI teacher websocket stream for live teacher session UX

---

## Executive Overview

This frontend provides separate experiences for:
- teacher (`/teacher/*`)
- student (`/student/*`)
- guardian (`/guardian/*`)
- school/super admin (`/admin/*`)

Main product behavior implemented here:
- role-directed sign-in and navigation
- unified API layer with token refresh retry
- realtime dashboard indicators (messages, alerts, sessions, XP)
- teacher-facing session controls and AI lesson review flows
- student neuro-adaptive theming using backend condition profiles

---

## Runtime Architecture

```text
Next.js app router (learn)
   |-- HTTP --> backend /api/*
   |-- Socket.IO --> backend realtime server
   |-- WebSocket --> FastAPI /ws/teacher/{teacherId} (teacher live stream)
```

Configuration source: `src/lib/config.ts`

Defaults:
- `NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api`
- `NEXT_PUBLIC_SOCKET_BASE_URL=http://localhost:4000`
- `NEXT_PUBLIC_FASTAPI_WS_BASE_URL=ws://localhost:8000`

---

## Route Model

Root behavior:
- `/` redirects to `/login` (`src/app/page.tsx`)

Role home mapping (`src/lib/auth/roles.ts`):
- `GUARDIAN` -> `/guardian`
- `STUDENT` -> `/student`
- `SCHOOL_ADMIN` / `SUPER_ADMIN` -> `/admin`
- fallback -> `/teacher`

Dashboard route trees:
- `/teacher/*`
- `/student/*`
- `/guardian/*`
- `/admin/*`

---

## Auth and Session Mechanics

Auth data is split between browser storage and secure cookie:
- localStorage token key: `learno_token`
- localStorage user key: `learno_user`
- backend-managed cookie: `refreshToken` (httpOnly)

Request lifecycle (`src/lib/api/http.ts`):
- attach access token bearer header if available
- include credentials for cookie-based refresh
- on `401` (excluding login/register/refresh), call `/auth/refresh-token`
- if refresh succeeds, retry original request once
- if refresh fails, clear local auth state

Server-side route gate (`src/proxy.ts`):
- `/teacher/*`, `/student/*`, `/guardian/*`, `/admin/*` require `refreshToken` cookie
- missing cookie redirects to `/login?redirect=<path>`

Client-side role guards are enforced in role-protected components/hooks.

---

## API Layer

Domain SDKs are organized under `src/lib/api`:
- `authApi`
- `teacherApi`
- `studentApi`
- `guardianApi`
- `adminApi`
- `schoolApi`
- `messagesApi`
- `learnoApi`

Representative capabilities:
- auth/profile/password/notification APIs
- role dashboards and operational entities (classes, teachers, students)
- lessons, draft approvals, progress, XP, achievements, brain challenge
- messaging conversations and unread counts
- Learno session start/stop/history/detail and lesson PDF retrieval
- neuro condition fetch for adaptive student dashboard styling (`/api/neuro/student-condition`)

---

## Realtime Model

Socket helper: `src/lib/realtime/socket.ts`

Dashboard realtime state provider:
- `src/components/dashboard/shared/RealtimeDashboardProvider.tsx`

Behavior:
- periodic refresh every 30 seconds
- debounce-based refresh on socket events

Observed subscribed events:
- `message:new`
- `message:notification`
- `message:read`
- `learno:alert`
- `learno:session_complete`
- `learno:session_failed`
- `lesson:approved`
- `xp:earned`

Stats are maintained independently for teacher/admin/guardian/student contexts.

---

## Key User Flows

### Login and role routing

1. User signs in at `/login`.
2. Frontend calls `authApi.login`.
3. Backend returns access token + user role and sets refresh cookie.
4. Frontend routes to role home (`/teacher`, `/student`, `/guardian`, or `/admin`).

### Teacher session + lesson flow

1. Teacher starts/stops sessions from teacher dashboard using `learnoApi`.
2. Backend forwards lifecycle commands to FastAPI.
3. FastAPI webhook results update backend session and lesson state.
4. Socket events trigger dashboard refresh and show latest alerts/results.
5. Teacher reviews and approves AI-generated lesson drafts.

### Student progression flow

1. Student opens available lessons and starts a lesson.
2. Student completes chapters and challenge actions.
3. Backend returns XP, streak, achievements, and engagement/concentration metrics.
4. Realtime/dashboard state updates reflect progress and rewards.

### Student adaptive theme flow

1. Student layout mounts `ThemeProvider`.
2. Provider reads local auth token and calls `/api/neuro/student-condition`.
3. Returned condition (`adhd`, `asd`, `dyslexia`, `dyscalculia`, `anxiety`, `depression`, `default`) is normalized and applied to CSS variables.
4. Dashboard visuals update to the student's support profile without requiring navigation reload.

### Guardian monitoring flow

1. Guardian registers/links children via guardian endpoints.
2. Guardian dashboard fetches children and progress snapshots.
3. Message and notification counts update in realtime/stat refresh cycles.

---

## Local Development

### 1) Prerequisites

- Node.js 20+
- backend service running (`learno-web/backend`)
- optional FastAPI service (`learno-ai`) for teacher live websocket behavior

### 2) Install

```bash
npm install
```

### 3) Configure environment

Create `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
NEXT_PUBLIC_SOCKET_BASE_URL=http://localhost:4000
NEXT_PUBLIC_FASTAPI_WS_BASE_URL=ws://localhost:8000
```

If omitted, code falls back to same localhost defaults.

### 4) Run

```bash
npm run dev
```

Production-style local run:

```bash
npm run build
npm start
```

---

## Troubleshooting

- Redirect loops to login: check backend refresh cookie issuance and browser credential settings.
- Frequent `401` after refresh: confirm backend refresh endpoint and JWT secrets are valid.
- No realtime indicators: verify socket base URL and valid access token in localStorage.
- Teacher live panel not updating: verify `NEXT_PUBLIC_FASTAPI_WS_BASE_URL` and FastAPI availability.
- Missing dashboard data by role: confirm logged-in user role matches backend route restrictions.
- Student theme always stays default: verify `/api/neuro/student-condition` returns the expected condition and the user is logged in as `STUDENT`.

---

## Notes

- This project runs on newer Next.js/React versions; follow repository-specific conventions.
- See `AGENTS.md` for explicit caution about Next.js behavior differences.
- For enterprise deployment, pair this app with hardened backend CORS/cookie origin configuration.
