"""
Migration 002: Enhance wishlist documents + create user_devices collection.
Run: python migrations/002_wishlist_enhanced.py
"""
import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv(Path(__file__).parent.parent / ".env")

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "lumi")

# Fields to add to existing wishlist documents if missing
WISHLIST_NEW_FIELDS = {
    "baseline_price": None,
    "current_price": None,
    "last_checked_at": None,
    "affiliate_link": None,
    "merchant": None,
    "product_url": None,
    "notified_at": None,
}


async def run():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]

    # ── 1. Patch existing wishlist documents ─────────────────────────────────
    # Build a $set of only the fields that are absent on each document.
    # We do it in bulk: for each missing field, update docs that lack it.
    for field, default in WISHLIST_NEW_FIELDS.items():
        result = await db.wishlists.update_many(
            {field: {"$exists": False}},
            {"$set": {field: default}},
        )
        if result.modified_count:
            print(f"  wishlist: set '{field}' on {result.modified_count} documents")
        else:
            print(f"  wishlist: '{field}' already present on all documents (or no docs)")

    print("Wishlist documents patched.")

    # ── 2. Create user_devices collection ────────────────────────────────────
    existing = await db.list_collection_names()
    if "user_devices" not in existing:
        await db.create_collection("user_devices")
        print("Created collection: user_devices")
    else:
        print("Collection already exists: user_devices")

    user_devices = db.user_devices

    # Index on user_id (non-unique — one user may have multiple devices)
    await user_devices.create_index("user_id", name="idx_user_devices_user_id")
    print("Created index: idx_user_devices_user_id")

    # Unique index on push_token
    await user_devices.create_index(
        "push_token",
        unique=True,
        name="idx_user_devices_push_token_unique",
    )
    print("Created index: idx_user_devices_push_token_unique")

    print("Migration 002 complete.")
    client.close()


if __name__ == "__main__":
    asyncio.run(run())
