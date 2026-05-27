import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../src/api";
import { useVanity } from "../src/contexts/VanityContext";
import { colors, radii, shadows, spacing, typography } from "../src/theme";

const PENDING_KEY = "lumi_pending_vanity_image";

const CATEGORIES = [
  "top", "bottom", "dress", "outerwear", "shoes", "bag", "accessory", "beauty", "other",
] as const;
type Category = typeof CATEGORIES[number];

type AnalysisResult = {
  brand: string;
  product_name: string;
  category: string;
  shade: string;
  attributes: any;
  confidence: number;
};

export default function VanityConfirm() {
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const { addItem } = useVanity();

  const [analyzing, setAnalyzing] = useState(true);
  const [analyzeError, setAnalyzeError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [base64, setBase64] = useState<string | null>(null);

  const [brand, setBrand] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [shade, setShade] = useState("");
  const [confidence, setConfidence] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(PENDING_KEY);
        setBase64(stored);

        if (!stored) {
          setAnalyzeError(true);
          setAnalyzing(false);
          return;
        }

        const res = await api.post("/api/vanity/analyze", {
          image_base64: stored,
          media_type: "image/jpeg",
        });
        const data: AnalysisResult = res.data;
        setBrand(data.brand ?? "");
        setProductName(data.product_name ?? "");
        setCategory((CATEGORIES.includes(data.category as Category) ? data.category : "other") as Category);
        setShade(data.shade ?? "");
        setConfidence(data.confidence ?? null);
      } catch {
        setAnalyzeError(true);
      } finally {
        setAnalyzing(false);
      }
    })();
  }, []);

  const handleSave = async () => {
    if (!productName.trim()) {
      Alert.alert("Product name required", "Please enter a product name before saving.");
      return;
    }
    setSaving(true);
    try {
      const res = await api.post("/api/vanity", {
        image_base64: base64 ?? undefined,
        brand: brand.trim() || undefined,
        product_name: productName.trim(),
        category,
        shade: shade.trim() || undefined,
      });
      addItem(res.data);
      // Clean up stored image
      await AsyncStorage.removeItem(PENDING_KEY);
      router.replace("/vanity");
    } catch {
      Alert.alert("Save failed", "Could not save item. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color={colors.textMain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Confirm Item</Text>
          <View style={{ width: 36 }} />
        </View>

        {analyzing ? (
          <View style={styles.analyzingState}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.analyzingText}>Analyzing your item…</Text>
          </View>
        ) : analyzeError ? (
          <View style={styles.errorState}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.textMuted} />
            <Text style={styles.errorTitle}>Analysis failed</Text>
            <Text style={styles.errorBody}>
              We couldn't analyze the photo. You can still add the item manually or retake the photo.
            </Text>
            <TouchableOpacity style={styles.retakeBtn} onPress={() => router.back()} activeOpacity={0.85}>
              <Text style={styles.retakeBtnText}>Retake photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Photo */}
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.photo} resizeMode="cover" />
            ) : null}

            {/* Confidence badge */}
            {confidence !== null && (
              <View style={styles.confidenceBadge}>
                <Ionicons name="sparkles" size={12} color={colors.primary} />
                <Text style={styles.confidenceText}>{Math.round(confidence * 100)}% confident</Text>
              </View>
            )}

            {/* Fields */}
            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Brand</Text>
                <TextInput
                  style={styles.textInput}
                  value={brand}
                  onChangeText={setBrand}
                  placeholder="e.g. Zara, H&M, Gucci…"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Product name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={productName}
                  onChangeText={setProductName}
                  placeholder="e.g. Linen blazer"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Category</Text>
                <View style={styles.chipRow}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.chip, category === cat && styles.chipActive]}
                      onPress={() => setCategory(cat)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Shade / colour (optional)</Text>
                <TextInput
                  style={styles.textInput}
                  value={shade}
                  onChangeText={setShade}
                  placeholder="e.g. Ivory, Navy, Coral…"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.retakeSmallBtn} onPress={() => router.back()} activeOpacity={0.7}>
                <Ionicons name="refresh-outline" size={16} color={colors.textMuted} />
                <Text style={styles.retakeSmallText}>Retake</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.saveBtnText}>Save to My Vanity</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", ...typography.h3, fontSize: 17 },
  analyzingState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  analyzingText: { ...typography.body, color: colors.textMuted },
  errorState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  errorTitle: { ...typography.h3, textAlign: "center" },
  errorBody: { ...typography.body, textAlign: "center" },
  retakeBtn: {
    marginTop: spacing.sm,
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingHorizontal: 24,
    paddingVertical: 14,
    ...shadows.cta,
  },
  retakeBtnText: { color: colors.textOnDark, fontSize: 15, fontWeight: "600" },
  scroll: {
    padding: spacing.xl,
    paddingBottom: 40,
  },
  photo: {
    width: "100%",
    height: 240,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceSecondary,
    marginBottom: spacing.md,
  },
  confidenceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-end",
    backgroundColor: colors.budgetBg,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: spacing.xl,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.budgetText,
  },
  form: { gap: spacing.lg },
  fieldGroup: { gap: spacing.xs },
  fieldLabel: { ...typography.overline },
  textInput: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.textMain,
    ...shadows.card,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.ctaBg,
    borderColor: colors.ctaBg,
  },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: "500" },
  chipTextActive: { color: colors.textOnDark, fontWeight: "600" },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  retakeSmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  retakeSmallText: { fontSize: 14, color: colors.textMuted, fontWeight: "500" },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: "center",
    ...shadows.cta,
  },
  saveBtnText: { color: colors.textOnDark, fontSize: 15, fontWeight: "600" },
});
