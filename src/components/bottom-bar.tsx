import type { BottomTabBarProps } from "expo-router/tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Icon, type IconName } from "@/components/icons";
import { colors, fonts } from "@/constants/theme";

// each tab's icon and its short name under it, by route
export const TAB_ITEMS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Quotes", icon: "quotes" },
  bases: { label: "Bases", icon: "bases" },
  vehicles: { label: "Vehicles", icon: "vehicles" },
  affiliates: { label: "Affiliates", icon: "affiliates" },
  brokers: { label: "Brokers", icon: "brokers" },
};

// like Jira's bar: only the active icon is highlighted, in a gold pill; every name keeps one colour
export function BottomBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 6 }]}>
      {state.routes.map((route, i) => {
        const item = TAB_ITEMS[route.name];
        if (!item) return null;
        const focused = state.index === i;

        function onPress() {
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        }

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.label}
          >
            <View style={styles.pill}>
              {/* mounted fresh on each focus: Android drops the corners when a kept view's colour is switched back on */}
              {focused ? <View style={styles.highlight} /> : null}
              <Icon name={item.icon} color={focused ? colors.accent : colors.tabLabel} size={22} />
            </View>
            <Text style={styles.label} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.header,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  pill: {
    width: 64,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  highlight: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 17,
    backgroundColor: "rgba(245,166,35,0.18)",
  },
  label: {
    color: colors.tabLabel,
    fontFamily: fonts.semibold,
    fontSize: 11.5,
  },
});
