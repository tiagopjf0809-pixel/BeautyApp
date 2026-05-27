"""
Migration 001: Create inventory collection + indexes.
Run: python migrations/001_vanity.py
"""
import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv(Path(__file__).parent.parent / ".env")

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "lumi")


async def run():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]

    # Create inventory collection (noop if it already exists)
    existing = await db.list_collection_names()
    if "inventory" not in existing:
        await db.create_collection("inventory")
        print("Created collection: inventory")
    else:
        print("Collection already exists: inventory")

    inventory = db.inventory

    # Index 1: user_id (for per-user queries)
    await inventory.create_index("user_id", name="idx_inventory_user_id")
    print("Created index: idx_inventory_user_id")

    # Index 2: category (for category filtering)
    await inventory.create_index("category", name="idx_inventory_category")
    print("Created index: idx_inventory_category")

    # Index 3: compound (user_id + created_at) for sorted per-user listing
    await inventory.create_index(
        [("user_id", 1), ("created_at", -1)],
        name="idx_inventory_user_created",
    )
    print("Created index: idx_inventory_user_created")

    print("Migration 001 complete.")
    client.close()


if __name__ == "__main__":
    asyncio.run(run())
