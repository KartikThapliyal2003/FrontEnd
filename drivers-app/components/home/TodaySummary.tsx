import { Text, TouchableOpacity, View } from "react-native"

const TodaySummary = () => {
  return (
    <View className="p-4">
      <View className=" bg-white p-6 rounded-3xl gap-4">
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <Text className="text-primary text-xl font-pbold">
            Today's Summary
          </Text>
          <TouchableOpacity>
            <Text className="text-primary font-psemibold">View All</Text>
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View className="flex-row justify-between">
          {/* Earnings Card */}
          <View className="flex-1 items-center py-2">
            <Text className="text-textSecondary font-pmedium">Earnings</Text>
            <Text className="text-gray-900 text-xl font-pbold">₹957</Text>
          </View>

          {/* Trips Card */}
          <View className="flex-1 items-center py-2 border-x-2 border-gray-200">
            <Text className="text-textSecondary font-pmedium">Rides</Text>
            <Text className="text-gray-900 text-xl font-pbold">12</Text>
          </View>

          {/* Distance Card */}
          <View className="flex-1 items-center py-2">
            <Text className="text-textSecondary font-pmedium">Distance</Text>
            <Text className="text-gray-900 text-xl font-pbold">93.4 km</Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export default TodaySummary
