import IconButton from "@/components/ui/IconButton"
import { Colours } from "@/constants/colours"
import { router } from "expo-router"
import React from "react"

const BackButton = () => {
  return (
    <IconButton
      iconType="entypo"
      iconName="chevron-left"
      color={Colours.primary}
      onPress={() => router.back()}
      position="top-left"
    />
  )
}

export default BackButton
