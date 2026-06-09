// TODO: Replace timer simulation with Parloa SDK event listener when SDK credentials are configured.
// SDK should emit {action: "highlight", target: "..."} events handled by TutorialContext.handleAgentEvent()

import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Animated,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../src/api";
import { colors, radii, shadows, spacing, typography } from "../src/theme";

type EventTemplate = {
  event_type: string;
  display_name: string;
  icon: string;
  description?: string;
};

type InventoryItem = {
  id: string;
  image_url?: string;
  product_name: string;
  brand?: string;
  category: string;
};

type CatalogItem = {
  id: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  retailer_url: string;
};

type EnrichedStep = {
  step_number: number;
  title: string;
  instruction: string;
  inventory_items: InventoryItem[];
  catalog_items: CatalogItem[];
};

// Waveform dots — same as onboarding-tour
function WaveformDots() {
  const dot1 = useRef(new Animated.Value(0.4)).current;
  const dot2 = useRef(new Animated.Value(0.4)).current;
  const dot3 = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const pulse = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.4, duration: 400, useNativeDriver: true }),
        ])
      );
    const a1 = pulse(dot1, 0);
    const a2 = pulse(dot2, 160);
    const a3 = pulse(dot3, 320);
    a1.start(); a2.start(); a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.waveform}>
      {[dot1, dot2, dot3].map((dot, i) => (
        <Animated.View key={i} style={[styles.waveformDot, { opacity: dot }]} />
      ))}
    </View>
  );
}

