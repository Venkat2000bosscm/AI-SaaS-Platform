from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.user import User

router = APIRouter(tags=["auth"])


@router.post("/webhooks/clerk")
async def clerk_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    """
    Handle Clerk user lifecycle webhooks.
    In production, verify the Svix signature before processing.
    See: https://clerk.com/docs/integrations/webhooks
    """
    payload = await request.json()
    event_type = payload.get("type")

    if event_type == "user.created":
        data = payload["data"]
        email = data["email_addresses"][0]["email_address"]

        existing = await db.execute(select(User).where(User.id == data["id"]))
        if existing.scalar_one_or_none() is None:
            user = User(id=data["id"], email=email)
            db.add(user)
            await db.commit()

    elif event_type == "user.deleted":
        data = payload["data"]
        result = await db.execute(select(User).where(User.id == data["id"]))
        user = result.scalar_one_or_none()
        if user:
            await db.delete(user)
            await db.commit()

    return {"status": "ok"}
