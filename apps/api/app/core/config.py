from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen3.5:9b"
    ollama_timeout: float = 120.0

    whisper_model: str = "base"
    # "cpu" is the stable default. "mps" (Apple Metal) is experimental in CTranslate2.
    whisper_device: Literal["cpu", "mps"] = "cpu"
    whisper_compute_type: str = "int8"
    whisper_download_root: str | None = None

    max_audio_size_mb: int = 10
    max_audio_duration_seconds: int = 30
    allowed_audio_types: list[str] = [
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
        "audio/wav",
        "audio/x-wav",
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
