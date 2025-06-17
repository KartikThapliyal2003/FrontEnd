import { useUserContext } from "@/context/userContextProvider"
import React from "react"
import { Image, Text, View } from "react-native"

interface UserAvatarProps {
  name?: string | null
  size?: "small" | "medium" | "large"
  imageUri?: string | null
}

export default function UserAvatar({ 
  name: propName, 
  size = "medium", 
  imageUri: propImageUri 
}: UserAvatarProps) {
  const { user } = useUserContext()
  
  const sizeClasses = {
    small: "w-8 h-8 text-lg",
    medium: "w-11 h-11 text-xl",
    large: "w-24 h-24 text-4xl",
  }
  
  // Use provided name prop first, fall back to user context name if available
  const name = propName || user?.name
  const initial = name ? name.charAt(0).toUpperCase() : "U"
  
  // Use provided imageUri first, fall back to user context avatar if available
  const imageUri = propImageUri || user?.avatar

  if (imageUri) {
    return (
      <Image
        source={{ uri: imageUri }}
        className={`${sizeClasses[size].split(' ').slice(0, 2).join(' ')} rounded-full`}
      />
    )
  }
  
  return (
    <View 
      className={`${sizeClasses[size].split(' ').slice(0, 2).join(' ')} rounded-full bg-tertiary border border-card-border justify-center items-center`}
    >
      <Text 
        className={`font-bold text-primary ${sizeClasses[size].split(' ').slice(2).join(' ')}`}
      >
        {initial}
      </Text>
    </View>
  )
} 