import UserAvatar from "@/components/ui/UserAvatar"
import { useUserContext } from "@/context/userContextProvider"
import { router } from "expo-router"
import { Image, Text, TouchableOpacity, View } from "react-native"

export default function Header() {
  const { user } = useUserContext()

  return (
    <View className="flex-row justify-between items-center mb-6 py-2">
      <View className="flex-row items-center">
        <Image
          source={require("@/assets/images/dela-logo.png")}
          className="w-11 h-11 rounded-lg mr-2.5"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-primary">Dela</Text>
      </View>

      <TouchableOpacity
        className="rounded-full overflow-hidden"
        onPress={() => router.push("/(tabs)/settings")}
      >
        <UserAvatar size="medium" />
      </TouchableOpacity>
    </View>
  )
}
