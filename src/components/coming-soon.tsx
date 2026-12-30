import { StyleSheet, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/icons";
import { colors, fonts } from "@/constants/theme";

// stands in for a tab that exists on the web admin but isn't built in the app yet
export function ComingSoon({ icon, what }: { icon: IconName; what: string }) {
  return (
    <View style={styles.screen}>
      <Icon name={icon} color={colors.muted} size={40} />
      <Text style={styles.title}>Coming soon</Text>
      <Text style={styles.text}>{`Manage ${what} in the web admin for now.`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.bg,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 20,
    marginTop: 16,
  },
  text: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
    marginTop: 6,
    textAlign: "center",
  },
});
