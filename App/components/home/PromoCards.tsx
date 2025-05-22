import { Ionicons } from "@expo/vector-icons"
import { Text, TouchableOpacity, View } from "react-native"

// Promotional cards data
const promoCards = [
  {
    id: "1",
    title: "Summer Discount",
    description: "Get 20% off on all rides this summer",
    color: "#FFE1B3",
    icon: "sunny-outline" as const,
  },
  {
    id: "2",
    title: "Daily Commute",
    description: "Save up to 30% on daily rides",
    color: "#E2FFC9",
    icon: "car-outline" as const,
  },
]

export default function PromoCards() {
  return (
    <View className="mb-6">
      {promoCards.map((card) => (
        <TouchableOpacity
          key={card.id}
          className="flex-row rounded-xl p-4 mb-4 shadow-sm"
          style={{ backgroundColor: card.color }}
          activeOpacity={0.8}
        >
          <View className="flex-1 pr-2.5">
            <Text className="text-base font-semibold mb-1 text-gray-800">
              {card.title}
            </Text>
            <Text className="text-sm font-normal text-gray-600 mb-2.5">
              {card.description}
            </Text>
            <View className="bg-gray-900 self-start px-3 py-1.5 rounded-xl">
              <Text className="text-white text-xs font-medium">Apply Now</Text>
            </View>
          </View>
          <View className="justify-center items-center w-[60px]">
            <Ionicons name={card.icon} size={40} color="#111" />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  )
}
