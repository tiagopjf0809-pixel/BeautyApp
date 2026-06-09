import { useCallback, useEffect, useRef, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator, Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../src/api";
import { colors, radii, spacing, typography, shadows } from "../../src/theme";

type Msg = { role: "user" | "assistant"; content: string };

type Suggestion = {
  event: { id: string; name: string; date: string; event_type: string };
  urgency: string;
  products: { id: string; name: string; brand: string; image: string; price: number }[];
  reason: string;
};

const EVENT_TYPE_PROMPTS: Record<string, string> = {
  work:    "What's a polished everyday makeup look for work?",
  date:    "Help me build a glowing makeup look for a date night",
  party:   "What's a great glam party makeup look?",
  wedding: "Help me create a wedding guest makeup look",
  travel:  "Suggest a minimal, long-lasting travel makeup routine",
  sport:   "What's the best no-makeup makeup look for an active day?",
  casual:  "Style a fresh, effortless casual makeup look for me",
};

const SUGGESTIONS = [
  "What foundation shade suits fair skin with warm undertones?",
  "Help me build a dewy skin look under $100",
  "Best products for a smoky eye for deep skin tones",
  "My skincare routine for oily, combination skin",
];

export default function Stylist() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setMessages([{
      role: "assistant",
      content: "Hi, I'm your LumiBeauty advisor ✨ Tell me your skin type, an occasion you're getting ready for, or a look you're trying to achieve — I'll recommend products and techniques tailored to you.",
    }]);
  }, []);

  // Load proactive event-based suggestions on focus
  useFocusEffect(useCallback(() => {
    api.get("/suggestions").then((r) => {
      if (r.data.has_events && r.data.suggestions?.length > 0) {
        setSuggestions(r.data.suggestions);
        setShowSuggestions(true);
      }
    }).catch(() => {});
  }, []));

  const send = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");
    setShowSuggestions(false);
    setMessages((m) => [...m, { role: "user", content: msg }]);
    setLoading(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    try {
      const res = await api.post("/stylist/chat", { session_id: sessionId, message: msg });
      setSessionId(res.data.session_id);
      setMessages((m) => [...m, { role: "assistant", content: res.data.reply }]);
      if (res.data.escalated) {
        setMessages((m) => [...m, {
          role: "assistant",
          content: "🧑‍💼 A human stylist has been notified and will reach out within 24 hours.",
        }]);
      }
    } catch {
      setMessages((m) => [...m, {
        role: "assistant",
        content: "Sorry — I had trouble responding. Please try again.",
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    }
  };

  const escalate = async () => {
    try {
      await api.post("/stylist/escalate");
      setMessages((m) => [...m, {
        role: "assistant",
        content: "🧑‍💼 Done! A real human stylist will email you within 24 hours. I'm still here in the meantime — what are you looking for?",
      }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Escalation request noted. We'll be in touch soon." }]);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Stylist</Text>
            <Text style={styles.sub}>AI shopper · remembers your taste</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity style={styles.humanBtn} onPress={escalate} activeOpacity={0.85}>
              <Ionicons name="person-outline" size={14} color={colors.textMain} />
              <Text style={styles.humanBtnText}>Human</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="open-outfit-builder"
              style={styles.outfitBtn}
              onPress={() => router.push("/routine" as any)}
              activeOpacity={0.85}
            >
              <Ionicons name="sparkles-outline" size={14} color="#fff" />
              <Text style={styles.outfitBtnText}>My routine</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatContainer}
          showsVerticalScrollIndicator={false}
          testID="stylist-chat"
        >
          {/* ── Proactive event suggestions ─────────────────────────── */}
          {showSuggestions && suggestions.length > 0 && messages.length <= 1 && (
            <View style={styles.suggestionsSection}>
              <View style={styles.suggestionsHeaderRow}>
                <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                <Text style={styles.suggestionsHeaderText}>Upcoming occasion picks</Text>
              </View>
              {suggestions.map((s, idx) => (
                <View key={idx} style={styles.eventSuggestionCard}>
                  <View style={styles.eventSuggestionHeader}>
                    <Ionicons name="sparkles" size={13} color={colors.primary} />
                    <Text style={styles.eventSuggestionLabel} numberOfLines={1}>{s.reason}</Text>
                    <View style={[styles.urgencyBadge, s.urgency.includes("!") && styles.urgencyUrgent]}>
                      <Text style={styles.urgencyText}>{s.urgency}</Text>
                    </View>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
                    {s.products.map((p) => (
                      <TouchableOpacity
                        key={p.id}
                        style={styles.suggestedProductCard}
                        onPress={() => router.push(`/product/${p.id}` as any)}
                        activeOpacity={0.85}
                      >
                        <Image source={{ uri: p.image }} style={styles.suggestedProductImage} />
                        <Text style={styles.suggestedProductBrand} numberOfLines={1}>{p.brand}</Text>
                        <Text style={styles.suggestedProductName} numberOfLines={2}>{p.name}</Text>
                        <Text style={styles.suggestedProductPrice}>${p.price.toFixed(0)}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <TouchableOpacity
                    style={styles.askAboutBtn}
                    onPress={() => send(EVENT_TYPE_PROMPTS[s.event.event_type] || `Help me style an outfit for ${s.event.name}`)}
                  >
                    <Text style={styles.askAboutBtnText}>Ask LumiBeauty to style this →</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* ── Chat messages ──────────────────────────────────────── */}
          {messages.map((m, i) => (
            <View
              key={i}
              style={[styles.bubble, m.role === "user" ? styles.userBubble : styles.aiBubble]}
              testID={`msg-${i}-${m.role}`}
            >
              {m.role === "assistant" && (
                <View style={styles.aiHeader}>
                  <Ionicons name="sparkles" size={11} color={colors.primary} />
                  <Text style={styles.aiName}>LumiBeauty</Text>
                </View>
              )}
              <Text style={[styles.msgText, m.role === "user" && { color: colors.textMain }]}>{m.content}</Text>
            </View>
          ))}

          {loading && (
            <View style={[styles.bubble, styles.aiBubble]}>
              <ActivityIndicator color={colors.primary} size="small" />
            </View>
          )}

          {/* Static quick suggestions (before first message) */}
          {messages.length <= 1 && suggestions.length === 0 && (
            <View style={styles.suggestionsCol}>
              {SUGGESTIONS.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.suggestionChip}
                  onPress={() => send(s)}
                  testID={`suggestion-${i}`}
                >
                  <Text style={styles.suggestionText}>{s}</Text>
                  <Ionicons name="arrow-forward" size={13} color={colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            testID="stylist-input"
            style={styles.input}
            placeholder="Ask your stylist..."
            placeholderTextColor={colors.textMuted}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send()}
            returnKeyType="send"
            editable={!loading}
          />
          <TouchableOpacity
            testID="stylist-send"
            style={[styles.sendBtn, (!input.trim() || loading) && { opacity: 0.4 }]}
            onPress={() => send()}
            disabled={!input.trim() || loading}
          >
            <Ionicons name="arrow-up" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end",
    paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md,
  },
  brand: { fontSize: 32, fontWeight: "300", fontStyle: "italic", color: colors.textMain },
  sub: { ...typography.small },
  humanBtn: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: radii.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  humanBtnText: { color: colors.textMain, fontSize: 12, fontWeight: "600" },
  outfitBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: radii.pill,
    backgroundColor: colors.ctaBg, ...shadows.cta,
  },
  outfitBtnText: { color: "#fff", fontSize: 12.5, fontWeight: "600" },
  chatContainer: { padding: spacing.lg, paddingBottom: 20 },
  bubble: { maxWidth: "85%", padding: 14, borderRadius: radii.lg, marginBottom: 10 },
  userBubble: { alignSelf: "flex-end", backgroundColor: colors.surfaceSecondary, borderTopRightRadius: 4 },
  aiBubble: {
    alignSelf: "flex-start", backgroundColor: colors.surface,
    borderTopLeftRadius: 4, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card,
  },
  aiHeader: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 6 },
  aiName: { fontSize: 10, fontWeight: "700", color: colors.primary, letterSpacing: 1, textTransform: "uppercase" },
  msgText: { fontSize: 14.5, color: colors.textMain, lineHeight: 21 },

  // Proactive suggestions
  suggestionsSection: { marginBottom: 16 },
  suggestionsHeaderRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
  suggestionsHeaderText: { fontSize: 12, fontWeight: "700", color: colors.primary, textTransform: "uppercase", letterSpacing: 0.5 },
  eventSuggestionCard: {
    backgroundColor: colors.surface, borderRadius: radii.xl, padding: 14,
    borderWidth: 1, borderColor: colors.borderSoft, marginBottom: 12, ...shadows.card,
  },
  eventSuggestionHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  eventSuggestionLabel: { flex: 1, fontSize: 13, fontWeight: "600", color: colors.textMain },
  urgencyBadge: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.pill,
    backgroundColor: colors.surfaceSecondary,
  },
  urgencyUrgent: { backgroundColor: "#FFF0E0" },
  urgencyText: { fontSize: 10, fontWeight: "700", color: colors.textMain },
  suggestedProductCard: { width: 120, marginRight: 10 },
  suggestedProductImage: { width: 120, height: 140, borderRadius: radii.lg, backgroundColor: colors.surfaceSecondary },
  suggestedProductBrand: { fontSize: 10, color: colors.textMuted, marginTop: 6 },
  suggestedProductName: { fontSize: 12, color: colors.textMain, fontWeight: "500", lineHeight: 16 },
  suggestedProductPrice: { fontSize: 13, fontWeight: "700", color: colors.textMain, marginTop: 2 },
  askAboutBtn: { marginTop: 12, alignSelf: "flex-start" },
  askAboutBtnText: { fontSize: 13, color: colors.primary, fontWeight: "600" },

  // Quick text suggestions
  suggestionsCol: { gap: 8, marginTop: 12 },
  suggestionChip: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  suggestionText: { fontSize: 13, color: colors.textMain, flex: 1 },

  inputRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1, backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: radii.pill,
    fontSize: 14.5, color: colors.textMain,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 999, backgroundColor: colors.ctaBg,
    alignItems: "center", justifyContent: "center",
  },
});
