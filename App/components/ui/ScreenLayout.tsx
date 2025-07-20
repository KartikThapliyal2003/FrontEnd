import React, { ReactNode } from "react"
import { ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

interface ScreenLayoutProps {
  children: ReactNode
  title?: string
  headerRight?: ReactNode
  showHeader?: boolean
}

export default function ScreenLayout({
  children,
  title,
  headerRight,
  showHeader = true,
}: ScreenLayoutProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {showHeader && (
          <View className="px-5 py-4 flex-row items-center justify-between">
            {title && (
              <Text className="text-3xl font-psemibold text-textPrimary">{title}</Text>
            )}
            {headerRight}
          </View>
        )}
        
        {children}
        
        {/* Bottom Spacer */}
        <View className="h-7" />
      </ScrollView>
    </SafeAreaView>
  )
} 