import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, friendlyAuthError } from "../../src/api";
import { colors, radii, spacing, typography, shadows } from "../../src/theme";

type Step = "email" | "code" | "done";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestCode = async () => {
    if (!email.trim()) { setError("Enter your email address"); return; }
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email: email.trim().toLowerCase() });
      // In dev mode the code comes back in the response
      if (res.data.code) setDevCode(res.data.code);
      setStep("code");
    } catch (e: any) {
      setError(friendlyAuthError(e));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!code.trim()) { setError("Enter the 6-digit code"); return; }
    if (newPassword.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (newPassword !== confirmPassword) { setError("Passwords don't match"); return; }
    setError(null);
    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: email.trim().toLowerCase(),
        code: code.trim(),
        new_password: newPassword,
      });
      setStep("done");
    } catch (e: any) {
      setError(friendlyAuthError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          <TouchableOpacity style={s.back} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.textMain} />
          </TouchableOpacity>

          <View style={s.brandBlock}>
            <Text style={s.brand}>LumiBeauty</Text>
          </View>

          <View style={s.card}>

            {/* ── Step 1: enter email ── */}
            {step === "email" && (
              <>
                <View style={s.iconWrap}>
                  <Ionicons name="lock-open-outline" size={28} color={colors.primary} />
                </View>
                <Text style={s.heading}>Forgot password?</Text>
                <Text style={s.sub}>Enter your email and we'll send you a reset code.</Text>

                <Text style={s.label}>Email</Text>
                <TextInput
                  style={s.input}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="you@example.com"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  textContentType="emailAddress"
                  autoComplete="email"
                  autoFocus
                />

                {error && <Text style={s.error}>{error}</Text>}

                <TouchableOpacity
                  style={[s.btn, loading && { opacity: 0.6 }]}
                  onPress={requestCode}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Send reset code</Text>}
                </TouchableOpacity>
              </>
            )}

            {/* ── Step 2: enter code + new password ── */}
            {step === "code" && (
              <>
                <View style={s.iconWrap}>
                  <Ionicons name="key-outline" size={28} color={colors.primary} />
                </View>
                <Text style={s.heading}>Check your email</Text>
                <Text style={s.sub}>
                  We sent a 6-digit code to <Text style={{ fontWeight: "600", color: colors.textMain }}>{email}</Text>
                </Text>

                {devCode && (
                  <View style={s.devBanner}>
                    <Ionicons name="information-circle-outline" size={14} color={colors.primary} />
                    <Text style={s.devText}>Dev mode — your code is: <Text style={{ fontWeight: "800" }}>{devCode}</Text></Text>
                  </View>
                )}

                <Text style={s.label}>Reset code</Text>
                <TextInput
                  style={[s.input, s.codeInput]}
                  keyboardType="number-pad"
                  placeholder="123456"
                  placeholderTextColor={colors.textMuted}
                  value={code}
                  onChangeText={setCode}
                  maxLength={6}
                  textContentType="oneTimeCode"
                  autoComplete="one-time-code"
                  autoFocus
                />

                <Text style={s.label}>New password</Text>
                <TextInput
                  style={s.input}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor={colors.textMuted}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  textContentType="newPassword"
                  autoComplete="new-password"
                />

                <Text style={s.label}>Confirm password</Text>
                <TextInput
                  style={s.input}
                  secureTextEntry
                  placeholder="••••••••"
                  placeholderTextColor={colors.textMuted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  textContentType="newPassword"
                  autoComplete="new-password"
                />

                {error && <Text style={s.error}>{error}</Text>}

                <TouchableOpacity
                  style={[s.btn, loading && { opacity: 0.6 }]}
                  onPress={resetPassword}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Reset password</Text>}
                </TouchableOpacity>

                <TouchableOpacity style={s.linkRow} onPress={() => { setStep("email"); setError(null); }}>
                  <Text style={s.link}>Resend code</Text>
                </TouchableOpacity>
              </>
            )}

            {/* ── Step 3: success ── */}
            {step === "done" && (
              <>
                <View style={[s.iconWrap, { backgroundColor: "rgba(92,112,83,0.12)" }]}>
                  <Ionicons name="checkmark-circle-outline" size={28} color={colors.success} />
                </View>
                <Text style={s.heading}>Password reset!</Text>
                <Text style={s.sub}>Your password has been updated. Sign in with your new password.</Text>

                <TouchableOpacity
                  style={s.btn}
                  onPress={() => router.replace("/(auth)/login")}
                  activeOpacity={0.85}
                >
                  <Text style={s.btnText}>Back to sign in</Text>
                </TouchableOpacity>
              </>
            )}

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: colors.background },
  scroll:     { flexGrow: 1, padding: spacing.xl, justifyContent: "center" },
  back:       { position: "absolute", top: spacing.md, left: spacing.md, zIndex: 10, width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  brandBlock: { alignItems: "center", marginBottom: spacing.xxl, marginTop: 40 },
  brand:      { fontSize: 36, fontWeight: "300", fontStyle: "italic", color: colors.textMain, letterSpacing: -1 },
  card:       { backgroundColor: colors.surface, borderRadius: radii.xl, padding: spacing.xl, borderWidth: 1, borderColor: colors.borderSoft, ...shadows.card },
  iconWrap:   { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(192,148,115,0.12)", alignItems: "center", justifyContent: "center", marginBottom: spacing.md },
  heading:    { ...typography.h2, marginBottom: 6 },
  sub:        { ...typography.body, marginBottom: spacing.xl },
  label:      { ...typography.overline, marginTop: spacing.md, marginBottom: 8 },
  input:      { borderRadius: radii.md, backgroundColor: colors.surfaceSecondary, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: colors.textMain },
  codeInput:  { fontSize: 22, fontWeight: "700", letterSpacing: 8, textAlign: "center" },
  btn:        { marginTop: spacing.xl, backgroundColor: colors.ctaBg, paddingVertical: 16, borderRadius: radii.pill, alignItems: "center", ...shadows.cta },
  btnText:    { color: colors.ctaText, fontSize: 15, fontWeight: "600", letterSpacing: 0.3 },
  linkRow:    { flexDirection: "row", justifyContent: "center", marginTop: spacing.lg, padding: 4 },
  link:       { ...typography.small, color: colors.primary, fontWeight: "600" },
  error:      { color: "#B23A3A", marginTop: spacing.md, fontSize: 13 },
  devBanner:  { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(192,148,115,0.12)", padding: 10, borderRadius: radii.md, marginBottom: spacing.sm },
  devText:    { fontSize: 12, color: colors.primary, flex: 1 },
});
