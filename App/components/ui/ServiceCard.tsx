import React from "react"
import { Image, ImageSourcePropType, Text, TouchableOpacity, View } from "react-native"

interface ServiceCardProps {
  title: string
  image: ImageSourcePropType
  onPress?: () => void
  comingSoon?: boolean
}

export default function ServiceCard({ title, image, onPress, comingSoon = false }: ServiceCardProps) {
  return (
    <TouchableOpacity
      className={`w-[23%] rounded-xl mb-4 p-3 items-center shadow-md bg-inputBg border border-cardBorder relative ${comingSoon ? 'opacity-80' : ''}`}
      onPress={comingSoon ? undefined : onPress}
      disabled={comingSoon}
    >
      {/* Coming Soon Strip - Minimal strip at the top */}
      {comingSoon && (
        <View className="absolute top-0 left-0 right-0 bg-primary rounded-t-xl">
          <Text className="text-white text-[8px] font-bold text-center py-1">
            COMING SOON
          </Text>
        </View>
      )}
      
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