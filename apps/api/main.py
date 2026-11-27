import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.chat import router as chat_router
from app.api.routes.health import router as health_router
from app.api.routes.stt import router as stt_router
from app.services.stt import load_whisper_model

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    # Load model weights once at startup, never inside a request handler.
    try:
        load_whisper_model()
    except Exception:
        # Keep /chat available; /stt returns 503 until the model loads.
        logger.exception("Failed to load the Whisper model. /stt will return 503.")

    yield


app = FastAPI(
    title="English AI Tutor API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(health_router)
app.include_router(chat_router)
app.include_router(stt_router)
