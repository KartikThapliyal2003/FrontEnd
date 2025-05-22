import { Colours } from "@/constants/colours"
import { Ionicons } from "@expo/vector-icons"
import { Text, View } from "react-native"

export default function TravelTips() {
  return (
    <View className="mb-7">
      <Text className="text-lg font-semibold mb-4 text-primary">
        Travel Tips
      </Text>

      <View className="flex-row bg-card-bg rounded-xl p-4.5 mb-3 items-center shadow-md border border-card-border">
        <Ionicons
          name="information-circle-outline"
          size={26}
          color={Colours.primary}
        />
        <View className="ml-4 flex-1">
          <Text className="text-base font-semibold mb-1 text-primary">
            Plan Ahead
          </Text>
          <Text className="text-sm font-normal text-text-secondary">
            Book your rides in advance for a hassle-free experience.
          </Text>
        </View>
      </View>

      <View className="flex-row bg-card-bg rounded-xl p-4.5 mb-3 items-center shadow-md border border-card-border">
        <Ionicons
          name="shield-checkmark-outline"
          size={26}
          color={Colours.primary}
        />
        <View className="ml-4 flex-1">
          <Text className="text-base font-semibold mb-1 text-primary">
            Safety First
          </Text>
          <Text className="text-sm font-normal text-text-secondary">
            Always check vehicle details and share your trip with loved ones.
          </Text>
        </View>
      </View>
    </View>
  )
}
