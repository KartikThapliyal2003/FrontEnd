import React, { ReactNode } from "react"
import { Image, ImageSourcePropType, Text, TouchableOpacity, View } from "react-native"

interface InfoCardProps {
  title: string
  description: string
  buttonText: string
  onButtonPress?: () => void
  image: ImageSourcePropType
  extraContent?: ReactNode
}

export default function InfoCard({
  title,
  description,
  buttonText,
  onButtonPress,
  image,
  extraContent
}: InfoCardProps) {
  return (
    <View className="mb-5">
      <TouchableOpacity
        className="flex-row rounded-2xl p-5 bg-cardBg shadow-md border border-cardBorder"
        activeOpacity={0.8}
        onPress={onButtonPress}
      >
        <View className="flex-[0.7] pr-2.5">
          <Text className="text-lg font-semibold mb-1 text-primary">
            {title}
          </Text>
          <Text className="text-sm font-normal text-text-secondary mb-3">
            {description}
          </Text>
          
          {extraContent}
          
          <View className="bg-button-primary self-start px-4 py-2.5 rounded-full">
            <Text className="text-button-text text-xs font-semibold">
              {buttonText}
            </Text>
          </View>
        </View>
        <View className="flex-[0.3] justify-center items-center">
          <Image
            source={image}
            className="w-[110px] h-[110px]"
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
    </View>
  )
} 