import { Tabs } from "expo-router/tabs";
import { Pressable, StyleSheet } from "react-native";

import { useAuth } from "@/auth/session";
import { Avatar } from "@/components/avatar";
import { BottomBar } from "@/components/bottom-bar";
import { colors, fonts } from "@/constants/theme";

export default function TabsLayout() {
  const { user } = useAuth();

  return (
    <Tabs
      tabBar={(props) => <BottomBar {...props} />}
      screenOptions={({ navigation }) => ({
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.bold },
        headerTitleAlign: "center",
        // the side menu belongs to the drawer around these tabs, one level up
        headerLeft: () => (
          <Pressable
            onPress={() => navigation.getParent()?.openDrawer()}
            hitSlop={8}
            style={styles.profileButton}
          >
            <Avatar name={user?.name} size={40} />
          </Pressable>
        ),
        sceneStyle: { backgroundColor: colors.bg },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Quote requests" }} />
      <Tabs.Screen name="bases" options={{ title: "Bases" }} />
      <Tabs.Screen name="vehicles" options={{ title: "Vehicles" }} />
      <Tabs.Screen name="affiliates" options={{ title: "Affiliates" }} />
      <Tabs.Screen name="brokers" options={{ title: "Brokers" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  profileButton: {
    marginLeft: 16,
  },
});
