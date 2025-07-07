import React, { useEffect, useState } from "react"
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from "react-native"
import { Colours } from "@/constants/colours"
import RideCard from "./RideCard"
import { ApiRide, Ride } from "@/types/ride-types"

type RideHistoryProps = {
  onViewAll?: () => void
  rides: ApiRide[]
  isLoading: boolean
}

const RideHistory = ({ onViewAll, rides, isLoading }: RideHistoryProps) => {
  const [transactions, setTransactions] = useState<Ride[]>([])

  useEffect(() => {
    if (!isLoading && rides.length > 0) {
      // Transform API response to match our Ride type
      const formattedRides = rides.map((ride: ApiRide) => ({
        id: ride.ride_id,
        riderName: ride.user?.name || "Rider",
        pickupLocation: ride.pickup_address,
        dropLocation: ride.dropoff_address,
        amount: `₹${ride.total_fare || 0}`,
        time: formatTime(ride.request_time),
        distance: (ride.distance || 0).toString(),
        status: mapApiStatusToRideStatus(ride.status)
      }))
      
      setTransactions(formattedRides)
    } else if (!isLoading) {
      // Reset when no rides or loading finished
      setTransactions([])
    }
  }, [rides, isLoading])

  // Helper function to map API status to our Ride status
  const mapApiStatusToRideStatus = (status: ApiRide['status']): Ride['status'] => {
    if (status === 'completed') return 'completed'
    if (status === 'cancelled') return 'cancelled'
    return 'ongoing' // For 'requested', 'accepted', 'in_progress'
  }

  // Helper function to format time
  const formatTime = (timestamp: string) => {
    if (!timestamp) return ""
    
    const date = new Date(timestamp)
    const today = new Date()
    const isToday = date.toDateString() === today.toDateString()
    
    const hours = date.getHours()
    const minutes = date.getMinutes()
    const ampm = hours >= 12 ? 'pm' : 'am'
    const formattedHours = hours % 12 || 12
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes
    
    if (isToday) {
      return `Today, ${formattedHours}:${formattedMinutes} ${ampm}`
    } else {
      return `${date.toLocaleDateString()}, ${formattedHours}:${formattedMinutes} ${ampm}`
    }
  }

  return (
    <View className="rounded-3xl p-4 pt-0 mb-4">
      <View className="bg-white rounded-3xl p-6">
        <View className="flex-row justify-between items-center mb-4 ">
          <Text className="font-pbold text-xl text-gray-800">Today's Rides</Text>
          {onViewAll && (
            <TouchableOpacity onPress={onViewAll}>
              <Text className="font-psemibold text-primary">View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoading ? (
          <View className="py-8 items-center">
            <ActivityIndicator size="large" color={Colours.primary} />
          </View>
        ) : transactions.length > 0 ? (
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
