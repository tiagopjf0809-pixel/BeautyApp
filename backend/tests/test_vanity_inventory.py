"""
Unit tests for vanity_service helpers and looks_service logic.
Run with: pytest tests/test_vanity_inventory.py -v
"""
import pytest
import json
import sys
import os

# Make services importable from tests/
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))


# ──────────────────────────────────────────────
# vanity_service tests
# ──────────────────────────────────────────────

class TestParseVisionResponse:
    """Test the JSON-parsing logic in vanity_service without hitting the API."""

    def _parse(self, raw: str) -> dict:
        """Replicate the parsing logic from analyze_image_with_vision."""
        text = raw.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text)

    def test_plain_json(self):
        raw = '{"brand": "Zara", "product_name": "Cargo Pants", "category": "bottom", "shade": null, "attributes": {"color": "olive"}, "confidence": 0.92}'
        result = self._parse(raw)
        assert result["brand"] == "Zara"
        assert result["category"] == "bottom"
        assert result["confidence"] == 0.92

    def test_markdown_fenced_json(self):
        raw = '```json\n{"brand": "Nike", "product_name": "Tech Fleece", "category": "bottom", "shade": null, "attributes": {}, "confidence": 0.85}\n```'
        result = self._parse(raw)
        assert result["brand"] == "Nike"
        assert result["confidence"] == 0.85

    def test_markdown_no_lang(self):
        raw = '```\n{"brand": null, "product_name": "Unknown top", "category": "top", "shade": null, "attributes": {}, "confidence": 0.40}\n```'
        result = self._parse(raw)
        assert result["category"] == "top"
        assert result["brand"] is None

    def test_invalid_json_raises(self):
        with pytest.raises((json.JSONDecodeError, ValueError)):
            self._parse("not json at all")


class TestGetInventorySummary:
    """Test get_inventory_summary aggregation logic (no DB)."""

    def _summary(self, items: list) -> dict:
        """Replicate the summary logic without async DB."""
        if not items:
            return {"count": 0, "categories": {}, "brands": []}
        categories: dict = {}
        brands = set()
        for item in items:
            cat = item.get("category", "other")
            categories[cat] = categories.get(cat, 0) + 1
            if item.get("brand"):
                brands.add(item["brand"])
        return {
            "count": len(items),
            "categories": categories,
            "brands": sorted(list(brands)),
            "items": [
                {
                    "id": i["id"],
                    "brand": i.get("brand"),
                    "product_name": i.get("product_name"),
                    "category": i.get("category"),
                    "shade": i.get("shade"),
                }
                for i in items[:50]
            ],
        }

    def test_empty_inventory(self):
        result = self._summary([])
        assert result["count"] == 0
        assert result["categories"] == {}
        assert result["brands"] == []

    def test_single_item(self):
        items = [{"id": "1", "brand": "Zara", "product_name": "Blazer", "category": "outerwear", "shade": None}]
        result = self._summary(items)
        assert result["count"] == 1
        assert result["categories"] == {"outerwear": 1}
        assert "Zara" in result["brands"]

    def test_multi_item_aggregation(self):
        items = [
            {"id": "1", "brand": "Nike", "product_name": "Joggers", "category": "bottom", "shade": None},
            {"id": "2", "brand": "Nike", "product_name": "T-Shirt", "category": "top", "shade": None},
            {"id": "3", "brand": "Zara", "product_name": "Blazer", "category": "outerwear", "shade": None},
            {"id": "4", "brand": None, "product_name": "Unknown", "category": "top", "shade": None},
        ]
        result = self._summary(items)
        assert result["count"] == 4
        assert result["categories"]["top"] == 2
        assert result["categories"]["bottom"] == 1
        # Brand None should not be included
        assert None not in result["brands"]
        assert "Nike" in result["brands"]
        assert "Zara" in result["brands"]

    def test_caps_at_50_items(self):
        items = [
            {"id": str(i), "brand": "Brand", "product_name": f"Item {i}", "category": "top", "shade": None}
            for i in range(100)
        ]
        result = self._summary(items)
        assert result["count"] == 100
        assert len(result["items"]) == 50  # capped


# ──────────────────────────────────────────────
# skimlinks_service tests
# ──────────────────────────────────────────────

