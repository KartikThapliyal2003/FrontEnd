import { Colours } from "@/constants/colours"
import { Ride } from "@/types/ride-types"
import { Ionicons } from "@expo/vector-icons"
import { Text, View } from "react-native"

const RideCard = ({
  item,
  classProps,
}: {
  item: Ride
  classProps?: string
}) => (
  <View className={`py-4 border-b ${classProps} border-gray-100`}>
    <View className="flex-row justify-between items-start mb-2">
      <Text className="font-pbold text-gray-800">{item.riderName}</Text>
      <View>
        <Text className="font-pbold text-primary">{item.amount}</Text>
        <Text className="font-pmedium text-xs text-gray-500 text-right">
          {item.distance} km
        </Text>
      </View>
    </View>

    <View className="pl-2 pr-2">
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

      <View className="flex-row justify-between items-center mt-2">
        <Text className="font-pmedium text-xs text-gray-500">{item.time}</Text>
        <View
          className={`px-2 py-0.5 rounded-full -mr-4 ${
            item.status === "completed"
              ? "bg-green-100/70"
              : item.status === "cancelled"
                ? "bg-red-100/70"
                : "bg-blue-100/70"
          }`}
        >
          <Text
            className={`text-xs font-pmedium ${
              item.status === "completed"
                ? "text-green-700"
                : item.status === "cancelled"
                  ? "text-red-700"
                  : "text-blue-700"
            }`}
          >
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>
    </View>
  </View>
)

export default RideCard
