"""
Looks / outfit-builder service.
Matches event templates against the user's inventory and catalog products.
"""
import uuid
from typing import Optional
from datetime import datetime, timezone

from services import skimlinks_service

# ── In-memory copy of the 8 event templates ──────────────────────────────────
EVENT_TEMPLATES: list[dict] = [
    {
        "event_type": "job_interview",
        "display_name": "Job Interview",
        "icon": "briefcase-outline",
        "style_attributes": {
            "formality": "formal",
            "color_palette": ["navy", "white", "grey", "black"],
            "vibe": "professional",
        },
        "steps": [
            {
                "step": 1,
                "title": "Base Layer",
                "instruction": "Choose a crisp, well-fitted blouse or button-down shirt in a neutral tone.",
                "category": "top",
                "tags": ["blouse", "button-down", "formal", "neutral"],
            },
            {
                "step": 2,
                "title": "Bottoms",
                "instruction": "Pair with tailored trousers or a knee-length pencil skirt.",
                "category": "bottom",
                "tags": ["trousers", "pencil-skirt", "tailored", "formal"],
            },
            {
                "step": 3,
                "title": "Shoes",
                "instruction": "Opt for closed-toe heels or smart flats in black or nude.",
                "category": "shoes",
                "tags": ["heels", "flats", "closed-toe", "formal"],
            },
            {
                "step": 4,
                "title": "Bag",
                "instruction": "Carry a structured tote or portfolio bag.",
                "category": "bag",
                "tags": ["tote", "structured", "professional"],
            },
            {
                "step": 5,
                "title": "Finishing Touch",
                "instruction": "Add minimal jewellery — stud earrings and a watch keep it polished.",
                "category": "accessory",
                "tags": ["jewellery", "minimal", "watch", "studs"],
            },
        ],
    },
    {
        "event_type": "wedding_guest",
        "display_name": "Wedding Guest",
        "icon": "rose-outline",
        "style_attributes": {
            "formality": "semi-formal",
            "color_palette": ["blush", "sage", "champagne", "dusty-blue"],
            "vibe": "elegant",
        },
        "steps": [
            {
                "step": 1,
                "title": "Dress or Co-ord",
                "instruction": "Pick a midi or maxi dress in a soft, celebratory colour. Avoid white.",
                "category": "dress",
                "tags": ["midi", "maxi", "elegant", "semi-formal"],
            },
            {
                "step": 2,
                "title": "Heels or Dressy Flats",
                "instruction": "Block heels or strappy sandals work beautifully on grass and dance floors.",
                "category": "shoes",
                "tags": ["heels", "sandals", "strappy", "dressy"],
            },
            {
                "step": 3,
                "title": "Clutch or Mini Bag",
                "instruction": "A small evening bag holds your essentials without stealing the show.",
                "category": "bag",
                "tags": ["clutch", "evening-bag", "mini"],
            },
            {
                "step": 4,
                "title": "Statement Accessory",
                "instruction": "One statement piece — earrings, a necklace, or a fascinator.",
                "category": "accessory",
                "tags": ["statement", "earrings", "necklace", "fascinator"],
            },
            {
                "step": 5,
                "title": "Light Layer",
                "instruction": "A shawl or light blazer for the ceremony or cool evenings.",
                "category": "outerwear",
                "tags": ["shawl", "blazer", "light-layer"],
            },
        ],
    },
    {
        "event_type": "first_date",
        "display_name": "First Date",
        "icon": "heart-outline",
        "style_attributes": {
            "formality": "smart-casual",
            "color_palette": ["red", "burgundy", "camel", "cream"],
            "vibe": "flirty",
        },
        "steps": [
            {
                "step": 1,
                "title": "Hero Piece",
                "instruction": "Lead with one standout item — a great dress, a chic top, or elevated jeans.",
                "category": "top",
                "tags": ["standout", "chic", "flirty", "smart-casual"],
            },
            {
                "step": 2,
                "title": "Bottoms (if not a dress)",
                "instruction": "Dark skinny jeans or tailored trousers complement a great top perfectly.",
                "category": "bottom",
                "tags": ["jeans", "skinny", "tailored", "dark"],
            },
            {
                "step": 3,
                "title": "Shoes",
                "instruction": "Ankle boots, heeled mules, or clean white trainers depending on venue.",
                "category": "shoes",
                "tags": ["ankle-boots", "mules", "trainers", "versatile"],
            },
            {
                "step": 4,
                "title": "Bag",
                "instruction": "A crossbody or small shoulder bag keeps your hands free.",
                "category": "bag",
                "tags": ["crossbody", "shoulder-bag", "compact"],
            },
            {
                "step": 5,
                "title": "Fragrance & Lip",
                "instruction": "A subtle perfume and a bold lip or glossy finish seal the look.",
                "category": "lipstick",
                "tags": ["lip", "bold", "gloss", "beauty"],
            },
        ],
    },
    {
        "event_type": "beach_holiday",
        "display_name": "Beach Holiday",
        "icon": "sunny-outline",
        "style_attributes": {
            "formality": "casual",
            "color_palette": ["white", "coral", "turquoise", "sand"],
            "vibe": "relaxed",
        },
        "steps": [
            {
                "step": 1,
                "title": "Swimwear",
                "instruction": "A flattering swimsuit or bikini is the foundation of any beach look.",
                "category": "dress",
                "tags": ["swimwear", "bikini", "swimsuit", "beach"],
            },
            {
                "step": 2,
                "title": "Cover-Up",
                "instruction": "A breezy kaftan, sarong, or linen shirt doubles as beach and bar wear.",
                "category": "outerwear",
                "tags": ["kaftan", "sarong", "linen", "cover-up"],
            },
            {
                "step": 3,
                "title": "Footwear",
                "instruction": "Flip flops for sand, espadrilles for the promenade.",
                "category": "shoes",
                "tags": ["flip-flops", "espadrilles", "sandals", "beach"],
            },
            {
                "step": 4,
                "title": "Beach Bag",
                "instruction": "A roomy tote or basket bag holds towel, SPF, and holiday reads.",
                "category": "bag",
                "tags": ["tote", "basket", "roomy", "beach"],
            },
            {
                "step": 5,
                "title": "Sun Protection",
                "instruction": "Wide-brim hat, UV sunglasses, and SPF 50 are non-negotiable.",
                "category": "accessory",
                "tags": ["hat", "sunglasses", "SPF", "sun-protection"],
            },
        ],
    },
    {
        "event_type": "office_casual",
        "display_name": "Office Casual",
        "icon": "desktop-outline",
        "style_attributes": {
            "formality": "business-casual",
            "color_palette": ["camel", "white", "navy", "stone"],
            "vibe": "polished",
        },
        "steps": [
            {
                "step": 1,
                "title": "Top",
                "instruction": "A neat blouse, fine-knit jumper, or smart T-shirt tucked in.",
                "category": "top",
                "tags": ["blouse", "jumper", "smart", "business-casual"],
            },
            {
                "step": 2,
                "title": "Bottoms",
                "instruction": "Straight-leg trousers, a midi skirt, or clean dark jeans.",
                "category": "bottom",
                "tags": ["trousers", "midi-skirt", "dark-jeans", "straight-leg"],
            },
            {
                "step": 3,
                "title": "Layer",
                "instruction": "A blazer or structured cardigan elevates any office-casual outfit instantly.",
                "category": "outerwear",
                "tags": ["blazer", "cardigan", "structured", "layer"],
            },
            {
                "step": 4,
                "title": "Shoes",
                "instruction": "Loafers, block-heel boots, or smart trainers keep it comfortable yet chic.",
                "category": "shoes",
                "tags": ["loafers", "boots", "trainers", "comfortable"],
            },
            {
                "step": 5,
                "title": "Bag",
                "instruction": "A tote or work bag large enough for a laptop and essentials.",
                "category": "bag",
                "tags": ["tote", "work-bag", "laptop", "functional"],
            },
        ],
    },
    {
        "event_type": "girls_night",
        "display_name": "Girls Night Out",
        "icon": "wine-outline",
        "style_attributes": {
            "formality": "smart-casual",
            "color_palette": ["black", "hot-pink", "gold", "silver"],
            "vibe": "glam",
        },
        "steps": [
            {
                "step": 1,
                "title": "Going-Out Top or Dress",
                "instruction": "A sparkly top, satin slip dress, or mini dress sets the tone.",
                "category": "dress",
                "tags": ["sparkle", "satin", "mini", "glam"],
            },
            {
                "step": 2,
                "title": "Bottoms (if not a dress)",
                "instruction": "Leather-look trousers or a sequin skirt pair perfectly with a simple top.",
                "category": "bottom",
                "tags": ["leather", "sequin", "going-out", "evening"],
            },
            {
                "step": 3,
                "title": "Heels or Boots",
                "instruction": "Strappy heels or knee-high boots — go bold, it's girls night!",
                "category": "shoes",
                "tags": ["heels", "boots", "strappy", "bold"],
            },
            {
                "step": 4,
                "title": "Mini Bag",
                "instruction": "A metallic clutch or mini shoulder bag for phone, keys, and lip gloss.",
                "category": "bag",
                "tags": ["clutch", "metallic", "mini", "evening"],
            },
            {
                "step": 5,
                "title": "Glam Beauty",
                "instruction": "Bold eye or lip — pick one and let it shine.",
                "category": "eyeshadow",
                "tags": ["bold-eye", "lip", "glam", "beauty"],
            },
        ],
    },
    {
        "event_type": "graduation",
        "display_name": "Graduation",
        "icon": "school-outline",
        "style_attributes": {
            "formality": "smart",
            "color_palette": ["white", "cream", "pastel-blue", "gold"],
            "vibe": "celebratory",
        },
        "steps": [
            {
                "step": 1,
                "title": "Dress or Smart Outfit",
                "instruction": "A midi dress or smart separates that photograph beautifully under a gown.",
                "category": "dress",
                "tags": ["midi", "smart", "celebratory", "photogenic"],
            },
            {
                "step": 2,
                "title": "Comfortable Heels",
                "instruction": "Block heels or wedges — you'll be standing for photos all day.",
                "category": "shoes",
                "tags": ["heels", "wedges", "comfortable", "photos"],
            },
            {
                "step": 3,
                "title": "Bag",
                "instruction": "A small crossbody or clutch — your gown hides a tote anyway.",
                "category": "bag",
                "tags": ["crossbody", "clutch", "small", "ceremony"],
            },
            {
                "step": 4,
                "title": "Jewellery",
                "instruction": "Delicate jewellery that peeks out from your gown — pearls are classic.",
                "category": "accessory",
                "tags": ["jewellery", "pearls", "delicate", "classic"],
            },
            {
                "step": 5,
                "title": "Long-Wear Beauty",
                "instruction": "Long-wear foundation and setting spray for all-day freshness through ceremonies.",
                "category": "foundation",
                "tags": ["long-wear", "foundation", "setting-spray", "all-day"],
            },
        ],
    },
    {
        "event_type": "gym_workout",
        "display_name": "Gym Workout",
        "icon": "barbell-outline",
        "style_attributes": {
            "formality": "casual",
            "color_palette": ["black", "grey", "neon-pink", "cobalt"],
            "vibe": "athletic",
        },
        "steps": [
            {
                "step": 1,
                "title": "Sports Bra / Top",
                "instruction": "A supportive sports bra or moisture-wicking tank matched to your workout intensity.",
                "category": "top",
                "tags": ["sports-bra", "tank", "moisture-wicking", "athletic"],
            },
            {
                "step": 2,
                "title": "Leggings or Shorts",
                "instruction": "High-waist leggings with squat-proof fabric or running shorts for cardio days.",
                "category": "bottom",
                "tags": ["leggings", "shorts", "squat-proof", "high-waist"],
            },
            {
                "step": 3,
                "title": "Training Shoes",
                "instruction": "Cross-trainers for strength, running shoes for cardio — right tool for the job.",
                "category": "shoes",
                "tags": ["trainers", "running-shoes", "cross-trainers", "athletic"],
            },
            {
                "step": 4,
                "title": "Gym Bag",
                "instruction": "A duffel or drawstring bag with a wet-clothes compartment.",
                "category": "bag",
                "tags": ["duffel", "gym-bag", "drawstring", "functional"],
            },
            {
                "step": 5,
                "title": "Accessories",
                "instruction": "Hair ties, sweat-wicking headband, and a water bottle are gym essentials.",
                "category": "accessory",
                "tags": ["hair-tie", "headband", "water-bottle", "gym"],
            },
        ],
    },
]


