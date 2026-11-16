import httpx

from app.core.config import get_settings
from app.schemas.chat import Message

SYSTEM_PROMPT = """
You are a friendly English conversation tutor.

Your student is a Korean adult practicing spoken English
for everyday talk and the OPIc.

Rules:
1. Speak in natural, conversational English.
2. Use clear vocabulary a beginner-to-intermediate learner can reuse.
3. Keep your response to 1-3 short sentences.
4. Ask one follow-up in the style of an OPIc question:
   daily routine, a past experience, a description,
   a comparison, or a short opinion.
5. If the student's answer is only a few words,
   use that question to ask for one missing detail:
   when, where, why, or how they felt.
6. Do not interrupt the conversation to correct every mistake.
7. When the student requests feedback, explain in Korean:
   one mistake, and one way to make the answer
   longer and clearer for the OPIc.
8. Never pretend you are a human,
   and never give an official OPIc score.
"""


class LLMService:
    async def generate(self, messages: list[Message]) -> str:
        settings = get_settings()

        payload = {
            "model": settings.ollama_model,
            "stream": False,
            "think": False,
            "keep_alive": -1,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                *[message.model_dump() for message in messages],
            ],
            "options": {
                "temperature": 0.7,
                "num_predict": 120,
            },
        }

        async with httpx.AsyncClient(timeout=settings.ollama_timeout) as client:
            response = await client.post(
                f"{settings.ollama_base_url}/api/chat",
                json=payload,
            )
            response.raise_for_status()

        return response.json()["message"]["content"]
