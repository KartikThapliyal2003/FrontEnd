import { Ionicons } from "@expo/vector-icons"
import React, { ReactNode } from "react"
import { Text, TouchableOpacity, View } from "react-native"

interface ListItemProps {
  title: string
  subtitle?: string
  leftIcon?: React.ComponentProps<typeof Ionicons>["name"]
  leftIconBgColor?: string
  leftIconColor?: string
  rightIcon?: React.ComponentProps<typeof Ionicons>["name"]
  rightIconColor?: string
  rightContent?: ReactNode
  onPress?: () => void
  showBorder?: boolean
}

export default function ListItem({
  title,
  subtitle,
  leftIcon,
  leftIconBgColor = "#000",
  leftIconColor = "#fff",
  rightIcon = "chevron-forward",
  rightIconColor = "#999",
  rightContent,
  onPress,
  showBorder = true,
}: ListItemProps) {
  return (
    <TouchableOpacity
      className={`flex-row items-center py-3 ${
        showBorder ? "border-b border-gray-200" : ""
      }`}
      onPress={onPress}
      disabled={!onPress}
    >
      {leftIcon && (
        <View
          className="w-9 h-9 rounded-full justify-center items-center mx-4 my-2"
          style={{ backgroundColor: leftIconBgColor }}
        >
          <Ionicons name={leftIcon} size={20} color={leftIconColor} />
        </View>
      )}
      
      <View className="flex-1">
        <Text className="text-textSecondary font-pmedium text-base">
          {title}
        </Text>
        {subtitle && (
          <Text className="text-gray-500 font-pregular text-sm">{subtitle}</Text>
        )}
      </View>
      
      {rightContent || (
        <Ionicons name={rightIcon} size={20} color={rightIconColor} />
      )}
    </TouchableOpacity>
  )
} 