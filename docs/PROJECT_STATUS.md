# Project Status

Last Updated: 2026-11-27

## Project Overview

English AI Tutor is a local-first AI English conversation
learning application.

The project runs on a MacBook M3 Pro with 36GB RAM.

All AI inference runs locally without paid AI APIs.

## Current Milestone

M3 — Whisper STT

Status: Completed

Current Task: docs/tasks/0004-whisper-stt.md

## Milestone Overview

| Milestone | Description                            | Status      |
| --------- | -------------------------------------- | ----------- |
| M1        | Text Conversation Backend              | Completed   |
| M2        | Next.js Chat UI                        | Completed   |
| M3        | Whisper STT                            | Completed   |
| M4        | Kokoro TTS                             | Planned     |
| M5        | Voice Conversation Pipeline            | Planned     |
| M6        | Streaming and Performance Optimization | Planned     |

## Completed Milestones

### M1 — Text Conversation Backend

Status: Completed

Implemented:

- FastAPI application initialization
- Health check endpoint
- Chat endpoint
- Ollama integration
- Qwen3.5 9B integration
- System prompt for English conversation tutoring
- Conversation history support
- Request and response validation
- LLM error handling
- Pytest test suite
- Pre-commit configuration
- GitHub repository integration

Verification:

- Pytest: Passed (user confirmed)
- GitHub push: Completed (user confirmed)

Note:

Exact test counts and historical Ruff results
are not recorded here.

### M2 — Next.js Chat UI

Status: Completed

Implemented:

- Next.js 16 chat interface
- React 19 client-side state management
- TypeScript chat types
- API client for FastAPI
- User and assistant message components
- Message input component
- Conversation history management
- Loading indicator
- Error handling
- New conversation functionality
- Voice recorder component (MediaRecorder API)
- STT API client integration
- Transcript insertion into chat input
- Playwright installation and configuration
- Playwright E2E tests (chat + STT)
- Next.js starter page replacement

Verification:

- ESLint: Passed
- TypeScript typecheck: Passed
- Production build: Passed
- Playwright E2E: 7/7 chat tests passed
- Real FastAPI/Ollama integration: Not yet verified (separate manual test)

### M3 — Whisper STT

Status: Completed

Implemented:

- faster-whisper integration (CTranslate2 backend, `base` model, int8, `device=cpu` by default, `mps` optional)
- Model loaded once at application startup (FastAPI lifespan); `/stt` returns 503 if loading failed, `/chat` stays available
- `/stt` endpoint accepting multipart audio uploads
- Audio validation: content type, size (10 MB), decoded duration (30s)
- Supported content types: `audio/webm`, `audio/mp4`, `audio/ogg`, `audio/wav`, `audio/x-wav`
- In-memory audio decoding (no temp files)
- VAD filter enabled to reduce hallucination
- Model, device, compute type, upload size, duration limit and allowed content types are read from `config.py` (environment-overridable)
- Pytest suite with mocked model (5 route tests, 5 service and startup tests)
- Browser audio recording via MediaRecorder
- Supported MIME type detection (webm, mp4, ogg)
- 30-second auto-stop recording limit
- Microphone permission handling
- STT API client (`transcribeAudio`)
- Transcript population in chat input
- Recording/transcribing UI states
- Error handling for mic access and STT failures

Verification (2026-11-27):

- Backend pytest: 22/22 passed (8 STT route tests incl. parameterized content types, 5 STT service and startup tests)
- Ruff check and format check: Passed
- Frontend Prettier, ESLint, TypeScript: Passed
- Frontend production build: Passed
- Playwright E2E: 10/10 passed (7 chat, 3 STT), run against an already-running dev server
- Real Whisper check: macOS `say`-generated WAV posted to `/stt` on a temporary server (port 8011). The model loaded at startup and the transcript matched the spoken sentence (HTTP 200). A `text/plain` upload returned 415. This used synthetic speech, not a real microphone.
- Real microphone recording in the browser: Passed (user confirmed, 2026-11-27)
- Real WebM/Opus upload with `Content-Type: audio/webm;codecs=opus`: transcribed by real Whisper on a temporary server (HTTP 200) after the 415 fix. Generated with ffmpeg, not a live microphone.
- Transcript edit/send to Ollama from the browser: Not yet verified (manual test)

### M3 Notes

- `device="auto"` resolves to CPU on this Mac, not Metal. ADR-003 was amended on 2026-11-27 to correct this.
- Device policy: CPU is the default. `WHISPER_DEVICE=mps` enables the experimental Metal backend. Measured on the same WAV (warm average): CPU 0.56 s, MPS 0.29-0.30 s, same transcript. The gain is about 0.26 s per utterance.
- Browser recordings arrive with codec parameters (for example `audio/webm;codecs=opus`). The first version compared the full string and returned 415 on real microphone use. The route now compares only the base media type, case-insensitively. Found during UI testing and covered by tests.
- `npm run test:e2e` starts its own dev server on port 3001. It fails with "Another next dev server is already running" while `npm run dev` is running in `apps/web`, because Next.js allows one dev server per directory.

