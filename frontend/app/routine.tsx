import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../src/api";
import { colors, radii, spacing, typography, shadows } from "../src/theme";

type Product = {
  id: string; name: string; brand: string; price: number; image: string;
  category: string; compatible_skin_tones?: string[]; compatible_skin_types?: string[];
  derm_rating?: number; retailer_url?: string;
};

type ScanAnalysis = {
  skin_tone: string; undertone: string; skin_type: string;
  face_shape: string; eye_shape: string; lip_shape: string;
};

type RoutineStep = {
  step: number;
  label: string;
  tip: string;
  category: string;
  icon: string;
  products: Product[];
};

const ROUTINE_STEPS: Omit<RoutineStep, "products">[] = [
  { step: 1, label: "Primer & Base Prep",  tip: "Apply after skincare. Minimizes pores and extends wear.",          category: "foundation", icon: "water-outline" },
  { step: 2, label: "Foundation",          tip: "Build coverage from the centre out. Blend at the hairline.",       category: "foundation", icon: "layers-outline" },
  { step: 3, label: "Concealer",           tip: "Spot-conceal after foundation so you use less product.",           category: "concealer",  icon: "ellipse-outline" },
  { step: 4, label: "Contour & Blush",     tip: "Blush on the apples of cheeks, contour along hollows.",           category: "blush",      icon: "color-wand-outline" },
  { step: 5, label: "Eye Makeup",          tip: "Shadow first, then liner, then mascara — keeps fall-out off skin.", category: "eye",        icon: "eye-outline" },
  { step: 6, label: "Lip Colour",          tip: "Line slightly outside for fullness; blot and reapply for lasting colour.", category: "lip", icon: "happy-outline" },
];

function scoreProduct(p: Product, scan: ScanAnalysis | null): number {
  if (!scan) return p.derm_rating || 3;
  let score = p.derm_rating || 3;
  if ((p.compatible_skin_tones || []).includes(scan.skin_tone)) score += 2;
  if ((p.compatible_skin_tones || []).includes("all")) score += 1;
  if ((p.compatible_skin_types || []).includes(scan.skin_type)) score += 1;
  return score;
}

