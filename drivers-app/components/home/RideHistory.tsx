import React from "react"
import { View, Text, TouchableOpacity, FlatList } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Colours } from "@/constants/colours"
import RideCard from "./RideCard"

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
  return (
    <View className="rounded-3xl p-4 pt-0 mb-4">
      <View className="bg-white rounded-3xl p-6">
        <View className="flex-row justify-between items-center mb-4 ">
          <Text className="font-pbold text-xl text-gray-800">Recent Rides</Text>
          {onViewAll && (
            <TouchableOpacity onPress={onViewAll}>
              <Text className="font-psemibold text-primary">View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {transactions.length > 0 ? (
          <FlatList
            data={transactions}
            keyExtractor={(item) => item.id}
            renderItem={RideCard}
            scrollEnabled={false}
          />
        ) : (
          <View className="py-4 items-center">
            <Text className="font-pmedium text-gray-500">No recent rides</Text>
          </View>
        )}
      </View>
    </View>
  )
}

export default RideHistory
