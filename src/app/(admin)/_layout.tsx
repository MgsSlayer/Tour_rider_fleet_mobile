import { Drawer } from "expo-router/drawer";
import { useWindowDimensions } from "react-native";

import { AdminDrawer } from "@/components/admin-drawer";
import { DriverReminders } from "@/components/driver-reminders";
import { colors } from "@/constants/theme";

// the side menu wraps the tabs, which draw the header; it mounts once per sign-in, when reminders are checked
export default function AdminLayout() {
  const { width } = useWindowDimensions();

  return (
    <>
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
      <DriverReminders />
    </>
  );
}
