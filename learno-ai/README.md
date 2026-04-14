# Learno AI Service

`learno-ai` is the FastAPI service that analyzes classroom session data and generates AI outputs for Learno.

## Main Capabilities

- Session start/stop lifecycle endpoints
- Audio processing and classroom analysis pipeline
- Engagement and stress-related scoring output
- Lesson/advice generation support for backend flows
- Webhook integration back to `learno-web/backend`
- Teacher websocket stream support

## Architecture

```text
FastAPI API Layer
   |- Session control endpoints
   |- Processing pipeline orchestration
   |- Result composition
   |- Webhook sender to backend
   |- Teacher websocket channel

Integrations
   |- Receives session control from backend
   |- Sends completed results and alerts to backend webhook
```

## Typical Flow

1. Backend calls AI `/session/start`.
2. Session audio/video processing runs in AI service.
3. AI service computes analysis and generated outputs.
4. AI service posts webhook payload to backend.
5. Backend persists data and updates frontend dashboards.

## Local Setup

### Prerequisites

- Python 3.11+
- Virtual environment recommended

### Install

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

### Run

```bash
uvicorn api:app --reload --port 8000
```

## Useful Endpoints (high level)

- `POST /session/start`
- `POST /session/stop`
- `GET /health`
- Teacher websocket endpoint used by frontend/backend flows

## Integration Notes

- Backend base integration is in `learno-web/backend/src/modules/learno/*` and admin session controls.
- Ensure webhook secret and URLs are aligned between backend and AI environment configs.
