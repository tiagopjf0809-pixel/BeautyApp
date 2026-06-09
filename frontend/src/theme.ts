/**
 * Lumi design tokens — dark luxury edition.
 */

export const colors = {
  background: "#0F0E0C",
  surface: "#1A1816",
  surfaceSecondary: "#252018",
  primary: "#C49A6C",
  primaryHover: "#A67B5B",
  textMain: "#F2EDE6",
  textMuted: "#918880",
  textOnDark: "#F2EDE6",
  border: "#302A24",
  borderSoft: "rgba(60,50,40,0.6)",
  success: "#7A9E72",
  warning: "#C49A6C",
  ctaBg: "#C49A6C",
  ctaText: "#0F0E0C",
  budgetBg: "rgba(196,154,108,0.15)",
  budgetText: "#C49A6C",
  sustainBg: "rgba(122,158,114,0.15)",
  sustainText: "#7A9E72",
  overlay: "rgba(0,0,0,0.65)",
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const shadows = {
  card: {
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 4,
  },
  cta: {
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 6,
  },
};

export const typography = {
  h1: { fontSize: 32, letterSpacing: -1, fontWeight: "300" as const, color: colors.textMain },
  h2: { fontSize: 24, letterSpacing: -0.5, fontWeight: "500" as const, color: colors.textMain },
  h3: { fontSize: 18, letterSpacing: -0.2, fontWeight: "600" as const, color: colors.textMain },
  body: { fontSize: 15, color: colors.textMuted, lineHeight: 22 },
  small: { fontSize: 13, color: colors.textMuted },
  overline: { fontSize: 11, letterSpacing: 2, textTransform: "uppercase" as const, fontWeight: "600" as const, color: colors.primary },
  brand: { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase" as const, fontWeight: "700" as const, color: colors.textMuted },
  price: { fontSize: 14, fontWeight: "600" as const, color: colors.textMain },
};
