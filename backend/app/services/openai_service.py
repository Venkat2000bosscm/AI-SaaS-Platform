from typing import AsyncIterator

from openai import AsyncOpenAI

from app.config import get_settings

settings = get_settings()
_client = AsyncOpenAI(api_key=settings.openai_api_key)


async def stream_chat_completion(messages: list[dict]) -> AsyncIterator[str]:
    """Stream token chunks from OpenAI chat completions."""
    stream = await _client.chat.completions.create(
        model="gpt-4o-mini",
        messages=messages,
        stream=True,
        max_tokens=2048,
    )
    async for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta
