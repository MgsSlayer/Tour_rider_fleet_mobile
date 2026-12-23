import { Drawer } from "expo-router/drawer";
import { Pressable, StyleSheet, useWindowDimensions } from "react-native";

import { useAuth } from "@/auth/session";
import { AdminDrawer } from "@/components/admin-drawer";
import { Avatar } from "@/components/avatar";
import { colors, fonts } from "@/constants/theme";

export default function AdminLayout() {
  const { user } = useAuth();
  const { width } = useWindowDimensions();

  return (
    <Drawer
      drawerContent={(props) => <AdminDrawer {...props} />}
      screenOptions={({ navigation }) => ({
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.bold },
        headerTitleAlign: "center",
        headerLeft: () => (
          <Pressable onPress={() => navigation.openDrawer()} hitSlop={8} style={styles.profileButton}>
            <Avatar name={user?.name} size={40} />
          </Pressable>
        ),
        drawerStyle: { backgroundColor: colors.header, width: 290 },
        overlayColor: "rgba(0,0,0,0.6)",
        sceneStyle: { backgroundColor: colors.bg },
        // a swipe right from anywhere in the left half opens the menu, as in the X app
        swipeEdgeWidth: width / 2,
      })}
    >
      <Drawer.Screen name="index" options={{ title: "Quote requests" }} />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  profileButton: {
    marginLeft: 16,
  },
});
