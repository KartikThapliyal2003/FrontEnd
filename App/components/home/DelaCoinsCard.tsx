import InfoCard from "@/components/ui/InfoCard"
import { View, Text } from "react-native"
import { Ionicons } from "@expo/vector-icons"

export default function DelaCoinsCard() {
  return (
    <View className="relative">
      <InfoCard
        title="Earn DelaCoins"
        description="Complete trips and earn DelaCoins with every transaction"
        buttonText=""
        image={require("@/assets/images/home/dela-coin.png")}
      />
      
      {/* Coming Soon Badge */}
      <View className="absolute top-3 right-3 bg-primary/90 px-2 py-1 rounded-full flex-row items-center">
        <Ionicons name="time-outline" size={12} color="white" />
        <Text className="text-white text-[10px] font-bold ml-1">
          COMING SOON
        </Text>
      </View>
    </View>
  )
}