## M2 Acceptance Checklist

- [x] Chat interface implemented
- [x] User message input implemented
- [x] Assistant message display implemented
- [x] API client implemented
- [x] Conversation history implemented
- [x] Loading state implemented
- [x] Error handling implemented
- [x] New conversation functionality implemented
- [x] Voice recorder component implemented
- [x] STT transcript integration implemented
- [x] Playwright E2E tests implemented
- [x] Playwright E2E tests passed
- [x] ESLint verification confirmed
- [x] TypeScript verification confirmed
- [x] Production build verification confirmed
- [ ] Real FastAPI/Ollama integration verified
- [x] M2 documentation reviewed
- [ ] M2 changes committed and pushed

## M3 Acceptance Checklist

- [x] STT service module created
- [x] STT schemas created
- [x] /stt endpoint implemented
- [x] Configuration updated
- [x] faster-whisper dependency added
- [x] Model loads at startup (FastAPI lifespan, per ADR-003)
- [x] Audio file validation implemented
- [x] No temp files (audio decoded in memory)
- [x] Pytest tests pass (22/22)
- [x] Ruff check passes
- [x] Ruff format passes
- [x] Manual test with real audio works
- [x] Voice recorder component created
- [x] STT API client created
- [x] Transcript integration into chat input
- [x] Microphone permission handling
- [x] Recording timer (30s auto-stop)
- [x] Frontend ESLint passes
- [x] Frontend TypeScript passes
- [x] Frontend production build passes
- [x] Playwright E2E tests pass
- [x] Real microphone recording works (user confirmed)
- [x] Real Whisper transcription works (synthetic speech via macOS `say`)
- [ ] Transcribed text can be edited
- [ ] Transcribed text can be sent to Ollama
- [ ] New chat resets recording state
- [x] M3 documentation reviewed
- [ ] M3 changes committed and pushed (local commit `5ae6e6e` exists; the 415 content-type fix and this status update are not yet committed; not pushed)

## Current Technology Stack

### Frontend

- Next.js 16.4.6
- React 19.3.0
- TypeScript
- Tailwind CSS 4
- Playwright

### Backend

- FastAPI
- Python 3.11
- uv
- Pydantic
- httpx
- pytest
- Ruff

### Local AI

- Ollama
- qwen3.5:9b
- faster-whisper (`base`, int8)

### Planned AI Components

- Kokoro TTS

## Architecture

Current runtime flow (text):

User
-> Next.js Chat UI
-> FastAPI /chat
-> Ollama
-> Qwen3.5 9B
-> FastAPI Response
-> Next.js Chat UI

Planned voice flow:

User
-> Next.js Voice Recorder
-> FastAPI /stt
-> faster-whisper
-> Transcript
-> Chat Input (user edits/sends)
-> FastAPI /chat
-> Ollama
-> Qwen3.5 9B
-> FastAPI Response
-> Next.js Chat UI
-> (Future) TTS

The frontend sends conversation history
with each chat request.

The backend remains stateless.

## Testing Strategy

### Backend

- pytest for API and service tests
- Mock external LLM calls in automated tests
- Mock faster-whisper in automated tests
- Ruff for Python linting and formatting

### Frontend

- ESLint for static analysis
- TypeScript for type checking
- Next.js production build
- Playwright for browser-based E2E tests

Playwright tests mock FastAPI responses.

Real Ollama/Whisper integration is verified separately.

## Important Constraints

- Local-first architecture
- No paid AI APIs
- No unnecessary infrastructure
- No database in M1, M2, or M3
- No persistent conversation storage
- Keep frontend, API, LLM, STT, and TTS modular
- Respect existing AGENTS.md rules

## Next Actions

1. Commit the 415 content-type fix, its tests, and this status update.
2. Verify in the browser: edit the transcript, send it to Ollama, and confirm New chat resets the recording state.
3. Run frontend with real FastAPI and Ollama for integration test.
4. Push M2/M3 commits.
5. Begin M4 (Kokoro TTS) planning.

## Verification Commands

Backend:

    cd apps/api
    uv run pytest -v
    uv run ruff check .
    uv run ruff format --check .

Frontend:

    cd apps/web
    npm run format:check
    npm run lint
    npm run typecheck
    npm run build
    npm run test:e2e

## Documentation Rules

- Update this file when milestone status changes.
- Record actual verification results.
- Do not mark unverified work as completed.
- Keep task documents synchronized with this file.
- Record important architecture decisions in DECISIONS.md.
- Prefer actual source code and Git history over chat memory.
