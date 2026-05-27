"""
Parloa voice AI session service.
Mints session tokens for the embedded voice agent and provides tutorial step data.
"""
import os
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

import httpx

PARLOA_API_KEY: str = os.getenv("PARLOA_API_KEY", "")
PARLOA_AGENT_ID: str = os.getenv("PARLOA_AGENT_ID", "")
PARLOA_BASE_URL: str = os.getenv("PARLOA_BASE_URL", "https://api.parloa.com/v1")

TUTORIAL_STEPS: list[dict] = [
    {
        "screen": "discover",
        "narration_intent": "Browse thousands of fashion and beauty pieces tailored to your taste.",
        "highlight_target": "discover_tab",
    },
    {
        "screen": "stylist",
        "narration_intent": "Chat with your AI stylist anytime — she remembers your style.",
        "highlight_target": "stylist_tab",
    },
    {
        "screen": "wishlist",
        "narration_intent": "Heart items to save them and get notified when prices drop.",
        "highlight_target": "wishlist_tab",
    },
    {
        "screen": "vanity",
        "narration_intent": "Photograph what you own so Lumi never suggests something you already have.",
        "highlight_target": "vanity_btn",
    },
    {
        "screen": "profile",
        "narration_intent": "Your aesthetic profile grows with every like and look you save.",
        "highlight_target": "profile_tab",
    },
]


async def mint_session_token(
    agent_id: str,
    metadata: Optional[dict] = None,
) -> dict:
    """
    Mint a Parloa session token for the given agent.

    If PARLOA_API_KEY is not configured, returns a mock token suitable for
    local development / CI without live credentials.
    """
    if not PARLOA_API_KEY:
        now = datetime.now(timezone.utc)
        return {
            "session_id": str(uuid.uuid4()),
            "token": "mock_parloa_token_dev",
            "agent_id": agent_id,
            "expires_at": (now + timedelta(hours=1)).isoformat(),
            "mock": True,
        }

    payload: dict = {"agent_id": agent_id}
    if metadata:
        payload["metadata"] = metadata

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(
            f"{PARLOA_BASE_URL}/sessions",
            json=payload,
            headers={
                "Authorization": f"Bearer {PARLOA_API_KEY}",
                "Content-Type": "application/json",
            },
        )
        response.raise_for_status()
        data = response.json()

    return {
        "session_id": data.get("session_id") or data.get("id"),
        "token": data.get("token") or data.get("access_token"),
        "agent_id": agent_id,
        "expires_at": data.get("expires_at"),
        "mock": False,
    }
