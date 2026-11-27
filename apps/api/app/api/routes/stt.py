from typing import Annotated

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.config import get_settings
from app.schemas.stt import STTResponse
from app.services.stt import InvalidAudioError, transcribe_audio

router = APIRouter(prefix="/stt", tags=["stt"])


def _base_media_type(content_type: str | None) -> str:
    # Browsers send e.g. "audio/webm;codecs=opus". Compare only the base type.
    return (content_type or "").split(";", 1)[0].strip().lower()


@router.post("", response_model=STTResponse)
async def transcribe(file: Annotated[UploadFile, File()]) -> STTResponse:
    settings = get_settings()
    max_file_size = settings.max_audio_size_mb * 1024 * 1024

    if _base_media_type(file.content_type) not in settings.allowed_audio_types:
        raise HTTPException(
            status_code=415,
            detail="Unsupported audio format.",
        )

    # 파일 전체를 무제한으로 읽지 않도록 제한한다.
    content = await file.read(max_file_size + 1)

    if len(content) > max_file_size:
        raise HTTPException(
            status_code=413,
            detail="Audio file is too large.",
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Audio file is empty.",
        )

    try:
        text = await transcribe_audio(content)
    except InvalidAudioError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Speech recognition is unavailable.",
        ) from exc

    return STTResponse(text=text, language="en")
