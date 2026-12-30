// mirrors the :root tokens in frontend/css/styles.css — keep the two in step
export const colors = {
  bg: "#0a0a0a",
  header: "#000000",
  card: "#141414",
  cardPressed: "#1c1c1c",
  accent: "#f5a623",
  accentDark: "#d4881f",
  text: "#ffffff",
  muted: "#888888",
  // the bottom bar's names and idle icons: lighter than muted so they stay readable on black
  tabLabel: "#b8b8b8",
  border: "#242424",
  borderGold: "rgba(245,166,35,0.35)",
  // form fields and .alert-error, from frontend/css/forms.css
  inputBg: "#0f0f0f",
  errorBg: "rgba(220,53,69,0.12)",
  errorBorder: "rgba(220,53,69,0.4)",
  errorText: "#ff8a95",
  // .alert-ok, for a done action
  okBg: "rgba(40,167,69,0.12)",
  okBorder: "rgba(40,167,69,0.4)",
  okText: "#7ee29b",
};

export const radius = {
  md: 8,
  lg: 12,
};

// each weight is its own font family in React Native; loaded in src/app/_layout.tsx
export const fonts = {
  regular: "Montserrat_400Regular",
  medium: "Montserrat_500Medium",
  semibold: "Montserrat_600SemiBold",
  bold: "Montserrat_700Bold",
  extrabold: "Montserrat_800ExtraBold",
};
