
import "react-native-reanimated";
import React, { useEffect } from "react";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SystemBars } from "react-native-edge-to-edge";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme, View, ActivityIndicator, Platform } from "react-native";
import { useNetworkState } from "expo-network";
import {
  DarkTheme,
  DefaultTheme,
  Theme,
  ThemeProvider,
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { WidgetProvider } from "@/contexts/WidgetContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Head } from "expo-router";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, loading: authLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;

    const inAuthGroup = segments[0] === "auth" || segments[0] === "auth-popup" || segments[0] === "auth-callback";

    if (!user && !inAuthGroup) {
      // Redirect to auth if not authenticated
      router.replace("/auth");
    } else if (user && inAuthGroup) {
      // Redirect to app if authenticated
      router.replace("/");
    }
  }, [user, authLoading, segments, router]);

  if (authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colorScheme === "dark" ? "#000" : "#fff" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const CustomDefaultTheme: Theme = {
    ...DefaultTheme,
    dark: false,
    colors: {
      primary: "rgb(0, 122, 255)",
      background: "rgb(242, 242, 247)",
      card: "rgb(255, 255, 255)",
      text: "rgb(0, 0, 0)",
      border: "rgb(216, 216, 220)",
      notification: "rgb(255, 59, 48)",
    },
  };

  const CustomDarkTheme: Theme = {
    ...DarkTheme,
    colors: {
      primary: "rgb(10, 132, 255)",
      background: "rgb(1, 1, 1)",
      card: "rgb(28, 28, 30)",
      text: "rgb(255, 255, 255)",
      border: "rgb(44, 44, 46)",
      notification: "rgb(255, 69, 58)",
    },
  };

  return (
    <ThemeProvider
      value={colorScheme === "dark" ? CustomDarkTheme : CustomDefaultTheme}
    >
      {Platform.OS === 'web' && (
        <Head>
          <title>AIJoe - Your AI Assistant | aijoe.tech</title>
          <meta name="description" content="AIJoe is your intelligent AI assistant for chat, music, weather, Bible verses, and voice commands. Experience the power of AI at aijoe.tech" />
          <meta name="keywords" content="AIJoe, AI assistant, aijoe.tech, AI chat, voice assistant, music AI, weather AI, Bible verses" />
          <meta name="author" content="AIJoe" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          
          <meta property="og:type" content="website" />
          <meta property="og:url" content="https://aijoe.tech/" />
          <meta property="og:title" content="AIJoe - Your AI Assistant" />
          <meta property="og:description" content="AIJoe is your intelligent AI assistant for chat, music, weather, Bible verses, and voice commands. Experience the power of AI at aijoe.tech" />
          <meta property="og:site_name" content="AIJoe" />
          
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:url" content="https://aijoe.tech/" />
          <meta name="twitter:title" content="AIJoe - Your AI Assistant" />
          <meta name="twitter:description" content="AIJoe is your intelligent AI assistant for chat, music, weather, Bible verses, and voice commands." />
          
          <meta name="application-name" content="AIJoe" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="AIJoe" />
          <meta name="theme-color" content="#000000" />
          
          <link rel="canonical" href="https://aijoe.tech/" />
          
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "AIJoe",
              "url": "https://aijoe.tech",
              "description": "AIJoe is your intelligent AI assistant for chat, music, weather, Bible verses, and voice commands.",
              "applicationCategory": "UtilityApplication",
              "operatingSystem": "Web, iOS, Android",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              }
            })}
          </script>
        </Head>
      )}
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="auth-popup" options={{ headerShown: false }} />
        <Stack.Screen name="auth-callback" options={{ headerShown: false }} />
        <Stack.Screen name="chat" options={{ headerShown: false }} />
        <Stack.Screen name="voice" options={{ headerShown: false }} />
        <Stack.Screen name="bible" options={{ headerShown: false }} />
        <Stack.Screen name="weather" options={{ headerShown: false }} />
        <Stack.Screen name="music" options={{ headerShown: false }} />
      </Stack>
      <SystemBars style={"auto"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const networkState = useNetworkState();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <>
      <StatusBar style="auto" animated />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthProvider>
          <WidgetProvider>
            <RootLayoutNav />
          </WidgetProvider>
        </AuthProvider>
      </GestureHandlerRootView>
    </>
  );
}
