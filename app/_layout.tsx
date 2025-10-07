import { PortalProvider } from "@gorhom/portal";
import { Stack } from "expo-router";
import React from "react";
import { StatusBar, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "./globals.css";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PortalProvider>
          <SafeAreaView className="bg-white" edges={["top"]}>
            <StatusBar barStyle="dark-content" />
          </SafeAreaView>

          <View className="flex-1 bg-[#333333]">
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
            </Stack>
          </View>

          <SafeAreaView className="bg-[#333333]" edges={["bottom"]} />
        </PortalProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
