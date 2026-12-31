import { isRunningInExpoGo } from "expo";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { api } from "@/api/client";

// the backend sends new-request alerts on this Android channel; a message for a channel the phone lacks isn't shown
const CHANNEL = "requests";

// an alert that arrives while the app is open still drops down, as it would from the home screen
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let registered: string | null = null;

async function pushToken() {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

/** Asks for permission the first time, then hands this phone's token to the backend; a no-op where pushes can't work. */
export async function enablePush() {
  // Expo Go on Android can't receive pushes, so it isn't asked for permission it can't use
  if (isRunningInExpoGo()) return;
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: "New requests",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#f5a623",
      });
    }
    const { status } = await Notifications.getPermissionsAsync();
    const granted = status === "granted" || (await Notifications.requestPermissionsAsync()).status === "granted";
    if (!granted) return;
    const token = await pushToken();
    await api("/api/push/tokens", { method: "POST", body: { token } });
    registered = token;
  } catch (err) {
    // e.g. a phone without Google Play services, or no connection
    console.warn("notifications not enabled:", err instanceof Error ? err.message : err);
  }
}

/** Stops this phone hearing about new requests; only Log out calls it, so a lapsed sign-in keeps the alerts coming. */
export async function disablePush() {
  try {
    const token = registered ?? (await pushToken());
    registered = null;
    await api("/api/push/tokens", { method: "DELETE", body: { token } });
  } catch {
    // nothing registered here, or offline: the backend drops a phone Expo reports as gone
  }
}
