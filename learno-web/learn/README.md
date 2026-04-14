# Learno Learn Frontend

`learno-web/learn` is the main frontend application for Learno.

It is built with Next.js 16 and React 19 and provides role-based dashboards for the full platform.

## Frontend Features

### Authentication and Routing

- Sign in page with role-based redirection
- Guardian registration flow
- Protected dashboard routes by role
- Auto redirect to each role home page

### Teacher Dashboard Features

- Dashboard overview and realtime badges
- My classes and student views
- Neuro tests and assignment analytics
- Session analytics and alerts
- Lesson history and reports
- Messaging and settings pages

### Student Dashboard Features

- Main dashboard with hero, stats, XP, and progress cards
- Lessons list with filters and chapter-level lesson detail
- Full lesson reading mode with chapter lock/unlock and XP progress save
- Neuro tests page and screener runner
- Focus mode page with timer and attention tracker integration
- Quiz and progress pages
- Settings page for profile and notifications

### Guardian Dashboard Features

- Children overview and student progress
- Recommended tools page
- Messages and notifications
- Guardian settings

### Admin Dashboard Features

- School-level dashboard (summary cards, analytics, live environment)
- Students and teachers management pages
- Classes page
- Alerts and reports pages
- Sessions page (start, stop, analyze, details, PDF access)
- Settings page

### Realtime Features

- Socket.IO integration for dashboard updates
- Realtime message and notification counters
- Realtime alert badges
- Live environment updates for admin dashboard

## Architecture (Frontend)

```text
Next.js App Router
  |- /login
  |- /student/*
  |- /teacher/*
  |- /guardian/*
  |- /admin/*

UI Layer (components/dashboard/*)
  |- student
  |- teacher
  |- guardian
  |- admin
  |- shared realtime provider

Data Layer (src/lib/api/*)
  |- authApi
  |- studentApi
  |- teacherApi
  |- guardianApi
  |- adminApi
  |- messagesApi

External services
  |- Backend REST API
  |- Backend Socket.IO
  |- FastAPI websocket (teacher stream)
```

## Local Development

### Prerequisites

- Node.js 20+
- Backend running at `http://localhost:4000`

### Install

```bash
npm install
```

### Environment

Create `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
NEXT_PUBLIC_SOCKET_BASE_URL=http://localhost:4000
NEXT_PUBLIC_FASTAPI_WS_BASE_URL=ws://localhost:8000
```

### Run

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## Notes

- This app is the main frontend for demos and production-style usage.
- Legacy static frontend still exists in `learno-web/frontend` for simple fallback demos.
