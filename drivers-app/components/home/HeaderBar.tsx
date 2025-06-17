import React from "react"
import { Text, TouchableOpacity, View, Image } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Colours } from "@/constants/colours"
import { useRouter } from "expo-router"
import { LinearGradient } from "expo-linear-gradient"

interface HeaderBarProps {
  driverName: string
  profilePictureUrl?: string | null
  onProfilePress: () => void
  message?: string
}

export default function HeaderBar({
  driverName,
  profilePictureUrl,
  onProfilePress,
  message = "Have you started your day?",
}: HeaderBarProps) {
  const router = useRouter()
  const firstName = driverName?.split(' ')[0] || "Driver"

  return (
    <LinearGradient 
      colors={[Colours.primary, Colours.primary + "ee"]} 
      className="pt-4 pb-8 mb-6 rounded-b-3xl -z-50"
    >
      <View className="px-5 flex-row justify-between items-start" >
        <View>
          <Text className="text-buttonText font-pmedium text-lg">Hi {firstName}</Text>
          <Text className="text-buttonText/80 font-pregular text-sm mt-1">
            {message}
          </Text>
        </View>

        <TouchableOpacity 
          onPress={onProfilePress}
          className="h-10 w-10 rounded-full bg-buttonText items-center justify-center overflow-hidden border-2 border-accent"
        >
          {profilePictureUrl ? (
            <Image source={{ uri: profilePictureUrl }} className="h-10 w-10" />
          ) : (
            <Text className="text-primary font-pbold text-lg">
              {firstName.charAt(0)}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </LinearGradient>
  )
} 