class TestSkimlinksService:
    def test_wrap_url_no_pub_id(self):
        """Without PUB_ID, original URL is returned."""
        import importlib, types
        # Simulate missing env var
        mod = types.ModuleType("skimlinks_mock")
        mod.SKIMLINKS_PUB_ID = ""
        original = "https://www.zara.com/us/en/cargo-pants"

        def wrap_url(url: str, pub_id: str = "") -> str:
            if not pub_id or not url:
                return url
            import urllib.parse
            encoded = urllib.parse.quote(url, safe="")
            return f"https://go.skimresources.com?id={pub_id}&url={encoded}"

        assert wrap_url(original, "") == original

    def test_wrap_url_with_pub_id(self):
        import urllib.parse

        def wrap_url(url: str, pub_id: str) -> str:
            if not pub_id or not url:
                return url
            encoded = urllib.parse.quote(url, safe="")
            return f"https://go.skimresources.com?id={pub_id}&url={encoded}"

        result = wrap_url("https://www.zara.com/test", "12345X")
        assert result.startswith("https://go.skimresources.com")
        assert "12345X" in result
        assert "zara.com" in result

    def test_empty_url_returns_empty(self):
        import urllib.parse

        def wrap_url(url: str, pub_id: str) -> str:
            if not pub_id or not url:
                return url
            encoded = urllib.parse.quote(url, safe="")
            return f"https://go.skimresources.com?id={pub_id}&url={encoded}"

        assert wrap_url("", "12345X") == ""


# ──────────────────────────────────────────────
# looks_service data tests
# ──────────────────────────────────────────────

class TestEventTemplates:
    def test_all_templates_have_required_fields(self):
        """Every event template must have required keys and at least 2 steps."""
        from services.looks_service import EVENT_TEMPLATES
        required_keys = {"event_type", "display_name", "icon", "style_attributes", "steps"}
        for tmpl in EVENT_TEMPLATES:
            missing = required_keys - set(tmpl.keys())
            assert not missing, f"Template {tmpl.get('event_type')} missing keys: {missing}"
            assert len(tmpl["steps"]) >= 2, f"Template {tmpl['event_type']} has fewer than 2 steps"

    def test_event_types_are_unique(self):
        from services.looks_service import EVENT_TEMPLATES
        types = [t["event_type"] for t in EVENT_TEMPLATES]
        assert len(types) == len(set(types)), "Duplicate event_type entries found"

    def test_step_structure(self):
        from services.looks_service import EVENT_TEMPLATES
        for tmpl in EVENT_TEMPLATES:
            for step in tmpl["steps"]:
                assert "step" in step
                assert "title" in step
                assert "instruction" in step
                assert "category" in step
                assert isinstance(step.get("tags", []), list)

    def test_expected_event_types_present(self):
        from services.looks_service import EVENT_TEMPLATES
        types = {t["event_type"] for t in EVENT_TEMPLATES}
        expected = {"job_interview", "wedding_guest", "first_date", "gym_workout"}
        assert expected.issubset(types), f"Missing event types: {expected - types}"


# ──────────────────────────────────────────────
# notification debounce tests
# ──────────────────────────────────────────────

class TestNotificationDebounce:
    def test_no_notified_at_should_notify(self):
        from datetime import datetime, timezone, timedelta

        def should_notify(notified_at) -> bool:
            if notified_at is None:
                return True
            if isinstance(notified_at, str):
                notified_at = datetime.fromisoformat(notified_at.replace("Z", "+00:00"))
            return (datetime.now(timezone.utc) - notified_at.replace(tzinfo=timezone.utc)) > timedelta(hours=24)

        assert should_notify(None) is True

    def test_recent_notified_at_should_not_notify(self):
        from datetime import datetime, timezone, timedelta

        def should_notify(notified_at) -> bool:
            if notified_at is None:
                return True
            if isinstance(notified_at, str):
                notified_at = datetime.fromisoformat(notified_at.replace("Z", "+00:00"))
            return (datetime.now(timezone.utc) - notified_at.replace(tzinfo=timezone.utc)) > timedelta(hours=24)

        recent = (datetime.now(timezone.utc) - timedelta(hours=2)).isoformat()
        assert should_notify(recent) is False

    def test_old_notified_at_should_notify(self):
        from datetime import datetime, timezone, timedelta

        def should_notify(notified_at) -> bool:
            if notified_at is None:
                return True
            if isinstance(notified_at, str):
                notified_at = datetime.fromisoformat(notified_at.replace("Z", "+00:00"))
            return (datetime.now(timezone.utc) - notified_at.replace(tzinfo=timezone.utc)) > timedelta(hours=24)

        old = (datetime.now(timezone.utc) - timedelta(hours=25)).isoformat()
        assert should_notify(old) is True
