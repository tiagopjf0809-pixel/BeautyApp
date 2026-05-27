import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radii, shadows, spacing, typography } from "../theme";

type Props = {
  visible: boolean;
  onStart: () => void;
  onSkip: () => void;
};

export default function TourModal({ visible, onStart, onSkip }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Logo area */}
          <View style={styles.logoArea}>
            <View style={styles.logoIconCircle}>
              <Ionicons name="sparkles" size={32} color={colors.primary} />
            </View>
            <Text style={styles.brand}>lumi</Text>
          </View>

          {/* Copy */}
          <Text style={styles.headline}>Get a personal tour</Text>
          <Text style={styles.description}>
            Let your AI stylist walk you through the app in 60 seconds.
          </Text>

          {/* Buttons */}
          <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.85}>
            <Text style={styles.startBtnText}>Start tour →</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.skipBtn} onPress={onSkip} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.xxl,
    paddingBottom: 40,
    alignItems: "center",
    ...shadows.cta,
  },
  logoArea: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  logoIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  brand: {
    fontSize: 20,
    fontWeight: "300",
    fontStyle: "italic",
    color: colors.textMain,
    letterSpacing: -0.5,
  },
  headline: {
    ...typography.h2,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    textAlign: "center",
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  startBtn: {
    width: "100%",
    backgroundColor: colors.ctaBg,
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: spacing.md,
    ...shadows.cta,
  },
  startBtnText: {
    color: colors.textOnDark,
    fontSize: 16,
    fontWeight: "600",
  },
  skipBtn: {
    paddingVertical: spacing.sm,
  },
  skipText: {
    ...typography.body,
    color: colors.textMuted,
  },
});
