# Learno AI Service

The `learno-ai` service analyzes classroom audio and transforms it into actionable outputs for teachers and students.

It provides:
- classroom speaker analysis (teacher vs students)
- engagement and silence metrics
- teacher-only transcription
- AI-generated lesson content for students
- AI-generated coaching advice for teachers
- FastAPI APIs and WebSocket streams for real-time integrations

---

## Executive Summary (For Non-Technical Readers)

Learno AI listens to a lesson recording and answers practical questions such as:
- Did the teacher talk too much compared to students?
- Were there long silent periods?
- How engaging was this lesson?
- What lesson summary can students study from?
- What coaching advice can the teacher use next time?

The system outputs both numbers (ratios, scores, alerts) and human-friendly content (PDFs and structured lesson JSON).

---

## Architecture

```mermaid
flowchart LR
  A[Audio Input\nLocal mic / Upload / Raspberry Pi] --> B[FastAPI API Layer]
  B --> C[Diarization Pipeline\npyannote]
  C --> D[Teacher ID + Role Mapping]
  D --> E[Advanced Metrics\nEngagement / Silence / Turn-taking]
  E --> F[Teacher-only Audio Extraction]
  F --> G[Transcription\nFaster-Whisper]
  G --> H[Gemini Generation\nLesson JSON+PDF / Advice]
  H --> I[Session Result JSON]
  I --> J[Webhook to Backend\nLearno Web]
  B <--> K[WebSocket Clients\nTeacher Dashboard]
```

---

## Main Capabilities

1. **Session processing pipeline** (`diarization/session.py`)
   - audio normalization to 16k mono
   - speaker diarization
   - teacher identification from intro segment
   - talk ratio and silence analysis
   - advanced engagement metrics

2. **Teacher transcription** (`transcription/transcribe.py`)
   - Faster-Whisper model loading and caching
   - optional GPU path
   - language detection and dialect hints
   - question density and repetition metadata

3. **AI content generation** (`gemini/*`)
   - student lesson PDF
   - student lesson JSON with chapters/xp
   - teacher advice text/PDF

4. **FastAPI integration layer** (`api.py`)
   - session lifecycle endpoints (`start`, `stop`, uploads)
   - real-time status and alerts over WebSocket
   - webhook push to `learno-web/backend`

5. **Optional utilities**
   - microphone test script (`test_mic.py`)
   - local recording helper (`tools/recording.py`)
   - plotting helpers (`plotting/charts.py`)

---

## Folder Structure

```text
learno-ai/
  api.py                     FastAPI service and realtime session orchestration
  main.py                    CLI entrypoint for offline processing
  test_mic.py                End-to-end local microphone test client
  diarization/               Speaker diarization and analytics pipeline
  transcription/             Whisper transcription and transcript PDF
  vision/                    YOLO video analysis helpers (mymodel6.pt)
  gemini/                    Lesson/advice generation (JSON + PDF)
  plotting/                  Optional analytics chart generation
  tools/                     Recording helpers
  utils/                     Audio conversion/loading helpers
  video_test_inputs/         Put local test videos here for `/video/test/{session_id}`
  requirements.txt
```

---

## API Endpoints

Base URL (default): `http://localhost:8000`

### Health and service

| Method | Path | Description |
|---|---|---|
| GET | `/` | Basic service identity |
| GET | `/health` | Model readiness and health state |
| GET | `/files/{file_path:path}` | Serve generated PDF/JSON/audio files |

### Session control

| Method | Path | Description |
|---|---|---|
| POST | `/session/start` | Start session recording state (used by backend) |
| POST | `/session/stop` | Stop recording and trigger processing |
| GET | `/session/{session_id}` | Full session state + result + alerts |
| GET | `/session/{session_id}/alerts` | Session alerts only |
| GET | `/session/{session_id}/result` | Final result payload |
| GET | `/sessions` | List in-memory active/completed sessions |

Prototype mode note:
- If you do not use Raspberry Pi, place one or more videos in `video_test_inputs/`.
- `POST /session/start` can include optional `test_video_filename`.
- On `POST /session/stop`, the backend analyzes mic audio + selected test video in parallel and sends one combined `processing_complete` payload.

### Audio upload

| Method | Path | Description |
|---|---|---|
| POST | `/upload/{session_id}` | Upload pre-recorded audio for testing |
| POST | `/recording/upload/{session_id}` | Upload recording from Raspberry Pi flow |

### Video upload + parallel analysis

| Method | Path | Description |
|---|---|---|
| POST | `/video/upload/{session_id}` | Upload a video and run audio + YOLO vision analysis in parallel |
| POST | `/video/test/{session_id}` | Analyze a video already placed in `video_test_inputs/` (send `filename` in form-data) |
| GET | `/video/test/files` | List available files in `video_test_inputs/` |

### WebSocket

| Path | Description |
|---|---|
| `/ws/{session_id}` | Session-level realtime progress and alerts |
| `/ws/teacher/{teacher_id}` | Teacher-level auto-start/auto-stop notifications |

---

## Setup

### Prerequisites

