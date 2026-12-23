import { StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/session";
import { colors, fonts } from "@/constants/theme";

// placeholder until the quote requests list takes this screen
export default function Index() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {user?.name}</Text>
      <Text style={styles.subtitle}>Quote requests are coming next.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.bg,
  },
  title: {
    color: colors.accent,
    fontFamily: fonts.extrabold,
    fontSize: 24,
    textAlign: "center",
  },
  subtitle: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 15,
    marginTop: 8,
    textAlign: "center",
  },
});
