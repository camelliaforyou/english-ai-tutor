from unittest.mock import AsyncMock

import pytest
from httpx import ASGITransport, AsyncClient

from main import app


@pytest.fixture
async def client():
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as test_client:
        yield test_client


@pytest.mark.asyncio
async def test_stt_success(client, monkeypatch):
    mock = AsyncMock(return_value="Hello, how are you?")

    monkeypatch.setattr(
        "app.api.routes.stt.transcribe_audio",
        mock,
    )

    response = await client.post(
        "/stt",
        files={"file": ("voice.webm", b"fake-audio", "audio/webm")},
    )

    assert response.status_code == 200
    assert response.json() == {
        "text": "Hello, how are you?",
        "language": "en",
    }

    mock.assert_awaited_once_with(b"fake-audio")


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "content_type",
    ["audio/webm;codecs=opus", "audio/ogg; codecs=opus", "AUDIO/WEBM"],
)
async def test_stt_accepts_content_type_with_parameters(
    client, monkeypatch, content_type
):
    mock = AsyncMock(return_value="Hello")
    monkeypatch.setattr("app.api.routes.stt.transcribe_audio", mock)

    response = await client.post(
        "/stt",
        files={"file": ("voice.webm", b"fake-audio", content_type)},
    )

    assert response.status_code == 200


@pytest.mark.asyncio
async def test_stt_rejects_unsupported_file(client):
    response = await client.post(
        "/stt",
        files={"file": ("file.txt", b"hello", "text/plain")},
    )

    assert response.status_code == 415


@pytest.mark.asyncio
async def test_stt_rejects_empty_file(client):
    response = await client.post(
        "/stt",
        files={"file": ("empty.webm", b"", "audio/webm")},
    )

    assert response.status_code == 400


@pytest.mark.asyncio
async def test_stt_rejects_large_file(client):
    response = await client.post(
        "/stt",
        files={
            "file": (
                "large.webm",
                b"x" * (10 * 1024 * 1024 + 1),
                "audio/webm",
            )
        },
    )

    assert response.status_code == 413


@pytest.mark.asyncio
async def test_stt_service_failure(client, monkeypatch):
    mock = AsyncMock(side_effect=RuntimeError("Model unavailable"))

    monkeypatch.setattr(
        "app.api.routes.stt.transcribe_audio",
        mock,
    )

    response = await client.post(
        "/stt",
        files={"file": ("voice.webm", b"fake-audio", "audio/webm")},
    )

    assert response.status_code == 503
