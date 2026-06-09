import { useCallback, useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
  RefreshControl, Dimensions, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, useAuth } from "../../src/api";
import { colors, radii, spacing, typography, shadows } from "../../src/theme";

const { width: W } = Dimensions.get("window");

type Product = {
  id: string; name: string; brand: string; price: number; image: string;
  category: string; derm_rating: number; reviews: number; trending?: boolean;
  cruelty_free: boolean; retailer_url?: string;
};

const OCCASIONS = [
  { label: "Wedding Guest", icon: "rose-outline" as const },
  { label: "Date Night",    icon: "wine-outline" as const },
  { label: "Office",        icon: "briefcase-outline" as const },
  { label: "Festival",      icon: "musical-notes-outline" as const },
  { label: "Brunch",        icon: "cafe-outline" as const },
  { label: "Night Out",     icon: "moon-outline" as const },
];

const STYLES = [
  { label: "Clean Girl",    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80" },
  { label: "Glam",          image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&q=80" },
  { label: "Skinimalism",   image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80" },
  { label: "Bold & Bright", image: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=400&q=80" },
];

const BRAND_LOGOS: Record<string, string> = {
  "Fenty Beauty":       "https://logo.clearbit.com/fentybeauty.com",
  "Rare Beauty":        "https://logo.clearbit.com/rarebeauty.com",
  "Charlotte Tilbury":  "https://logo.clearbit.com/charlottetilbury.com",
  "Glossier":           "https://logo.clearbit.com/glossier.com",
  "NARS":               "https://logo.clearbit.com/narscosmetics.com",
  "MAC Cosmetics":      "https://logo.clearbit.com/maccosmetics.com",
  "Urban Decay":        "https://logo.clearbit.com/urbandecay.com",
  "Too Faced":          "https://logo.clearbit.com/toofaced.com",
  "Benefit Cosmetics":  "https://logo.clearbit.com/benefitcosmetics.com",
  "NYX":                "https://logo.clearbit.com/nyxcosmetics.com",
  "Sephora Collection": "https://logo.clearbit.com/sephora.com",
};

const BRAND_COLORS: Record<string, { bg: string; text: string }> = {
  "Fenty Beauty":       { bg: "#1A1A1A", text: "#fff" },
  "Rare Beauty":        { bg: "#C4956A", text: "#fff" },
  "Charlotte Tilbury":  { bg: "#D4A843", text: "#fff" },
  "Glossier":           { bg: "#EDB8B8", text: "#2A2421" },
  "NARS":               { bg: "#4A2C2A", text: "#fff" },
  "MAC Cosmetics":      { bg: "#2A2421", text: "#fff" },
  "Urban Decay":        { bg: "#6B2D8B", text: "#fff" },
  "Too Faced":          { bg: "#E8A0BF", text: "#2A2421" },
  "Benefit Cosmetics":  { bg: "#FF69B4", text: "#fff" },
  "NYX":                { bg: "#222",    text: "#fff" },
  "Sephora Collection": { bg: "#C4667A", text: "#fff" },
};

const INSPO_FALLBACK = [
  { url: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=80", title: "Editorial" },
  { url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80", title: "Clean Beauty" },
  { url: "https://images.unsplash.com/photo-1519334050080-43d5c8c44ec1?w=400&q=80", title: "Red Lip" },
  { url: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=400&q=80", title: "Bold Eye" },
  { url: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&q=80", title: "Colour Edit" },
  { url: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&q=80", title: "Lip Collection" },
  { url: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80", title: "Skin First" },
  { url: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&q=80", title: "Glam" },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function InspoBoard() {
  const [items, setItems] = useState(INSPO_FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/inspo")
      .then((r) => {
        const list = r.data?.items;
        if (list?.length) setItems(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={s.sect}>
      <View style={s.sectHead}>
        <View>
          <Text style={s.sectTitle}>Inspo Board</Text>
          <Text style={s.sectSub}>Curated from around the world</Text>
        </View>
      </View>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginLeft: spacing.xl }} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
          {items.map((item, i) => (
            <View key={i} style={s.inspoCard}>
              <Image source={{ uri: item.url }} style={s.inspoImg} resizeMode="cover" />
              <View style={s.inspoOverlay}>
                <Text style={s.inspoTitle}>{item.title}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export default function Discover() {
  const { user } = useAuth() as any;
  const [products, setProducts] = useState<Product[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = useCallback(async () => {
    try {
      const res = await api.get("/beauty/products");
      setProducts(res.data.items || []);
    } catch {} finally { setRefreshing(false); }
  }, []);

  useEffect(() => { fetch(); }, []);

  const trending    = products.filter((p) => p.trending).slice(0, 8);
  const editorPicks = [...products].sort((a, b) => b.derm_rating - a.derm_rating).slice(0, 8);
  const newArrivals = products.slice(-6).reverse();

  const brands: { name: string; count: number }[] = [];
  const bMap: Record<string, number> = {};
  products.forEach((p) => { bMap[p.brand] = (bMap[p.brand] || 0) + 1; });
  Object.entries(bMap).sort((a, b) => b[1] - a[1]).forEach(([name, count]) => brands.push({ name, count }));

  const firstName = (user?.full_name || user?.name || "").split(" ")[0] || "there";

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetch(); }} tintColor={colors.primary} />}
      >
        {/* ── Greeting ─────────────────────────────────────── */}
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <Text style={s.greeting}>{getGreeting()}, {firstName}</Text>
            <Text style={s.subGreeting}>Your beauty edit.</Text>
          </View>
          <TouchableOpacity style={s.bell}>
            <Ionicons name="notifications-outline" size={20} color={colors.textMain} />
          </TouchableOpacity>
        </View>

        {/* ── Quick actions ─────────────────────────────────── */}
        <View style={s.quickRow}>
          {[
            { label: "Find a look",  icon: "search-outline",      route: "/(tabs)/beauty" },
            { label: "Face scan",    icon: "scan-outline",         route: "/facescan" },
            { label: "Ask advisor",  icon: "chatbubble-outline",   route: "/(tabs)/stylist" },
          ].map((q) => (
            <TouchableOpacity key={q.label} style={s.quickBtn} activeOpacity={0.8} onPress={() => router.push(q.route as any)}>
              <Ionicons name={q.icon as any} size={13} color={colors.textMain} />
              <Text style={s.quickText}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Hero banner ───────────────────────────────────── */}
        <TouchableOpacity style={s.hero} activeOpacity={0.93} onPress={() => router.push("/(tabs)/beauty" as any)}>
          <Image source={{ uri: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800&q=80" }} style={s.heroImg} />
          <View style={s.heroOverlay}>
            <Text style={s.heroEyebrow}>The Edit</Text>
            <Text style={s.heroTitle}>Beauty, refined.</Text>
            <View style={s.heroCta}><Text style={s.heroCtaText}>Explore today's collection</Text></View>
          </View>
        </TouchableOpacity>

        {/* ── Trending now ──────────────────────────────────── */}
        {trending.length > 0 && (
          <Sect title="Trending Now" sub="What everyone's reaching for this week">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
              {trending.map((p) => <HotCard key={p.id} p={p} />)}
            </ScrollView>
          </Sect>
        )}

        {/* ── Shop by style ─────────────────────────────────── */}
        <Sect title="Shop by Style" sub="Find your beauty mood">
          <View style={s.styleGrid}>
            {STYLES.map((st) => (
              <TouchableOpacity key={st.label} style={s.styleCard} activeOpacity={0.88} onPress={() => router.push("/(tabs)/beauty" as any)}>
                <Image source={{ uri: st.image }} style={s.styleImg} />
                <View style={s.styleOverlay}>
                  <Text style={s.styleLabel}>{st.label}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Sect>

        {/* ── Inspo Board ───────────────────────────────────── */}
        <InspoBoard />

        {/* ── Favorite brands ───────────────────────────────── */}
        {brands.length > 0 && (
          <Sect title="Your Brands" sub="The houses we love">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
              {brands.slice(0, 10).map((b) => {
                const bc = BRAND_COLORS[b.name] || { bg: colors.surfaceSecondary, text: colors.textMain };
                const logoUrl = BRAND_LOGOS[b.name];
                return (
                  <TouchableOpacity key={b.name} style={s.brandWrap} activeOpacity={0.85} onPress={() => router.push("/(tabs)/beauty" as any)}>
                    <View style={[s.brandCircle, { backgroundColor: logoUrl ? "#fff" : bc.bg }]}>
                      {logoUrl ? (
                        <Image source={{ uri: logoUrl }} style={s.brandLogo} resizeMode="contain" />
                      ) : (
                        <Text style={[s.brandLetter, { color: bc.text }]}>{b.name.charAt(0)}</Text>
                      )}
                    </View>
                    <Text style={s.brandName} numberOfLines={2}>{b.name}</Text>
                    <Text style={s.brandCount}>{b.count} products</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Sect>
        )}

        {/* ── Looks for any occasion ────────────────────────── */}
        <Sect title="Looks for Any Occasion" sub="From brunch to black tie">
          <View style={s.occasionGrid}>
            {OCCASIONS.map((o) => (
              <TouchableOpacity
                key={o.label}
                style={s.occasionCard}
                activeOpacity={0.85}
                onPress={() => router.push(`/event-tutorial?event_type=${o.label.toLowerCase().replace(/ /g, "-")}` as any)}
              >
                <Ionicons name={o.icon} size={20} color={colors.primary} />
                <Text style={s.occLabel}>{o.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Sect>

        {/* ── Editor's picks ────────────────────────────────── */}
        {editorPicks.length > 0 && (
          <Sect title="Editor's Picks" sub="Dermatologist-approved standouts">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
              {editorPicks.map((p) => <HotCard key={p.id} p={p} />)}
            </ScrollView>
          </Sect>
        )}

        {/* ── New arrivals ──────────────────────────────────── */}
        {newArrivals.length > 0 && (
          <Sect title="New Arrivals" sub="Just landed in LumiBeauty">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
              {newArrivals.map((p) => <HotCard key={p.id} p={p} />)}
            </ScrollView>
          </Sect>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function HotCard({ p }: { p: Product }) {
  return (
    <TouchableOpacity style={s.hotCard} onPress={() => router.push(`/product/${p.id}` as any)} activeOpacity={0.9}>
      <View style={s.hotImgWrap}>
        <Image source={{ uri: p.image }} style={s.hotImg} />
        <View style={s.hotBadge}>
          <Text style={s.hotBadgeText}>HOT</Text>
        </View>
      </View>
      <View style={s.hotBody}>
        <Text style={s.hotBrand} numberOfLines={1}>{p.brand.toUpperCase()}</Text>
        <Text style={s.hotName} numberOfLines={2}>{p.name}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 3, marginTop: 4 }}>
          <Ionicons name="star" size={10} color={colors.warning} />
          <Text style={s.hotRating}>{p.derm_rating}</Text>
        </View>
        <Text style={s.hotPrice}>${p.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
}

function Sect({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <View style={s.sect}>
      <View style={s.sectHead}>
        <View>
          <Text style={s.sectTitle}>{title}</Text>
          {sub && <Text style={s.sectSub}>{sub}</Text>}
        </View>
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: colors.background },
  header:       { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: 4 },
  greeting:     { fontSize: 22, fontWeight: "700", color: colors.textMain, letterSpacing: -0.3 },
  subGreeting:  { ...typography.small, marginTop: 2 },
  bell:         { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border },
  quickRow:     { flexDirection: "row", gap: 8, paddingHorizontal: spacing.xl, marginVertical: spacing.md },
  quickBtn:     { flex: 1, flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.surface, borderRadius: radii.pill, paddingVertical: 9, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.border, justifyContent: "center" },
  quickText:    { fontSize: 11.5, fontWeight: "500", color: colors.textMain },
  hero:         { marginHorizontal: spacing.xl, borderRadius: radii.xl, overflow: "hidden", marginBottom: spacing.md, height: 220 },
  heroImg:      { width: "100%", height: "100%", position: "absolute" },
  heroOverlay:  { flex: 1, justifyContent: "flex-end", padding: spacing.lg, backgroundColor: "rgba(0,0,0,0.42)" },
  heroEyebrow:  { fontSize: 10, letterSpacing: 3, fontWeight: "600", color: colors.primary, textTransform: "uppercase", marginBottom: 4 },
  heroTitle:    { fontSize: 26, fontWeight: "300", fontStyle: "italic", color: "#fff", letterSpacing: -0.5 },
  heroSub:      { fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  heroCta:      { marginTop: 12, backgroundColor: "rgba(255,255,255,0.15)", alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 7, borderRadius: radii.pill, borderWidth: 1, borderColor: "rgba(255,255,255,0.35)" },
  heroCtaText:  { color: "#fff", fontSize: 12, fontWeight: "500", letterSpacing: 0.3 },
  sect:         { marginBottom: spacing.lg },
  sectHead:     { paddingHorizontal: spacing.xl, marginBottom: 12 },
  sectTitle:    { fontSize: 17, fontWeight: "600", color: colors.textMain, letterSpacing: -0.2 },
  sectSub:      { ...typography.small, marginTop: 2 },
  hRow:         { paddingHorizontal: spacing.xl, gap: 12, paddingRight: spacing.xl },
  hotCard:      { width: 148, backgroundColor: colors.surface, borderRadius: radii.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  hotImgWrap:   { height: 148, backgroundColor: colors.surfaceSecondary },
  hotImg:       { width: "100%", height: "100%" },
  hotBadge:     { position: "absolute", top: 8, left: 8, backgroundColor: colors.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.pill },
  hotBadgeText: { color: colors.ctaText, fontSize: 8.5, fontWeight: "800", letterSpacing: 0.8 },
  hotBody:      { padding: 10 },
  hotBrand:     { fontSize: 9, letterSpacing: 1.5, fontWeight: "700", color: colors.textMuted, marginBottom: 2 },
  hotName:      { fontSize: 12.5, fontWeight: "600", color: colors.textMain, lineHeight: 17 },
  hotRating:    { fontSize: 11, fontWeight: "600", color: colors.textMain },
  hotPrice:     { fontSize: 13, fontWeight: "700", color: colors.primary, marginTop: 4 },
  styleGrid:    { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: spacing.xl, gap: 10 },
  styleCard:    { width: (W - spacing.xl * 2 - 10) / 2, height: 120, borderRadius: radii.lg, overflow: "hidden" },
  styleImg:     { width: "100%", height: "100%", position: "absolute" },
  styleOverlay: { flex: 1, justifyContent: "flex-end", padding: 12, backgroundColor: "rgba(0,0,0,0.38)" },
  styleLabel:   { fontSize: 14, fontWeight: "600", color: "#fff", letterSpacing: 0.2 },
  inspoCard:    { width: 160, height: 220, borderRadius: radii.lg, overflow: "hidden", backgroundColor: colors.surfaceSecondary },
  inspoImg:     { width: "100%", height: "100%", position: "absolute" },
  inspoOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 10, paddingBottom: 12, backgroundColor: "rgba(0,0,0,0.45)" },
  inspoTitle:   { fontSize: 12, fontWeight: "600", color: "#fff", letterSpacing: 0.3 },
  brandWrap:    { alignItems: "center", width: 80, marginRight: 4 },
  brandCircle:  { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  brandLogo:    { width: 44, height: 44 },
  brandLetter:  { fontSize: 22, fontWeight: "700" },
  brandName:    { fontSize: 10.5, fontWeight: "600", color: colors.textMain, textAlign: "center", marginTop: 6, lineHeight: 14 },
  brandCount:   { fontSize: 9.5, color: colors.textMuted, marginTop: 2 },
  occasionGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: spacing.xl, gap: 10 },
  occasionCard: { width: (W - spacing.xl * 2 - 20) / 3, backgroundColor: colors.surface, borderRadius: radii.lg, paddingVertical: 18, alignItems: "center", gap: 8, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  occLabel:     { fontSize: 10.5, fontWeight: "600", color: colors.textMain, textAlign: "center" },
});
