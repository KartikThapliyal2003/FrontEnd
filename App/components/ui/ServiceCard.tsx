import React from "react"
import { Image, ImageSourcePropType, Text, TouchableOpacity, View } from "react-native"

interface ServiceCardProps {
  title: string
  image: ImageSourcePropType
  onPress?: () => void
}

export default function ServiceCard({ title, image, onPress }: ServiceCardProps) {
  return (
    <TouchableOpacity
      className="w-[23%] rounded-xl mb-4 p-3 items-center shadow-md bg-inputBg border border-cardBorder"
      onPress={onPress}
    >
      <View className="h-[52px] mb-2 justify-center items-center">
        <Image
          source={image}
          className="w-[48px] h-[48px]"
          resizeMode="contain"
        />
      </View>
      <Text className="text-xs font-medium text-text-primary text-center">
        {title}
      </Text>
    </TouchableOpacity>
  )
} 