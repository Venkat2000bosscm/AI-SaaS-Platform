from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
import stripe

from app.config import get_settings
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.stripe_service import PRICE_IDS, create_checkout_session

router = APIRouter(tags=["stripe"])
settings = get_settings()


class CheckoutRequest(BaseModel):
    plan: str  # "pro" | "enterprise"


@router.post("/stripe/create-checkout-session")
async def create_session(
    data: CheckoutRequest,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if data.plan not in PRICE_IDS:
        raise HTTPException(status_code=400, detail="Invalid plan")

    result = await db.execute(select(User).where(User.id == user["sub"]))
    db_user = result.scalar_one_or_none()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    session = create_checkout_session(
        price_id=PRICE_IDS[data.plan],
        user_id=user["sub"],
        customer_email=db_user.email,
        success_url=f"{settings.frontend_url}/dashboard?checkout=success",
        cancel_url=f"{settings.frontend_url}/pricing",
    )
    return {"url": session.url}


@router.post("/stripe/webhook")
async def stripe_webhook(request: Request, db: AsyncSession = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.stripe_webhook_secret
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    if event["type"] == "checkout.session.completed":
        session_data = event["data"]["object"]
        uid = session_data.get("metadata", {}).get("user_id")
        if uid:
            result = await db.execute(select(User).where(User.id == uid))
            db_user = result.scalar_one_or_none()
            if db_user:
                db_user.subscription_status = "pro"
                db_user.stripe_customer_id = session_data.get("customer")
                await db.commit()

    elif event["type"] == "customer.subscription.deleted":
        customer_id = event["data"]["object"].get("customer")
        if customer_id:
            result = await db.execute(
                select(User).where(User.stripe_customer_id == customer_id)
            )
            db_user = result.scalar_one_or_none()
            if db_user:
                db_user.subscription_status = "free"
                await db.commit()

    return {"status": "ok"}