export default function Routine() {
  const [products, setProducts] = useState<Product[]>([]);
  const [scan, setScan] = useState<ScanAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishToast, setWishToast] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get("/beauty/products"),
      api.get("/beauty/face-scan/latest").catch(() => ({ data: {} })),
    ]).then(([pRes, sRes]) => {
      setProducts(pRes.data.items || []);
      if (sRes.data?.analysis) setScan(sRes.data.analysis);
    }).finally(() => setLoading(false));
  }, []);

  const buildSteps = (): RoutineStep[] => {
    return ROUTINE_STEPS.map((step) => {
      const pool = products.filter((p) => p.category === step.category);
      const scored = pool.map((p) => ({ p, s: scoreProduct(p, scan) }));
      scored.sort((a, b) => b.s - a.s);
      return { ...step, products: scored.slice(0, 3).map((x) => x.p) };
    });
  };

  const addWishlist = async (productId: string, name: string) => {
    try {
      await api.post("/wishlist", { product_id: productId });
      setWishToast(`Saved: ${name.slice(0, 30)}`);
      setTimeout(() => setWishToast(null), 1800);
    } catch {
      setWishToast("Could not save");
      setTimeout(() => setWishToast(null), 1800);
    }
  };

  const openProduct = (p: Product) => {
    router.push(`/product/${p.id}` as any);
  };

  const steps = buildSteps();

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>My Routine</Text>
          <Text style={s.sub}>
            {scan
              ? `Personalised for ${scan.skin_tone} · ${scan.undertone} · ${scan.skin_type}`
              : "Complete a face scan for personalised picks"}
          </Text>
        </View>
        {!scan && (
          <TouchableOpacity style={s.scanCta} onPress={() => router.push("/facescan" as any)}>
            <Ionicons name="scan-outline" size={14} color="#fff" />
            <Text style={s.scanCtaText}>Scan</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 60 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

          {/* Routine header card */}
          <View style={s.heroCard}>
            <Ionicons name="sparkles" size={28} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={s.heroTitle}>Full Face Makeup Routine</Text>
              <Text style={s.heroSub}>{steps.length} steps · {steps.reduce((t, st) => t + st.products.length, 0)} product picks</Text>
            </View>
          </View>

          {/* Steps */}
          {steps.map((step) => (
            <View key={step.step} style={s.stepSection}>
              {/* Step header */}
              <View style={s.stepHeader}>
                <View style={s.stepNumber}>
                  <Text style={s.stepNum}>{step.step}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Ionicons name={step.icon as any} size={14} color={colors.primary} />
                    <Text style={s.stepLabel}>{step.label}</Text>
                  </View>
                  <Text style={s.stepTip}>{step.tip}</Text>
                </View>
              </View>

              {/* Products for this step */}
              {step.products.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.productRow}>
                  {step.products.map((p) => (
                    <TouchableOpacity key={p.id} style={s.pCard} activeOpacity={0.9} onPress={() => openProduct(p)}>
                      <Image source={{ uri: p.image }} style={s.pImg} />
                      <TouchableOpacity
                        style={s.pHeart}
                        onPress={(e) => { e.stopPropagation(); addWishlist(p.id, p.name); }}
                      >
                        <Ionicons name="heart-outline" size={14} color={colors.textMain} />
                      </TouchableOpacity>
                      <View style={{ padding: 8 }}>
                        <Text style={s.pBrand} numberOfLines={1}>{p.brand.toUpperCase()}</Text>
                        <Text style={s.pName} numberOfLines={2}>{p.name}</Text>
                        <Text style={s.pPrice}>${p.price.toFixed(2)}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <View style={s.emptyStep}>
                  <Text style={s.emptyStepText}>No products loaded for this step</Text>
                </View>
              )}
            </View>
          ))}

          {/* Face scan nudge */}
          {!scan && (
            <TouchableOpacity style={s.nudge} activeOpacity={0.88} onPress={() => router.push("/facescan" as any)}>
              <Ionicons name="scan-outline" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={s.nudgeTitle}>Get personalised picks</Text>
                <Text style={s.nudgeSub}>Face scan unlocks shade matching + skin-type filtering</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}

          {/* AI advisor link */}
          <TouchableOpacity
            style={s.advisorRow}
            activeOpacity={0.88}
            onPress={() => router.push("/(tabs)/stylist" as any)}
          >
            <View style={s.advisorIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.advisorTitle}>Ask your beauty advisor</Text>
              <Text style={s.advisorSub}>Get step-by-step application tips from LumiBeauty AI</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </TouchableOpacity>

        </ScrollView>
      )}

      {wishToast && (
        <View style={s.toast}>
          <Text style={s.toastText}>{wishToast}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: colors.background },
  header:       { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  backBtn:      { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  title:        { fontSize: 20, fontWeight: "600", color: colors.textMain, letterSpacing: -0.3 },
  sub:          { fontSize: 11.5, color: colors.textMuted, marginTop: 2 },
  scanCta:      { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.ctaBg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill },
  scanCtaText:  { color: "#fff", fontSize: 12, fontWeight: "600" },

  heroCard:     { flexDirection: "row", alignItems: "center", gap: 14, margin: spacing.xl, backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.lg, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  heroTitle:    { fontSize: 16, fontWeight: "700", color: colors.textMain },
  heroSub:      { fontSize: 12, color: colors.textMuted, marginTop: 3 },

  stepSection:  { marginBottom: spacing.lg },
  stepHeader:   { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: spacing.xl, marginBottom: 12 },
  stepNumber:   { width: 28, height: 28, borderRadius: 999, backgroundColor: colors.ctaBg, alignItems: "center", justifyContent: "center", marginTop: 2 },
  stepNum:      { color: "#fff", fontSize: 11, fontWeight: "800" },
  stepLabel:    { fontSize: 15, fontWeight: "700", color: colors.textMain },
  stepTip:      { fontSize: 12, color: colors.textMuted, marginTop: 3, lineHeight: 17 },
  productRow:   { paddingHorizontal: spacing.xl, gap: 10 },

  pCard:        { width: 140, backgroundColor: colors.surface, borderRadius: radii.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  pImg:         { width: "100%", height: 140, backgroundColor: colors.surfaceSecondary },
  pHeart:       { position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.9)", alignItems: "center", justifyContent: "center" },
  pBrand:       { fontSize: 9, letterSpacing: 1.2, fontWeight: "700", color: colors.textMuted },
  pName:        { fontSize: 12, fontWeight: "500", color: colors.textMain, lineHeight: 16, marginTop: 2 },
  pPrice:       { fontSize: 12, fontWeight: "700", color: colors.textMain, marginTop: 4 },

  emptyStep:    { marginHorizontal: spacing.xl, padding: 14, backgroundColor: colors.surfaceSecondary, borderRadius: radii.lg },
  emptyStepText:{ fontSize: 12, color: colors.textMuted, textAlign: "center" },

  nudge:        { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: spacing.xl, marginBottom: spacing.md, backgroundColor: colors.surface, padding: 16, borderRadius: radii.xl, borderWidth: 1, borderColor: colors.primary, ...shadows.card },
  nudgeTitle:   { fontSize: 14, fontWeight: "700", color: colors.textMain },
  nudgeSub:     { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  advisorRow:   { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: spacing.xl, backgroundColor: colors.surface, padding: 14, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  advisorIcon:  { width: 40, height: 40, borderRadius: 999, backgroundColor: colors.surfaceSecondary, alignItems: "center", justifyContent: "center" },
  advisorTitle: { fontSize: 14, fontWeight: "600", color: colors.textMain },
  advisorSub:   { fontSize: 11.5, color: colors.textMuted, marginTop: 2 },

  toast:        { position: "absolute", bottom: 40, alignSelf: "center", backgroundColor: colors.ctaBg, paddingHorizontal: 18, paddingVertical: 10, borderRadius: radii.pill, ...shadows.cta },
  toastText:    { color: "#fff", fontSize: 13, fontWeight: "600" },
});
