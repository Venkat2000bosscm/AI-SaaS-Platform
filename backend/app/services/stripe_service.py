import stripe

from app.config import get_settings

settings = get_settings()
stripe.api_key = settings.stripe_secret_key

# Replace with real Stripe Price IDs from your dashboard
PRICE_IDS: dict[str, str] = {
    "pro": "price_pro_placeholder_replace_me",
    "enterprise": "price_enterprise_placeholder_replace_me",
}


def create_checkout_session(
    price_id: str,
    user_id: str,
    customer_email: str,
    success_url: str,
    cancel_url: str,
) -> stripe.checkout.Session:
    return stripe.checkout.Session.create(
        payment_method_types=["card"],
        line_items=[{"price": price_id, "quantity": 1}],
        mode="subscription",
        success_url=success_url,
        cancel_url=cancel_url,
        customer_email=customer_email,
        metadata={"user_id": user_id},
    )
