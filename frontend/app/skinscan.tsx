import { useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator,
  Image, Alert, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { api } from "../src/api";
import { colors, radii, spacing, typography, shadows } from "../src/theme";

const CONCERN_ICONS: Record<string, string> = {
  acne: "🔴",
  dryness: "💧",
  oiliness: "✨",
  hyperpigmentation: "🟤",
  redness: "🌹",
  wrinkles: "〰️",
  pores: "🔬",
  sensitivity: "⚠️",
  uneven_texture: "🧱",
  dark_circles: "🌑",
};

export default function SkinScan() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async (camera: boolean) => {
    setError(null);
    if (camera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) { Alert.alert("Camera permission needed"); return; }
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { Alert.alert("Photos permission needed"); return; }
    }
    const opts: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"] as ImagePicker.MediaType[],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.65,
      base64: true,
    };
    const res = camera
      ? await ImagePicker.launchCameraAsync(opts)
      : await ImagePicker.launchImageLibraryAsync(opts);
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
      setImageBase64(res.assets[0].base64 || null);
      setResult(null);
    }
  };

  const analyze = async () => {
    if (!imageBase64) {
      setError("Photo not loaded — please pick a photo first.");
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const res = await api.post("/beauty/skin-scan", { image_base64: imageBase64 }, { timeout: 90000 });
      setResult(res.data);
    } catch (e: any) {
      const detail = e?.response?.data?.detail;
      const isTimeout = e?.code === "ECONNABORTED" || e?.message?.includes("timeout");
      setError(detail || (isTimeout ? "Analysis timed out — try again" : "Analysis failed. Please try again."));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/beauty" as any)}>
          <Ionicons name="close" size={24} color={colors.textMain} />
        </TouchableOpacity>
        <Text style={s.title}>Skin Analysis</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: 80 }}>
        {!result ? (
          <>
            <Text style={typography.overline}>AI Dermatologist Care</Text>
            <Text style={s.heading}>Know your skin</Text>
            <Text style={typography.body}>
              Take or upload a close-up photo of your face in natural lighting.
              We'll assess your skin concerns and recommend targeted skincare.
            </Text>

            <View style={s.previewWrap}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={s.preview} />
              ) : (
                <View style={[s.preview, s.previewEmpty]}>
                  <Ionicons name="flower-outline" size={56} color={colors.textMuted} />
                  <Text style={[typography.small, { marginTop: 8 }]}>No photo yet</Text>
                </View>
              )}
            </View>

            {error && <Text style={s.error}>{error}</Text>}

            <View style={s.buttonRow}>
              {Platform.OS !== "web" && (
                <TouchableOpacity style={s.outlineBtn} onPress={() => pickImage(true)}>
                  <Ionicons name="camera-outline" size={16} color={colors.textMain} />
                  <Text style={s.outlineBtnText}>Camera</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={s.outlineBtn} onPress={() => pickImage(false)}>
                <Ionicons name="image-outline" size={16} color={colors.textMain} />
                <Text style={s.outlineBtnText}>Upload</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[s.cta, (!imageBase64 || analyzing) && { opacity: 0.5 }]}
              onPress={analyze}
              disabled={!imageBase64 || analyzing}
            >
              {analyzing ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="leaf-outline" size={16} color="#fff" />
                  <Text style={s.ctaText}>Analyze my skin</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={typography.overline}>Your skin report</Text>
            <Text style={s.heading}>Skin health profile</Text>

            {/* Score card */}
            <View style={s.scoreCard}>
              <View style={s.scoreCircle}>
                <Text style={s.scoreNum}>{result.analysis.skin_health_score ?? "—"}</Text>
                <Text style={s.scoreSub}>/ 10</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.scoreLabel}>Overall skin health</Text>
                <Text style={s.scoreNote}>{result.analysis.overall_note}</Text>
              </View>
            </View>

            {/* Concerns */}
            {result.analysis.concerns?.length > 0 && (
              <View style={s.sect}>
                <Text style={s.sectTitle}>Detected concerns</Text>
                {result.analysis.concerns.map((c: any) => (
                  <View key={c.name} style={s.concernRow}>
                    <Text style={s.concernIcon}>{CONCERN_ICONS[c.name] ?? "•"}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={s.concernName}>{c.name.replace(/_/g, " ")}</Text>
                      <Text style={s.concernDesc}>{c.description}</Text>
                    </View>
                    <View style={[s.severityBadge, { backgroundColor: severityColor(c.severity) + "22" }]}>
                      <Text style={[s.severityText, { color: severityColor(c.severity) }]}>{c.severity}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Routine tips */}
            {result.analysis.routine_tips?.length > 0 && (
              <View style={s.sect}>
                <Text style={s.sectTitle}>Skincare tips</Text>
                {result.analysis.routine_tips.map((tip: string, i: number) => (
                  <View key={i} style={s.tipRow}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={colors.success} />
                    <Text style={s.tipText}>{tip}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Product recs */}
            {result.recommended_products?.length > 0 && (
              <View style={s.sect}>
                <Text style={s.sectTitle}>Recommended for you</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {result.recommended_products.map((p: any) => (
                    <TouchableOpacity
                      key={p.id}
                      style={s.recCard}
                      onPress={() => router.push(`/product/${p.id}` as any)}
                    >
                      <Image source={{ uri: p.image }} style={s.recImg} />
                      <Text style={s.recBrand}>{p.brand}</Text>
                      <Text style={s.recName} numberOfLines={2}>{p.name}</Text>
                      <Text style={s.recPrice}>${p.price?.toFixed(2)}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            <TouchableOpacity style={[s.cta, { marginTop: 8 }]} onPress={() => router.replace("/beauty")}>
              <Text style={s.ctaText}>Back to Beauty</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function severityColor(s: string) {
  if (s === "mild") return "#5C7053";
  if (s === "moderate") return "#C09473";
  if (s === "severe") return "#B23A3A";
  return colors.textMuted;
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: colors.background },
  header:      { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  title:       { fontSize: 16, fontWeight: "600", color: colors.textMain },
  heading:     { fontSize: 30, fontWeight: "300", color: colors.textMain, marginVertical: 6, letterSpacing: -0.5 },
  previewWrap: { alignItems: "center", marginVertical: 28 },
  preview:     { width: 220, height: 220, borderRadius: 999, backgroundColor: colors.surfaceSecondary, ...shadows.card },
  previewEmpty:{ alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border, borderStyle: "dashed" },
  buttonRow:   { flexDirection: "row", gap: 10, marginTop: 8 },
  outlineBtn:  { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 13, borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  outlineBtnText: { color: colors.textMain, fontWeight: "600", fontSize: 13 },
  cta:         { marginTop: 16, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, backgroundColor: colors.ctaBg, paddingVertical: 16, borderRadius: radii.pill, ...shadows.cta },
  ctaText:     { color: "#fff", fontWeight: "600", fontSize: 15 },
  error:       { color: "#B23A3A", fontSize: 13, textAlign: "center", marginBottom: 8 },
  scoreCard:   { flexDirection: "row", alignItems: "center", gap: 16, padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card, marginTop: 14 },
  scoreCircle: { width: 68, height: 68, borderRadius: 34, backgroundColor: "rgba(192,148,115,0.12)", alignItems: "center", justifyContent: "center", flexDirection: "row", alignItems: "baseline" as any, gap: 2 },
  scoreNum:    { fontSize: 28, fontWeight: "700", color: colors.primary },
  scoreSub:    { fontSize: 13, color: colors.textMuted },
  scoreLabel:  { fontSize: 13, fontWeight: "600", color: colors.textMain, marginBottom: 4 },
  scoreNote:   { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
  sect:        { marginTop: 24 },
  sectTitle:   { ...typography.overline, marginBottom: 12 },
  concernRow:  { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.borderSoft, marginBottom: 8 },
  concernIcon: { fontSize: 20 },
  concernName: { fontSize: 13, fontWeight: "600", color: colors.textMain, textTransform: "capitalize" },
  concernDesc: { fontSize: 11.5, color: colors.textMuted, marginTop: 2, lineHeight: 16 },
  severityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.pill },
  severityText:  { fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  tipRow:      { flexDirection: "row", alignItems: "flex-start", gap: 8, marginBottom: 8 },
  tipText:     { flex: 1, fontSize: 13, color: colors.textMain, lineHeight: 19 },
  recCard:     { width: 150, padding: 10, marginRight: 10, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.borderSoft },
  recImg:      { width: "100%", height: 120, borderRadius: radii.md, backgroundColor: colors.surfaceSecondary },
  recBrand:    { ...typography.brand, marginTop: 8 },
  recName:     { fontSize: 11.5, color: colors.textMain, fontWeight: "500", marginTop: 2 },
  recPrice:    { fontSize: 13, fontWeight: "600", color: colors.textMain, marginTop: 4 },
});
