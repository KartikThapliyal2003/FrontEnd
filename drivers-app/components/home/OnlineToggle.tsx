import { Colours } from "@/constants/colours"
import { useUserContext } from "@/context/userContextProvider"
import { Alert, Switch, Text, View } from "react-native"
import { useState } from "react"
import * as Location from "expo-location"
import { showSuccessToast, showErrorToast } from "@/utils/toast"

const OnlineToggle = () => {
  const { user, toggleOnlineStatus, areDocumentsVerified } = useUserContext()
  const [isToggling, setIsToggling] = useState(false)
  const isOnline = user?.is_online ?? false

  const handleToggle = async () => {
    if (isToggling) return
    
    setIsToggling(true)
    
    // If trying to go online, check document verification first
    if (!isOnline) {
      if (!areDocumentsVerified) {
        Alert.alert(
          "Document Verification Required",
          "Your documents are currently under verification. This usually takes 24-48 hours. You'll be able to go online once your documents are verified.",
          [{ text: "OK" }]
        )
        setIsToggling(false)
        return
      }
      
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
        
        // Permission granted, toggle online status
        await toggleOnlineStatus()
        showSuccessToast("You're now online", "You can now receive ride requests")
        
      } catch (error) {
        console.error("Error checking location permissions:", error)
        showErrorToast("Location Error", "Unable to access your location permissions")
      } finally {
        setIsToggling(false)
      }
    } else {
      // If going offline, no need to check location
      await toggleOnlineStatus()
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
          {!areDocumentsVerified && !isOnline 
            ? "Documents under verification" 
            : "Open to any ride"
          }
        </Text>
      </View>
      <Switch
        value={isOnline}
        onValueChange={handleToggle}
        trackColor={{ false: Colours.secondary, true: Colours.primary }}
        thumbColor="white"
        disabled={!user || isToggling || (!areDocumentsVerified && !isOnline)}
      />
    </View>
  )
}

export default OnlineToggle
