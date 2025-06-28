import { Colours } from "@/constants/colours"
import { useState } from "react"
import { Switch, Text, View } from "react-native"

const OnlineToggle = () => {
  const [isOnline, setIsOnline] = useState(true)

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
        onValueChange={setIsOnline}
        trackColor={{ false: Colours.secondary, true: Colours.primary }}
        thumbColor="white"
      />
    </View>
  )
}

export default OnlineToggle
