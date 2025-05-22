import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import React from "react"
import { GestureHandlerRootView } from "react-native-gesture-handler"

export default function SearchLayout() {
  return (
    <GestureHandlerRootView className="flex-1">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
      </Stack>
      <StatusBar
        style="dark"
        translucent={true}
        backgroundColor="transparent"
      />
    </GestureHandlerRootView>
  )
}
