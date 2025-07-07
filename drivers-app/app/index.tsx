import { useUserContext } from "@/context/userContextProvider"
import { router } from "expo-router"
import { useEffect } from "react"
import { ActivityIndicator, Text, View } from "react-native"
import { Colours } from "@/constants/colours"

export default function Index() {
  const { isLoading, isAuthenticated, user, isProfileComplete } = useUserContext()

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        if (isProfileComplete) {
          // User is authenticated and profile is complete, navigate to home
          router.replace("/(tabs)/home")
        } else {
          // User is authenticated but profile is incomplete, check what's missing
          if (!user?.users.name || !user?.address || !user?.license_number) {
            // Missing basic profile info
            router.replace("/(auth)/complete-profile")
          } else {
            // Missing vehicle details or documents - check if vehicle exists first
            // For now, assume vehicle details are needed if documents are missing
            router.replace("/(auth)/vehicle-details")
          }
        }
      } else {
        // User is not authenticated, navigate to login
        router.replace("/(auth)")
      }
    }
  }, [isLoading, isAuthenticated, isProfileComplete, user])

  // Show loading screen while checking authentication
  return (
    <View className="flex-1 justify-center items-center bg-white">
      <ActivityIndicator size="large" color={Colours.primary} />
      <Text className="mt-4 text-textSecondary font-pmedium">
        Loading...
      </Text>
    </View>
  )
}
