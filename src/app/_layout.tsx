import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/montserrat";
import * as Notifications from "expo-notifications";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { AuthProvider, useAuth } from "@/auth/session";
import { colors, fonts } from "@/constants/theme";
import { enablePush } from "@/notifications/push";

// hold the splash until fonts and any saved session are ready, so nothing flashes
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootStack />
    </AuthProvider>
  );
}

// screens opened on top of the tabs: a back arrow and a centred title
const pushedHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.header },
  headerTintColor: colors.text,
  headerTitleStyle: { fontFamily: fonts.bold },
  headerTitleAlign: "center",
  headerBackButtonDisplayMode: "minimal",
} as const;

function RootStack() {
  const { status } = useAuth();
  const tapped = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (status !== "loading") SplashScreen.hideAsync();
  }, [status]);

  // each sign-in and app start hands the backend this phone's token, so it hears about new requests
  useEffect(() => {
    if (status === "signedIn") enablePush();
  }, [status]);

  // a tapped alert opens its request once signed in; tapped while signed out, it waits for the sign-in
  useEffect(() => {
    if (status !== "signedIn" || !tapped) return;
    if (tapped.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = tapped.notification.request.content.data?.quoteId;
    Notifications.clearLastNotificationResponse();
    if (typeof id === "string") router.push(`/request/${id}`);
  }, [status, tapped]);

  if (status === "loading") return null;
  const signedIn = status === "signedIn";

  // the drawer draws its own header and the login screen has none; pushed screens like details show the stack's
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Protected guard={signedIn} redirectTo="login">
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="request/[id]/index" options={{ ...pushedHeader, title: "Request details" }} />
        <Stack.Screen name="request/[id]/email" options={{ ...pushedHeader, title: "Email customer" }} />
        <Stack.Screen name="request/[id]/customer-email" options={{ ...pushedHeader, title: "Correct email" }} />
        <Stack.Screen name="request/[id]/driver" options={{ ...pushedHeader, title: "Driver details" }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn} redirectTo="(admin)">
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}
