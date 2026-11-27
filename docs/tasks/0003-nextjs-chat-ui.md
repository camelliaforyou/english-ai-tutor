# Task 0003 — Next.js Chat UI

- Milestone: M2
- Status: Completed
- Priority: High

## Objective

Implement a text-based English conversation UI using Next.js 16,
React 19, TypeScript, and Tailwind CSS.

Connect the UI to the existing FastAPI `/chat` endpoint.

## Scope

### In Scope

- Chat interface
- Message input
- Conversation history
- API integration
- Loading indicator
- Error handling
- New conversation
- Voice recorder component (MediaRecorder API)
- STT transcript integration
- Playwright E2E tests

### Out of Scope

- STT backend (M3)
- TTS
- Streaming
- WebSocket
- Authentication
- Database
- Persistent chat history
- Global state management libraries

## Architecture

Next.js Chat UI
-> API Client
-> FastAPI /chat
-> Ollama qwen3.5:9b

## Design Decisions

- Use React local state for chat history.
- Use a dedicated API client module.
- Keep UI components separate from HTTP logic.
- Use Playwright for browser-level E2E testing.
- Mock API responses in automated frontend tests.
- Keep real Ollama integration as a separate manual test.
- Voice recorder is a separate component integrated into chat input.

## Acceptance Criteria

- [x] Initial chat screen renders.
- [x] User can submit a message.
- [x] Assistant response is displayed.
- [x] Conversation history is preserved.
- [x] Enter submits a message.
- [x] Shift+Enter inserts a newline.
- [x] Empty messages cannot be submitted.
- [x] Loading state is visible.
- [x] API errors are displayed.
- [x] New chat resets the conversation.
- [x] Voice recorder button appears.
- [x] Voice recorder starts/stops recording.
- [x] Transcript is inserted into chat input.
- [x] ESLint passes.
- [x] TypeScript check passes.
- [x] Production build passes.
- [x] Playwright E2E tests pass.
- [ ] Real FastAPI/Ollama integration works.

## Verification

From apps/web:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

## Verification Results (2026-11-27)

- ESLint: Passed
- TypeScript: Passed
- Production build: Passed
- Playwright E2E: 7/7 tests passed

## Definition of Done

- All acceptance criteria verified.
- Tests executed successfully.
- Documentation updated.
- Changes committed to Git.
