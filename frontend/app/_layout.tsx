import { useEffect } from "react";
import { Stack } from "expo-router";
import { AuthProvider } from "../src/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { VanityProvider } from "../src/contexts/VanityContext";
import { TutorialProvider } from "../src/contexts/TutorialContext";
import { api } from "../src/api";

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function PushRegistrar() {
  useEffect(() => {
    (async () => {
      try {
        const { status: existing } = await Notifications.getPermissionsAsync();
        let finalStatus = existing;
        if (existing !== "granted") {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== "granted") return;
        // getExpoPushTokenAsync requires a valid EAS projectId — skip gracefully in dev
        const Constants = await import("expo-constants");
        const projectId = Constants.default.expoConfig?.extra?.eas?.projectId
          ?? Constants.default.easConfig?.projectId;
        if (!projectId) return;
        const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
        const pushToken = tokenData.data;
        await api.post("/devices/register", { push_token: pushToken }).catch(() => {});
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "LumiBeauty Alerts",
            importance: Notifications.AndroidImportance.MAX,
          });
        }
      } catch {}
    })();
  }, []);
  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <VanityProvider>
          <TutorialProvider>
            <StatusBar style="dark" />
            <PushRegistrar />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#FAFAF8" } }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="quiz" options={{ presentation: "modal" }} />
              <Stack.Screen name="facescan" options={{ presentation: "modal" }} />
              <Stack.Screen name="skinscan" options={{ presentation: "modal" }} />
              <Stack.Screen name="stores" options={{ presentation: "modal" }} />
              <Stack.Screen name="outfit-builder" options={{ presentation: "modal" }} />
              <Stack.Screen name="vanity" options={{ presentation: "modal" }} />
              <Stack.Screen name="vanity-confirm" options={{ presentation: "modal" }} />
              <Stack.Screen name="onboarding-tour" options={{ presentation: "modal" }} />
              <Stack.Screen name="event-tutorial" options={{ presentation: "modal" }} />
              <Stack.Screen name="routine" />
              <Stack.Screen name="my-looks" />
              <Stack.Screen name="cart-success" />
              <Stack.Screen name="retailer" />
              <Stack.Screen name="product/[id]" />
              <Stack.Screen name="retailer-compare" options={{ presentation: "modal" }} />
            </Stack>
          </TutorialProvider>
        </VanityProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
