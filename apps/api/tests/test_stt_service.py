from unittest.mock import MagicMock

import pytest

from app.core.config import get_settings
from app.services import stt
from main import app


def test_load_whisper_model_uses_settings(monkeypatch: pytest.MonkeyPatch) -> None:
    model_class = MagicMock()
    monkeypatch.setattr(stt, "WhisperModel", model_class)
    monkeypatch.setattr(stt, "_model", None)

    stt.load_whisper_model()

    settings = get_settings()
    model_class.assert_called_once_with(
        settings.whisper_model,
        device=settings.whisper_device,
        compute_type=settings.whisper_compute_type,
        download_root=settings.whisper_download_root,
    )
    assert stt._model is model_class.return_value


@pytest.mark.asyncio
async def test_transcribe_requires_loaded_model(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(stt, "_model", None)

    with pytest.raises(stt.ModelNotLoadedError):
        await stt.transcribe_audio(b"audio")


@pytest.mark.asyncio
async def test_transcribe_rejects_audio_over_duration_limit(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    limit = get_settings().max_audio_duration_seconds
    monkeypatch.setattr(stt, "_model", MagicMock())
    monkeypatch.setattr(
        stt,
        "decode_audio",
        lambda *_args, **_kwargs: [0.0] * ((limit + 1) * stt.SAMPLE_RATE),
    )

    with pytest.raises(
        stt.InvalidAudioError,
        match=f"{limit} seconds or shorter",
    ):
        await stt.transcribe_audio(b"audio")


@pytest.mark.asyncio
async def test_lifespan_loads_model_at_startup(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    load = MagicMock()
    monkeypatch.setattr("main.load_whisper_model", load)

    async with app.router.lifespan_context(app):
        load.assert_called_once_with()


@pytest.mark.asyncio
async def test_lifespan_survives_model_load_failure(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    load = MagicMock(side_effect=RuntimeError("download failed"))
    monkeypatch.setattr("main.load_whisper_model", load)

    async with app.router.lifespan_context(app):
        load.assert_called_once_with()
