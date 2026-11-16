# Task 0003 — Next.js Chat UI

- Milestone: M2
- Status: In Progress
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
- Playwright E2E tests

### Out of Scope

- STT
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

## Acceptance Criteria

- [ ] Initial chat screen renders.
- [ ] User can submit a message.
- [ ] Assistant response is displayed.
- [ ] Conversation history is preserved.
- [ ] Enter submits a message.
- [ ] Shift+Enter inserts a newline.
- [ ] Empty messages cannot be submitted.
- [ ] Loading state is visible.
- [ ] API errors are displayed.
- [ ] New chat resets the conversation.
- [ ] ESLint passes.
- [ ] TypeScript check passes.
- [ ] Production build passes.
- [ ] Playwright E2E tests pass.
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

## Definition of Done

- All acceptance criteria verified.
- Tests executed successfully.
- Documentation updated.
- Changes committed to Git.
