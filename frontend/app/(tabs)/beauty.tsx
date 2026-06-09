import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../src/api";
import { colors, radii, spacing, typography, shadows } from "../../src/theme";

type Beauty = {
  id: string; name: string; brand: string; price: number; image: string;
  category: string; shades?: string[]; cruelty_free: boolean;
  ingredient_safety: string; derm_rating: number; reviews: number; trending?: boolean;
  retailer_url?: string;
};

const CATEGORIES = [
  { key: "all",        label: "All" },
  { key: "foundation", label: "Foundation" },
  { key: "concealer",  label: "Concealer" },
  { key: "blush",      label: "Blush" },
  { key: "lip",        label: "Lip" },
  { key: "eye",        label: "Eye" },
  { key: "contour",    label: "Contour" },
];

const GUIDES = [
  { id: "1", title: "Clean Girl Aesthetic",  level: "Beginner",     duration: "6m",  steps: 4, eventType: "casual",  thumb: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80" },
  { id: "2", title: "Smoky Eye Glam",        level: "Intermediate", duration: "12m", steps: 6, eventType: "party",   thumb: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&q=80" },
  { id: "3", title: "Bronze & Glow",         level: "Intermediate", duration: "10m", steps: 5, eventType: "date",    thumb: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=80" },
  { id: "4", title: "Dewy Skin",             level: "Beginner",     duration: "8m",  steps: 4, eventType: "work",    thumb: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80" },
  { id: "5", title: "Bold Red Lip",          level: "Beginner",     duration: "5m",  steps: 3, eventType: "wedding", thumb: "https://images.unsplash.com/photo-1519334050080-43d5c8c44ec1?w=400&q=80" },
];

const YOUTUBE_VIDEOS = [
  { id: "yt1", title: "Clean Girl Aesthetic Makeup",  creator: "Mikayla Nogueira", duration: "12m", thumb: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80", url: "https://www.youtube.com/results?search_query=clean+girl+aesthetic+makeup+tutorial" },
  { id: "yt2", title: "Classic Smokey Eye Tutorial",  creator: "Tati",             duration: "15m", thumb: "https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=400&q=80", url: "https://www.youtube.com/results?search_query=classic+smokey+eye+tutorial" },
  { id: "yt3", title: "Soft Glam Everyday Makeup",    creator: "NikkieTutorials",  duration: "18m", thumb: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=400&q=80", url: "https://www.youtube.com/results?search_query=soft+glam+everyday+makeup+nikkie" },
  { id: "yt4", title: "No-Makeup Makeup Look",        creator: "Lisa Eldridge",    duration: "10m", thumb: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&q=80", url: "https://www.youtube.com/results?search_query=no+makeup+makeup+look+lisa+eldridge" },
];

const VOICE_GUIDES = [
  { id: "v1", title: "Clean Girl, hands-free", desc: "Walk through prep, base, brows and a fresh flush at your own pace.", mins: 7, steps: 5, eventType: "casual" },
  { id: "v2", title: "Smokey Eye, step-by-step", desc: "Eyes closed? No problem. Blend by blend guidance.", mins: 12, steps: 7, eventType: "party" },
];

export default function Beauty() {
  const [items, setItems]       = useState<Beauty[]>([]);
  const [loading, setLoading]   = useState(true);
  const [category, setCategory] = useState("all");
  const [latestScan, setLatest] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    const params: any = {};
    if (category !== "all") params.category = category;
    api.get("/beauty/products", { params })
      .then((r) => setItems(r.data.items || []))
      .finally(() => setLoading(false));
  }, [category]);

  useEffect(() => {
    api.get("/beauty/face-scan/latest").then((r) => setLatest(r.data)).catch(() => {});
  }, []);

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

        {/* ── Header ────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.title}>Beauty</Text>
          <Text style={s.sub}>Curated for your unique features</Text>
        </View>

        {/* ── AI Face Scan card ─────────────────────────────── */}
        <TouchableOpacity style={s.scanCard} activeOpacity={0.9} onPress={() => router.push("/facescan" as any)}>
          <View style={{ flex: 1 }}>
            <Text style={s.overline}>AI · Face Scan</Text>
            <Text style={s.scanTitle}>
              {latestScan?.analysis ? "Re-scan your look" : "Find your perfect match"}
            </Text>
            {latestScan?.analysis && (
              <Text style={s.scanResult}>
                Last analysis: {latestScan.analysis.skin_tone} · {latestScan.analysis.undertone}
              </Text>
            )}
            <TouchableOpacity style={s.scanBtn} onPress={() => router.push("/facescan" as any)} activeOpacity={0.85}>
              <Ionicons name="scan-outline" size={15} color={colors.ctaText} />
              <Text style={s.scanBtnText}>{latestScan?.analysis ? "Scan again" : "Start Face Scan"}</Text>
            </TouchableOpacity>
          </View>
          <View style={s.scanIconWrap}>
            <Ionicons name="scan-circle-outline" size={36} color={colors.primary} />
          </View>
        </TouchableOpacity>

        {/* ── Quick links grid ──────────────────────────────── */}
        <View style={s.quickLinksRow}>
          <TouchableOpacity style={s.quickLink} activeOpacity={0.88} onPress={() => router.push("/routine" as any)}>
            <View style={[s.quickLinkIcon, { backgroundColor: "rgba(196,154,108,0.14)" }]}>
              <Ionicons name="list-outline" size={18} color={colors.primary} />
            </View>
            <Text style={s.quickLinkLabel}>My Routine</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickLink} activeOpacity={0.88} onPress={() => router.push("/vanity" as any)}>
            <View style={[s.quickLinkIcon, { backgroundColor: "rgba(196,130,160,0.14)" }]}>
              <Ionicons name="color-palette-outline" size={18} color="#C97FAB" />
            </View>
            <Text style={s.quickLinkLabel}>My Vanity</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickLink} activeOpacity={0.88} onPress={() => router.push("/my-looks" as any)}>
            <View style={[s.quickLinkIcon, { backgroundColor: "rgba(122,158,114,0.12)" }]}>
              <Ionicons name="bookmark-outline" size={18} color={colors.success} />
            </View>
            <Text style={s.quickLinkLabel}>My Looks</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickLink} activeOpacity={0.88} onPress={() => router.push("/facescan" as any)}>
            <View style={[s.quickLinkIcon, { backgroundColor: "rgba(242,237,230,0.07)" }]}>
              <Ionicons name="scan-outline" size={18} color={colors.textMain} />
            </View>
            <Text style={s.quickLinkLabel}>Face Scan</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickLink} activeOpacity={0.88} onPress={() => router.push("/skinscan" as any)}>
            <View style={[s.quickLinkIcon, { backgroundColor: "rgba(122,158,114,0.12)" }]}>
              <Ionicons name="flower-outline" size={18} color={colors.success} />
            </View>
            <Text style={s.quickLinkLabel}>Skin Scan</Text>
          </TouchableOpacity>
        </View>

        {/* ── Step-by-step guides ───────────────────────────── */}
        <View style={s.sect}>
          <View style={s.sectHead}>
            <Text style={s.sectTitle}>Step-by-step guides</Text>
            <Text style={s.sectRight}>{GUIDES.length} looks</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
            {GUIDES.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={s.guideCard}
                activeOpacity={0.9}
                onPress={() => router.push(`/event-tutorial?event_type=${g.eventType}` as any)}
              >
                <View style={s.guideImgWrap}>
                  <Image source={{ uri: g.thumb }} style={s.guideImg} />
                  <View style={s.playBtn}>
                    <Ionicons name="play" size={18} color="#fff" />
                  </View>
                  <View style={s.guideDuration}><Text style={s.guideDurText}>{g.duration}</Text></View>
                </View>
                <Text style={s.guideTitle} numberOfLines={2}>{g.title}</Text>
                <Text style={s.guideLevel}>{g.level}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Tutorial videos (YouTube) ─────────────────────── */}
        <View style={s.sect}>
          <View style={s.sectHead}>
            <Text style={s.sectTitle}>Tutorial videos</Text>
            <View style={s.ytBadge}>
              <Ionicons name="logo-youtube" size={12} color="#FF0000" />
              <Text style={s.ytBadgeText}>YouTube</Text>
            </View>
          </View>
          <Text style={[typography.small, { paddingHorizontal: spacing.xl, marginBottom: 10, marginTop: -6 }]}>From top creators</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
            {YOUTUBE_VIDEOS.map((v) => (
              <TouchableOpacity key={v.id} style={s.ytCard} activeOpacity={0.9} onPress={() => Linking.openURL(v.url)}>
                <View style={s.ytImgWrap}>
                  <Image source={{ uri: v.thumb }} style={s.ytImg} />
                  <View style={s.playBtn}>
                    <Ionicons name="play" size={18} color="#fff" />
                  </View>
                  <View style={s.guideDuration}><Text style={s.guideDurText}>{v.duration}</Text></View>
                </View>
                <Text style={s.ytTitle} numberOfLines={2}>{v.title}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}>
                  <Ionicons name="person-circle-outline" size={12} color={colors.textMuted} />
                  <Text style={s.ytCreator}>{v.creator}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Hands-free voice guide ────────────────────────── */}
        <View style={s.sect}>
          <View style={s.sectHead}>
            <Text style={s.sectTitle}>Hands-free voice guide</Text>
          </View>
          <Text style={[typography.small, { paddingHorizontal: spacing.xl, marginBottom: 10, marginTop: -6 }]}>Step-by-step tutorials you can follow eyes-closed</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hRow}>
            {VOICE_GUIDES.map((v) => (
              <TouchableOpacity
                key={v.id}
                style={s.voiceCard}
                activeOpacity={0.88}
                onPress={() => router.push(`/event-tutorial?event_type=${v.eventType}` as any)}
              >
                <View style={s.micCircle}>
                  <Ionicons name="mic" size={22} color={colors.primary} />
                </View>
                <Text style={s.voiceTitle}>{v.title}</Text>
                <Text style={s.voiceDesc}>{v.desc}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 }}>
                  <Ionicons name="time-outline" size={12} color={colors.textMuted} />
                  <Text style={s.voiceMeta}>{v.mins} min · {v.steps} steps</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 }}>
                  <Ionicons name="play-circle" size={16} color={colors.primary} />
                  <Text style={{ fontSize: 12, fontWeight: "600", color: colors.primary }}>Start guide</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Category filter ───────────────────────────────── */}
        <View style={s.sect}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catRow}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c.key}
                onPress={() => setCategory(c.key)}
                style={[s.catChip, category === c.key && s.catChipActive]}
              >
                <Text style={[s.catText, category === c.key && { color: colors.ctaText }]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Products grid ─────────────────────────────────── */}
        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <View style={s.grid}>
            {items.map((p) => <BeautyCard key={p.id} p={p} />)}
            {items.length === 0 && (
              <Text style={[typography.body, { textAlign: "center", marginTop: 40, paddingHorizontal: spacing.xl }]}>
                No products in this category yet.
              </Text>
            )}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function BeautyCard({ p }: { p: Beauty }) {
  return (
    <TouchableOpacity style={s.bCard} activeOpacity={0.9} onPress={() => router.push(`/product/${p.id}` as any)}>
      <View style={s.bImgWrap}>
        <Image source={{ uri: p.image }} style={s.bImg} />
        {p.trending && (
          <View style={s.trendBadge}>
            <Ionicons name="trending-up" size={9} color={colors.ctaText} />
            <Text style={s.trendText}>Trending</Text>
          </View>
        )}
      </View>
      <View style={{ padding: 10 }}>
        <Text style={s.bBrand} numberOfLines={1}>{p.brand}</Text>
        <Text style={s.bName} numberOfLines={2}>{p.name}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 3, marginTop: 4 }}>
          <Ionicons name="star" size={10} color={colors.warning} />
          <Text style={s.bRating}>{p.derm_rating}</Text>
          <Text style={s.bReviews}>({(p.reviews / 1000).toFixed(1)}k)</Text>
        </View>
        {p.cruelty_free && (
          <View style={s.cfBadge}>
            <Ionicons name="paw-outline" size={9} color={colors.success} />
            <Text style={s.cfText}>Cruelty-free</Text>
          </View>
        )}
        <Text style={s.bPrice}>${p.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: colors.background },
  header:       { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md },
  title:        { fontSize: 32, fontWeight: "300", fontStyle: "italic", color: colors.textMain },
  sub:          { ...typography.small },
  overline:     { ...typography.overline, color: colors.primary },
  scanCard:     { marginHorizontal: spacing.xl, marginBottom: spacing.md, backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.lg, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  scanTitle:    { fontSize: 18, fontWeight: "600", color: colors.textMain, marginTop: 4 },
  scanResult:   { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  scanBtn:      { flexDirection: "row", alignSelf: "flex-start", alignItems: "center", gap: 6, backgroundColor: colors.ctaBg, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radii.pill, marginTop: 12 },
  scanBtnText:  { color: colors.ctaText, fontWeight: "600", fontSize: 13 },
  scanIconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceSecondary },
  sect:         { marginBottom: spacing.lg },
  sectHead:     { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.xl, marginBottom: 10 },
  sectTitle:    { fontSize: 16, fontWeight: "600", color: colors.textMain, flex: 1, letterSpacing: -0.2 },
  sectRight:    { ...typography.small, color: colors.textMuted },
  hRow:         { paddingHorizontal: spacing.xl, gap: 12, paddingRight: spacing.xl },
  guideCard:    { width: 180 },
  guideImgWrap: { height: 160, borderRadius: radii.lg, overflow: "hidden", backgroundColor: colors.surfaceSecondary },
  guideImg:     { width: "100%", height: "100%" },
  playBtn:      { position: "absolute", top: "50%", left: "50%", transform: [{ translateX: -20 }, { translateY: -20 }], width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" },
  guideDuration:{ position: "absolute", bottom: 8, right: 8, backgroundColor: "rgba(0,0,0,0.7)", paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.pill },
  guideDurText: { color: "#fff", fontSize: 10, fontWeight: "600" },
  guideTitle:   { fontSize: 13.5, fontWeight: "600", color: colors.textMain, marginTop: 8, lineHeight: 18 },
  guideLevel:   { fontSize: 11.5, color: colors.textMuted, marginTop: 2 },
  ytBadge:      { flexDirection: "row", alignItems: "center", gap: 4 },
  ytBadgeText:  { fontSize: 12, fontWeight: "700", color: "#FF0000" },
  ytCard:       { width: 200 },
  ytImgWrap:    { height: 120, borderRadius: radii.lg, overflow: "hidden", backgroundColor: colors.surfaceSecondary },
  ytImg:        { width: "100%", height: "100%" },
  ytTitle:      { fontSize: 13, fontWeight: "600", color: colors.textMain, marginTop: 8, lineHeight: 18 },
  ytCreator:    { fontSize: 11, color: colors.textMuted },
  quickLinksRow:{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: spacing.xl, gap: 10, marginBottom: spacing.lg },
  quickLink:    { width: "18%", minWidth: 58, alignItems: "center", gap: 6 },
  quickLinkIcon:{ width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  quickLinkLabel:{ fontSize: 11, fontWeight: "600", color: colors.textMain, textAlign: "center" },
  voiceCard:    { width: 220, backgroundColor: colors.surfaceSecondary, borderRadius: radii.xl, padding: spacing.lg },
  micCircle:    { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  voiceTitle:   { fontSize: 15, fontWeight: "700", color: colors.textMain, lineHeight: 20 },
  voiceDesc:    { fontSize: 12.5, color: colors.textMuted, marginTop: 6, lineHeight: 18 },
  voiceMeta:    { fontSize: 11.5, color: colors.textMuted },
  catRow:       { paddingHorizontal: spacing.xl, gap: 8, paddingBottom: 4 },
  catChip:      { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  catChipActive:{ backgroundColor: colors.ctaBg, borderColor: colors.ctaBg },
  catText:      { fontSize: 12.5, fontWeight: "500", color: colors.textMain },
  grid:         { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: spacing.md, gap: 10, justifyContent: "space-between" },
  bCard:        { width: "48%", backgroundColor: colors.surface, borderRadius: radii.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card, marginBottom: 4 },
  bImgWrap:     { height: 160, backgroundColor: colors.surfaceSecondary },
  bImg:         { width: "100%", height: "100%" },
  trendBadge:   { position: "absolute", top: 8, left: 8, flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.ctaBg, paddingHorizontal: 7, paddingVertical: 3, borderRadius: radii.pill },
  trendText:    { color: colors.ctaText, fontSize: 9, fontWeight: "700" },
  bBrand:       { ...typography.brand, marginBottom: 2 },
  bName:        { fontSize: 13, color: colors.textMain, fontWeight: "500", lineHeight: 17 },
  bRating:      { fontSize: 11, color: colors.textMain, fontWeight: "600" },
  bReviews:     { fontSize: 10, color: colors.textMuted },
  cfBadge:      { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 5, backgroundColor: colors.sustainBg, alignSelf: "flex-start", paddingHorizontal: 6, paddingVertical: 2, borderRadius: radii.pill },
  cfText:       { fontSize: 9, color: colors.sustainText, fontWeight: "600" },
  bPrice:       { ...typography.price, color: colors.primary, marginTop: 6 },
});
