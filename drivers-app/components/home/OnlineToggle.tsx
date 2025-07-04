import { Colours } from "@/constants/colours"
import { useUserContext } from "@/context/userContextProvider"
import { Alert, Switch, Text, View } from "react-native"
import { useState } from "react"
import * as Location from "expo-location"
import { showSuccessToast, showErrorToast } from "@/utils/toast"

const OnlineToggle = () => {
  const { user, toggleAvailability } = useUserContext()
  const [isToggling, setIsToggling] = useState(false)
  const isOnline = user?.is_available ?? false

  const handleToggle = async () => {
    if (isToggling) return
    
    setIsToggling(true)
    
    // If trying to go online, check location permissions first
    if (!isOnline) {
      try {
        // Request location permissions
        const { status } = await Location.requestForegroundPermissionsAsync()
        
        // If permission denied, show alert and don't toggle
        if (status !== 'granted') {
          Alert.alert(
            "Location Permission Required",
            "You need to enable location services to go online and receive ride requests.",
            [{ text: "OK" }]
          )
          setIsToggling(false)
          return
        }
        
        // Permission granted, toggle availability
        await toggleAvailability()
        showSuccessToast("You're now online", "You can now receive ride requests")
        
      } catch (error) {
        console.error("Error checking location permissions:", error)
        showErrorToast("Location Error", "Unable to access your location permissions")
      } finally {
        setIsToggling(false)
      }
    } else {
      // If going offline, no need to check location
      await toggleAvailability()
      showSuccessToast("You're now offline", "You won't receive any ride requests")
      setIsToggling(false)
    }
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
