import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, radii, spacing, typography, shadows } from "../src/theme";

type Retailer = {
  name: string;
  logo: string;
  logoColor: string;
  price: number;
  distance: string;
  inStock: boolean;
  freeShipping: boolean;
  url: string;
  bestPrice?: boolean;
};

function buildRetailers(basePrice: number, brand: string, name: string): Retailer[] {
  const q = encodeURIComponent(`${brand} ${name}`);
  const raw: Omit<Retailer, "bestPrice">[] = [
    {
      name: "Amazon",
      logo: "a",
      logoColor: "#FF9900",
      price: Math.round((basePrice * 0.954) * 100) / 100,
      distance: "1.2 mi",
      inStock: true,
      freeShipping: true,
      url: `https://www.amazon.com/s?k=${q}`,
    },
    {
      name: "Sephora",
      logo: "S",
      logoColor: "#000",
      price: Math.round((basePrice * 0.98) * 100) / 100,
      distance: "0.7 mi",
      inStock: true,
      freeShipping: false,
      url: `https://www.sephora.com/search?keyword=${q}`,
    },
    {
      name: "Target",
      logo: "T",
      logoColor: "#CC0000",
      price: Math.round((basePrice * 1.01) * 100) / 100,
      distance: "2.1 mi",
      inStock: true,
      freeShipping: false,
      url: `https://www.target.com/s?searchTerm=${q}`,
    },
    {
      name: "Macy's",
      logo: "m",
      logoColor: "#E21B23",
      price: Math.round((basePrice * 1.04) * 100) / 100,
      distance: "3.1 mi",
      inStock: true,
      freeShipping: false,
      url: `https://www.macys.com/shop/featured/${q.replace(/%20/g, "+")}`,
    },
    {
      name: "Ulta Beauty",
      logo: "U",
      logoColor: "#7B2D8B",
      price: Math.round((basePrice * 1.00) * 100) / 100,
      distance: "1.8 mi",
      inStock: true,
      freeShipping: false,
      url: `https://www.ulta.com/search?search=${q}`,
    },
    {
      name: "Nordstrom",
      logo: "N",
      logoColor: "#1A1A1A",
      price: Math.round((basePrice * 1.00) * 100) / 100,
      distance: "4.3 mi",
      inStock: false,
      freeShipping: true,
      url: `https://www.nordstrom.com/sr?keyword=${q}`,
    },
  ];

  const sorted = [...raw].sort((a, b) => a.price - b.price);
  return sorted.map((r, i) => ({ ...r, bestPrice: i === 0 }));
}

// Simple letter-map for the visual "map"
const MAP_POSITIONS = [
  { letter: "U", top: "12%",  left: "60%" },
  { letter: "N", top: "28%",  left: "38%" },
  { letter: "m", top: "48%",  left: "22%" },
  { letter: "a", top: "46%",  left: "62%" },
  { letter: "S", top: "56%",  left: "48%" },
  { letter: "T", top: "66%",  left: "34%" },
];

