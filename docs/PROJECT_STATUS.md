# Project Status

Last Updated: 2026-11-12

## Project Overview

English AI Tutor is a local-first AI English conversation
learning application.

The project runs on a MacBook M3 Pro with 36GB RAM.

All AI inference runs locally without paid AI APIs.

## Current Milestone

M2 — Next.js Chat UI

Status: In Progress

Current Task: docs/tasks/0003-nextjs-chat-ui.md

## Milestone Overview

| Milestone | Description                            | Status      |
| --------- | -------------------------------------- | ----------- |
| M1        | Text Conversation Backend              | Completed   |
| M2        | Next.js Chat UI                        | In Progress |
| M3        | Whisper STT                            | Planned     |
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

## Current Work

### M2 — Next.js Chat UI

Status: In Progress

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
- Playwright installation and configuration
- Playwright E2E tests
- Next.js starter page replacement

Verification:

- Playwright E2E: Passed (user confirmed)
- ESLint: Pending final confirmation
- TypeScript typecheck: Pending final confirmation
- Production build: Pending final confirmation
- Real FastAPI/Ollama integration: Pending final confirmation

## M2 Acceptance Checklist

- [x] Chat interface implemented
- [x] User message input implemented
- [x] Assistant message display implemented
- [x] API client implemented
- [x] Conversation history implemented
- [x] Loading state implemented
- [x] Error handling implemented
- [x] New conversation functionality implemented
- [x] Playwright E2E tests implemented
- [x] Playwright E2E tests passed
- [ ] ESLint verification confirmed
- [ ] TypeScript verification confirmed
- [ ] Production build verification confirmed
- [ ] Real FastAPI/Ollama integration verified
- [ ] M2 documentation reviewed
- [ ] M2 changes committed and pushed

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

### Planned AI Components

- Whisper STT
- Kokoro TTS

## Architecture

Current runtime flow:

User
-> Next.js Chat UI
-> FastAPI /chat
-> Ollama
-> Qwen3.5 9B
-> FastAPI Response
-> Next.js Chat UI

The frontend sends conversation history
with each chat request.

The backend remains stateless.

## Testing Strategy

### Backend

- pytest for API and service tests
- Mock external LLM calls in automated tests
- Ruff for Python linting and formatting

### Frontend

- ESLint for static analysis
- TypeScript for type checking
- Next.js production build
- Playwright for browser-based E2E tests

Playwright tests mock FastAPI responses.

Real Ollama integration is verified separately.

## Important Constraints

- Local-first architecture
- No paid AI APIs
- No unnecessary infrastructure
- No database in M1 or M2
- No persistent conversation storage in M2
- No STT or TTS implementation in M2
- Keep frontend, API, LLM, STT, and TTS modular
- Respect existing AGENTS.md rules

## Next Actions

1. Run frontend lint and typecheck.
2. Verify the Next.js production build.
3. Run the frontend with real FastAPI and Ollama.
4. Review M2 task documentation.
5. Commit and push M2 changes.
6. Evaluate shadcn/ui adoption before M3.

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
