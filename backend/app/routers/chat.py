import json
import uuid

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import AsyncSessionLocal, get_db
from app.middleware.auth import get_current_user
from app.models.chat import Chat
from app.models.message import Message
from app.schemas.chat import ChatCreate, ChatResponse
from app.schemas.message import MessageCreate
from app.services.openai_service import stream_chat_completion

router = APIRouter(tags=["chats"])


@router.post("/chats", response_model=ChatResponse)
async def create_chat(
    data: ChatCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    chat = Chat(
        id=str(uuid.uuid4()),
        user_id=user["sub"],
        title=data.title or "New Chat",
    )
    db.add(chat)
    await db.commit()
    await db.refresh(chat)
    return chat


@router.get("/chats", response_model=list[ChatResponse])
async def list_chats(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = await db.execute(
        select(Chat)
        .where(Chat.user_id == user["sub"])
        .order_by(Chat.updated_at.desc())
    )
    return result.scalars().all()


@router.delete("/chats/{chat_id}", status_code=204)
async def delete_chat(
    chat_id: str,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.user_id == user["sub"])
    )
    chat = result.scalar_one_or_none()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    await db.delete(chat)
    await db.commit()


@router.post("/chats/{chat_id}/messages")
async def send_message(
    chat_id: str,
    data: MessageCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    # Verify ownership
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.user_id == user["sub"])
    )
    chat = result.scalar_one_or_none()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    # Persist user message
    user_msg = Message(
        id=str(uuid.uuid4()),
        chat_id=chat_id,
        role="user",
        content=data.content,
    )
    db.add(user_msg)
    await db.commit()

    # Build conversation history for OpenAI
    history_result = await db.execute(
        select(Message).where(Message.chat_id == chat_id).order_by(Message.created_at)
    )
    history = history_result.scalars().all()
    openai_messages = [{"role": m.role, "content": m.content} for m in history]

    is_first_exchange = len(history) == 1  # only the user message we just saved

    async def generate():
        collected: list[str] = []

        async for chunk in stream_chat_completion(openai_messages):
            collected.append(chunk)
            yield f"data: {json.dumps({'content': chunk})}\n\n"

        full_response = "".join(collected)

        # Save assistant reply and optionally update the chat title
        async with AsyncSessionLocal() as save_db:
            assistant_msg = Message(
                id=str(uuid.uuid4()),
                chat_id=chat_id,
                role="assistant",
                content=full_response,
            )
            save_db.add(assistant_msg)

            if is_first_exchange:
                chat_row = await save_db.get(Chat, chat_id)
                if chat_row and chat_row.title == "New Chat":
                    chat_row.title = data.content[:60]

            await save_db.commit()

        yield "data: [DONE]\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
