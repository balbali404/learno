# Learno

Learno is a smart digital classroom platform built as a multi-service workspace.

## Services

- `learno-web/learn`: main Next.js frontend (teacher, student, guardian, admin dashboards)
- `learno-web/backend`: Express + Prisma API, auth/RBAC, realtime, AI/webhook integration
- `learno-ai`: FastAPI AI pipeline for classroom analysis, lesson generation, and advice
- `learno-iot`: IoT sensor service (kept separate)
- `learno-web/frontend`: legacy static prototype served by backend at `/app`

## System Architecture

```text
Users (Teacher/Student/Guardian/Admin)
                |
                v
      learno-web/learn (Next.js frontend)
                |
                v
      learno-web/backend (REST + Socket.IO)
          |                    |
          |                    +--> Realtime updates
          |
          +--> PostgreSQL (Prisma)
          |
          +--> learno-ai (FastAPI session start/stop)
                  |
                  +--> webhook results to backend
```

## Frontend Features (Main App)

- **Teacher:** dashboard, classes, students, neuro tests, messages, analytics, alerts, lesson history, reports, settings
- **Student:** adaptive dashboard, lessons with chapter progression, focus mode, quizzes, progress analytics, neuro tests, settings
- **Guardian:** children tracking, progress, recommended tools, messages, notifications, settings
- **Admin:** school dashboard, students, teachers, classes, analytics, alerts, reports, session control/monitoring, settings

## Quick Start

1. Configure PostgreSQL and `learno-web/backend/.env`
2. Start backend (`learno-web/backend`)
3. Start AI service (`learno-ai`)
4. Start frontend (`learno-web/learn`)

### Commands

- Backend:
  - `cd learno-web/backend`
  - `npm install`
  - `npm run dev`
- AI:
  - `cd learno-ai`
  - create venv and install requirements
  - `uvicorn api:app --reload --port 8000`
- Frontend:
  - `cd learno-web/learn`
  - `npm install`
  - `npm run dev`

Open:

- Main frontend: `http://localhost:3000`
- Backend health: `http://localhost:4000/api/health`
- Legacy frontend: `http://localhost:4000/app`

## Documentation Index

- `learno-ai/README.md`
- `learno-web/learn/README.md`
- `learno-web/backend/README.md`
- `learno-web/backend/all.md` (backend layers, architecture, security)
- `learno-web/frontend/README.md`
- `RAPPORT_TECHNIQUE.md`
