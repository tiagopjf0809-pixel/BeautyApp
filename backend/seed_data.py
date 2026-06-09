"""Seed data for Lumi."""
from datetime import datetime, timezone
import uuid


def px(photo_id: int) -> str:
    return f"https://images.pexels.com/photos/{photo_id}/pexels-photo-{photo_id}.jpeg?auto=compress&cs=tinysrgb&w=400&h=500&dpr=1"


# Curated Unsplash editorial images per beauty category
_BEAUTY_EDITORIAL: dict = {
    "foundation": [
        "1522335789203-aabd1fc54bc9",
        "1487412720507-e7ab37603c6f",
        "1570172619644-dfd03ed5d881",
        "1531746020798-e6953c6e8e04",
    ],
    "concealer": [
        "1570172619644-dfd03ed5d881",
        "1531746020798-e6953c6e8e04",
        "1522335789203-aabd1fc54bc9",
    ],
    "lip": [
        "1596462502278-27bfdc403348",
        "1519334050080-43d5c8c44ec1",
    ],
    "blush": [
        "1631730486784-74757d38e27f",
        "1522335789203-aabd1fc54bc9",
        "1487412720507-e7ab37603c6f",
    ],
    "contour": [
        "1512496015851-a90fb38ba796",
        "1570172619644-dfd03ed5d881",
        "1522335789203-aabd1fc54bc9",
    ],
    "eye": [
        "1526510747491-58f928ec870f",
        "1512496015851-a90fb38ba796",
        "1519334050080-43d5c8c44ec1",
    ],
}

_beauty_cat_counters: dict = {}


def _beauty_img(category: str) -> str:
    pool = _BEAUTY_EDITORIAL.get(category, _BEAUTY_EDITORIAL["foundation"])
    idx = _beauty_cat_counters.get(category, 0)
    _beauty_cat_counters[category] = idx + 1
    photo_id = pool[idx % len(pool)]
    return f"https://images.unsplash.com/photo-{photo_id}?w=400&h=500&fit=crop&q=80"


SIZES = ["XS", "S", "M", "L", "XL"]

# ── Verified photo pools by category (from Pexels search) ────────────────────
# Each ID was sourced from searching that exact category on Pexels

BLAZER_IDS   = [7202800, 20672172, 19060013, 19014600, 7202801, 4820233, 18999070, 8367851]
COAT_IDS     = [5970787, 14330813, 31977173, 6532108, 5263482, 4872122]
DRESS_IDS    = [17901631, 13452828, 1537494, 28192521, 6138908, 14805263, 9007213, 6540009]
SLIP_IDS     = [34967331, 34896846, 3746308, 12466603, 5822660, 20356200]
WRAP_IDS     = [34993753, 18891043, 32472851, 34586672, 36218677, 8031797]
MAXI_IDS     = [5651312, 20042388, 22847457, 31094920, 9611584, 5651313]
JEANS_IDS    = [12363299, 7588398, 15349649, 3873005, 5521809, 7716953, 346749]
KNIT_IDS     = [5789007, 6630848, 6842495, 14641437, 10592689, 5710038, 5789010, 7585681]
HOODIE_IDS   = [9901584, 18556218, 30283437, 16551228, 16551240, 5734616]
SKIRT_IDS    = [6171744, 5848788, 1670808, 32582756, 36730400, 7391128, 36730398, 19220820]
TROUSER_IDS  = [7202826, 8946961, 31400265, 18532851, 7202823, 7202775, 9291843, 7202768]
BLOUSE_IDS   = [37499467, 31033199, 26756782, 33268178, 7490355, 32649060, 16698351]
TSHIRT_IDS   = [6311537, 36908587, 19067391, 12168592, 35167868, 16997638, 2531120]
CARGO_IDS    = [37054167, 5365474, 30415877, 16449174, 18393526, 26088541]
LEATHER_IDS  = [9135983, 29878696, 30939235, 19583672, 21578435]
DENIM_J_IDS  = [15870127, 1769859, 11066981, 17229372, 5675657]
ATHLETIC_IDS = [5310885, 29242398, 16122098, 5310730, 7894597, 7200644, 16701770]
SHIRT_IDS    = [4120181, 18784721, 8989534, 30468634, 7760566]
BOOTS_IDS    = [26856061, 27174561, 6978975, 7273396]
POLO_IDS     = [26063373, 31438911, 12980904, 6447612]
WIND_IDS     = [6455839, 8455997, 29881471, 15046698, 5588326]


