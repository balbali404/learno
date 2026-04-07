# Learno Monorepo

Learno is a Smart Digital Classroom platform composed of three collaborating services.

---

## Services

- `learno-ai`: FastAPI + AI/audio pipeline service for classroom analysis, lesson generation, and teacher advice
- `learno-web/backend`: Express + Prisma API, auth, RBAC, realtime events, and webhook/session bridge
- `learno-web/learn`: Next.js role-based frontend dashboards
- `learno-web/frontend`: legacy single-file prototype dashboard served by backend at `/app`

---

## How They Work Together

```text
Teacher/Student/Guardian/Admin UI (learn)
                |
                v
        learno-web/backend (REST + Socket.IO)
                |
                +---- PostgreSQL (Prisma)
                |
                +---- controls sessions on ----> learno-ai (FastAPI)
                ^
                |
        webhook results + alerts from learno-ai
```

Typical lifecycle:
- Teacher/admin starts a session through backend.
- Backend forwards start to FastAPI.
- FastAPI processes classroom audio and sends webhook events to backend.
- Backend stores results, creates lessons/alerts/notifications, and emits realtime updates.
- Frontends refresh dashboards and display updated state.

---

## Readme Index

- AI service: `learno-ai/README.md`
- Backend service: `learno-web/backend/README.md`
- Learn frontend: `learno-web/learn/README.md`
- Legacy frontend: `learno-web/frontend/README.md`

---

## Quick Start (Local)

Run services in this order:

1. Start PostgreSQL and configure backend `.env`
2. Start backend (`learno-web/backend`)
3. Start AI service (`learno-ai`)
4. Start learn frontend (`learno-web/learn`)

Then open:
- Learn app: `http://localhost:3000`
- Backend health: `http://localhost:4000/api/health`
- Legacy app (optional): `http://localhost:4000/app`

---

## Service Startup Commands

From each service directory:

- `learno-web/backend`
  - `npm install`
  - `npm run dev`
- `learno-ai`
  - create venv + install requirements
  - `uvicorn api:app --reload --port 8000`
- `learno-web/learn`
  - `npm install`
  - `npm run dev`

For detailed setup per service, use the service-level READMEs listed above.
