import React, { useEffect, useState } from "react"
import { View, Text, FlatList, StatusBar, ActivityIndicator } from "react-native"
import RideCard from "@/components/home/RideCard"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { ApiRide, Ride } from "@/types/ride-types"
import { getAllRides } from "@/lib/auth"
import { Colours } from "@/constants/colours"

export default function TripsScreen() {
  const [trips, setTrips] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAllRides = async () => {
      try {
        setLoading(true)
        const rides = await getAllRides() as ApiRide[]
        
        // Transform API response to match our Ride type
        const formattedRides = rides.map((ride: ApiRide) => ({
          id: ride.ride_id,
          riderName: ride.user?.name || "Rider",
          pickupLocation: ride.pickup_address,
          dropLocation: ride.dropoff_address,
          amount: `₹${ride.total_fare}`,
          time: formatTime(ride.request_time),
          distance: ride.distance.toString(),
          status: mapApiStatusToRideStatus(ride.status)
        }))
        
        setTrips(formattedRides)
      } catch (error) {
        console.error("Error fetching all rides:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAllRides()
  }, [])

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
    <SafeAreaProvider>
      <SafeAreaView className="bg-white min-h-screen">
        <StatusBar
          animated={true}
          backgroundColor="white"
          barStyle={"dark-content"}
        />
        <View className="p-6 pt-6">
          <Text className="text-4xl font-psemibold">Rides History</Text>
        </View>
        <View className="mb-36">
          {loading ? (
            <View className="py-8 items-center">
              <ActivityIndicator size="large" color={Colours.primary} />
            </View>
          ) : trips.length > 0 ? (
            <FlatList
              data={trips}
              renderItem={({ item }) => (
                <RideCard
                  classProps="bg-white p-6 rounded-xl my-[6px]"
                  item={item}
                />
              )}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{
                padding: 8,
                paddingTop: 0,
              }}
            />
          ) : (
            <View className="py-4 items-center">
              <Text className="font-pmedium text-gray-500">No rides found</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
