import { Colours } from "@/constants/colours"
import { useUserContext } from "@/context/userContextProvider"
import { Switch, Text, View } from "react-native"
import { useState } from "react"

const OnlineToggle = () => {
  const { user, toggleAvailability } = useUserContext()
  const [isToggling, setIsToggling] = useState(false)
  const isOnline = user?.is_available ?? false

  const handleToggle = async () => {
    setIsToggling(true)
    await toggleAvailability()
    setIsToggling(false)
  }

  return (
    <View className="flex-row items-center justify-between px-8 pb-4 pt-8">
      <View className="flex-col items-start">
        <View className="flex-row items-center gap-2 ">
          <View
            className={`w-5 h-5 ${isOnline ? "bg-accent" : "bg-textLight"} rounded-full`}
          />
          <Text className="text-textPrimary text-xl font-pbold">
            {isOnline ? "Online" : "Offline"}
          </Text>
        </View>
        <Text className="text-gray-500 text-sm font-psemibold">
          Open to any ride
        </Text>
      </View>
      <Switch
        value={isOnline}
        onValueChange={handleToggle}
        trackColor={{ false: Colours.secondary, true: Colours.primary }}
        thumbColor="white"
        disabled={!user || isToggling}
      />
    </View>
  )
}

export default OnlineToggle
