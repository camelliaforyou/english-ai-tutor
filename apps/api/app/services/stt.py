import io

from fastapi.concurrency import run_in_threadpool
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio

from app.core.config import get_settings

SAMPLE_RATE = 16000

_model: WhisperModel | None = None


class STTError(Exception):
    pass


class InvalidAudioError(STTError):
    pass


class ModelNotLoadedError(STTError):
    pass


def load_whisper_model() -> None:
    """Load the Whisper model once. Call this at application startup."""
    global _model

    settings = get_settings()

    _model = WhisperModel(
        settings.whisper_model,
        device=settings.whisper_device,
        compute_type=settings.whisper_compute_type,
        download_root=settings.whisper_download_root,
    )


def _get_loaded_model() -> WhisperModel:
    if _model is None:
        raise ModelNotLoadedError("The Whisper model is not loaded.")

    return _model


def _transcribe(audio_bytes: bytes) -> str:
    model = _get_loaded_model()
    max_duration = get_settings().max_audio_duration_seconds

    try:
        audio = decode_audio(
            io.BytesIO(audio_bytes),
            sampling_rate=SAMPLE_RATE,
        )
    except Exception as exc:
        raise InvalidAudioError("Unable to decode the audio file.") from exc

    duration = len(audio) / SAMPLE_RATE

    if duration <= 0:
        raise InvalidAudioError("The audio file is empty.")

    if duration > max_duration:
        raise InvalidAudioError(f"Audio must be {max_duration} seconds or shorter.")

    segments, _ = model.transcribe(
        audio,
        language="en",
        beam_size=5,
        vad_filter=True,
        condition_on_previous_text=False,
    )

    return " ".join(segment.text.strip() for segment in segments).strip()


async def transcribe_audio(audio_bytes: bytes) -> str:
    return await run_in_threadpool(_transcribe, audio_bytes)
