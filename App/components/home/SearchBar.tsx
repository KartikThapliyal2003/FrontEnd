import { Colours } from "@/constants/colours"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { Text, TouchableOpacity } from "react-native"

export default function SearchBar() {
  const handleSearchPress = () => {
    router.push("/(search)")
  }

  return (
    <TouchableOpacity
      className="flex-row items-center bg-searchBar rounded-full py-5 px-6 mb-7 shadow"
      onPress={handleSearchPress}
      activeOpacity={0.7}
    >
      <Ionicons name="search" size={24} color={Colours.secondary} />
      <Text className="ml-3 text-text-secondary font-semibold text-xl">
        Where do you want to go?
      </Text>
    </TouchableOpacity>
  )
}
