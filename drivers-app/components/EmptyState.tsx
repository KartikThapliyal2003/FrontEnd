import React from "react"
import { View, Text } from "react-native"
import { Ionicons } from "@expo/vector-icons"

export const EmptyState = () => {
  return (
    <View className="flex-1 justify-center items-center p-4">
      <View className="bg-gray-100 p-4 rounded-full mb-4">
        <Ionicons name="car-outline" size={32} color="#9CA3AF" />
      </View>
      <Text className="text-lg font-pbold text-textSecondary text-center">
        No nearby rides
      </Text>
      <Text className="text-sm font-pregular text-textTertiary text-center mt-2">
        There are no ride requests in your area at the moment
      </Text>
    </View>
  )
}
