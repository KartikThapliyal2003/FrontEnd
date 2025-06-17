import { Colours } from "@/constants/colours"
import React from "react"
import { Text, TouchableOpacity, View, Image } from "react-native"
import { Ionicons } from "@expo/vector-icons"

interface Trip {
  id: string
  passengerName: string
  pickupLocation: string
  dropLocation: string
  fare: string
  time: string
  date: string
}

interface RecentActivityProps {
  trips: Trip[]
  onViewAllTrips: () => void
}

export default function RecentActivity({
  trips,
  onViewAllTrips,
}: RecentActivityProps) {
  return (
    <View className="bg-cardBg rounded-3xl p-6 shadow-sm mb-5 mx-4">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-xl font-psemibold text-textPrimary">Recent Activity</Text>
        <TouchableOpacity 
          onPress={onViewAllTrips}
          className="flex-row items-center"
        >
          <Text className="font-pmedium text-accent mr-1">View All</Text>
          <Ionicons name="chevron-forward" size={16} color={Colours.accent} />
        </TouchableOpacity>
      </View>

      {trips.length > 0 ? (
        trips.map((trip, index) => (
          <View 
            key={trip.id}
            className={`py-4 ${index < trips.length - 1 ? "border-b border-tertiary" : ""}`}
          >
            <View className="flex-row justify-between">
              <View className="flex-row items-center">
                <View className="w-12 h-12 bg-inputBg rounded-full items-center justify-center mr-3">
                  <Ionicons name="person" size={20} color={Colours.textSecondary} />
                </View>
                <View>
                  <Text className="font-psemibold text-textPrimary">{trip.passengerName}</Text>
                  <Text className="font-pregular text-textSecondary text-xs">{trip.date} • {trip.time}</Text>
                </View>
              </View>
              <View>
                <Text className="font-pbold text-textPrimary text-right">{trip.fare}</Text>
              </View>
            </View>
            
            <View className="ml-14 mt-2">
              <View className="flex-row items-center">
                <View className="h-2 w-2 rounded-full bg-green-500 mr-2" />
                <Text className="font-pregular text-textSecondary text-xs">{trip.pickupLocation}</Text>
              </View>
              <View className="h-6 w-[1px] bg-tertiary ml-1" />
              <View className="flex-row items-center">
                <View className="h-2 w-2 rounded-full bg-red-500 mr-2" />
                <Text className="font-pregular text-textSecondary text-xs">{trip.dropLocation}</Text>
              </View>
            </View>
          </View>
        ))
      ) : (
        <View className="py-10 items-center">
          <Ionicons name="car-outline" size={48} color={Colours.textLight} />
          <Text className="font-pmedium text-textSecondary mt-3">No recent trips</Text>
          <Text className="font-pregular text-textLight text-center mt-1 mx-4">
            Your recent trips will appear here once you start accepting rides
          </Text>
        </View>
      )}
      
      {trips.length > 0 && (
        <TouchableOpacity 
          onPress={onViewAllTrips}
          className="mt-4 py-4 rounded-xl flex-row justify-center items-center bg-inputBg"
        >
          <Text className="font-pbold text-textPrimary">VIEW ALL TRIPS</Text>
        </TouchableOpacity>
      )}
    </View>
  )
} 