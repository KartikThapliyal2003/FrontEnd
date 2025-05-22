import { Colours } from "@/constants/colours"
import { Entypo } from "@expo/vector-icons"
import { router } from "expo-router"
import React from "react"
import { TouchableOpacity } from "react-native"

const BackButton = () => {
  return (
    <TouchableOpacity
      className="absolute top-4 left-4 bg-cardBg rounded-full w-10 h-10 justify-center items-center shadow-md z-10 border border-cardBorder"
      onPress={() => router.back()}
    >
      <Entypo name="chevron-left" size={24} color={Colours.primary} />
    </TouchableOpacity>
  )
}

export default BackButton
