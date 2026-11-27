# Testing Guide

## Prerequisites
- Ollama running with `qwen3.5:9b` model
- Python 3.11+ with `uv`
- Node.js 20+ with `npm`

---

## Backend (FastAPI)

### Start the server
```bash
cd apps/api
uv run uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Whisper settings come from `.env` (see `apps/api/.env.example`). The default device is `cpu`. Set `WHISPER_DEVICE=mps` to try the experimental Metal backend.

The Whisper model loads at startup. The first run downloads it, which needs internet access once. If loading fails, `/chat` keeps working and `/stt` returns 503.

### Run tests
```bash
cd apps/api
uv run pytest -v                    # All tests
uv run pytest tests/test_stt.py -v  # STT only
uv run ruff check .                 # Lint
uv run ruff format --check .        # Format
```

### Manual STT test
```bash
# With a real WAV file
curl -X POST http://localhost:8000/stt \
  -F "file=@test_audio.wav;type=audio/wav" \
  -H "Accept: application/json"

# Response example:
# {"text":"hello world","language":"en"}
```

---

## Frontend (Next.js)

### Start dev server
```bash
cd apps/web
npm run dev
```
Opens at http://localhost:3000

### Run tests
```bash
cd apps/web
npm run test:e2e        # Playwright E2E
npm run lint            # ESLint
npm run format:check    # Prettier
npx tsc --noEmit        # TypeScript
```

### Manual STT test in browser
1. Open http://localhost:3000
2. Click **Start recording** (microphone button)
3. Speak in English (recording stops automatically after 30 seconds)
4. Click **Stop recording**
5. The transcript is placed in the message input. Review it and press **Send** yourself; it is not sent automatically.

---

## Full Integration Test

### 1. Start Ollama
```bash
ollama serve
# In another terminal:
ollama pull qwen3.5:9b
```

### 2. Start FastAPI
```bash
cd apps/api
uv run uvicorn main:app --host 127.0.0.1 --port 8000
```

### 3. Start Next.js
```bash
cd apps/web
npm run dev
```

### 4. Test flow
1. Open http://localhost:3000
2. Type a message → verify text chat works
3. Click microphone → speak → stop → verify STT transcript appears
4. Verify AI response comes back

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `getUserMedia` denied | Allow microphone in browser settings |
| STT returns empty transcript | Speak louder/closer, check audio input |
| "LLM service unavailable" | Ensure Ollama is running with `qwen3.5:9b` |
| CORS errors | FastAPI allows `http://localhost:3000` by default |
| `test:e2e` fails with "Another next dev server is already running" | Next.js allows one dev server per directory. Stop `npm run dev` in `apps/web`, then run `npm run test:e2e` again |
| `/stt` returns 503 right after start | The Whisper model failed to load at startup (check the server log, e.g. first-run download without internet). Fix it and restart the server |

---

## Test Audio Generation
```bash
# Create a test WAV file (sine wave)
python3 -c "
import wave, struct, math
sr=16000; dur=3; freq=440; amp=0.3
with wave.open('test.wav','w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    for i in range(int(sr*dur)):
        w.writeframes(struct.pack('<h', int(amp*32767*math.sin(2*math.pi*freq*i/sr))))
"
```
Then test with: `curl -X POST http://localhost:8000/stt -F "file=@test.wav;type=audio/wav"`