FASHION_PRODUCTS = [
    # ── COS ───────────────────────────────────────────────────────────────────
    {"name": "Oversized Linen Blazer", "brand": "COS", "price": 175.00,
     "style": "quiet luxury", "sustainable": True, "colors": ["beige", "stone"],
     "image": px(7202800),
     "color_images": {"beige": px(7202800), "stone": px(20672172)}},
    {"name": "Tailored Wool Coat", "brand": "COS", "price": 350.00,
     "style": "corporate", "sustainable": True, "colors": ["camel", "black"],
     "image": px(5970787),
     "color_images": {"camel": px(5970787), "black": px(14330813)}},

    # ── Aritzia ───────────────────────────────────────────────────────────────
    {"name": "Wide Leg Trousers", "brand": "Aritzia", "price": 128.00,
     "style": "minimal", "sustainable": False, "colors": ["black", "cream"],
     "image": px(7202826),
     "color_images": {"black": px(7202826), "cream": px(8946961)}},
    {"name": "Satin Slip Skirt", "brand": "Aritzia", "price": 138.00,
     "style": "quiet luxury", "sustainable": False, "colors": ["rust", "olive"],
     "image": px(34967331),
     "color_images": {"rust": px(34967331), "olive": px(34896846)}},

    # ── Levi's ────────────────────────────────────────────────────────────────
    {"name": "Vintage Wash Denim", "brand": "Levi's", "price": 89.00,
     "style": "vintage", "sustainable": True, "colors": ["navy", "grey"],
     "image": px(12363299),
     "color_images": {"navy": px(12363299), "grey": px(7588398)}},
    {"name": "High Rise Mom Jeans", "brand": "Levi's", "price": 98.00,
     "style": "vintage", "sustainable": True, "colors": ["light wash", "dark wash"],
     "image": px(15349649),
     "color_images": {"light wash": px(15349649), "dark wash": px(3873005)}},

    # ── Uniqlo ────────────────────────────────────────────────────────────────
    {"name": "Cashmere Crew Neck", "brand": "Uniqlo", "price": 99.00,
     "style": "minimal", "sustainable": False, "colors": ["cream", "beige", "black"],
     "image": px(5789007),
     "color_images": {"cream": px(5789007), "beige": px(6630848), "black": px(6842495)}},
    {"name": "Cropped Athletic Tank", "brand": "Uniqlo", "price": 19.99,
     "style": "athletic", "sustainable": False, "colors": ["black", "white"],
     "image": px(5310885),
     "color_images": {"black": px(5310885), "white": px(29242398)}},
    {"name": "Performance Leggings", "brand": "Uniqlo", "price": 39.99,
     "style": "athletic", "sustainable": False, "colors": ["black", "navy"],
     "image": px(16122098),
     "color_images": {"black": px(16122098), "navy": px(5310730)}},

    # ── Acne Studios ──────────────────────────────────────────────────────────
    {"name": "Sculpted Trench Coat", "brand": "Acne Studios", "price": 890.00,
     "style": "old money", "sustainable": True, "colors": ["beige"],
     "image": px(31977173),
     "color_images": {"beige": px(31977173)}},
    {"name": "Leather Chelsea Boots", "brand": "Acne Studios", "price": 540.00,
     "style": "old money", "sustainable": False, "colors": ["black", "brown"],
     "image": px(26856061),
     "color_images": {"black": px(26856061), "brown": px(27174561)}},

    # ── Zara ──────────────────────────────────────────────────────────────────
    {"name": "Boxy Cropped Tee", "brand": "Zara", "price": 25.99,
     "style": "streetwear", "sustainable": False, "colors": ["white", "black"],
     "image": px(6311537),
     "color_images": {"white": px(6311537), "black": px(36908587)}},
    {"name": "Cargo Pants", "brand": "Zara", "price": 59.99,
     "style": "streetwear", "sustainable": False, "colors": ["olive", "stone"],
     "image": px(37054167),
     "color_images": {"olive": px(37054167), "stone": px(5365474)}},
    {"name": "Graphic Crewneck", "brand": "Zara", "price": 35.99,
     "style": "streetwear", "sustainable": False, "colors": ["grey", "black"],
     "image": px(9901584),
     "color_images": {"grey": px(9901584), "black": px(18556218)}},

    # ── H&M ───────────────────────────────────────────────────────────────────
    {"name": "Pleated Midi Skirt", "brand": "H&M", "price": 49.99,
     "style": "minimal", "sustainable": True, "colors": ["olive", "stone"],
     "image": px(6171744),
     "color_images": {"olive": px(6171744), "stone": px(5848788)}},
    {"name": "Ribbed Tank Top", "brand": "H&M", "price": 12.99,
     "style": "minimal", "sustainable": False, "colors": ["white", "black", "cream"],
     "image": px(19067391),
     "color_images": {"white": px(19067391), "black": px(12168592), "cream": px(35167868)}},

    # ── Reformation ───────────────────────────────────────────────────────────
    {"name": "Silk Slip Dress", "brand": "Reformation", "price": 248.00,
     "style": "old money", "sustainable": True, "colors": ["rust", "cream"],
     "image": px(3746308),
     "color_images": {"rust": px(3746308), "cream": px(5822660)}},

    # ── Ganni ─────────────────────────────────────────────────────────────────
    {"name": "Logo Knit Cardigan", "brand": "Ganni", "price": 295.00,
     "style": "vintage", "sustainable": True, "colors": ["brown", "olive"],
     "image": px(14641437),
     "color_images": {"brown": px(14641437), "olive": px(10592689)}},

    # ── Everlane ──────────────────────────────────────────────────────────────
    {"name": "Badge Logo Crewneck Sweatshirt", "brand": "Everlane", "price": 78.00,
     "style": "casual", "sustainable": True, "colors": ["grey", "navy", "natural"],
     "image": "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/c3ed2e3b_1fd5.jpg?v=1776816006",
     "color_images": {
         "grey":    "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/c3ed2e3b_1fd5.jpg?v=1776816006",
         "navy":    "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/3cdbd88e_2cf8.jpg?v=1774378808",
         "natural": "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/6be4a313_d3fb.jpg?v=1774378808",
     },
     "retailer_url": "https://www.everlane.com/products/womens-badge-logo-crewneck-sweatshirt-grey"},
    {"name": "Linen Popover Shirtdress", "brand": "Everlane", "price": 88.00,
     "style": "minimal", "sustainable": True, "colors": ["white", "light blue", "black"],
     "image": "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/e8f272f4_694b.jpg?v=1775674808",
     "color_images": {
         "white":      "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/e8f272f4_694b.jpg?v=1775674808",
         "light blue": "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/f2455040_682f.jpg?v=1775674807",
         "black":      "https://cdn.shopify.com/s/files/1/0623/7916/3734/files/c01285ec_4013.jpg?v=1775674806",
     },
     "retailer_url": "https://www.everlane.com/products/womens-mini-popover-shirtdress-in-linen-white"},

    # ── ASOS ──────────────────────────────────────────────────────────────────
    {"name": "Wrap Midi Dress", "brand": "ASOS", "price": 49.99,
     "style": "casual", "sustainable": False, "colors": ["floral", "black", "rust"],
     "image": px(34993753),
     "color_images": {"floral": px(34993753), "black": px(18891043), "rust": px(32472851)}},
    {"name": "Oversized Denim Jacket", "brand": "ASOS", "price": 55.00,
     "style": "streetwear", "sustainable": False, "colors": ["light wash", "dark wash"],
     "image": px(15870127),
     "color_images": {"light wash": px(15870127), "dark wash": px(1769859)}},
    {"name": "Slim Tailored Trousers", "brand": "ASOS", "price": 45.00,
     "style": "corporate", "sustainable": False, "colors": ["black", "navy", "stone"],
     "image": px(31400265),
     "color_images": {"black": px(31400265), "navy": px(18532851), "stone": px(7202823)}},
    {"name": "Ribbed Knit Midi Skirt", "brand": "ASOS", "price": 38.00,
     "style": "minimal", "sustainable": False, "colors": ["cream", "brown", "black"],
     "image": px(1670808),
     "color_images": {"cream": px(1670808), "brown": px(32582756), "black": px(36730400)}},

    # ── Mango ─────────────────────────────────────────────────────────────────
    {"name": "Linen Suit Blazer", "brand": "Mango", "price": 119.99,
     "style": "corporate", "sustainable": False, "colors": ["ecru", "navy", "beige"],
     "image": px(19060013),
     "color_images": {"ecru": px(19060013), "navy": px(19014600), "beige": px(7202801)}},
    {"name": "Floral Print Midi Dress", "brand": "Mango", "price": 79.99,
     "style": "casual", "sustainable": False, "colors": ["floral multicolor"],
     "image": px(17901631),
     "color_images": {"floral multicolor": px(17901631)}},
    {"name": "Straight-Leg Jeans", "brand": "Mango", "price": 69.99,
     "style": "minimal", "sustainable": False, "colors": ["light blue", "dark blue", "black"],
     "image": px(5521809),
     "color_images": {"light blue": px(5521809), "dark blue": px(7716953), "black": px(346749)}},

    # ── & Other Stories ───────────────────────────────────────────────────────
    {"name": "Silk Blouse", "brand": "& Other Stories", "price": 95.00,
     "style": "quiet luxury", "sustainable": True, "colors": ["ivory", "dusty rose", "sage"],
     "image": px(37499467),
     "color_images": {"ivory": px(37499467), "dusty rose": px(31033199), "sage": px(26756782)}},
    {"name": "A-Line Wool Skirt", "brand": "& Other Stories", "price": 115.00,
     "style": "minimal", "sustainable": True, "colors": ["camel", "charcoal"],
     "image": px(7391128),
     "color_images": {"camel": px(7391128), "charcoal": px(36730398)}},
    {"name": "Oversized Knit Sweater", "brand": "& Other Stories", "price": 105.00,
     "style": "casual", "sustainable": True, "colors": ["oat", "rust", "forest green"],
     "image": px(5710038),
     "color_images": {"oat": px(5710038), "rust": px(5789010), "forest green": px(7585681)}},

    # ── Weekday ───────────────────────────────────────────────────────────────
    {"name": "Space Relaxed Jeans", "brand": "Weekday", "price": 79.95,
     "style": "streetwear", "sustainable": True, "colors": ["light blue", "black"],
     "image": px(3873005),
     "color_images": {"light blue": px(3873005), "black": px(5538035)}},
    {"name": "Organic Cotton Hoodie", "brand": "Weekday", "price": 65.00,
     "style": "streetwear", "sustainable": True, "colors": ["washed black", "grey", "brown"],
     "image": px(5734616),
     "color_images": {"washed black": px(5734616), "grey": px(16551240), "brown": px(16551243)}},
    {"name": "Boxy Graphic Tee", "brand": "Weekday", "price": 30.00,
     "style": "streetwear", "sustainable": True, "colors": ["white", "black", "yellow"],
     "image": px(16997638),
     "color_images": {"white": px(16997638), "black": px(2531120), "yellow": px(36908587)}},

    # ── Massimo Dutti ─────────────────────────────────────────────────────────
    {"name": "Double-Breasted Wool Coat", "brand": "Massimo Dutti", "price": 395.00,
     "style": "old money", "sustainable": False, "colors": ["camel", "dark grey"],
     "image": px(6532108),
     "color_images": {"camel": px(6532108), "dark grey": px(5263482)}},
    {"name": "Oxford Weave Shirt", "brand": "Massimo Dutti", "price": 89.95,
     "style": "corporate", "sustainable": False, "colors": ["white", "light blue", "ecru"],
     "image": px(8989534),
     "color_images": {"white": px(8989534), "light blue": px(30468634), "ecru": px(7760566)}},
    {"name": "Tailored Slim Trousers", "brand": "Massimo Dutti", "price": 129.95,
     "style": "corporate", "sustainable": False, "colors": ["navy", "charcoal", "beige"],
     "image": px(7202775),
     "color_images": {"navy": px(7202775), "charcoal": px(9291843), "beige": px(7202768)}},

    # ── Ted Baker ─────────────────────────────────────────────────────────────
    {"name": "Halterneck Midi Dress", "brand": "Ted Baker", "price": 195.00,
     "style": "casual", "sustainable": False, "colors": ["red", "ivory"],
     "image": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/2035928_609.jpg?v=1753971807",
     "color_images": {
         "red":   "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/2035928_609.jpg?v=1753971807",
         "ivory": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/2036907_145_ULTRA-WHITE_C4.jpg?v=1778508969",
     },
     "retailer_url": "https://www.tedbaker.com/products/halterneck-hankerchief-hem-midi-dress-salsa"},
    {"name": "VOULA Tailored Blazer", "brand": "Ted Baker", "price": 285.00,
     "style": "corporate", "sustainable": False, "colors": ["ivory", "stone", "navy"],
     "image": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/276101_IVORY_1.jpg?v=1778258138",
     "color_images": {
         "ivory": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/276101_IVORY_1.jpg?v=1778258138",
         "stone": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/WFED1-TC40047_LIGHT-TAN_6.jpg?v=1779183269",
         "navy":  "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/276101_IVORY_1.jpg?v=1778258138",
     },
     "retailer_url": "https://www.tedbaker.com/products/voula-ivory"},
    {"name": "Crochet Mini Skirt", "brand": "Ted Baker", "price": 165.00,
     "style": "casual", "sustainable": False, "colors": ["taupe", "navy"],
     "image": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/2035406_228.jpg?v=1751317320",
     "color_images": {
         "taupe": "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/2035406_228.jpg?v=1751317320",
         "navy":  "https://cdn.shopify.com/s/files/1/0892/5249/5681/files/WAENO-TI9M008_DENIM_6.jpg?v=1779184013",
     },
     "retailer_url": "https://www.tedbaker.com/products/crochet-mini-skirt-taupe-bisque"},

    # ── AllSaints ─────────────────────────────────────────────────────────────
    {"name": "Conroy Leather Biker Jacket", "brand": "AllSaints", "price": 399.00,
     "style": "streetwear", "sustainable": False, "colors": ["black", "tan"],
     "image": px(9135983),
     "color_images": {"black": px(9135983), "tan": px(29878696)}},
    {"name": "Pippa Knit Dress", "brand": "AllSaints", "price": 149.00,
     "style": "casual", "sustainable": False, "colors": ["black", "deep plum", "ivory"],
     "image": px(13452828),
     "color_images": {"black": px(13452828), "deep plum": px(1537494), "ivory": px(28192521)}},
    {"name": "Ramskull Oversized Tee", "brand": "AllSaints", "price": 55.00,
     "style": "streetwear", "sustainable": False, "colors": ["black", "washed grey"],
     "image": px(12168592),
     "color_images": {"black": px(12168592), "washed grey": px(16347192)}},

    # ── Sandro ────────────────────────────────────────────────────────────────
    {"name": "Tweed Collarless Jacket", "brand": "Sandro", "price": 490.00,
     "style": "quiet luxury", "sustainable": False, "colors": ["ecru", "black"],
     "image": px(9476355),
     "color_images": {"ecru": px(9476355), "black": px(17578435)}},
    {"name": "Floral Print Blouse", "brand": "Sandro", "price": 220.00,
     "style": "casual", "sustainable": False, "colors": ["ivory floral", "black floral"],
     "image": px(33268178),
     "color_images": {"ivory floral": px(33268178), "black floral": px(7490355)}},
    {"name": "Slim Tailored Pants", "brand": "Sandro", "price": 310.00,
     "style": "corporate", "sustainable": False, "colors": ["black", "camel", "ivory"],
     "image": px(5253944),
     "color_images": {"black": px(5253944), "camel": px(7202819), "ivory": px(7203892)}},

    # ── Nike ──────────────────────────────────────────────────────────────────
    {"name": "Tech Fleece Joggers", "brand": "Nike", "price": 110.00,
     "style": "athletic", "sustainable": False, "colors": ["black", "grey", "navy"],
     "image": px(7894597),
     "color_images": {"black": px(7894597), "grey": px(7200644), "navy": px(16701770)}},
    {"name": "Dri-FIT Sports Bra", "brand": "Nike", "price": 45.00,
     "style": "athletic", "sustainable": False, "colors": ["black", "white", "pink"],
     "image": px(5036893),
     "color_images": {"black": px(5036893), "white": px(4127497), "pink": px(7862953)}},
    {"name": "Windrunner Jacket", "brand": "Nike", "price": 135.00,
     "style": "athletic", "sustainable": False, "colors": ["black/white", "navy/red"],
     "image": px(6455839),
     "color_images": {"black/white": px(6455839), "navy/red": px(8455997)}},

    # ── Adidas ────────────────────────────────────────────────────────────────
    {"name": "Track Pants", "brand": "Adidas", "price": 65.00,
     "style": "streetwear", "sustainable": False, "colors": ["black", "navy", "grey"],
     "image": px(29881471),
     "color_images": {"black": px(29881471), "navy": px(15046698), "grey": px(5588326)}},
    {"name": "Oversized Trefoil Hoodie", "brand": "Adidas", "price": 75.00,
     "style": "streetwear", "sustainable": False, "colors": ["black", "white", "grey"],
     "image": px(16551285),
     "color_images": {"black": px(16551285), "white": px(3356607), "grey": px(16551290)}},

    # ── Ralph Lauren ──────────────────────────────────────────────────────────
    {"name": "Classic Fit Polo Shirt", "brand": "Ralph Lauren", "price": 98.00,
     "style": "old money", "sustainable": False, "colors": ["white", "navy", "red"],
     "image": px(26063373),
     "color_images": {"white": px(26063373), "navy": px(31438911), "red": px(12980904)}},
    {"name": "Chino Trousers", "brand": "Ralph Lauren", "price": 128.00,
     "style": "old money", "sustainable": False, "colors": ["khaki", "navy", "stone"],
     "image": px(5709310),
     "color_images": {"khaki": px(5709310), "navy": px(7202768), "stone": px(7203892)}},
    {"name": "Cable Knit Sweater", "brand": "Ralph Lauren", "price": 195.00,
     "style": "old money", "sustainable": False, "colors": ["cream", "navy", "camel"],
     "image": px(5352628),
     "color_images": {"cream": px(5352628), "navy": px(5710033), "camel": px(7585673)}},

    # ── Free People ───────────────────────────────────────────────────────────
    {"name": "Flowy Maxi Dress", "brand": "Free People", "price": 148.00,
     "style": "casual", "sustainable": False, "colors": ["ivory", "floral", "rust"],
     "image": px(5651312),
     "color_images": {"ivory": px(5651312), "floral": px(20042388), "rust": px(22847457)}},
    {"name": "Crochet Cover-Up Top", "brand": "Free People", "price": 88.00,
     "style": "casual", "sustainable": False, "colors": ["cream", "brown", "sage"],
     "image": px(32649060),
     "color_images": {"cream": px(32649060), "brown": px(16698351), "sage": px(20636648)}},
]

