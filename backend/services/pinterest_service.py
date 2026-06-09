"""Pinterest inspo scraper with curated fallback."""
import re
import time
import logging
from typing import List, Dict

import requests

logger = logging.getLogger("lumibeauty.pinterest")

_cache: Dict[str, Dict] = {}
CACHE_TTL = 3600  # 1 hour

_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Referer": "https://www.google.com/",
}

# Curated editorial fallback — always returns something beautiful
FALLBACK_INSPO: List[Dict] = [
    {"url": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600&q=80", "title": "Editorial"},
    {"url": "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&q=80", "title": "Clean Beauty"},
    {"url": "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=600&q=80", "title": "Bold Eye"},
    {"url": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=80", "title": "Skin First"},
    {"url": "https://images.unsplash.com/photo-1519334050080-43d5c8c44ec1?w=600&q=80", "title": "Red Lip"},
    {"url": "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80", "title": "Glam"},
    {"url": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80", "title": "Colour Edit"},
    {"url": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80", "title": "Lip Collection"},
    {"url": "https://images.unsplash.com/photo-1631730486784-74757d38e27f?w=600&q=80", "title": "Powder"},
    {"url": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&q=80", "title": "The Tools"},
    {"url": "https://images.unsplash.com/photo-1583241800698-e8ab01830a23?w=600&q=80", "title": "Portrait"},
    {"url": "https://images.unsplash.com/photo-1549068106-b024baf5062d?w=600&q=80", "title": "Night Look"},
]


def get_inspo(query: str = "luxury beauty makeup editorial", limit: int = 12) -> List[Dict]:
    cache_key = f"{query}:{limit}"
    cached = _cache.get(cache_key)
    if cached and time.time() - cached["ts"] < CACHE_TTL:
        return cached["data"]

    images = _scrape_pinterest(query, limit)
    if not images:
        images = FALLBACK_INSPO[:limit]

    _cache[cache_key] = {"data": images, "ts": time.time()}
    return images


def _scrape_pinterest(query: str, limit: int) -> List[Dict]:
    """Scrape Pinterest search. Returns [] on any failure."""
    try:
        encoded = query.replace(" ", "%20")
        url = f"https://www.pinterest.com/search/pins/?q={encoded}&rs=typed"
        resp = requests.get(url, headers=_HEADERS, timeout=8)
        if resp.status_code != 200:
            return []

        html = resp.text

        # Pinterest CDN images are at i.pinimg.com
        # Prefer medium-resolution 736x images
        pattern = re.compile(
            r'https://i\.pinimg\.com/(?:736x|564x)/[0-9a-f/]+\.(?:jpg|jpeg|webp)'
        )
        found = pattern.findall(html)

        seen: set = set()
        images: List[Dict] = []
        for img_url in found:
            # Skip tiny avatars/thumbnails
            if img_url in seen:
                continue
            seen.add(img_url)
            images.append({"url": img_url, "title": "Beauty Inspo", "source": "pinterest"})
            if len(images) >= limit:
                break

        return images
    except Exception as exc:
        logger.warning(f"Pinterest scrape failed: {exc}")
        return []
