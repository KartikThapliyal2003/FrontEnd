import React, { ReactNode } from "react"
import { RefreshControl, ScrollView, StatusBar, View } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { Colours } from "@/constants/colours"

interface AppLayoutProps {
  children: ReactNode
  refreshing?: boolean
  onRefresh?: () => void
  statusBarColor?: string
  statusBarStyle?: "light" | "dark"
  showsVerticalScrollIndicator?: boolean
  contentContainerStyle?: string
  paddingHorizontal?: boolean
  backgroundColor?: string
}

export default function AppLayout({
  children,
  refreshing = false,
  onRefresh,
  statusBarColor = Colours.primary,
  statusBarStyle = "light",
  showsVerticalScrollIndicator = false,
  contentContainerStyle = "",
  paddingHorizontal = true,
  backgroundColor = "background",
}: AppLayoutProps) {
  return (
    <SafeAreaProvider>
      <StatusBar
        backgroundColor={statusBarColor}
        barStyle={`${statusBarStyle}-content`}
      />

      <SafeAreaView className={`flex-1 bg-${backgroundColor}`} edges={["top"]}>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={showsVerticalScrollIndicator}
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colours.accent, Colours.primary]}
                tintColor={Colours.accent}
              />
            ) : undefined
          }
        >
          <View className={` ${contentContainerStyle}`}>{children}</View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
