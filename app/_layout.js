/**
 * Layout principal de l'application BilletCheck.
 * Configure la navigation avec expo-router et le thème global.
 */
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#081C15" },
          animation: "slide_from_right",
        }}
      />
    </GestureHandlerRootView>
  );
}
