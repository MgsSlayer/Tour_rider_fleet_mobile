import type { DrawerContentComponentProps } from "expo-router/drawer";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/auth/session";
import { Avatar } from "@/components/avatar";
import { Icon, type IconName } from "@/components/icons";
import { colors, fonts, radius } from "@/constants/theme";
import { disablePush } from "@/notifications/push";

// the web admin tabs that aren't on the bottom bar; a tab without a route isn't in the app yet
const TABS: { label: string; icon: IconName; route?: string }[] = [
  { label: "Promo codes", icon: "promo" },
  { label: "Settings", icon: "settings" },
];

export function AdminDrawer({ navigation }: DrawerContentComponentProps) {
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.drawer, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.profile}>
        <Avatar name={user?.name} size={52} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <ScrollView style={styles.tabs} contentContainerStyle={styles.tabList}>
        {TABS.map((tab) => (
          <Pressable
            key={tab.label}
            disabled={!tab.route}
            onPress={() => {
              if (tab.route) navigation.navigate(tab.route);
              navigation.closeDrawer();
            }}
            style={[styles.tab, !tab.route && styles.tabSoon]}
          >
            <Icon name={tab.icon} color={colors.muted} />
            <Text style={styles.tabText}>{tab.label}</Text>
            {!tab.route && <Text style={styles.soon}>Soon</Text>}
          </Pressable>
        ))}
      </ScrollView>

      <Pressable
        onPress={() => {
          disablePush();
          signOut();
        }}
        style={styles.logout}
      >
        <Icon name="logout" color={colors.accent} />
        <Text style={styles.logoutText}>Log out</Text>
      </Pressable>
    </View>
  );
}

// tab sizes and colours follow .side-tab in frontend/css/forms.css
const styles = StyleSheet.create({
  drawer: {
    flex: 1,
    backgroundColor: colors.header,
    paddingHorizontal: 16,
  },
  profile: {
    paddingHorizontal: 6,
    paddingBottom: 20,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 16,
    marginTop: 12,
  },
  email: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 13,
    marginTop: 2,
  },
  tabs: {
    flex: 1,
  },
  tabList: {
    gap: 5,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabSoon: {
    opacity: 0.5,
  },
  tabText: {
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 14.5,
  },
  soon: {
    marginLeft: "auto",
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  logoutText: {
    color: colors.accent,
    fontFamily: fonts.semibold,
    fontSize: 14.5,
  },
});
