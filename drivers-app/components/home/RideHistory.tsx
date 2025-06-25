import React from "react"
import { View, Text, TouchableOpacity, FlatList } from "react-native"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import { Colours } from "@/constants/colours"

type Transaction = {
  id: string
  riderName: string
  pickupLocation: string
  dropLocation: string
  amount: string
  time: string
  distance: string
}

type RideHistoryProps = {
  transactions: Transaction[]
  onViewAll?: () => void
}

const RideHistory = ({ transactions, onViewAll }: RideHistoryProps) => {
  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View className="py-4 border-b border-gray-100">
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

  return (
    <View className="bg-white rounded-3xl p-5 shadow-sm mb-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="font-pbold text-lg text-gray-800">Recent Rides</Text>
        {onViewAll && (
          <TouchableOpacity onPress={onViewAll}>
            <Text className="font-pmedium text-primary">View All</Text>
          </TouchableOpacity>
        )}
      </View>

      {transactions.length > 0 ? (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransaction}
          scrollEnabled={false}
        />
      ) : (
        <View className="py-4 items-center">
          <Text className="font-pmedium text-gray-500">No recent rides</Text>
        </View>
      )}
    </View>
  )
}

export default RideHistory
