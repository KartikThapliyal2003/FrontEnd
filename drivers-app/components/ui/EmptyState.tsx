import { Ionicons } from "@expo/vector-icons"
import React from "react"
import { Text, View } from "react-native"

interface EmptyStateProps {
  icon: React.ComponentProps<typeof Ionicons>["name"]
  title: string
  description: string
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-5 py-12">
      <View className="w-16 h-16 rounded-full bg-gray-50 items-center justify-center mb-4">
        <Ionicons name={icon} size={32} color="#666" />
      </View>
      <Text className="text-lg font-psemibold text-textPrimary mb-2 text-center">
        {title}
      </Text>
      <Text className="text-base font-pregular text-textSecondary text-center">
        {description}
      </Text>
    </View>
  )
} 