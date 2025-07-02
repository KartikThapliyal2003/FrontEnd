import React from "react"
import { Image, Text, View } from "react-native"

interface UserAvatarProps {
  name?: string | null
  size?: "small" | "medium" | "large" | "xlarge"
  imageUri?: string | null
  rounded?: boolean
}

export default function UserAvatar({
  name: propName,
  size = "medium",
  imageUri: propImageUri,
  rounded = true,
}: UserAvatarProps) {
  const sizeClasses = {
    small: "w-8 h-8 text-lg",
    medium: "w-16 h-16 text-2xl",
    large: "w-24 h-24 text-4xl",
    xlarge: "w-[100px] h-[100px] text-[36px]",
  }

  const name = propName
  const initial = name ? name.charAt(0).toUpperCase() : "U"

  const imageUri = propImageUri

  if (imageUri) {
    return (
      <Image
        source={{ uri: imageUri }}
        className={`${sizeClasses[size].split(" ").slice(0, 2).join(" ")} ${rounded ? "rounded-full" : "rounded-3xl"}  shadow-black shadow-sm`}
      />
    )
  }

  return (
    <View
      className={`${sizeClasses[size].split(" ").slice(0, 2).join(" ")} ${rounded ? "rounded-full" : "rounded-3xl"} bg-tertiary border border-card-border justify-center items-center`}
    >
      <Text
        className={`font-bold text-primary ${sizeClasses[size].split(" ").slice(2).join(" ")}`}
      >
        {initial}
      </Text>
    </View>
  )
}