export default function RetailerCompare() {
  const { product_id, name, brand, price: priceStr, image } = useLocalSearchParams<{
    product_id: string; name: string; brand: string; price: string; image: string;
  }>();

  const basePrice = parseFloat(priceStr || "0");
  const [retailers, setRetailers] = useState<Retailer[]>([]);
  const [updatedAgo, setUpdatedAgo] = useState(0);

  useEffect(() => {
    if (brand && name) {
      setRetailers(buildRetailers(basePrice, brand, name));
    }
    const t = setInterval(() => setUpdatedAgo((p) => p + 1), 1000);
    return () => clearInterval(t);
  }, [brand, name, basePrice]);

  const inStockCount = retailers.filter((r) => r.inStock).length;
  const best = retailers[0];
  const saving = best ? Math.round((basePrice - best.price) * 100) / 100 : 0;

  const letterMap: Record<string, string> = {
    "Amazon": "a", "Sephora": "S", "Target": "T",
    "Macy's": "m", "Ulta Beauty": "U", "Nordstrom": "N",
  };

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>

        {/* ── Header ─────────────────────────────────────────── */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={20} color={colors.textMain} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Find it near you</Text>
          <TouchableOpacity onPress={() => setRetailers(buildRetailers(basePrice, brand ?? "", name ?? ""))}>
            <Ionicons name="refresh-outline" size={20} color={colors.textMain} />
          </TouchableOpacity>
        </View>

        {/* ── Product summary ────────────────────────────────── */}
        <View style={s.productCard}>
          {image ? (
            <Image source={{ uri: decodeURIComponent(image) }} style={s.productImg} />
          ) : (
            <View style={[s.productImg, { backgroundColor: colors.surfaceSecondary }]} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={s.productBrand}>{brand?.toUpperCase()}</Text>
            <Text style={s.productName} numberOfLines={2}>{name}</Text>
            <Text style={s.productPrice}>List price ${basePrice.toFixed(2)}</Text>
          </View>
        </View>

        {/* ── Location ──────────────────────────────────────── */}
        <View style={s.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.primary} />
          <Text style={s.locationText}>New York, NY 10001 · within 5 miles</Text>
          <TouchableOpacity style={{ marginLeft: "auto" }}>
            <Text style={s.changeText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* ── Visual map ─────────────────────────────────────── */}
        <View style={s.mapWrap}>
          <View style={s.mapBg}>
            {/* Grid lines */}
            {[25, 50, 75].map((v) => (
              <View key={`h${v}`} style={[s.gridLine, { top: `${v}%`, left: 0, right: 0, height: 1 }]} />
            ))}
            {[25, 50, 75].map((v) => (
              <View key={`v${v}`} style={[s.gridLine, { left: `${v}%`, top: 0, bottom: 0, width: 1 }]} />
            ))}
            {/* Diagonal road */}
            <View style={s.road} />
            {/* Current location dot */}
            <View style={s.youDot} />
            {/* Retailer pins */}
            {MAP_POSITIONS.map((pos) => {
              const r = retailers.find((rt) => letterMap[rt.name] === pos.letter);
              const isActive = r?.inStock;
              return (
                <View
                  key={pos.letter}
                  style={[
                    s.mapPin,
                    { top: pos.top as any, left: pos.left as any },
                    isActive && s.mapPinActive,
                  ]}
                >
                  <Text style={[s.mapPinLetter, isActive && { color: "#fff" }]}>{pos.letter}</Text>
                </View>
              );
            })}
          </View>
          <View style={s.mapFooter}>
            <Text style={s.mapStat}>{inStockCount} of {retailers.length} retailers in stock nearby</Text>
            <Text style={s.mapUpdated}>Updated {updatedAgo}s ago</Text>
          </View>
        </View>

        {/* ── Best deal banner ───────────────────────────────── */}
        {best && saving > 0 && (
          <View style={s.dealBanner}>
            <Ionicons name="trending-down-outline" size={18} color={colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={s.dealTitle}>Save ${saving.toFixed(2)} at {best.name}</Text>
              <Text style={s.dealSub}>Cheapest in-stock option · {best.distance} away</Text>
            </View>
          </View>
        )}

        {/* ── Price comparison list ──────────────────────────── */}
        <View style={s.listHead}>
          <Text style={s.listTitle}>Compare prices</Text>
          <Text style={s.listSub}>Sorted by best price</Text>
        </View>

        {retailers.map((r, i) => (
          <TouchableOpacity
            key={r.name}
            style={[s.retailerRow, r.bestPrice && s.retailerRowBest]}
            activeOpacity={0.85}
            onPress={() => Linking.openURL(r.url)}
          >
            <View style={[s.retailerLogo, { backgroundColor: r.logoColor + "20" }]}>
              <Text style={[s.retailerLogoText, { color: r.logoColor }]}>{r.logo}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={s.retailerName}>{r.name}</Text>
                {r.bestPrice && (
                  <View style={s.bestBadge}><Text style={s.bestText}>BEST PRICE</Text></View>
                )}
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 3 }}>
                <Ionicons name="location-outline" size={11} color={colors.textMuted} />
                <Text style={s.retailerMeta}>{r.distance}</Text>
                <View style={[s.dot, { backgroundColor: r.inStock ? colors.success : colors.textMuted }]} />
                <Text style={s.retailerMeta}>{r.inStock ? "In stock" : "Out of stock"}</Text>
                {r.freeShipping && (
                  <>
                    <View style={s.dot} />
                    <Text style={[s.retailerMeta, { color: colors.success }]}>Free ship</Text>
                  </>
                )}
              </View>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={s.retailerPrice}>${r.price.toFixed(2)}</Text>
              <Text style={[s.retailerDiff, { color: r.price < basePrice ? colors.success : "#999" }]}>
                {r.price < basePrice ? `-$${(basePrice - r.price).toFixed(2)}` : `+$${(r.price - basePrice).toFixed(2)}`}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:              { flex: 1, backgroundColor: colors.background },
  header:            { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.xl, paddingVertical: spacing.md, gap: 12 },
  backBtn:           { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border },
  headerTitle:       { flex: 1, fontSize: 18, fontWeight: "700", color: colors.textMain, textAlign: "center" },
  productCard:       { flexDirection: "row", gap: 12, marginHorizontal: spacing.xl, backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.md, ...shadows.card, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.md },
  productImg:        { width: 56, height: 56, borderRadius: radii.md },
  productBrand:      { ...typography.brand },
  productName:       { fontSize: 15, fontWeight: "600", color: colors.textMain, marginTop: 3, lineHeight: 20 },
  productPrice:      { ...typography.small, marginTop: 4 },
  locationRow:       { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, backgroundColor: colors.surface, marginHorizontal: spacing.xl, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  locationText:      { fontSize: 13, color: colors.textMain, flex: 1 },
  changeText:        { fontSize: 13, fontWeight: "600", color: colors.primary },
  mapWrap:           { marginHorizontal: spacing.xl, marginBottom: spacing.md, borderRadius: radii.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
  mapBg:             { height: 200, backgroundColor: "#EDE8E0", position: "relative" },
  gridLine:          { position: "absolute", backgroundColor: "rgba(0,0,0,0.06)" },
  road:              { position: "absolute", top: "35%", left: "-10%", right: "-10%", height: 28, backgroundColor: "#D8D2C8", transform: [{ rotate: "-8deg" }] },
  youDot:            { position: "absolute", top: "50%", left: "42%", width: 14, height: 14, borderRadius: 7, backgroundColor: colors.primary, borderWidth: 2, borderColor: "#fff" },
  mapPin:            { position: "absolute", width: 28, height: 28, borderRadius: 14, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: colors.border, ...shadows.card },
  mapPinActive:      { backgroundColor: colors.ctaBg, borderColor: colors.ctaBg },
  mapPinLetter:      { fontSize: 11, fontWeight: "700", color: colors.textMain },
  mapFooter:         { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, paddingVertical: 10, backgroundColor: colors.surface },
  mapStat:           { flex: 1, fontSize: 13, fontWeight: "600", color: colors.textMain },
  mapUpdated:        { fontSize: 11.5, color: colors.textMuted },
  dealBanner:        { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: spacing.xl, marginBottom: spacing.md, backgroundColor: colors.sustainBg, borderRadius: radii.xl, padding: spacing.md, borderWidth: 1, borderColor: colors.success + "30" },
  dealTitle:         { fontSize: 14, fontWeight: "700", color: colors.success },
  dealSub:           { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  listHead:          { flexDirection: "row", alignItems: "baseline", gap: 8, paddingHorizontal: spacing.xl, marginBottom: spacing.sm },
  listTitle:         { fontSize: 13, fontWeight: "700", color: colors.textMuted, letterSpacing: 1, textTransform: "uppercase" },
  listSub:           { fontSize: 12, color: colors.textMuted, marginLeft: "auto" },
  retailerRow:       { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: spacing.xl, paddingVertical: 16, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  retailerRowBest:   { borderWidth: 1.5, borderColor: colors.success + "60", borderRadius: radii.lg, marginHorizontal: spacing.md, marginBottom: 4, paddingHorizontal: spacing.md },
  retailerLogo:      { width: 44, height: 44, borderRadius: radii.md, alignItems: "center", justifyContent: "center" },
  retailerLogoText:  { fontSize: 18, fontWeight: "800" },
  retailerName:      { fontSize: 15, fontWeight: "600", color: colors.textMain },
  bestBadge:         { backgroundColor: colors.success, paddingHorizontal: 7, paddingVertical: 2, borderRadius: radii.pill },
  bestText:          { fontSize: 9, fontWeight: "800", color: "#fff", letterSpacing: 0.5 },
  retailerMeta:      { fontSize: 11.5, color: colors.textMuted },
  dot:               { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textMuted },
  retailerPrice:     { fontSize: 16, fontWeight: "700", color: colors.textMain },
  retailerDiff:      { fontSize: 12, fontWeight: "600", marginTop: 2 },
});
