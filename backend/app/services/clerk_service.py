from typing import Optional

import httpx
from jose import JWTError, jwt

from app.config import get_settings

settings = get_settings()


async def verify_clerk_token(token: str) -> Optional[dict]:
    """Verify a Clerk-issued JWT using the JWKS endpoint."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(settings.clerk_jwks_url, timeout=10)
            resp.raise_for_status()
            jwks = resp.json()

        unverified_header = jwt.get_unverified_header(token)
        kid = unverified_header.get("kid")

        signing_key = next(
            (k for k in jwks.get("keys", []) if k.get("kid") == kid),
            None,
        )
        if not signing_key:
            return None

        payload = jwt.decode(
            token,
            signing_key,
            algorithms=["RS256"],
            options={"verify_aud": False},
        )
        return payload
    except (JWTError, Exception):
        return None
