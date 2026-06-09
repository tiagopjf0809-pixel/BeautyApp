"""
Vanity (wardrobe inventory) service.
Handles Claude Vision analysis and inventory queries.
"""
import base64
import json
import re

import anthropic

VISION_PROMPT: str = """
You are a fashion and beauty product expert. Analyse the image provided and return a JSON object
with the following fields — no markdown, no commentary, just valid JSON:

{
  "brand": "<brand name or null if unknown>",
  "product_name": "<descriptive product name>",
  "category": "<one of: top | bottom | dress | outerwear | shoes | bag | accessory | foundation | lipstick | eyeshadow | blush | skincare | other>",
  "shade": "<colour/shade name or null if not applicable>",
  "attributes": {
    "color": "<primary colour>",
    "material": "<fabric or material if visible, else null>",
    "style": "<style descriptor e.g. casual, formal, sporty>"
  },
  "confidence": <float between 0.0 and 1.0 indicating how confident you are in the analysis>
}

Rules:
- category MUST be exactly one of the enum values listed above.
- shade is null for clothing items unless there is a specific shade name (e.g. lip colour).
- confidence reflects how clear and identifiable the item is in the image.
- Return ONLY the JSON object. No extra text.
""".strip()


async def analyze_image_with_vision(
    image_bytes: bytes,
    media_type: str = "image/jpeg",
) -> dict:
    """
    Send an image to Claude claude-opus-4-5 via the Anthropic SDK and return the
    parsed JSON analysis dict.
    """
    client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from env

    image_b64 = base64.standard_b64encode(image_bytes).decode("utf-8")

    message = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=1024,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": image_b64,
                        },
                    },
                    {
                        "type": "text",
                        "text": VISION_PROMPT,
                    },
                ],
            }
        ],
    )

    raw = message.content[0].text.strip()

    # Strip markdown code fences if Claude wrapped the JSON
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    return json.loads(raw)


async def get_user_inventory(db, user_id: str) -> list[dict]:
    """
    Return all inventory items for a user, sorted newest-first, capped at 500.
    """
    cursor = (
        db.inventory.find(
            {"user_id": user_id},
            {"_id": 0},
        )
        .sort("created_at", -1)
        .limit(500)
    )
    return await cursor.to_list(length=500)


async def get_inventory_summary(db, user_id: str) -> dict:
    """
    Return a lightweight summary of the user's inventory for AI token budgeting.

    Structure:
    {
        "count": int,
        "categories": {"top": 3, "shoes": 2, ...},
        "brands": ["Zara", "Nike", ...],
        "items": [{"id": ..., "brand": ..., "product_name": ..., "category": ..., "shade": ...}, ...]
    }
    Items list is capped at 50 entries.
    """
    cursor = (
        db.inventory.find(
            {"user_id": user_id},
            {"_id": 0, "id": 1, "brand": 1, "product_name": 1, "category": 1, "shade": 1},
        )
        .sort("created_at", -1)
        .limit(500)
    )
    all_items = await cursor.to_list(length=500)

    categories: dict[str, int] = {}
    brands_set: set[str] = set()
    for item in all_items:
        cat = item.get("category", "other")
        categories[cat] = categories.get(cat, 0) + 1
        brand = item.get("brand")
        if brand:
            brands_set.add(brand)

    return {
        "count": len(all_items),
        "categories": categories,
        "brands": sorted(brands_set),
        "items": all_items[:50],
    }
