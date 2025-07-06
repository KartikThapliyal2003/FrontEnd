import React, { useEffect, useState, useCallback } from "react"
import { View, Text, FlatList, StatusBar, ActivityIndicator, RefreshControl } from "react-native"
import RideCard from "@/components/home/RideCard"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { useFocusEffect } from "expo-router"
import { ApiRide, Ride } from "@/types/ride-types"
import { getAllRides } from "@/lib/auth"
import { Colours } from "@/constants/colours"

export default function TripsScreen() {
  const [trips, setTrips] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [summary, setSummary] = useState({
    totalRides: 0,
    totalEarnings: 0,
    totalDistance: 0,
    completedRides: 0
  })

  const fetchAllRides = useCallback(async () => {
    try {
      setLoading(true)
      const rides = await getAllRides() as ApiRide[]
      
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
      
      setTrips(formattedRides)
      
      // Calculate summary statistics
      const completedRides = rides.filter(ride => ride.status === 'completed')
      const totalEarnings = completedRides.reduce((sum, ride) => sum + (ride.total_fare || 0), 0)
      const totalDistance = rides.reduce((sum, ride) => sum + (ride.distance || 0), 0)
      
      setSummary({
        totalRides: rides.length,
        totalEarnings,
        totalDistance,
        completedRides: completedRides.length
      })
    } catch (error) {
      console.error("Error fetching all rides:", error)
      // Set empty array on error
      setTrips([])
      setSummary({
        totalRides: 0,
        totalEarnings: 0,
        totalDistance: 0,
        completedRides: 0
      })
    } finally {
      setLoading(false)
    }
  }, [])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchAllRides()
    setRefreshing(false)
  }, [fetchAllRides])

  useEffect(() => {
    fetchAllRides()
  }, [fetchAllRides])

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchAllRides()
    }, [fetchAllRides])
  )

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
          
          {/* Summary Section */}
          {!loading && (
            <View className="mt-4 bg-gray-50 p-4 rounded-xl">
              <View className="flex-row justify-between mb-3">
                <Text className="font-pmedium text-gray-600">Total Rides</Text>
                <Text className="font-pbold text-gray-900">{summary.totalRides}</Text>
              </View>
              <View className="flex-row justify-between mb-3">
                <Text className="font-pmedium text-gray-600">Completed</Text>
                <Text className="font-pbold text-green-600">{summary.completedRides}</Text>
              </View>
              <View className="flex-row justify-between mb-3">
                <Text className="font-pmedium text-gray-600">Total Earnings</Text>
                <Text className="font-pbold text-gray-900">₹{summary.totalEarnings.toFixed(0)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="font-pmedium text-gray-600">Total Distance</Text>
                <Text className="font-pbold text-gray-900">{summary.totalDistance.toFixed(1)} km</Text>
              </View>
            </View>
          )}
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
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              contentContainerStyle={{
                padding: 8,
                paddingTop: 0,
              }}
            />
          ) : (
            <View className="py-8 items-center">
              <Text className="font-pmedium text-gray-500 text-center">
                {loading ? "Loading rides..." : "No rides found"}
              </Text>
              {!loading && (
                <Text className="font-pregular text-gray-400 text-center mt-2">
                  Your ride history will appear here
                </Text>
              )}
            </View>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