- Python 3.13 (recommended)
- `ffmpeg` available in PATH
- Optional GPU for faster transcription
- Hugging Face access token (for pyannote models)
- Gemini API key
- `uvicorn` installed globally
- Faster-Whisper model `large-v3-turbo` (downloaded automatically on first run)

## Installation Guide

#### 1. Install Python 3.13

Download and install Python 3.13 from [python.org](https://www.python.org/downloads/) or use a version manager like `pyenv` (Windows: `py` or `pyenv-win`).

#### 2. Install FFmpeg (Windows)

Install FFmpeg using winget:

```powershell
winget install ffmpeg
```

After installation, verify it's available in PATH:

```powershell
ffmpeg -version
```

#### 3. Install Uvicorn Globally

```bash
pip install "uvicorn[standard]"
```

Or upgrade:

```bash
pip install --upgrade "uvicorn[standard]"
```

#### 4. Install All Dependencies

```bash
python -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install "uvicorn[standard]"
```

#### 5. Model Warmup (Optional but Recommended)

Preload the Faster-Whisper model to reduce first request latency:

```bash
python -c "from transcription.transcribe import preload_whisper_model; preload_whisper_model('large-v3-turbo')"
```

### Configure tokens and integration values

Current code expects these values:
- `HF_TOKEN` for diarization/embeddings
- `GEMINI_API_KEY` for generation
- optional backend webhook values in `api.py`:
  - `EXPRESS_WEBHOOK_URL`
  - `EXPRESS_WEBHOOK_KEY`

Recommended (production): move all secrets to environment variables and remove hardcoded tokens from source files.

---

## How to Run

### FastAPI service mode (recommended for full integration)

```bash
uvicorn api:app --reload --port 8000
```

Useful flags:
- `--language en|fr|ar`
- `--no-lesson`
- `--no-advice`
- `--output-dir <folder>`

## Microphone test flow

```bash
python test_mic.py
```

This script records from the local microphone, uploads to FastAPI, and polls until processing is complete.

---

## Outputs

All artifacts are grouped per session in:
- `results/<session_id>_<subject_title>/`

Typical generated files:
- `<audio>_learno_session.json`
- `<audio>_teacher_recap.wav`
- `<video>_Vision.json`
- `<video>_Vision_annotated.mp4`
- `<session_id>_combined_result.json`
- `*_Lesson.pdf`
- `*_Lesson.json`
- `*_Advice.pdf`

Important result fields include:
- talk metrics: `teacherRatio`, `studentRatio`, `teacherMinutes`, `studentMinutes`
- engagement: `engagementScore`, `engagementBand`
- silence: `silenceCount`, `longestSilenceSec`, `totalSilenceSec`
- content: `transcriptText`, `lessonPdfPath`, `lessonJsonPath`, `advicePdfPath`
- video vision: `visionSummary`, `visionAnalysis`, `visionJsonPath`, `visionAnnotatedVideoPath`
- structured student lesson: `lessonData`

---

## Module and Function Map

### Core orchestration
- `main.py`: `main`, `process_audio_cli`, `launch_streamlit`
- `api.py`:
  - recorder class: `LocalBackgroundRecorder`
  - processing entry: `process_audio_background`
  - alerts/webhook: `add_alert`, `send_to_express_webhook`
  - scheduling helpers: `check_upcoming_session`, `auto_start_countdown`, `auto_stop_session`

### Diarization package (`diarization/`)
- `pipeline.py`: model preload and cache
- `diarization.py`: `run_diarization`, `iter_segments`
- `embeddings.py`: `extract_embedding`, `compute_cluster_embeddings`
- `teacher_id.py`: `identify_teacher`, `map_speakers_to_roles`, `compute_rich_segments`
- `metrics.py`: talk ratios, silence detection, advanced engagement metrics
- `session.py`: `process_session` end-to-end pipeline

### Transcription package (`transcription/`)
- `transcribe.py`: `get_whisper_model`, `preload_whisper_model`, `transcribe_teacher_audio`
- `transcript_pdf.py`: `save_teacher_transcript_pdf`

### Gemini package (`gemini/`)
- `prompts.py`: prompt construction
- `lesson_pdf.py`: Gemini call + lesson PDF builder
- `lesson_json.py`: robust JSON extraction and lesson chapter generation
- `advice_pdf.py`: advice text extraction + advice PDF builder

## Utilities
- `tools/recording.py`: `record_local`
- `utils/audio.py`: conversion/loading helpers
- `plotting/charts.py`: analytics plotting functions

---

### Known Limitations and Notes

- Session store in `api.py` is in-memory; restart clears active session state.
- `main.py --streamlit` references `app.py`; verify/create that file before using this mode.
- Some configuration values are currently hardcoded in source files; move them to env for production readiness.
- `GET /timetable/current` currently returns mock data.

---

## Troubleshooting

- If PyAudio install fails on Windows, use `sounddevice` fallback or install Visual C++ build tools.
- If diarization fails on very short clips, use at least a few seconds of audio.
- If health endpoint stays `warming_up`, allow first model preload to finish.
- If webhook integration fails, verify backend URL, secret, and backend server availability.
