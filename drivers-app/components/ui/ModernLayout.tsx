import React, { ReactNode } from "react"
import { RefreshControl, ScrollView, StatusBar, View } from "react-native"
import { SafeAreaView, Edge } from "react-native-safe-area-context"
import { Colours } from "@/constants/colours"

interface ModernLayoutProps {
  children: ReactNode
  refreshing?: boolean
  onRefresh?: () => void
  headerComponent?: ReactNode
  statusBarColor?: string
  statusBarStyle?: "light" | "dark"
  showsVerticalScrollIndicator?: boolean
  bottomInset?: boolean
}

export default function ModernLayout({
  children,
  refreshing = false,
  onRefresh,
  headerComponent,
  statusBarColor = Colours.primary,
  statusBarStyle = "light",
  showsVerticalScrollIndicator = false,
  bottomInset = true,
}: ModernLayoutProps) {
  const safeAreaEdges: Edge[] = ["top", "left", "right"]
  if (bottomInset) {
    safeAreaEdges.push("bottom")
  }

  return (
    <SafeAreaView 
      className="flex-1 bg-background" 
      edges={safeAreaEdges}
    >
      <StatusBar 
        backgroundColor={statusBarColor} 
        barStyle={`${statusBarStyle}-content`} 
      />
      
      {headerComponent}
      
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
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
        {children}
        
        {/* Bottom spacer */}
        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  )
} 