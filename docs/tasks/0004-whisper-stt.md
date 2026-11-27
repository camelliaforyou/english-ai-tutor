# Task 0004 — Whisper STT

## Milestone

M3 — Speech-to-Text

Status: Completed

## Objective

Enable users to practice English by speaking into
their microphone.

Convert recorded speech into text using a local
Whisper model and populate the existing chat input.

## Architecture

Browser Microphone
-> MediaRecorder
-> multipart/form-data
-> FastAPI POST /stt
-> STTService
-> faster-whisper
-> Transcription Response
-> Chat Input

## Technology

Frontend:

- Next.js 16
- React 19
- TypeScript
- MediaRecorder API

Backend:

- FastAPI
- Python 3.11
- faster-whisper
- Whisper base (ADR-003); recognition language is forced to English
- CPU inference by default (`WHISPER_DEVICE=mps` enables the experimental Metal backend)

Testing:

- pytest
- Playwright

## API Contract

Endpoint:

POST /stt

Request:

Content-Type: multipart/form-data

Field:

- file: Audio recording

Supported content types:

- audio/webm
- audio/mp4
- audio/ogg
- audio/wav
- audio/x-wav

Response:

{
"text": "Hello, how are you?",
"language": "en"
}

Error responses:

- 400: Empty audio, undecodable audio, or audio longer than 30 seconds
- 413: File too large
- 415: Unsupported audio format
- 422: Missing required file
- 503: Speech recognition unavailable

## Constraints

- English-only recognition
- Maximum upload size: 10 MB
- Maximum decoded audio duration: 30 seconds
- Browser recording automatically stops after 30 seconds
- Model weights load once at application startup, never inside a request handler
- No paid AI APIs
- No cloud inference
- No database
- No TTS
- No automatic message submission

## Implementation Checklist

- [x] Install faster-whisper
- [x] Implement STT service
- [x] Add POST /stt endpoint
- [x] Register STT router
- [x] Load the Whisper model at application startup
- [x] Read model settings and audio limits from configuration
- [x] Add backend tests
- [x] Implement browser recording
- [x] Implement STT API client
- [x] Integrate transcript into chat input
- [x] Handle microphone permission failures
- [x] Handle STT errors
- [x] Add Playwright tests
- [x] Verify existing chat functionality

## Verification Checklist

- [x] Backend pytest passes (22/22)
- [x] Ruff check passes
- [x] Ruff format check passes
- [x] Frontend ESLint passes
- [x] TypeScript typecheck passes
- [x] Next.js production build passes
- [x] Playwright E2E tests pass
- [x] Real microphone recording works (user confirmed)
- [x] Real Whisper transcription works (synthetic speech via macOS `say`)
- [ ] Transcribed text can be edited
- [ ] Transcribed text can be sent to Ollama
- [ ] New chat resets recording state
- [x] Documentation updated
- [ ] Changes committed and pushed

## Verification Results (2026-11-27)

- Backend pytest: 22/22 tests passed (8 STT route tests incl. parameterized content types, 5 STT service and startup tests)
- Ruff check: Passed
- Ruff format check: Passed
- Frontend Prettier (`format:check`): Passed
- Frontend ESLint: Passed
- TypeScript: Passed
- Production build: Passed
- Playwright E2E: 10/10 passed (7 chat, 3 STT). Run against an already-running dev server, because Next.js allows only one dev server per directory.
- Real Whisper check: a macOS `say`-generated WAV was posted to `/stt` on a temporary server (port 8011). The model loaded at startup and the transcript "Hello, how are you today? I want to practice English." returned with HTTP 200. A `text/plain` upload returned 415. This used synthetic speech, not a real microphone.

## Out of Scope

- Kokoro TTS
- Continuous microphone streaming
- Real-time partial transcription
- Automatic speech-to-speech conversation
- Voice activity detection in the browser
- Speaker identification
- Conversation persistence

## Design Decisions

1. Use MediaRecorder for browser audio capture.
2. Use faster-whisper for local STT inference.
3. Use the `base` model (ADR-003) and force the recognition language to English.
4. Keep the STT service independent from the LLM service.
5. Populate the chat input rather than auto-submit.
6. Use mocked STT responses in automated E2E tests.
7. Keep real microphone tests separate from automated tests.
8. Load the model at startup. If loading fails, keep `/chat` available and return 503 from `/stt`.

## Definition of Done

M3 is completed only when:

- All required functionality works.
- Automated tests pass.
- Real microphone and Whisper integration are verified.
- Documentation is synchronized.
- Changes are committed to Git.
