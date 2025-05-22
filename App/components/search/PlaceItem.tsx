import { Ionicons } from "@expo/vector-icons"
import React from "react"
import { Text, TouchableOpacity, View } from "react-native"

type PlaceItemProps = {
  id: string
  name: string
  address: string
  icon: React.ComponentProps<typeof Ionicons>["name"]
  onPress: () => void
}

export default function PlaceItem({
  name,
  address,
  icon,
  onPress,
}: PlaceItemProps) {
  return (
    <TouchableOpacity
      className="flex-row items-center py-3 border-b border-gray-200"
      onPress={onPress}
    >
      <View className="w-9 h-9 rounded-full bg-primary justify-center items-center mr-4">
        <Ionicons name={icon} size={20} color="#fff" />
      </View>
      <View className="flex-1">
        <Text className="text-textSecondary font-pmedium text-base">
          {name}
        </Text>
        <Text className="text-gray-500 font-pregular text-sm">{address}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#999" />
    </TouchableOpacity>
  )
}
