import { Colours } from "@/constants/colours"
import { Ionicons } from "@expo/vector-icons"
import { Text, View } from "react-native"

type Transaction = {
  id: string
  riderName: string
  pickupLocation: string
  dropLocation: string
  amount: string
  time: string
  distance: string
}

const RideCard = ({
  item,
  classProps,
}: {
  item: Transaction
  classProps?: string
}) => (
  <View className={`py-4 border-b ${classProps} border-gray-100`}>
    <View className="flex-row justify-between items-start mb-2">
      <View className="flex-row items-center">
        <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
          <Ionicons name="person" size={18} color={Colours.primary} />
        </View>
        <Text className="font-pbold text-gray-800">{item.riderName}</Text>
      </View>
      <View>
        <Text className="font-pbold text-primary">{item.amount}</Text>
        <Text className="font-pmedium text-xs text-gray-500 text-right">
          {item.distance} km
        </Text>
      </View>
    </View>

    <View className="pl-13 pr-2">
      <View className="flex-row items-start mb-1">
        <View className="mr-3 mt-1">
          <View className="w-3 h-3 rounded-full bg-green-500" />
        </View>
        <View className="flex-1">
          <Text
            className="font-pmedium text-sm text-gray-900"
            numberOfLines={1}
          >
            {item.pickupLocation}
          </Text>
        </View>
      </View>

      <View className="ml-1.5 h-6 border-l border-dashed border-gray-300" />

      <View className="flex-row items-start">
        <View className="mr-3 mt-1">
          <View className="w-3 h-3 rounded-full bg-red-500" />
        </View>
        <View className="flex-1">
          <Text
            className="font-pmedium text-sm text-gray-900"
            numberOfLines={1}
          >
            {item.dropLocation}
          </Text>
        </View>
      </View>

      <Text className="font-pmedium text-xs text-gray-500 mt-2">
        {item.time}
      </Text>
    </View>
  </View>
)

export default RideCard
