import React, { useEffect, useState, useCallback } from "react"
import { View, Text, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { useFocusEffect } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { Colours } from "@/constants/colours"
import { getUserRides } from "@/lib/rides"
import { useUserContext } from "@/context/userContextProvider"

interface Trip {
  id: string
  driverName: string
  pickupLocation: string
  dropLocation: string
  amount: string
  time: string
  distance: string
  status: "completed" | "cancelled" | "ongoing"
  vehicleType?: string
}

export default function TripsScreen() {
  const { user } = useUserContext()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [summary, setSummary] = useState({
    totalTrips: 0,
    totalSpent: 0,
    totalDistance: 0,
    completedTrips: 0
  })

  const fetchTrips = useCallback(async () => {
    try {
      setLoading(true)
      const rides = await getUserRides()
      
      // Transform API response to match our Trip type
      const formattedTrips: Trip[] = rides.map((ride: any) => ({
        id: ride.ride_id,
        driverName: ride.drivers?.users?.name || "Driver",
        pickupLocation: ride.pickup_address,
        dropLocation: ride.dropoff_address,
        amount: `₹${ride.total_fare || 0}`,
        time: formatTime(ride.request_time),
        distance: (ride.distance || 0).toString(),
        status: mapApiStatusToTripStatus(ride.status),
        vehicleType: ride.vehicle_type
      }))
      
      setTrips(formattedTrips)
      
      // Calculate summary statistics
      const completedTrips = rides.filter((ride: any) => ride.status === 'completed')
      const totalSpent = completedTrips.reduce((sum: number, ride: any) => sum + (ride.total_fare || 0), 0)
      const totalDistance = rides.reduce((sum: number, ride: any) => sum + (ride.distance || 0), 0)
      
      setSummary({
        totalTrips: rides.length,
        totalSpent,
        totalDistance,
        completedTrips: completedTrips.length
      })
    } catch (error) {
      console.error("Error fetching trips:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchTrips()
    setRefreshing(false)
  }, [fetchTrips])

  useEffect(() => {
    if (user) {
      fetchTrips()
    }
  }, [user, fetchTrips])

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchTrips()
      }
    }, [fetchTrips, user])
  )

  // Helper function to map API status to our Trip status
  const mapApiStatusToTripStatus = (status: string): Trip['status'] => {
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

  // Helper function to get vehicle display name
  const getVehicleDisplayName = (type: string) => {
    const names: { [key: string]: string } = {
      "bike_lite": "Bike Lite",
      "bike": "Bike",
      "auto": "Auto",
      "cab_economy": "Economy",
      "cab_premium": "Premium",
      "cab_xl": "XL",
    }
    return names[type] || type
  }

  const renderTripCard = ({ item }: { item: Trip }) => (
    <View className="bg-white p-4 rounded-xl my-2 mx-4 shadow-sm border border-gray-100">
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="font-pbold text-gray-800 text-base">{item.driverName}</Text>
          {item.vehicleType && (
            <Text className="font-pregular text-gray-500 text-sm">
              {getVehicleDisplayName(item.vehicleType)}
            </Text>
          )}
        </View>
        <View className="items-end">
          <Text className="font-pbold text-primary text-lg">{item.amount}</Text>
          <Text className="font-pmedium text-xs text-gray-500">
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

        <View className="flex-row justify-between items-center mt-3">
          <Text className="font-pmedium text-xs text-gray-500">{item.time}</Text>
          <View
            className={`px-3 py-1 rounded-full ${
              item.status === "completed"
                ? "bg-green-100"
                : item.status === "cancelled"
                  ? "bg-red-100"
                  : "bg-blue-100"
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

  return (
    <SafeAreaProvider>
      <SafeAreaView className="bg-gray-50 flex-1">
        <View className="p-6 pt-6">
          <Text className="text-3xl font-psemibold text-gray-900">Trip History</Text>
          
          {/* Summary Section */}
          {!loading && (
            <View className="mt-4 bg-white p-4 rounded-xl shadow-sm">
              <View className="flex-row justify-between mb-3">
                <Text className="font-pmedium text-gray-600">Total Trips</Text>
                <Text className="font-pbold text-gray-900">{summary.totalTrips}</Text>
              </View>
              <View className="flex-row justify-between mb-3">
                <Text className="font-pmedium text-gray-600">Completed</Text>
                <Text className="font-pbold text-green-600">{summary.completedTrips}</Text>
              </View>
              <View className="flex-row justify-between mb-3">
                <Text className="font-pmedium text-gray-600">Total Spent</Text>
                <Text className="font-pbold text-gray-900">₹{summary.totalSpent.toFixed(0)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="font-pmedium text-gray-600">Total Distance</Text>
                <Text className="font-pbold text-gray-900">{summary.totalDistance.toFixed(1)} km</Text>
              </View>
            </View>
          )}
        </View>

        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={Colours.primary} />
            <Text className="font-pmedium text-gray-500 mt-4">Loading trips...</Text>
          </View>
        ) : trips.length > 0 ? (
          <FlatList
            data={trips}
            renderItem={renderTripCard}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{
              paddingBottom: 100,
            }}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View className="flex-1 justify-center items-center px-6">
            <Ionicons name="car-outline" size={64} color={Colours.tertiary} />
            <Text className="font-pmedium text-gray-500 text-center mt-4 text-lg">
              No Trips Yet
            </Text>
            <Text className="font-pregular text-gray-400 text-center mt-2 text-sm">
              Book your first trip and it will appear here
            </Text>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
