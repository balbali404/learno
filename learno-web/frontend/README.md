# Learno Legacy Frontend

`learno-web/frontend` is the legacy static frontend prototype (`index.html`).

This is not the primary production frontend; the main app is `learno-web/learn`.

## What This Legacy Frontend Includes

- Basic login flow against backend auth endpoints
- Local token storage for quick demo/testing
- Session start/stop actions from a simple dashboard UI
- Basic realtime behavior through backend Socket.IO events
- Simple lesson/session display for prototype demonstration

## When to Use It

- Quick local prototype checks
- Very light demo fallback if Next.js frontend is not running
- Manual testing of backend endpoints with minimal UI

## Dependencies

- Backend service (`learno-web/backend`) must be running
- Optional AI service (`learno-ai`) for session-related flows

## Run

No build step is required in this folder.

1. Start backend:

```bash
cd ../backend
npm install
npm run dev
```

2. Open:

- `http://localhost:4000/app`

## Notes

- Endpoints are local-first and hardcoded in the legacy file.
- For full features and maintained UI, use `learno-web/learn`.
