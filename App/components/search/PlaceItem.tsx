import ListItem from "@/components/ui/ListItem"
import { Colours } from "@/constants/colours"
import { Ionicons } from "@expo/vector-icons"
import React from "react"

type PlaceItemProps = {
  id: string
  name: string
  address: string
  icon: React.ComponentProps<typeof Ionicons>["name"]
  onPress: () => void
}

export default function PlaceItem({
  name,
  address,
  icon,
  onPress,
}: PlaceItemProps) {
  return (
    <ListItem
      title={name}
      subtitle={address}
      leftIcon={icon}
      leftIconBgColor={Colours.primary}
      onPress={onPress}
    />
  )
}
