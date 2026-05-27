import { useEffect, useRef } from "react";
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, radii, shadows, spacing, typography } from "../theme";

type Props = {
  visible: boolean;
  target: string;
  stepTitle: string;
  stepDescription: string;
  onNext: () => void;
  onSkip: () => void;
  currentStep: number;
  totalSteps: number;
};

export default function SpotlightOverlay({
  visible,
  target,
  stepTitle,
  stepDescription,
  onNext,
  onSkip,
  currentStep,
  totalSteps,
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    } else {
      opacity.setValue(0);
    }
  }, [visible, opacity]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity }]}>
        <View style={styles.card}>
          {/* Step pill */}
          <View style={styles.pillRow}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>
                {currentStep} / {totalSteps}
              </Text>
            </View>
            {target ? (
              <Text style={styles.targetLabel} numberOfLines={1}>
                {target}
              </Text>
            ) : null}
          </View>

          {/* Content */}
          <Text style={styles.title}>{stepTitle}</Text>
          <Text style={styles.description}>{stepDescription}</Text>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.nextBtn} onPress={onNext} activeOpacity={0.85}>
              <Text style={styles.nextBtnText}>
                {currentStep >= totalSteps ? "Finish" : "Next →"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onSkip} activeOpacity={0.7} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip tour</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.xl,
    ...shadows.cta,
  },
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  pill: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  targetLabel: {
    flex: 1,
    ...typography.overline,
  },
  title: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    marginBottom: spacing.xl,
  },
  actions: {
    gap: spacing.sm,
  },
  nextBtn: {
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: "center",
    ...shadows.cta,
  },
  nextBtnText: {
    color: colors.textOnDark,
    fontSize: 15,
    fontWeight: "600",
  },
  skipBtn: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  skipText: {
    ...typography.small,
    color: colors.textMuted,
  },
});