# Runtime uniqueness check — catches any accidental duplicates during development
_main_imgs = [p["image"] for p in FASHION_PRODUCTS]
assert len(_main_imgs) == len(set(_main_imgs)), \
    "Duplicate main images found: " + str([x for x in _main_imgs if _main_imgs.count(x) > 1])


# Brand search URL templates
BRAND_SEARCH_URLS: dict = {
    "Zara":               "https://www.zara.com/us/en/search?searchTerm={q}",
    "H&M":                "https://www2.hm.com/en_us/search-results.html?q={q}",
    "Uniqlo":             "https://www.uniqlo.com/us/en/search?q={q}",
    "COS":                "https://www.cos.com/en_usd/search/?q={q}",
    "Aritzia":            "https://www.aritzia.com/us/en/search?q={q}",
    "Reformation":        "https://www.thereformation.com/search?q={q}",
    "Everlane":           "https://www.everlane.com/search?query={q}",
    "Ganni":              "https://www.ganni.com/en-us/search?q={q}",
    "Levi's":             "https://www.levi.com/US/en_US/search?keywords={q}",
    "Acne Studios":       "https://www.acnestudios.com/us/en/search?q={q}",
    "ASOS":               "https://www.asos.com/search/?q={q}",
    "Mango":              "https://shop.mango.com/us/search?term={q}",
    "& Other Stories":    "https://www.stories.com/en_usd/search.html?q={q}",
    "Weekday":            "https://www.weekday.com/en_usd/search.html?q={q}",
    "Massimo Dutti":      "https://www.massimodutti.com/us/search?q={q}",
    "Ted Baker":          "https://www.tedbaker.com/us/search?q={q}",
    "AllSaints":          "https://www.allsaints.com/us/search/?q={q}",
    "Sandro":             "https://us.sandro-paris.com/en/search?q={q}",
    "Nike":               "https://www.nike.com/search?q={q}",
    "Adidas":             "https://www.adidas.com/us/search?q={q}",
    "Ralph Lauren":       "https://www.ralphlauren.com/search?query={q}",
    "Free People":        "https://www.freepeople.com/search/?q={q}",
    "Fenty Beauty":       "https://fentybeauty.com/search?q={q}",
    "Rare Beauty":        "https://www.rarebeauty.com/search?q={q}",
    "Charlotte Tilbury":  "https://www.charlottetilbury.com/us/search/{q}",
    "Sephora Collection": "https://www.sephora.com/search?keyword={q}",
    "MAC Cosmetics":      "https://www.maccosmetics.com/search?q={q}",
    "Glossier":           "https://www.glossier.com/search?query={q}",
    "NARS":               "https://www.narscosmetics.com/search?q={q}",
    "Too Faced":          "https://www.toofaced.com/search?q={q}",
    "Urban Decay":        "https://www.urbandecay.com/search?q={q}",
    "Benefit Cosmetics":  "https://www.benefitcosmetics.com/en-us/search#q={q}",
    "NYX":                "https://www.nyxcosmetics.com/search?q={q}",
}


