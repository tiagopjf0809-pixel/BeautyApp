"""
Skimlinks affiliate URL wrapping service.
"""
import os
from urllib.parse import quote_plus

SKIMLINKS_PUB_ID: str = os.getenv("SKIMLINKS_PUB_ID", "")


def wrap_url(product_url: str) -> str:
    """
    Wrap a product URL with the Skimlinks redirect.
    Returns the original URL unchanged if SKIMLINKS_PUB_ID is not configured.
    """
    if not SKIMLINKS_PUB_ID:
        return product_url
    encoded = quote_plus(product_url)
    return f"https://go.skimresources.com?id={SKIMLINKS_PUB_ID}&url={encoded}"


def wrap_product_list(items: list[dict], url_key: str = "retailer_url") -> list[dict]:
    """
    Return a new list of dicts with the url_key field wrapped through Skimlinks.
    Dicts that lack the url_key, or whose value is falsy, are left unchanged.
    """
    result = []
    for item in items:
        if item.get(url_key):
            item = {**item, url_key: wrap_url(item[url_key])}
        result.append(item)
    return result