export default function EventTutorial() {
  const { event_type } = useLocalSearchParams<{ event_type: string }>();

  const [loading, setLoading] = useState(true);
  const [template, setTemplate] = useState<EventTemplate | null>(null);
  const [steps, setSteps] = useState<EnrichedStep[]>([]);
  const [savingLook, setSavingLook] = useState(false);
  const [lookSaved, setLookSaved] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!event_type) return;
      setLoading(true);
      Promise.all([
        api.get(`/events/templates/${event_type}`),
        api.get(`/looks/vanity-match/${event_type}`),
      ])
        .then(([tmplRes, matchRes]) => {
          setTemplate(tmplRes.data);
          setSteps(matchRes.data.steps ?? []);
        })
        .catch(() => {
          Alert.alert("Error", "Could not load event tutorial. Please try again.");
        })
        .finally(() => setLoading(false));
    }, [event_type])
  );

  const handleSaveLook = async () => {
    if (!event_type) return;
    setSavingLook(true);
    try {
      const matchedItems = steps.flatMap((s) =>
        s.inventory_items.map((item) => ({ id: item.id, source: "inventory" }))
      );
      await api.post("/looks", { event_type, items: matchedItems });
      setLookSaved(true);
      setTimeout(() => setLookSaved(false), 3000);
    } catch {
      Alert.alert("Error", "Could not save look. Please try again.");
    } finally {
      setSavingLook(false);
    }
  };

  const handleAskLumiBeauty = (stepTitle: string) => {
    router.push({
      pathname: "/(tabs)/stylist",
      params: { prefill: `Help me style the "${stepTitle}" step for my ${template?.display_name ?? event_type} event.` },
    } as any);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.loadingText}>Building your look…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentStep = steps[activeStepIndex] ?? null;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/beauty" as any)} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{template?.display_name ?? event_type}</Text>
          {template?.icon ? (
            <Text style={styles.headerIcon}>{template.icon}</Text>
          ) : (
            <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
          )}
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Simulation voice indicator */}
        <View style={styles.voiceCard}>
          <WaveformDots />
          <Text style={styles.voiceNarration}>
            {currentStep?.instruction ?? "Follow the steps below to build your perfect look."}
          </Text>
        </View>

        {/* Step navigation pills */}
        {steps.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.stepPillsRow}
            contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.xl }}
          >
            {steps.map((s, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.stepPill, i === activeStepIndex && styles.stepPillActive]}
                onPress={() => setActiveStepIndex(i)}
                activeOpacity={0.8}
              >
                <Text style={[styles.stepPillText, i === activeStepIndex && styles.stepPillTextActive]}>
                  {s.step_number}. {s.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Steps list */}
        <View style={styles.stepsContainer}>
          {steps.map((step, idx) => (
            <View key={idx} style={styles.stepCard}>
              {/* Step header */}
              <View style={styles.stepHeader}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{step.step_number}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepInstruction}>{step.instruction}</Text>
                </View>
              </View>

              {/* Inventory items */}
              {step.inventory_items.length > 0 && (
                <View style={styles.itemSection}>
                  <View style={styles.sectionBadge}>
                    <Ionicons name="checkmark-circle" size={13} color={colors.success} />
                    <Text style={styles.sectionBadgeText}>In your wardrobe</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
                    {step.inventory_items.map((item) => (
                      <View key={item.id} style={styles.inventoryCard}>
                        {item.image_url ? (
                          <Image source={{ uri: item.image_url }} style={styles.inventoryImage} />
                        ) : (
                          <View style={[styles.inventoryImage, styles.inventoryImagePlaceholder]}>
                            <Ionicons name="shirt-outline" size={20} color={colors.border} />
                          </View>
                        )}
                        <View style={styles.inventoryBadge}>
                          <Text style={styles.inventoryBadgeText}>In your wardrobe ✓</Text>
                        </View>
                        <Text style={styles.inventoryName} numberOfLines={2}>{item.product_name}</Text>
                        {item.brand ? (
                          <Text style={styles.inventoryBrand} numberOfLines={1}>{item.brand}</Text>
                        ) : null}
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Catalog items */}
              {step.catalog_items.length > 0 && (
                <View style={styles.itemSection}>
                  <View style={styles.sectionBadgeNeutral}>
                    <Ionicons name="bag-outline" size={13} color={colors.textMuted} />
                    <Text style={styles.sectionBadgeTextNeutral}>Shop similar</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
                    {step.catalog_items.map((item) => (
                      <View key={item.id} style={styles.catalogCard}>
                        <Image source={{ uri: item.image }} style={styles.catalogImage} />
                        <Text style={styles.catalogBrand} numberOfLines={1}>{item.brand}</Text>
                        <Text style={styles.catalogName} numberOfLines={2}>{item.name}</Text>
                        <Text style={styles.catalogPrice}>${item.price.toFixed(0)}</Text>
                        <TouchableOpacity
                          style={styles.addToCartBtn}
                          onPress={() => router.push(`/product/${item.id}` as any)}
                          activeOpacity={0.85}
                        >
                          <Text style={styles.addToCartBtnText}>View product →</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* No matches → Ask Lumi */}
              {step.inventory_items.length === 0 && step.catalog_items.length === 0 && (
                <TouchableOpacity
                  style={styles.askLumiChip}
                  onPress={() => handleAskLumiBeauty(step.title)}
                  activeOpacity={0.85}
                >
                  <Ionicons name="sparkles" size={14} color={colors.primary} />
                  <Text style={styles.askLumiText}>Ask LumiBeauty →</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Save look button */}
        <View style={styles.saveArea}>
          {lookSaved ? (
            <View style={styles.savedToast}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.savedToastText}>Look saved!</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.saveLookBtn, savingLook && { opacity: 0.6 }]}
              onPress={handleSaveLook}
              disabled={savingLook}
              activeOpacity={0.85}
            >
              {savingLook ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Ionicons name="bookmark-outline" size={16} color="#fff" />
                  <Text style={styles.saveLookBtnText}>Save this look</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  loadingState: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  loadingText: { ...typography.body },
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
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  headerTitle: { ...typography.h3, fontSize: 17 },
  headerIcon: { fontSize: 18 },
  scroll: { paddingBottom: 60 },
  voiceCard: {
    margin: spacing.xl,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  waveform: { flexDirection: "row", alignItems: "center", gap: 5 },
  waveformDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.primary },
  voiceNarration: { flex: 1, fontSize: 13.5, color: colors.textMain, lineHeight: 20 },
  stepPillsRow: { marginBottom: spacing.md },
  stepPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepPillActive: { backgroundColor: colors.ctaBg, borderColor: colors.ctaBg },
  stepPillText: { fontSize: 12, color: colors.textMuted, fontWeight: "500" },
  stepPillTextActive: { color: colors.textOnDark, fontWeight: "600" },
  stepsContainer: { paddingHorizontal: spacing.xl, gap: spacing.lg },
  stepCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  stepHeader: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.md },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: { fontSize: 12, fontWeight: "700", color: colors.primary },
  stepTitle: { ...typography.h3, fontSize: 15, marginBottom: 3 },
  stepInstruction: { ...typography.body, fontSize: 13 },
  itemSection: { marginTop: spacing.md },
  sectionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.sustainBg,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sectionBadgeText: { fontSize: 11, fontWeight: "700", color: colors.success },
  sectionBadgeNeutral: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sectionBadgeTextNeutral: { fontSize: 11, fontWeight: "700", color: colors.textMuted },
  inventoryCard: { width: 110, marginRight: 10 },
  inventoryImage: {
    width: 110,
    height: 130,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSecondary,
  },
  inventoryImagePlaceholder: { alignItems: "center", justifyContent: "center" },
  inventoryBadge: {
    marginTop: 6,
    backgroundColor: colors.sustainBg,
    borderRadius: radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  inventoryBadgeText: { fontSize: 9, fontWeight: "700", color: colors.success },
  inventoryName: { fontSize: 11, fontWeight: "600", color: colors.textMain, marginTop: 4, lineHeight: 15 },
  inventoryBrand: { fontSize: 10, color: colors.textMuted },
  catalogCard: { width: 130, marginRight: 10 },
  catalogImage: {
    width: 130,
    height: 150,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSecondary,
  },
  catalogBrand: { fontSize: 10, color: colors.textMuted, marginTop: 6 },
  catalogName: { fontSize: 11, fontWeight: "500", color: colors.textMain, lineHeight: 15 },
  catalogPrice: { fontSize: 12, fontWeight: "700", color: colors.textMain, marginTop: 2 },
  addToCartBtn: {
    marginTop: 6,
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingVertical: 6,
    alignItems: "center",
  },
  addToCartBtnText: { fontSize: 11, fontWeight: "600", color: colors.textOnDark },
  askLumiChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: spacing.md,
    backgroundColor: colors.budgetBg,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  askLumiText: { fontSize: 13, fontWeight: "600", color: colors.primary },
  saveArea: {
    paddingHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  saveLookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingVertical: 16,
    ...shadows.cta,
  },
  saveLookBtnText: { color: colors.textOnDark, fontSize: 15, fontWeight: "600" },
  savedToast: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.sustainBg,
    borderRadius: radii.pill,
    paddingVertical: 16,
  },
  savedToastText: { fontSize: 15, fontWeight: "600", color: colors.success },
});
