import { useUserContext } from "@/context/userContextProvider"
import { router } from "expo-router"
import { useEffect } from "react"
import { ActivityIndicator, Text, View } from "react-native"
import { Colours } from "@/constants/colours"

export default function Index() {
  const { isLoading, isAuthenticated, user } = useUserContext()

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        // User is authenticated, navigate to home
        router.replace("/(tabs)/home")
      } else {
        // User is not authenticated, navigate to login
        router.replace("/(auth)")
      }
    }
  }, [isLoading, isAuthenticated])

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
