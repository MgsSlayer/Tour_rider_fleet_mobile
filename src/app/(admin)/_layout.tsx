import { Drawer } from "expo-router/drawer";
import { useWindowDimensions } from "react-native";

import { AdminDrawer } from "@/components/admin-drawer";
import { colors } from "@/constants/theme";

// the side menu wraps the bottom tabs; the tabs draw the header, so the drawer hides its own
export default function AdminLayout() {
  const { width } = useWindowDimensions();

  return (
    <Drawer
      drawerContent={(props) => <AdminDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { backgroundColor: colors.header, width: 290 },
        overlayColor: "rgba(0,0,0,0.6)",
        sceneStyle: { backgroundColor: colors.bg },
        // a swipe right from anywhere in the left half opens the menu, as in the X app
        swipeEdgeWidth: width / 2,
      }}
    >
      <Drawer.Screen name="(tabs)" />
    </Drawer>
  );
}
