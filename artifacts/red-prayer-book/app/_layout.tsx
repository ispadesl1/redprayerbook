import {
  EBGaramond_400Regular,
  EBGaramond_400Regular_Italic,
  EBGaramond_500Medium,
  EBGaramond_500Medium_Italic,
  EBGaramond_600SemiBold,
  EBGaramond_600SemiBold_Italic,
  EBGaramond_700Bold,
  EBGaramond_700Bold_Italic,
  useFonts,
} from "@expo-google-fonts/eb-garamond";
import { Ponomar_400Regular } from "@expo-google-fonts/ponomar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, router, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { usePalette } from "@/hooks/usePalette";
import { useReminderTaps } from "@/hooks/useReminderTaps";
import { useStackOptions } from "@/hooks/useStackOptions";
import { initNotifications } from "@/lib/notifications";
import { loadPrefs, usePrefs } from "@/lib/prefs";
import { fonts, type } from "@/theme/typography";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, retryDelay: 800 },
  },
});

function RootLayoutNav() {
  const C = usePalette();
  const stackOptions = useStackOptions();
  const onboardingDone = usePrefs((state) => state.onboardingDone);
  const pathname = usePathname();
  useEffect(() => {
    if (!onboardingDone && !pathname.startsWith("/onboarding")) {
      router.replace("/onboarding/1");
    }
  }, [onboardingDone, pathname]);
  if (!onboardingDone && !pathname.startsWith("/onboarding")) {
    return <View style={{ flex: 1, backgroundColor: C.paper }} />;
  }
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding/[step]" options={{ presentation: "modal", headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="prayers/[slug]" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="saints/[id]" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="bookmarks" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="book" options={{ headerShown: false }} />
    </Stack>
  );
}

function SettingsUnread({ onRetry }: { onRetry: () => void }) {
  const C = usePalette();
  return (
    <View style={{ flex: 1, backgroundColor: C.paper, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
      <Text style={{ color: C.rubric, fontFamily: fonts.regular, fontSize: 22, lineHeight: 28 }}>✠</Text>
      <Text style={[type.display28, { color: C.ink, textAlign: "center", marginTop: 16 }]}>
        Your settings could not be read
      </Text>
      <Text style={{ fontFamily: fonts.italic, fontSize: 18, lineHeight: 28, color: C.ink2, textAlign: "center", marginTop: 12 }}>
        Nothing was changed. Try again to read what is already stored.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Try again"
        onPress={onRetry}
        style={{ marginTop: 28, minHeight: 48, minWidth: 120, paddingHorizontal: 22, backgroundColor: C.rubric, alignItems: "center", justifyContent: "center" }}
      >
        <Text style={{ color: C.onRubric, fontFamily: fonts.semibold, fontSize: 18 }}>Try again</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const C = usePalette();
  const appearance = usePrefs((state) => state.appearance);
  const prefsRead = usePrefs((state) => state.prefsRead);
  const [fontsLoaded, fontError] = useFonts({
    EBGaramond_400Regular,
    EBGaramond_400Regular_Italic,
    EBGaramond_500Medium,
    EBGaramond_500Medium_Italic,
    EBGaramond_600SemiBold,
    EBGaramond_600SemiBold_Italic,
    EBGaramond_700Bold,
    EBGaramond_700Bold_Italic,
    Ponomar_400Regular,
    EBGaramondCivil_400Regular: require("@/assets/fonts/EBGaramondCivil_400Regular.ttf"),
    Allo_600SemiBold: require("@/assets/fonts/Allo-SemiBold-Sharp.ttf"),
  });

  const fontsSettled = fontsLoaded || fontError !== null;

  useEffect(() => {
    loadPrefs();
  }, []);

  useEffect(() => {
    if (!fontsSettled) return;
    SplashScreen.hideAsync();
    initNotifications();
  }, [fontsSettled]);

  useReminderTaps(fontsSettled && prefsRead === "ready");

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.body.style.backgroundColor = C.paper;
    }
  }, [C.paper]);

  if (!fontsSettled) return null;
  if (prefsRead === "failed") {
    return (
      <SafeAreaProvider>
        <SettingsUnread onRetry={() => loadPrefs()} />
      </SafeAreaProvider>
    );
  }
  if (prefsRead !== "ready") return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.paper }}>
            <StatusBar style={appearance === "night" ? "light" : "dark"} />
            <KeyboardProvider>
              <RootLayoutNav />
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
