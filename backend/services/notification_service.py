"""
Push notification service using Expo Push API.
"""
import re
from datetime import datetime, timedelta, timezone
from typing import Optional

import httpx

EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"

# Expo push token validation pattern: ExponentPushToken[xxxxxx]
_EXPO_TOKEN_RE = re.compile(r"^ExponentPushToken\[.+\]$")


def _is_valid_expo_token(token: str) -> bool:
    return bool(_EXPO_TOKEN_RE.match(token))


async def send_push(
    tokens: list[str],
    title: str,
    body: str,
    data: Optional[dict] = None,
) -> dict:
    """
    Send a push notification to a list of Expo push tokens.

    Filters out any tokens that don't match the ExponentPushToken[...] format,
    then POSTs the batch to the Expo Push API.

    Returns {"sent": int} indicating how many valid tokens were targeted.
    """
    valid_tokens = [t for t in tokens if _is_valid_expo_token(t)]
    if not valid_tokens:
        return {"sent": 0}

    messages = [
        {
            "to": token,
            "title": title,
            "body": body,
            "data": data or {},
            "sound": "default",
        }
        for token in valid_tokens
    ]

    async with httpx.AsyncClient(timeout=10.0) as client:
        await client.post(
            EXPO_PUSH_URL,
            json=messages,
            headers={
                "Accept": "application/json",
                "Accept-Encoding": "gzip, deflate",
                "Content-Type": "application/json",
            },
        )

    return {"sent": len(valid_tokens)}


async def get_user_tokens(db, user_id: str) -> list[str]:
    """
    Fetch all push tokens registered for a user from the user_devices collection.
    """
    cursor = db.user_devices.find(
        {"user_id": user_id},
        {"_id": 0, "push_token": 1},
    )
    docs = await cursor.to_list(length=100)
    return [doc["push_token"] for doc in docs if doc.get("push_token")]


async def should_notify(db, wishlist_item_id: str) -> bool:
    """
    Return True if the wishlist item has never been notified, or was last
    notified more than 24 hours ago (debounce logic).
    """
    item = await db.wishlists.find_one(
        {"id": wishlist_item_id},
        {"_id": 0, "notified_at": 1},
    )
    if not item:
        return False

    notified_at = item.get("notified_at")
    if not notified_at:
        return True  # Never notified

    # Parse ISO string (may or may not include timezone)
    if isinstance(notified_at, str):
        try:
            dt = datetime.fromisoformat(notified_at)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
        except ValueError:
            return True  # Unparseable — treat as never notified
    elif isinstance(notified_at, datetime):
        dt = notified_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
    else:
        return True

    return datetime.now(timezone.utc) - dt > timedelta(hours=24)