def get_budget_category(price: float) -> str:
    if price < 50:
        return "Under $50"
    if price < 100:
        return "$50–$100"
    return "$100+"


def _fashion_search_url(brand: str, product_name: str) -> str:
    """Build a fashion retailer search URL. Strips the brand name from the query
    to avoid zero-results (e.g. searching "Ganni" on ganni.com is redundant)."""
    template = BRAND_SEARCH_URLS.get(brand, "")
    if not template:
        return ""
    # Use just the product name — brand prefix is implied by the website
    query = product_name.replace(" ", "+")
    return template.replace("{q}", query)


def build_fashion_products():
    out = []
    for p in FASHION_PRODUCTS:
        # Use explicit product page URL if set, otherwise fall back to brand search
        retailer_url = p.get("retailer_url") or _fashion_search_url(p["brand"], p["name"])
        out.append({
            "id": str(uuid.uuid4()),
            "type": "fashion",
            "name": p["name"],
            "brand": p["brand"],
            "price": p["price"],
            "image": p["image"],
            "color_images": p.get("color_images", {}),
            "colors": p["colors"],
            "sizes": SIZES,
            "style": p["style"],
            "sustainable": p["sustainable"],
            "budget_category": get_budget_category(p["price"]),
            "description": f"A {p['style']} {p['name'].lower()} by {p['brand']}. Versatile, refined, and made to elevate any outfit.",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "retailer_url": retailer_url,
        })
    return out