# ── Template helpers ──────────────────────────────────────────────────────────

async def get_template(db, event_type: str) -> Optional[dict]:
    """Find one event template from the DB by event_type."""
    return await db.event_templates.find_one(
        {"event_type": event_type},
        {"_id": 0},
    )


async def get_all_templates(db) -> list[dict]:
    """Return all event templates sorted by display_name."""
    cursor = db.event_templates.find({}, {"_id": 0}).sort("display_name", 1)
    return await cursor.to_list(length=100)


# ── Look building ─────────────────────────────────────────────────────────────

async def build_look_steps_with_matches(
    db,
    user_id: str,
    event_type: str,
) -> list[dict]:
    """
    Build enriched steps for an event type, matching items from the user's
    inventory first and falling back to the product catalog.

    Each returned step dict has an extra key ``matches`` containing candidate
    items, each annotated with ``source`` ("in_your_collection" | "catalog").
    """
    template = await get_template(db, event_type)
    if not template:
        # Fall back to the in-memory copy so the endpoint still works before
        # migration 003 has been run.
        template = next(
            (t for t in EVENT_TEMPLATES if t["event_type"] == event_type),
            None,
        )
    if not template:
        return []

    enriched_steps = []
    for step in template.get("steps", []):
        category = step.get("category", "")
        tags = step.get("tags", [])

        # ── 1. Check user's inventory ─────────────────────────────────────
        inv_query: dict = {"user_id": user_id, "category": category}
        inventory_cursor = db.inventory.find(inv_query, {"_id": 0}).limit(5)
        inventory_items = await inventory_cursor.to_list(length=5)

        inventory_matches = [
            {**item, "source": "in_your_collection"}
            for item in inventory_items
        ]

        # ── 2. Fall back to product catalog ───────────────────────────────
        catalog_matches: list[dict] = []
        if not inventory_matches:
            tag_regex_terms = [t.replace("-", " ") for t in tags]
            catalog_query: dict = {
                "$or": [
                    {"category": category},
                    *(
                        {"name": {"$regex": term, "$options": "i"}}
                        for term in tag_regex_terms
                    ),
                ]
            }
            catalog_cursor = db.products.find(catalog_query, {"_id": 0}).limit(5)
            catalog_items = await catalog_cursor.to_list(length=5)

            catalog_matches = [
                {
                    **skimlinks_service.wrap_product_list([item], "retailer_url")[0],
                    "source": "catalog",
                }
                for item in catalog_items
            ]

        enriched_steps.append(
            {
                **step,
                "matches": inventory_matches or catalog_matches,
            }
        )

    return enriched_steps


# ── Saved looks CRUD ──────────────────────────────────────────────────────────

async def save_look(
    db,
    user_id: str,
    event_type: str,
    items: list[dict],
) -> dict:
    """Insert a new saved look and return the persisted document."""
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "event_type": event_type,
        "items": items,
        "created_at": now,
    }
    await db.saved_looks.insert_one({**doc})
    return doc


async def get_user_looks(db, user_id: str) -> list[dict]:
    """Return all saved looks for a user, newest-first."""
    cursor = (
        db.saved_looks.find({"user_id": user_id}, {"_id": 0})
        .sort("created_at", -1)
    )
    return await cursor.to_list(length=500)


async def delete_look(db, user_id: str, look_id: str) -> bool:
    """Delete a saved look by id + user_id. Returns True if something was deleted."""
    result = await db.saved_looks.delete_one({"id": look_id, "user_id": user_id})
    return result.deleted_count > 0
