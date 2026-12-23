import type { DrawerContentComponentProps } from "expo-router/drawer";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

import { useAuth } from "@/auth/session";
import { Avatar } from "@/components/avatar";
import { colors, fonts, radius } from "@/constants/theme";

// the web admin's side tabs and icons, from frontend/admin.html; a tab without a route isn't in the app yet
const TABS: { label: string; route?: string; icon: ReactNode }[] = [
  {
    label: "Quote requests",
    route: "index",
    icon: (
      <>
        <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <Path d="M14 2v6h6" />
      </>
    ),
  },
  {
    label: "Bases",
    icon: (
      <>
        <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <Circle cx="12" cy="10" r="3" />
      </>
    ),
  },
  {
    label: "Vehicles",
    icon: <Path d="M5 17h14M5 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm14 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM3 17V9l2-4h11l3 4h2v8" />,
  },
  {
    label: "Affiliates",
    icon: (
      <>
        <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <Circle cx="9" cy="7" r="4" />
        <Path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <Path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    label: "Brokers",
    icon: (
      <>
        <Rect x="2" y="7" width="20" height="14" rx="2" />
        <Path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </>
    ),
  },
  {
    label: "Promo codes",
    icon: (
      <>
        <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <Path d="M7 7h.01" />
      </>
    ),
  },
  {
    label: "Settings",
    icon: (
      <>
        <Circle cx="12" cy="12" r="3" />
        <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </>
    ),
  },
];

function Icon({ color, children }: { color: string; children: ReactNode }) {
  return (
    <Svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.8}
    >
      {children}
    </Svg>
  );
}

export function AdminDrawer({ state, navigation }: DrawerContentComponentProps) {
  const { user, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const current = state.routes[state.index]?.name;

  return (
    <View style={[styles.drawer, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.profile}>
        <Avatar name={user?.name} size={52} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <ScrollView style={styles.tabs} contentContainerStyle={styles.tabList}>
        {TABS.map((tab) => {
          const active = tab.route === current;
          return (
            <Pressable
              key={tab.label}
              disabled={!tab.route}
              onPress={() => {
                if (tab.route) navigation.navigate(tab.route);
                navigation.closeDrawer();
              }}
              style={[styles.tab, active && styles.tabActive, !tab.route && styles.tabSoon]}
            >
              <Icon color={active ? colors.accent : colors.muted}>{tab.icon}</Icon>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
              {!tab.route && <Text style={styles.soon}>Soon</Text>}
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable onPress={signOut} style={styles.logout}>
        <Icon color={colors.accent}>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <Polyline points="16 17 21 12 16 7" />
          <Line x1="21" y1="12" x2="9" y2="12" />
        </Icon>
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
  tabActive: {
    backgroundColor: colors.card,
    borderColor: colors.borderGold,
  },
  tabSoon: {
    opacity: 0.5,
  },
  tabText: {
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 14.5,
  },
  tabTextActive: {
    color: colors.accent,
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