# ── Beauty products ───────────────────────────────────────────────────────────
# All photo IDs sourced from Pexels makeup/cosmetics category searches

BEAUTY_PRODUCTS = [
    # Foundations & Concealers — from Pexels "foundation makeup cosmetics" search
    {"name": "Pro Filt'r Soft Matte Foundation", "brand": "Fenty Beauty",
     "category": "foundation", "price": 41.00, "image": px(7256102),
     "shades": ["110", "150", "180", "230", "290", "330", "380", "430", "480"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["oily", "combination", "normal"],
     "cruelty_free": True, "ingredient_safety": "Clean (no parabens)", "derm_rating": 4.6, "reviews": 12450},

    {"name": "Liquid Touch Weightless Foundation", "brand": "Rare Beauty",
     "category": "foundation", "price": 30.00, "image": px(13307114),
     "shades": ["120N", "200W", "260W", "320N", "400W", "470N"],
     "skin_tones": ["light", "medium", "tan", "deep"], "skin_types": ["dry", "normal", "combination"],
     "cruelty_free": True, "ingredient_safety": "Vegan, clean", "derm_rating": 4.7, "reviews": 8920},

    {"name": "Airbrush Flawless Foundation", "brand": "Charlotte Tilbury",
     "category": "foundation", "price": 55.00, "image": px(12969381),
     "shades": ["2 Fair", "5 Neutral", "8 Warm", "11 Tan", "14 Deep"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["normal", "combination", "dry"],
     "cruelty_free": True, "ingredient_safety": "Hyaluronic-acid based", "derm_rating": 4.5, "reviews": 6780},

    {"name": "Pro Filt'r Instant Retouch Concealer", "brand": "Fenty Beauty",
     "category": "concealer", "price": 29.00, "image": px(12323047),
     "shades": ["120", "210", "290", "340", "410"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Clean", "derm_rating": 4.4, "reviews": 9100},

    {"name": "Liquid Touch Brightening Concealer", "brand": "Rare Beauty",
     "category": "concealer", "price": 22.00, "image": px(7256120),
     "shades": ["150N", "240W", "330C", "440W"],
     "skin_tones": ["light", "medium", "tan", "deep"], "skin_types": ["dry", "normal"],
     "cruelty_free": True, "ingredient_safety": "Vegan, niacinamide", "derm_rating": 4.6, "reviews": 7340},

    # Lips — from Pexels "lipstick makeup product" search
    {"name": "Soft Pinch Tinted Lip Oil", "brand": "Rare Beauty",
     "category": "lip", "price": 22.00, "image": px(30408335),
     "shades": ["Joy", "Hope", "Faith", "Believe", "Inspire"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Jojoba + avocado oil", "derm_rating": 4.8, "reviews": 15200},

    {"name": "Pillow Talk Lipstick", "brand": "Charlotte Tilbury",
     "category": "lip", "price": 38.00, "image": px(6867202),
     "shades": ["Original", "Medium", "Intense", "Big"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Clean", "derm_rating": 4.9, "reviews": 18420},

    {"name": "Gloss Bomb Universal Lip Luminizer", "brand": "Fenty Beauty",
     "category": "lip", "price": 21.00, "image": px(7256149),
     "shades": ["Fenty Glow", "Diamond Milk", "Hot Chocolit", "Riri"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Shea butter base", "derm_rating": 4.7, "reviews": 21000},

    # Blush & Contour — from Pexels "blush contour makeup" search
    {"name": "Soft Pinch Liquid Blush", "brand": "Rare Beauty",
     "category": "blush", "price": 23.00, "image": px(6713329),
     "shades": ["Joy", "Bliss", "Hope", "Encourage", "Grateful"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan", "derm_rating": 4.8, "reviews": 26000},

    {"name": "Cheek-Hugging Blush", "brand": "Fenty Beauty",
     "category": "blush", "price": 24.00, "image": px(12346560),
     "shades": ["Strawberry Drip", "Petal Poppin", "Daiquiri Dip"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Clean", "derm_rating": 4.5, "reviews": 8800},

    {"name": "Match Stix Matte Contour Skinstick", "brand": "Fenty Beauty",
     "category": "contour", "price": 27.00, "image": px(5420688),
     "shades": ["Amber", "Truffle", "Mocha", "Espresso"],
     "skin_tones": ["light", "medium", "tan", "deep"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Clean", "derm_rating": 4.6, "reviews": 7400},

    {"name": "Hollywood Contour Wand", "brand": "Charlotte Tilbury",
     "category": "contour", "price": 42.00, "image": px(13714621),
     "shades": ["Fair", "Medium", "Tan", "Deep"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["normal", "dry"],
     "cruelty_free": True, "ingredient_safety": "Hyaluronic-acid", "derm_rating": 4.7, "reviews": 5600},

    # Eyes — from Pexels "eyeshadow palette makeup" and "mascara eyeliner" searches
    {"name": "Perfect Strokes Matte Liquid Liner", "brand": "Rare Beauty",
     "category": "eye", "price": 20.00, "image": px(3119),
     "shades": ["Daring", "Bold", "Mysterious"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan", "derm_rating": 4.5, "reviews": 4200},

    {"name": "Pillow Talk Eyeshadow Palette", "brand": "Charlotte Tilbury",
     "category": "eye", "price": 56.00, "image": px(396129),
     "shades": ["Original", "Dreams"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Clean", "derm_rating": 4.8, "reviews": 9200},

    {"name": "Snap Shadows Mix & Match Palette", "brand": "Fenty Beauty",
     "category": "eye", "price": 29.00, "image": px(17156387),
     "shades": ["Cool Neutrals", "Rose", "Smoky"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Clean", "derm_rating": 4.4, "reviews": 5300},

    # Sephora Collection
    {"name": "Best Skin Ever Liquid Foundation", "brand": "Sephora Collection",
     "category": "foundation", "price": 20.00, "image": px(12323044),
     "shades": ["10N", "20N", "30W", "40C", "55N", "70W"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["normal", "combination", "oily"],
     "cruelty_free": True, "ingredient_safety": "Vegan, cruelty-free", "derm_rating": 4.3, "reviews": 11200},

    {"name": "Colorful Eyeshadow", "brand": "Sephora Collection",
     "category": "eye", "price": 13.00, "image": px(17471725),
     "shades": ["Stone Cold", "Bronze Age", "In The Buff", "Plum Pop", "Midnight"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan", "derm_rating": 4.2, "reviews": 6800},

    {"name": "Lip Stain", "brand": "Sephora Collection",
     "category": "lip", "price": 14.00, "image": px(14839826),
     "shades": ["01 Always Red", "12 Berry Smoothie", "25 Plum Wine", "36 Nude"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan, long-wear formula", "derm_rating": 4.4, "reviews": 9300},

    # MAC Cosmetics
    {"name": "Studio Fix Fluid Foundation", "brand": "MAC Cosmetics",
     "category": "foundation", "price": 42.00, "image": px(7290179),
     "shades": ["NC15", "NC25", "NC35", "NC42", "NC50", "NW35", "NW45", "NW55"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["oily", "combination"],
     "cruelty_free": False, "ingredient_safety": "Dermatologist-tested", "derm_rating": 4.5, "reviews": 15600},

    {"name": "Ruby Woo Lipstick", "brand": "MAC Cosmetics",
     "category": "lip", "price": 22.00, "image": px(7290642),
     "shades": ["Ruby Woo", "Velvet Teddy", "Whirl", "Mehr", "Brave"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": False, "ingredient_safety": "Long-wearing matte formula", "derm_rating": 4.7, "reviews": 22400},

    {"name": "Retro Matte Liquid Lipcolour", "brand": "MAC Cosmetics",
     "category": "lip", "price": 25.00, "image": px(7256137),
     "shades": ["Fashion Legacy", "High Drama", "Burnt Spice", "Carnivorous"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": False, "ingredient_safety": "Transfer-resistant", "derm_rating": 4.5, "reviews": 8700},

    # Glossier
    {"name": "Perfecting Skin Tint", "brand": "Glossier",
     "category": "foundation", "price": 30.00, "image": px(5731810),
     "shades": ["Light", "Medium", "Medium Dark", "Dark"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Skincare-first, fragrance-free", "derm_rating": 4.4, "reviews": 14200},

    {"name": "Boy Brow", "brand": "Glossier",
     "category": "eye", "price": 18.00, "image": px(7675878),
     "shades": ["Blonde", "Brown", "Black", "Clear"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan, conditioning formula", "derm_rating": 4.8, "reviews": 31500},

    {"name": "Cloud Paint Blush", "brand": "Glossier",
     "category": "blush", "price": 20.00, "image": px(7588586),
     "shades": ["Dawn", "Dusk", "Haze", "Beam", "Puff", "Storm"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan, buildable coverage", "derm_rating": 4.7, "reviews": 19800},

    # NARS
    {"name": "Natural Radiant Longwear Foundation", "brand": "NARS",
     "category": "foundation", "price": 57.00, "image": px(33793986),
     "shades": ["Gobi", "Barcelona", "Syracuse", "Macao", "Fiji"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["normal", "dry", "combination"],
     "cruelty_free": False, "ingredient_safety": "Dermatologist-tested, SPF 12", "derm_rating": 4.6, "reviews": 12300},

    {"name": "Blush", "brand": "NARS",
     "category": "blush", "price": 33.00, "image": px(6713324),
     "shades": ["Orgasm", "Deep Throat", "Desire", "Sin", "Torrid"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": False, "ingredient_safety": "Buildable, blendable formula", "derm_rating": 4.8, "reviews": 28700},

    {"name": "Afterglow Lip Balm", "brand": "NARS",
     "category": "lip", "price": 30.00, "image": px(7256145),
     "shades": ["Orgasm", "Dolce Vita", "Torrid", "In Deep"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": False, "ingredient_safety": "Hydrating shea + vitamin E", "derm_rating": 4.5, "reviews": 7600},

    # Too Faced
    {"name": "Born This Way Foundation", "brand": "Too Faced",
     "category": "foundation", "price": 44.00, "image": px(7256094),
     "shades": ["Swan", "Ivory", "Sand", "Golden", "Chestnut", "Espresso"],
     "skin_tones": ["fair", "light", "medium", "tan", "deep"], "skin_types": ["normal", "dry", "combination"],
     "cruelty_free": True, "ingredient_safety": "Coconut water + alpine rose", "derm_rating": 4.5, "reviews": 18900},

    {"name": "Better Than Sex Mascara", "brand": "Too Faced",
     "category": "eye", "price": 27.00, "image": px(12323057),
     "shades": ["Black", "Blackout", "Black Noir"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Collagen-infused formula", "derm_rating": 4.7, "reviews": 35200},

    {"name": "Peach Perfect Comfort Matte Foundation", "brand": "Too Faced",
     "category": "foundation", "price": 41.00, "image": px(12323034),
     "shades": ["Peaches & Cream", "Warm Nude", "Sand", "Caramel"],
     "skin_tones": ["fair", "light", "medium", "tan"], "skin_types": ["oily", "combination"],
     "cruelty_free": True, "ingredient_safety": "Peach extract, mattifying", "derm_rating": 4.4, "reviews": 11400},

    # Urban Decay
    {"name": "Naked Eyeshadow Palette", "brand": "Urban Decay",
     "category": "eye", "price": 54.00, "image": px(7290609),
     "shades": ["Sin", "Naked", "Sidecar", "Buck", "Half Baked", "Smog", "Darkhorse", "Toasted", "Hustle"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan, long-wearing", "derm_rating": 4.8, "reviews": 48200},

    {"name": "24/7 Glide-On Eye Pencil", "brand": "Urban Decay",
     "category": "eye", "price": 24.00, "image": px(4620875),
     "shades": ["Zero (black)", "Bourbon", "Rockstar", "Bruise", "Midnight Cowboy"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vitamin E + jojoba oil", "derm_rating": 4.6, "reviews": 19300},

    # Benefit Cosmetics
    {"name": "Gimme Brow+ Volumizing Pencil", "brand": "Benefit Cosmetics",
     "category": "eye", "price": 24.00, "image": px(4774061),
     "shades": ["Blonde", "Warm Golden Brown", "Medium Brown", "Soft Black"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": False, "ingredient_safety": "Micro-fine fiber formula", "derm_rating": 4.7, "reviews": 22800},

    {"name": "Dandelion Blush", "brand": "Benefit Cosmetics",
     "category": "blush", "price": 32.00, "image": px(36138114),
     "shades": ["Dandelion (pink)", "Rockateur (rose-gold)", "Coralista (coral)"],
     "skin_tones": ["fair", "light", "medium"], "skin_types": ["all"],
     "cruelty_free": False, "ingredient_safety": "Talc-free formula", "derm_rating": 4.5, "reviews": 14600},

    # NYX
    {"name": "Lip Lingerie Lip Liner", "brand": "NYX",
     "category": "lip", "price": 10.00, "image": px(4889718),
     "shades": ["Nude", "Espresso", "Berry", "Pink", "Red"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan formula", "derm_rating": 4.4, "reviews": 13500},

    {"name": "Matte Setting Spray", "brand": "NYX",
     "category": "contour", "price": 12.00, "image": px(12955707),
     "shades": ["Dewy Finish", "Matte Finish", "Radiant Finish"],
     "skin_tones": ["all"], "skin_types": ["all"],
     "cruelty_free": True, "ingredient_safety": "Vegan, oil-free", "derm_rating": 4.5, "reviews": 28400},
]


def _beauty_sephora_url(brand: str, product_name: str) -> str:
    """All beauty products route to Sephora search — reliable, always shows the real product."""
    keyword = f"{brand} {product_name}".replace("'", "").replace("&", "").replace(" ", "+")
    return f"https://www.sephora.com/search?keyword={keyword}"


def build_beauty_products():
    _beauty_cat_counters.clear()
    out = []
    for p in BEAUTY_PRODUCTS:
        out.append({
            "id": str(uuid.uuid4()),
            "type": "beauty",
            "name": p["name"],
            "brand": p["brand"],
            "category": p["category"],
            "price": p["price"],
            "image": _beauty_img(p["category"]),
            "shades": p["shades"],
            "compatible_skin_tones": p["skin_tones"],
            "compatible_skin_types": p["skin_types"],
            "cruelty_free": p["cruelty_free"],
            "ingredient_safety": p["ingredient_safety"],
            "derm_rating": p["derm_rating"],
            "reviews": p["reviews"],
            "trending": p["reviews"] > 10000,
            "description": f"{p['name']} from {p['brand']} — beloved for its formula and shade range.",
            "retailer_url": _beauty_sephora_url(p["brand"], p["name"]),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    return out
