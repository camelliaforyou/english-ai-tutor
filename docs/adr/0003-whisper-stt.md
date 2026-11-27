# ADR-003: Use faster-whisper for Local STT

- Date: 2026-11-19
- Status: Accepted
- Milestone: M3

## Context

The project requires local Speech-to-Text (STT) for the voice conversation pipeline. The development machine is an Apple Silicon MacBook M3 Pro with 36 GB unified memory.

## Decision

Use `faster-whisper` (CTranslate2 implementation of Whisper) with the `base` model as the default STT engine.

## Rationale

- `faster-whisper` provides ~4x speedup over original Whisper via CTranslate2 quantization
- Runs locally without cloud API dependencies
- Supports Apple Silicon Metal acceleration via `device="auto"`
- `int8` compute type balances memory efficiency and accuracy
- Model sizes available: `tiny`, `base`, `small`, `medium`, `large-v3`
- `base` model (~74 MB) offers good speed/accuracy tradeoff for conversational English
- MIT license, no usage restrictions

## Configuration

```python
whisper_model: str = "base"
whisper_device: str = "auto"          # Metal on Apple Silicon, CPU fallback
whisper_compute_type: str = "int8"    # Quantized for memory efficiency
whisper_download_root: str | None = None  # Default cache location
```

## Consequences

- No paid STT API required
- First request incurs model download (~74 MB) and load latency
- Subsequent requests are fast with model kept in memory
- Accuracy depends on audio quality, accent, and background noise
- VAD filter enabled by default to reduce hallucination on silence

## Alternatives Considered

| Option | Pros | Cons |
|--------|------|------|
| openai-whisper (original) | Reference implementation | 4x slower, higher memory |
| whisper.cpp | Very fast, C++ | Python bindings less mature |
| Vosk | Offline, small models | Lower accuracy for English |
| Cloud STT (Google, AWS, Azure) | High accuracy | Violates local-first, requires API keys |

## Constraints

- Do not load model weights inside request handler (load at startup)
- Keep audio files temporary, delete after transcription
- Validate upload type, size, and duration before processing
- Never log raw audio or full transcripts by default

## Amendment (2026-11-27)

The original Rationale and Configuration above contained two errors. They are corrected here instead of rewriting the accepted decision.

- `device="auto"` does not select Metal. CTranslate2 4.9.0 resolves `auto` to CPU on Apple Silicon. The Metal (MPS) backend is available only by explicit `device="mps"` and is marked experimental by CTranslate2.
- The default device is now `cpu`, set in `app/core/config.py` (`whisper_device`). It can be changed to `mps` with the `WHISPER_DEVICE` environment variable.

Measured on the development Mac (`base`, one ~7 s English WAV, warm average of 3 runs): CPU/int8 0.56 s, MPS 0.29-0.30 s, with identical transcripts. Requesting `int8` on MPS makes CTranslate2 use `float16` instead.

Decision: keep CPU as the default because MPS is experimental and the gain (~0.26 s per utterance) is small next to LLM latency. MPS stays opt-in.
