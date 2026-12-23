import { StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/constants/theme";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tour Rider</Text>
      <Text style={styles.subtitle}>Admin</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  title: {
    color: colors.accent,
    fontFamily: fonts.extrabold,
    fontSize: 32,
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 16,
    marginTop: 4,
  },
});
