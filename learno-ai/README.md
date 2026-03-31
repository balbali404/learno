# Learno AI – Quickstart

Microphone/recording analysis pipeline with FastAPI, pyannote diarization, Whisper transcription, and Gemini PDF generation.

## Prerequisites
- Python 3.10+ and `pip`; `ffmpeg` available on PATH.
- PyAudio for local mic capture (Windows may need prebuilt wheel: `python -m pip install --find-links https://www.lfd.uci.edu/~gohlke/pythonlibs/ pyaudio` or install VS C++ build tools).
- Hugging Face token for pyannote: set `HF_TOKEN` (required).
- Gemini API key: set `GEMINI_API_KEY` (use your own key; defaults in `gemini/config.py` are placeholders).
- Optional webhook config in `api.py`: `EXPRESS_WEBHOOK_URL`, `EXPRESS_WEBHOOK_KEY`.

## Setup
```bash
python -m venv .venv
.venv\Scripts\activate         # Windows
python -m pip install --upgrade pip
pip install -r requirements.txt
set HF_TOKEN=your_hf_token
set GEMINI_API_KEY=your_gemini_key
# optionally set EXPRESS_WEBHOOK_URL/KEY in api.py or via env before launch
```

## Run the FastAPI backend
```bash
uvicorn api:app --reload --port 8000
```
- Health check: `GET http://localhost:8000/health`.
- Upload prerecorded audio: `POST /upload/{session_id}` with form file `file`.
- Pi-style upload endpoint: `POST /recording/upload/{session_id}`.
- Poll status/result: `GET /session/{session_id}` (includes `session`, `result`, `alerts`).

## CLI processing (no server required)
```bash
python main.py <audio.wav> --whisper base --intro 60
# add --no-lesson / --no-advice to skip PDFs
```
Outputs: `_learno_session.json` alongside audio, plus `learno_lesson.pdf` and `learno_advice.pdf` when enabled.

## Streamlit demo
```bash
python main.py --streamlit
```
Launches `app.py` via Streamlit.

## Microphone test flow
```bash
python test_mic.py
```
- Select duration, record via default input (PyAudio), saves `test_recording_*.wav`.
- Uploads to FastAPI `/upload/{session_id}` and polls `/session/{session_id}` until complete.
- Ensure the FastAPI server is already running.

## Models and downloads
- Pyannote diarization: uses `pyannote/speaker-diarization-3.1` (needs `HF_TOKEN`).
- Speaker embeddings: `pyannote/embedding` (same token).
- Whisper transcription: downloads specified model size on first use (`tiny`/`base`/`small`/`medium`/`large`).
- Gemini text-to-PDF: uses `GEMINI_MODEL` in `gemini/config.py` (default `gemini-2.5-flash`).

## Outputs and JSON shape
- Diarization JSON: `<audio>_learno_session.json` (teacher/student ratios, segments, silence, alert flags, advanced metrics).
- Session result API payload includes:
  - `teacherRatio`, `studentRatio`, `teacherMinutes`, `studentMinutes`
  - `engagementScore`/`engagementBand`
  - `silenceCount`, `longestSilenceSec`, `totalSilenceSec`
  - `transcriptText`, `lessonPdfPath`, `advicePdfPath`
  - `alerts` array with severities/messages

## Troubleshooting
- PyAudio build errors on Windows: use prebuilt wheel link above or install “Desktop development with C++” build tools.
- “Kernel size can’t be greater than input size”: ensure `diarization` uses latest code (we pad tiny segments); re-run after pulling changes.
- Missing token errors: confirm `HF_TOKEN`/`GEMINI_API_KEY` are set in the shell before running.
