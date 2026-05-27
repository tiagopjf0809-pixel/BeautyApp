// TODO: Replace timer simulation with Parloa SDK event listener when SDK credentials are configured.
// SDK should emit {action: "highlight", target: "..."} events handled by TutorialContext.handleAgentEvent()

import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../src/api";
import SpotlightOverlay from "../src/components/SpotlightOverlay";
import { colors, radii, shadows, spacing, typography } from "../src/theme";
import type { TutorialStep } from "../src/contexts/TutorialContext";

const STEP_DURATION_MS = 4000;

// Waveform dot component — pulses to simulate voice playback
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

export default function OnboardingTour() {
  const [loading, setLoading] = useState(true);
  const [steps, setSteps] = useState<TutorialStep[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [showSpotlight, setShowSpotlight] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentStep = steps[stepIndex] ?? null;

  useEffect(() => {
    (async () => {
      try {
        const res = await api.post("/api/tutorial/session");
        setSteps(res.data.steps ?? []);
      } catch {
        // Use fallback steps so tour still works offline
        setSteps([
          { screen: "home", narration_intent: "Welcome to LumiBeauty! This is your home screen.", highlight_target: "home_tab" },
          { screen: "stylist", narration_intent: "Chat with your AI beauty advisor any time.", highlight_target: "stylist_tab" },
          { screen: "vanity", narration_intent: "Add your beauty products to My Collection.", highlight_target: "vanity_fab" },
          { screen: "events", narration_intent: "Plan your beauty looks for upcoming events.", highlight_target: "events_tab" },
          { screen: "profile", narration_intent: "Manage your beauty profile here.", highlight_target: "profile_tab" },
        ]);
      } finally {
        setLoading(false);
        setShowSpotlight(true);
      }
    })();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Auto-advance simulation
  useEffect(() => {
    if (loading || steps.length === 0) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      handleNext();
    }, STEP_DURATION_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, loading, steps.length]);

  const handleNext = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      handleEnd();
    }
  };

  const handleEnd = () => {
    setShowSpotlight(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleEnd} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your personal tour</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.body}>
        {loading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : (
          <>
            {/* Icon */}
            <View style={styles.iconCircle}>
              <Ionicons name="sparkles" size={40} color={colors.primary} />
            </View>

            {/* Progress */}
            <Text style={styles.progress}>
              Step {stepIndex + 1} of {steps.length}
            </Text>

            {/* Step card */}
            <View style={styles.stepCard}>
              <WaveformDots />
              <Text style={styles.narration}>
                {currentStep?.narration_intent ?? ""}
              </Text>
              <Text style={styles.stepScreen}>
                {currentStep?.screen ? `— ${currentStep.screen}` : ""}
              </Text>
            </View>

            {/* Progress dots */}
            <View style={styles.dotsRow}>
              {steps.map((_, i) => (
                <View
                  key={i}
                  style={[styles.progressDot, i === stepIndex && styles.progressDotActive]}
                />
              ))}
            </View>

            {/* Buttons */}
            <View style={styles.btns}>
              <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
                <Text style={styles.nextBtnText}>
                  {stepIndex < steps.length - 1 ? "Next step →" : "Finish tour"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.endBtn} onPress={handleEnd} activeOpacity={0.7}>
                <Text style={styles.endBtnText}>End tour</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* Spotlight overlay for each step */}
      <SpotlightOverlay
        visible={showSpotlight && !loading && steps.length > 0}
        target={currentStep?.highlight_target ?? ""}
        stepTitle={`Step ${stepIndex + 1}`}
        stepDescription={currentStep?.narration_intent ?? ""}
        onNext={handleNext}
        onSkip={handleEnd}
        currentStep={stepIndex + 1}
        totalSteps={steps.length}
      />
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
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  progress: { ...typography.overline },
  stepCard: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.md,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  waveform: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 20,
  },
  waveformDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  narration: {
    ...typography.body,
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    color: colors.textMain,
  },
  stepScreen: {
    ...typography.small,
    textTransform: "capitalize",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 6,
  },
  progressDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  progressDotActive: {
    backgroundColor: colors.primary,
    width: 18,
  },
  btns: { width: "100%", gap: spacing.sm },
  nextBtn: {
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingVertical: 15,
    alignItems: "center",
    ...shadows.cta,
  },
  nextBtnText: { color: colors.textOnDark, fontSize: 15, fontWeight: "600" },
  endBtn: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  endBtnText: { ...typography.body, color: colors.textMuted },
});
