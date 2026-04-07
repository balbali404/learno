# Learno Legacy Frontend

`learno-web/frontend` is a legacy single-file dashboard prototype implemented in `index.html`.

It is mainly useful for:
- quick local demos
- direct backend endpoint testing
- validating FastAPI teacher websocket auto-start/auto-stop behavior

Primary app for production-style development remains `learno-web/learn`.

---

## Features

Based on the current `index.html` implementation, this frontend includes:

- login/logout with backend auth endpoints
- local token persistence (`learno_token`, `learno_user`)
- automatic refresh-token polling (`/auth/refresh-token`)
- Socket.IO connection to backend with live connection badge
- realtime Learno event feed (`learno:alert`, `learno:session_complete`, `learno:session_failed`)
- FastAPI teacher websocket integration (`/ws/teacher/{teacherId}`)
- auto-start and auto-stop session countdown modals
- manual session start/stop from timetable cards
- active session status card and processing progression indicators
- sessions list with status, duration, engagement, and alert count
- analytics view for completed sessions (engagement, talk ratio, silence, alerts)
- lessons tab with:
  - draft vs approved filtering
  - quick approval actions
  - detailed lesson modal
  - lesson PDF viewing via authenticated fetch
  - lesson JSON export

---

## Architecture and Dependencies

This folder has no build pipeline; the app is a static HTML page with inline JS/CSS.

Runtime dependencies:
- backend API + Socket.IO (`http://localhost:4000/api`, `http://localhost:4000` by default)
- FastAPI websocket (`ws://localhost:8000` by default)

External browser dependency:
- Socket.IO client loaded from CDN in `index.html`

---

## Installation

No package installation is required for this frontend itself.

You only need to install and run dependent services:

1. Backend service (`learno-web/backend`)
2. FastAPI service (`learno-ai`) for AI websocket features

Backend install + dev run:

```bash
cd ../backend
npm install
npm run dev
```

Optional modern frontend install + dev run (`learno-web/learn`):

```bash
cd ../learn
npm install
npm run dev
```

Note: this legacy `frontend` folder itself has no `package.json`, so `npm run dev` is executed in `backend` (and optionally `learn`), not in `frontend`.

---

## How to Run

Recommended run order:

1. In `learno-web/backend`: `npm install` then `npm run dev`
2. In `learno-ai`: install Python deps then run `uvicorn api:app --reload --port 8000`
3. Open legacy UI via backend static route:
   - `http://localhost:4000/app`

Alternative static serving is possible, but backend route is preferred because API and cookie assumptions are local-first.

---

## Configuration

Current hardcoded constants in `index.html`:
- `API = "http://localhost:4000/api"`
- `FASTAPI_WS = "ws://localhost:8000"`
- Socket.IO host: `http://localhost:4000`

If your ports/hosts differ, update these values in `learno-web/frontend/index.html`.

---

## Authentication Flow

- Login calls `POST /api/auth/login`
- Access token stored in localStorage and attached as Bearer token
- Refresh attempts run periodically against `POST /api/auth/refresh-token` with credentials
- Logout clears local storage and disconnects sockets

Note: the login UI includes a role dropdown, but backend role is inferred from account data during login.

---

## Session and AI Flow

- Timetable tab loads teacher timetable from backend
- Manual start calls `POST /api/learno/sessions/start`
- Manual stop calls `POST /api/learno/sessions/stop`
- FastAPI websocket channel publishes auto-start/auto-stop lifecycle messages
- Backend Socket.IO emits final processing and alert events
- Analytics tab renders completed session metrics and recommendations

---

## Troubleshooting

- Cannot sign in: confirm backend is running on port `4000` and credentials are valid.
- Session expires quickly: verify backend refresh cookie is set and sent by browser.
- Realtime disconnected: verify Socket.IO endpoint at `http://localhost:4000`.
- Auto-start/stop not working: verify FastAPI websocket endpoint at `ws://localhost:8000/ws/teacher/{id}`.
- PDF view fails: ensure lesson has a valid `pdfPath` and file exists on backend host.

---

## Limitations

- single-file architecture (harder to maintain/test)
- hardcoded local endpoints and assumptions
- no typed API layer or environment management
- not aligned with current scalable frontend architecture

For long-term product work, use `learno-web/learn`.
