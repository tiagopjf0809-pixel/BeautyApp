import { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../src/api";
import { colors, radii, shadows, spacing, typography } from "../src/theme";

type SavedLook = {
  id: string;
  event_type: string;
  display_name?: string;
  icon?: string;
  item_count: number;
  created_at: string;
};

type EventTemplate = {
  event_type: string;
  display_name: string;
  icon: string;
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

export default function MyLooks() {
  const [looks, setLooks] = useState<SavedLook[]>([]);
  const [templates, setTemplates] = useState<EventTemplate[]>([]);
  const [loadingLooks, setLoadingLooks] = useState(true);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [showEventPicker, setShowEventPicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setLoadingLooks(true);
      api.get("/api/looks")
        .then((res) => setLooks(res.data.looks ?? []))
        .catch(() => {})
        .finally(() => setLoadingLooks(false));
    }, [])
  );

  const handleDelete = (look: SavedLook) => {
    Alert.alert(
      "Remove look",
      `Remove the "${look.display_name ?? look.event_type}" look?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/api/looks/${look.id}`);
              setLooks((prev) => prev.filter((l) => l.id !== look.id));
            } catch {
              Alert.alert("Error", "Could not remove look. Please try again.");
            }
          },
        },
      ]
    );
  };

  const fetchTemplates = async () => {
    if (templates.length > 0) {
      setShowEventPicker(true);
      return;
    }
    setLoadingTemplates(true);
    try {
      const res = await api.get("/api/events/templates");
      setTemplates(res.data.templates ?? []);
      setShowEventPicker(true);
    } catch {
      Alert.alert("Error", "Could not load event types. Please try again.");
    } finally {
      setLoadingTemplates(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={colors.textMain} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Looks</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Event picker sheet */}
      {showEventPicker && (
        <View style={styles.eventPickerSheet}>
          <View style={styles.eventPickerHeader}>
            <Text style={styles.eventPickerTitle}>Style for an event</Text>
            <TouchableOpacity onPress={() => setShowEventPicker(false)} activeOpacity={0.7}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.templateRow}>
            {templates.map((t) => (
              <TouchableOpacity
                key={t.event_type}
                style={styles.templateChip}
                onPress={() => {
                  setShowEventPicker(false);
                  router.push({ pathname: "/event-tutorial", params: { event_type: t.event_type } } as any);
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.templateIcon}>{t.icon}</Text>
                <Text style={styles.templateName}>{t.display_name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Style entry chip */}
      <View style={styles.entryChipRow}>
        <TouchableOpacity
          style={styles.entryChip}
          onPress={fetchTemplates}
          activeOpacity={0.85}
          disabled={loadingTemplates}
        >
          {loadingTemplates ? (
            <ActivityIndicator color={colors.primary} size="small" />
          ) : (
            <>
              <Ionicons name="sparkles" size={15} color={colors.primary} />
              <Text style={styles.entryChipText}>Style for an event →</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {loadingLooks ? (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : looks.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="bookmark-outline" size={52} color={colors.border} />
          <Text style={styles.emptyTitle}>No saved looks yet</Text>
          <Text style={styles.emptyBody}>
            Start a style tutorial to build your first look.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {looks.map((look) => (
            <TouchableOpacity
              key={look.id}
              style={styles.lookCard}
              onPress={() =>
                router.push({ pathname: "/event-tutorial", params: { event_type: look.event_type } } as any)
              }
              onLongPress={() => handleDelete(look)}
              delayLongPress={400}
              activeOpacity={0.85}
            >
              <View style={styles.lookIconArea}>
                {look.icon ? (
                  <Text style={styles.lookIconEmoji}>{look.icon}</Text>
                ) : (
                  <Ionicons name="calendar-outline" size={24} color={colors.primary} />
                )}
              </View>
              <View style={styles.lookInfo}>
                <Text style={styles.lookName}>
                  {look.display_name ?? look.event_type}
                </Text>
                <Text style={styles.lookMeta}>
                  {look.item_count} item{look.item_count !== 1 ? "s" : ""} · Saved {formatDate(look.created_at)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.border} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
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
  eventPickerSheet: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    ...shadows.card,
  },
  eventPickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  eventPickerTitle: { ...typography.h3, fontSize: 15 },
  templateRow: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  templateChip: {
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 80,
  },
  templateIcon: { fontSize: 22 },
  templateName: { fontSize: 11, fontWeight: "600", color: colors.textMain, textAlign: "center" },
  entryChipRow: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  entryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  entryChipText: { fontSize: 14, fontWeight: "600", color: colors.primary },
  loadingState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
    gap: spacing.md,
  },
  emptyTitle: { ...typography.h3, textAlign: "center", marginTop: spacing.sm },
  emptyBody: { ...typography.body, textAlign: "center" },
  list: { padding: spacing.xl, gap: spacing.md },
  lookCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  lookIconArea: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  lookIconEmoji: { fontSize: 24 },
  lookInfo: { flex: 1, gap: 4 },
  lookName: { ...typography.h3, fontSize: 15 },
  lookMeta: { ...typography.small },
});
