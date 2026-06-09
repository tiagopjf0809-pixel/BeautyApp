import { useCallback, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image,
  Modal, TextInput, Pressable, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, useAuth } from "../../src/api";
import { colors, radii, spacing, typography, shadows } from "../../src/theme";

type AestheticProfile = {
  total_liked: number;
  total_disliked: number;
  top_brands: { brand: string; likes: number }[];
  top_styles: { style: string; likes: number }[];
  top_colors: { color: string; likes: number }[];
  avg_liked_price: number | null;
  aesthetic_summary: string;
};

type LumiEvent = {
  id: string;
  name: string;
  date: string;
  event_type: string;
  notes?: string;
};

const EVENT_TYPES = [
  { key: "work", label: "Work", icon: "briefcase-outline" as const },
  { key: "date", label: "Date", icon: "heart-outline" as const },
  { key: "party", label: "Party", icon: "musical-notes-outline" as const },
  { key: "wedding", label: "Wedding", icon: "rose-outline" as const },
  { key: "travel", label: "Travel", icon: "airplane-outline" as const },
  { key: "sport", label: "Sport", icon: "fitness-outline" as const },
  { key: "casual", label: "Casual", icon: "sunny-outline" as const },
];

const colorMap: Record<string, string> = {
  beige: "#D6C2A8", black: "#1a1a1a", white: "#F5F1EB", cream: "#EDE4D3",
  olive: "#6B7141", navy: "#243047", brown: "#5C3A20", grey: "#888378",
  rust: "#A8442A", stone: "#B8AA94", camel: "#B68B57", ivory: "#EDE8DC",
  "dusty rose": "#C09090", sage: "#7A8C6E", "forest green": "#355E3B",
  blush: "#E8BCBC", charcoal: "#3C3C3C", "light blue": "#AEC6CF",
};

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const [latestScan, setLatestScan] = useState<any>(null);
  const [aesthetic, setAesthetic] = useState<AestheticProfile | null>(null);
  const [events, setEvents] = useState<LumiEvent[]>([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [loadingAesthetic, setLoadingAesthetic] = useState(false);

  useFocusEffect(useCallback(() => {
    refreshUser();
    api.get("/beauty/face-scan/latest").then((r) => setLatestScan(r.data)).catch(() => {});
    setLoadingAesthetic(true);
    api.get("/profile/aesthetic").then((r) => setAesthetic(r.data)).catch(() => {}).finally(() => setLoadingAesthetic(false));
    api.get("/events").then((r) => setEvents(r.data.items || [])).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []));

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const deleteEvent = async (id: string) => {
    Alert.alert("Remove event?", "This will remove it from your upcoming occasions.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove", style: "destructive", onPress: async () => {
          await api.delete(`/events/${id}`).catch(() => {});
          setEvents((ev) => ev.filter((e) => e.id !== id));
        }
      }
    ]);
  };

  const daysUntil = (dateStr: string) => {
    const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
    if (diff <= 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return `In ${diff} days`;
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarInitial}>{(user?.full_name || user?.email || "L")[0].toUpperCase()}</Text>
          </View>
          <Text style={styles.name} testID="profile-name">{user?.full_name || user?.email?.split("@")[0]}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* ── AESTHETIC PROFILE ─────────────────────────────────── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="sparkles" size={15} color={colors.primary} />
            <Text style={styles.sectionTitle}>Aesthetic Profile</Text>
            {aesthetic && aesthetic.total_liked > 0 && (
              <View style={styles.pill}>
                <Text style={styles.pillText}>{aesthetic.total_liked} liked</Text>
              </View>
            )}
          </View>

          {loadingAesthetic ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
          ) : aesthetic && aesthetic.total_liked > 0 ? (
            <>
              <Text style={styles.aestheticSummary}>{aesthetic.aesthetic_summary}</Text>

              {aesthetic.top_brands.length > 0 && (
                <View style={styles.aestheticRow}>
                  <Text style={styles.aestheticLabel}>Favourite brands</Text>
                  <View style={styles.chipRow}>
                    {aesthetic.top_brands.slice(0, 4).map((b) => (
                      <View key={b.brand} style={styles.aestheticChip}>
                        <Text style={styles.aestheticChipText}>{b.brand}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {aesthetic.top_styles.length > 0 && (
                <View style={styles.aestheticRow}>
                  <Text style={styles.aestheticLabel}>Style leanings</Text>
                  <View style={styles.chipRow}>
                    {aesthetic.top_styles.map((s) => (
                      <View key={s.style} style={[styles.aestheticChip, styles.aestheticChipStyle]}>
                        <Text style={[styles.aestheticChipText, { color: colors.primary }]}>{s.style}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {aesthetic.top_colors.length > 0 && (
                <View style={styles.aestheticRow}>
                  <Text style={styles.aestheticLabel}>Colour palette</Text>
                  <View style={styles.chipRow}>
                    {aesthetic.top_colors.slice(0, 6).map((c) => (
                      <View key={c.color} style={styles.colorDot}>
                        <View style={[styles.colorSwatch, { backgroundColor: colorMap[c.color] || "#999" }]} />
                        <Text style={styles.colorLabel}>{c.color}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {aesthetic.avg_liked_price && (
                <View style={styles.statRow}>
                  <Text style={styles.aestheticLabel}>Avg. liked price</Text>
                  <Text style={styles.statValue}>${aesthetic.avg_liked_price.toFixed(0)}</Text>
                </View>
              )}

              <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push("/wishlist" as any)}>
                <Ionicons name="heart-outline" size={14} color={colors.textMain} />
                <Text style={styles.outlineBtnText}>See all liked items</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.emptyAesthetic}>
              <Ionicons name="heart-outline" size={32} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>Your profile is evolving</Text>
              <Text style={styles.emptyDesc}>
                Tap ♥ on items in Discover to teach LumiBeauty your taste. The more you like, the smarter your beauty recommendations become.
              </Text>
              <TouchableOpacity style={styles.solidBtn} onPress={() => router.push("/(tabs)/discover" as any)}>
                <Ionicons name="sparkles" size={14} color="#fff" />
                <Text style={styles.solidBtnText}>Start discovering</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ── UPCOMING EVENTS ───────────────────────────────────── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="calendar-outline" size={15} color={colors.primary} />
            <Text style={styles.sectionTitle}>Upcoming Occasions</Text>
            <TouchableOpacity style={styles.addEventBtn} onPress={() => setShowAddEvent(true)}>
              <Ionicons name="add" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={[typography.small, { marginBottom: 12 }]}>
            LumiBeauty will proactively suggest beauty looks before each event.
          </Text>

          {events.length === 0 ? (
            <TouchableOpacity style={styles.addEventRow} onPress={() => setShowAddEvent(true)}>
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.addEventText}>Add your first occasion</Text>
            </TouchableOpacity>
          ) : (
            events.map((ev) => {
              const et = EVENT_TYPES.find((t) => t.key === ev.event_type);
              return (
                <View key={ev.id} style={styles.eventRow}>
                  <View style={styles.eventIconBox}>
                    <Ionicons name={et?.icon || "calendar-outline"} size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.eventName}>{ev.name}</Text>
                    <Text style={styles.eventDate}>{ev.date} · <Text style={{ color: colors.primary }}>{daysUntil(ev.date)}</Text></Text>
                  </View>
                  <TouchableOpacity onPress={() => deleteEvent(ev.id)}>
                    <Ionicons name="close-circle-outline" size={20} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
              );
            })
          )}

          {events.length > 0 && (
            <TouchableOpacity style={[styles.outlineBtn, { marginTop: 12 }]} onPress={() => router.push("/(tabs)/stylist" as any)}>
              <Ionicons name="shirt-outline" size={14} color={colors.textMain} />
              <Text style={styles.outlineBtnText}>Get outfit suggestions</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Style identity card */}
        <View style={styles.sectionCard} testID="style-identity-card">
          <View style={styles.sectionHeader}>
            <Ionicons name="person-outline" size={15} color={colors.primary} />
            <Text style={styles.sectionTitle}>Style Identity</Text>
          </View>
          {user?.style_identity ? (
            <>
              <Text style={styles.identityName}>{user.style_identity}</Text>
              <Text style={[typography.body, { marginTop: 6 }]}>
                {(user as any).style_description || "Your curated style."}
              </Text>
              <TouchableOpacity testID="retake-quiz-button" style={styles.outlineBtn} onPress={() => router.push("/quiz")}>
                <Ionicons name="reload-outline" size={14} color={colors.textMain} />
                <Text style={styles.outlineBtnText}>Retake quiz</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={[typography.body, { marginTop: 4 }]}>
                Take the 60-second style quiz to unlock a personalised identity and feed.
              </Text>
              <TouchableOpacity testID="start-quiz-button" style={styles.solidBtn} onPress={() => router.push("/quiz")}>
                <Ionicons name="sparkles" size={14} color="#fff" />
                <Text style={styles.solidBtnText}>Take style quiz</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Face scan card */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="scan-outline" size={15} color={colors.primary} />
            <Text style={styles.sectionTitle}>Beauty Profile</Text>
          </View>
          {latestScan?.analysis ? (
            <View style={{ marginTop: 4 }}>
              {[
                ["Skin tone", latestScan.analysis.skin_tone],
                ["Undertone", latestScan.analysis.undertone],
                ["Face shape", latestScan.analysis.face_shape],
                ["Eye shape", latestScan.analysis.eye_shape],
              ].map(([k, v]) => (
                <View key={k} style={styles.kvRow}>
                  <Text style={styles.k}>{k}</Text>
                  <Text style={styles.v}>{v}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[typography.body, { marginTop: 4 }]}>
              No face scan yet. Get tailored makeup recommendations in 30 seconds.
            </Text>
          )}
          <TouchableOpacity testID="open-facescan-from-profile" style={styles.outlineBtn} onPress={() => router.push("/facescan")}>
            <Ionicons name="scan-outline" size={14} color={colors.textMain} />
            <Text style={styles.outlineBtnText}>{latestScan?.analysis ? "Re-scan" : "Start face scan"}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity testID="open-my-looks" style={styles.linkRow} onPress={() => router.push("/my-looks" as any)}>
          <View style={styles.linkIconBox}>
            <Ionicons name="bookmark-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.linkTitle}>My Looks</Text>
            <Text style={styles.linkSub}>Saved event looks & tutorials</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity testID="open-vanity" style={styles.linkRow} onPress={() => router.push("/vanity" as any)}>
          <View style={styles.linkIconBox}>
            <Ionicons name="color-palette-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.linkTitle}>My Vanity</Text>
            <Text style={styles.linkSub}>Beauty inventory · scan to add</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity testID="open-retailer-dashboard" style={styles.linkRow} onPress={() => router.push("/retailer")}>
          <View style={styles.linkIconBox}>
            <Ionicons name="storefront-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.linkTitle}>Retailer Dashboard</Text>
            <Text style={styles.linkSub}>Brand analytics · CTR · conversion</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity testID="logout-button" style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={16} color={colors.textMain} />
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>LumiBeauty · v1.0 · Agentic</Text>
      </ScrollView>

      {/* Add Event Modal */}
      <AddEventModal
        visible={showAddEvent}
        onClose={() => setShowAddEvent(false)}
        onAdded={(ev) => { setEvents((prev) => [...prev, ev].sort((a, b) => a.date.localeCompare(b.date))); setShowAddEvent(false); }}
      />
    </SafeAreaView>
  );
}

function AddEventModal({ visible, onClose, onAdded }: {
  visible: boolean;
  onClose: () => void;
  onAdded: (ev: LumiEvent) => void;
}) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [eventType, setEventType] = useState("casual");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!name.trim()) { setError("Give your event a name"); return; }
    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) { setError("Date must be YYYY-MM-DD"); return; }
    setLoading(true); setError("");
    try {
      const res = await api.post("/events", { name: name.trim(), date, event_type: eventType, notes: notes.trim() || null });
      onAdded(res.data);
      setName(""); setDate(""); setNotes(""); setEventType("casual");
    } catch { setError("Could not save — try again"); }
    finally { setLoading(false); }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={st.backdrop} onPress={onClose} />
      <View style={st.sheet}>
        <View style={st.handle} />
        <Text style={st.title}>Add Occasion</Text>
        <Text style={st.label}>Event name</Text>
        <TextInput style={st.input} placeholder="e.g. Job interview, Wedding, First date" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
        <Text style={st.label}>Date (YYYY-MM-DD)</Text>
        <TextInput style={st.input} placeholder="2026-06-20" placeholderTextColor={colors.textMuted} value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" />
        <Text style={st.label}>Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {EVENT_TYPES.map((t) => (
            <TouchableOpacity key={t.key} onPress={() => setEventType(t.key)}
              style={[st.typeChip, eventType === t.key && st.typeChipActive]}>
              <Ionicons name={t.icon} size={14} color={eventType === t.key ? "#fff" : colors.textMain} />
              <Text style={[st.typeChipText, eventType === t.key && { color: "#fff" }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <Text style={st.label}>Notes (optional)</Text>
        <TextInput style={st.input} placeholder="Dress code, theme, any details..." placeholderTextColor={colors.textMuted} value={notes} onChangeText={setNotes} />
        {error ? <Text style={st.error}>{error}</Text> : null}
        <TouchableOpacity style={st.btn} onPress={submit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={st.btnText}>Save occasion</Text>}
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: 100 },
  header: { alignItems: "center", marginBottom: spacing.xl },
  avatarLarge: {
    width: 88, height: 88, borderRadius: 999, backgroundColor: colors.surfaceSecondary,
    alignItems: "center", justifyContent: "center", marginBottom: 12, ...shadows.card,
  },
  avatarInitial: { fontSize: 32, fontWeight: "300", color: colors.textMain },
  name: { fontSize: 22, fontWeight: "600", color: colors.textMain },
  email: { ...typography.small, marginTop: 2 },

  sectionCard: {
    backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.md, ...shadows.card,
  },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  sectionTitle: { fontSize: 13, fontWeight: "700", color: colors.textMain, letterSpacing: 0.5, textTransform: "uppercase", flex: 1 },
  pill: { backgroundColor: colors.surfaceSecondary, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radii.pill },
  pillText: { fontSize: 11, color: colors.textMain, fontWeight: "600" },

  aestheticSummary: { fontSize: 15, color: colors.textMain, lineHeight: 22, marginBottom: 14, fontStyle: "italic" },
  aestheticRow: { marginBottom: 12 },
  aestheticLabel: { fontSize: 11, color: colors.textMuted, fontWeight: "600", letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  aestheticChip: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.borderSoft,
  },
  aestheticChipStyle: { borderColor: colors.primary, backgroundColor: colors.background },
  aestheticChipText: { fontSize: 12, color: colors.textMain, fontWeight: "500" },
  colorDot: { alignItems: "center", gap: 3 },
  colorSwatch: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  colorLabel: { fontSize: 9, color: colors.textMuted },
  statRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  statValue: { fontSize: 16, fontWeight: "600", color: colors.textMain },

  emptyAesthetic: { alignItems: "center", paddingVertical: 20, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: colors.textMain },
  emptyDesc: { fontSize: 13, color: colors.textMuted, textAlign: "center", lineHeight: 18, paddingHorizontal: 8 },

  // Events
  addEventBtn: {
    width: 28, height: 28, borderRadius: 999, backgroundColor: colors.ctaBg,
    alignItems: "center", justifyContent: "center",
  },
  addEventRow: {
    flexDirection: "row", alignItems: "center", gap: 10, padding: 14,
    borderRadius: radii.lg, borderWidth: 1, borderStyle: "dashed", borderColor: colors.border,
  },
  addEventText: { fontSize: 14, color: colors.primary, fontWeight: "500" },
  eventRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderSoft,
  },
  eventIconBox: {
    width: 36, height: 36, borderRadius: 999, backgroundColor: colors.surfaceSecondary,
    alignItems: "center", justifyContent: "center",
  },
  eventName: { fontSize: 14, fontWeight: "600", color: colors.textMain },
  eventDate: { fontSize: 12, color: colors.textMuted, marginTop: 2 },

  identityName: { fontSize: 26, fontWeight: "300", color: colors.textMain, marginTop: 4, letterSpacing: -0.5 },

  solidBtn: {
    flexDirection: "row", alignSelf: "flex-start", alignItems: "center", gap: 6,
    backgroundColor: colors.ctaBg, paddingVertical: 11, paddingHorizontal: 18,
    borderRadius: radii.pill, marginTop: 14,
  },
  solidBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  outlineBtn: {
    flexDirection: "row", alignSelf: "flex-start", alignItems: "center", gap: 6,
    backgroundColor: colors.surfaceSecondary, paddingVertical: 11, paddingHorizontal: 18,
    borderRadius: radii.pill, marginTop: 14,
  },
  outlineBtnText: { color: colors.textMain, fontWeight: "600", fontSize: 13 },

  kvRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.borderSoft },
  k: { fontSize: 13, color: colors.textMuted },
  v: { fontSize: 13, color: colors.textMain, fontWeight: "600", textTransform: "capitalize" },

  linkRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: colors.surface, padding: 14, borderRadius: radii.lg,
    borderWidth: 1, borderColor: colors.borderSoft, marginBottom: spacing.sm, ...shadows.card,
  },
  linkIconBox: {
    width: 40, height: 40, borderRadius: 999, backgroundColor: colors.surfaceSecondary,
    alignItems: "center", justifyContent: "center",
  },
  linkTitle: { fontSize: 14, fontWeight: "600", color: colors.textMain },
  linkSub: { fontSize: 11.5, color: colors.textMuted, marginTop: 2 },
  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
    paddingVertical: 14, borderRadius: radii.pill, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border, marginTop: spacing.md,
  },
  logoutText: { color: colors.textMain, fontWeight: "600", fontSize: 14 },
  footer: { textAlign: "center", marginTop: 24, fontSize: 11, color: colors.textMuted, letterSpacing: 1 },
});

const st = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    backgroundColor: colors.background, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl,
    padding: spacing.xl, paddingBottom: 48, ...shadows.card,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: "center", marginBottom: 16 },
  title: { fontSize: 20, fontWeight: "600", color: colors.textMain, marginBottom: 20 },
  label: { fontSize: 12, fontWeight: "600", color: colors.textMuted, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 },
  input: {
    backgroundColor: colors.surfaceSecondary, borderRadius: radii.lg, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: colors.textMain, marginBottom: 16, borderWidth: 1, borderColor: colors.borderSoft,
  },
  typeChip: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginRight: 8,
  },
  typeChipActive: { backgroundColor: colors.ctaBg, borderColor: colors.ctaBg },
  typeChipText: { fontSize: 13, color: colors.textMain, fontWeight: "500" },
  error: { fontSize: 13, color: "#E05A5A", marginBottom: 12 },
  btn: {
    backgroundColor: colors.ctaBg, paddingVertical: 14, borderRadius: radii.pill,
    alignItems: "center", marginTop: 8,
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
