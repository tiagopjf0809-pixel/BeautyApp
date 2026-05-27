"""
Price-check scheduler — runs every 6 hours via APScheduler.
Wired into FastAPI lifespan in server.py.
"""
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from datetime import datetime, timezone
import httpx, logging

logger = logging.getLogger("lumi.scheduler")
scheduler = AsyncIOScheduler()

def init_scheduler(db):
    """Call from FastAPI lifespan after DB is ready."""

    async def check_prices():
        logger.info("Price check job starting...")
        try:
            # Get all wishlist items that have a product_url and baseline_price
            items = await db.wishlists.find(
                {"product_url": {"$ne": None}, "baseline_price": {"$ne": None}},
                {"_id": 0, "id": 1, "user_id": 1, "product_id": 1, "baseline_price": 1, "product_url": 1}
            ).to_list(length=2000)

            checked = 0
            drops = 0
            for item in items:
                try:
                    # Look up current price from products collection
                    product = await db.products.find_one({"id": item.get("product_id")}, {"price": 1})
                    if not product:
                        continue

                    current = float(product["price"])
                    baseline = float(item["baseline_price"])

                    # Update current_price and last_checked_at
                    await db.wishlists.update_one(
                        {"id": item["id"]},
                        {"$set": {"current_price": current, "last_checked_at": datetime.now(timezone.utc).isoformat()}}
                    )

                    # Check for ≥10% drop
                    if baseline > 0 and current < baseline and (baseline - current) / baseline >= 0.10:
                        from services.notification_service import get_user_tokens, send_push, should_notify
                        if await should_notify(db, item["id"]):
                            tokens = await get_user_tokens(db, item["user_id"])
                            if tokens:
                                pct = int((baseline - current) / baseline * 100)
                                product_doc = await db.products.find_one({"id": item.get("product_id")}, {"name": 1, "brand": 1})
                                name = f"{product_doc['brand']} {product_doc['name']}" if product_doc else "An item"
                                await send_push(
                                    tokens,
                                    title=f"Price drop! {pct}% off 🎉",
                                    body=f"{name} dropped from ${baseline:.2f} to ${current:.2f}",
                                    data={"product_id": item.get("product_id"), "screen": "wishlist"}
                                )
                                await db.wishlists.update_one(
                                    {"id": item["id"]},
                                    {"$set": {"notified_at": datetime.now(timezone.utc).isoformat()}}
                                )
                                drops += 1
                    checked += 1
                except Exception as e:
                    logger.warning(f"Price check error for {item.get('id')}: {e}")

            logger.info(f"Price check complete: {checked} checked, {drops} notifications sent")
        except Exception as e:
            logger.error(f"Price check job failed: {e}")

    scheduler.add_job(check_prices, "interval", hours=6, id="price_check", replace_existing=True)
    scheduler.start()
    logger.info("Scheduler started (price check every 6h)")
    return scheduler
