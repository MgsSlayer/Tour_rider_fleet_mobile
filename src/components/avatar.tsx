import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/constants/theme";

// admins have no profile photo, so their initials stand in for one
function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "?";
}

export function Avatar({ name, size = 34 }: { name?: string; size?: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(245,166,35,0.15)",
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  text: {
    color: colors.accent,
    fontFamily: fonts.bold,
  },
});
