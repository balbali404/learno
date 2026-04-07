# Learno Legacy Frontend

Legacy single-file dashboard prototype for Learno, implemented in `index.html`.

This UI is served by the backend at:
- `http://localhost:4000/app`

---

## What It Is

`learno-web/frontend/index.html` is a standalone HTML/CSS/JS interface used as a legacy/test dashboard.

It includes:
- login flow against backend auth endpoints
- token refresh handling
- Socket.IO realtime subscriptions
- direct FastAPI teacher websocket connection
- session start/stop controls
- analytics/session/lesson display sections

Because it is a single-file prototype, it does not provide the maintainability of the Next.js app in `learno-web/learn`.

---

## Integration Expectations

The page relies on:
- backend API and Socket.IO (`learno-web/backend`)
- FastAPI service (`learno-ai`) for teacher-session websocket updates

The file contains hardcoded local URLs and development assumptions. For production use, migrate configuration to environment-driven values and a build-based frontend.

---

## Recommended Usage

- Use this frontend for quick local demos and endpoint experimentation.
- Prefer `learno-web/learn` for ongoing product development and role-based dashboard UX.
