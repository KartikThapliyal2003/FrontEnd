import { Entypo, Ionicons } from "@expo/vector-icons"
import React from "react"
import { TouchableOpacity } from "react-native"

type IconType = "entypo" | "ionicons"

interface IconButtonProps {
  iconType: IconType
  iconName: string
  size?: number
  color?: string
  onPress: () => void
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "none"
  customClassName?: string
}

export default function IconButton({
  iconType,
  iconName,
  size = 24,
  color = "#000",
  onPress,
  position = "none",
  customClassName = "",
}: IconButtonProps) {
  const positionClasses = {
    "top-left": "absolute top-4 left-4",
    "top-right": "absolute top-4 right-4",
    "bottom-left": "absolute bottom-4 left-4",
    "bottom-right": "absolute bottom-4 right-4",
    "none": "",
  }

  return (
    <TouchableOpacity
      className={`${positionClasses[position]} bg-cardBg rounded-full w-10 h-10 justify-center items-center shadow-md z-10 border border-cardBorder ${customClassName}`}
      onPress={onPress}
    >
      {iconType === "entypo" && (
        <Entypo name={iconName as any} size={size} color={color} />
      )}
      {iconType === "ionicons" && (
        <Ionicons name={iconName as any} size={size} color={color} />
      )}
    </TouchableOpacity>
  )
} 