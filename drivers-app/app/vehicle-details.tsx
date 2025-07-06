import React, { useState, useEffect, useCallback } from "react"
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity, Image } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { ArrowLeft, Car, AlertCircle } from "lucide-react-native"
import { useRouter } from "expo-router"
import { getDriverVehicles } from "@/lib/auth"
import { VehicleType } from "@/types/component-types"
import { Colours } from "@/constants/colours"

const VehicleDetailsScreen = () => {
  const [vehicles, setVehicles] = useState<VehicleType[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getDriverVehicles()
      console.log("Vehicle API response:", response)
      
      // Handle the response format - it might be wrapped in a vehicles object
      const vehiclesData = response.vehicles || response || []
      console.log("Processed vehicles data:", vehiclesData)
      
      setVehicles(vehiclesData)
    } catch (err) {
      console.error("Error fetching vehicles:", err)
      setError("Failed to load vehicle details")
      setVehicles([])
    } finally {
      setLoading(false)
    }
  }, [])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchVehicles()
    setRefreshing(false)
  }, [fetchVehicles])

  useEffect(() => {
    fetchVehicles()
  }, [fetchVehicles])

  // Debug log for vehicles state
  useEffect(() => {
    console.log("Vehicles state updated:", vehicles)
    console.log("Vehicles length:", vehicles.length)
  }, [vehicles])

  const getVehicleTypeDisplay = (type: VehicleType['vehicleType']) => {
    const typeMap = {
      cab_economy: "Economy Cab",
      cab_premium: "Premium Cab", 
      cab_xl: "XL Cab",
      bike: "Bike",
      bike_lite: "Bike Lite",
      auto: "Auto"
    }
    return typeMap[type] || type
  }

  const getStatusColor = (status: VehicleType['status'] | undefined) => {
    switch (status) {
      case 'active':
        return 'text-green-600'
      case 'inactive':
        return 'text-red-600'
      case 'pending':
        return 'text-yellow-600'
      default:
        return 'text-green-600' // Default to active for undefined status
    }
  }

  const getStatusDisplay = (status: VehicleType['status'] | undefined) => {
    const statusMap = {
      active: "Active",
      inactive: "Inactive", 
      pending: "Pending"
    }
    return statusMap[status || 'active'] || "Active"
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getVehicleImage = (vehicleType: VehicleType['vehicleType']) => {
    const imageMap = {
      bike_lite: require('@/assets/images/vehicles/bike-lite.png'),
      bike: require('@/assets/images/vehicles/bike.png'),
      auto: require('@/assets/images/vehicles/auto.png'),
      cab_economy: require('@/assets/images/vehicles/cab-economy.png'),
      cab_premium: require('@/assets/images/vehicles/cab-premium.png'),
      cab_xl: require('@/assets/images/vehicles/cab-xl.png'),
    }
    return imageMap[vehicleType] || require('@/assets/images/vehicles/cab-economy.png')
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView className="bg-white min-h-screen">
        {/* Header */}
        <View className="flex-row items-center px-6 py-4 border-b border-gray-200">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-4"
          >
            <ArrowLeft size={24} color={Colours.textPrimary} />
          </TouchableOpacity>
          <Text className="text-2xl font-psemibold text-textPrimary">
            Vehicle Details
          </Text>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {loading && !refreshing ? (
            <View className="flex-1 justify-center items-center py-20">
              <ActivityIndicator size="large" color={Colours.primary} />
              <Text className="text-gray-600 mt-4 font-pmedium">Loading vehicles...</Text>
            </View>
          ) : error ? (
            <View className="flex-1 justify-center items-center py-20 px-6">
              <AlertCircle size={48} color={Colours.toastError} />
              <Text className="text-gray-600 mt-4 font-pmedium text-center">{error}</Text>
              <TouchableOpacity 
                onPress={fetchVehicles}
                className="mt-4 bg-primary px-6 py-3 rounded-lg"
              >
                <Text className="text-white font-psemibold">Try Again</Text>
              </TouchableOpacity>
            </View>
                      ) : vehicles.length === 0 ? (
              <View className="flex-1 justify-center items-center py-20 px-6">
                <View className="bg-gray-50 rounded-full p-4 mb-4">
                  <Car size={48} color={Colours.textSecondary} />
                </View>
                <Text className="text-gray-600 mt-4 font-pmedium text-center">No vehicles found</Text>
                <Text className="text-gray-400 mt-2 font-pregular text-center">
                  Your registered vehicles will appear here
                </Text>
              </View>
            ) : (
              <View className="flex-1">
                {vehicles.map((vehicle, index) => (
                  <View key={vehicle.id} className="flex-1">
                    {/* Vehicle Image/Icon Section */}
                    <View className="items-center justify-center py-8 bg-white">
                      <Image 
                        source={getVehicleImage(vehicle.vehicleType)}
                        style={{ width: 120, height: 120 }}
                        resizeMode="contain"
                      />
                      <Text className="text-2xl font-pbold text-gray-900 mt-4">
                        {vehicle.make} {vehicle.model}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <Text className="text-gray-500 font-pmedium">
                          {getVehicleTypeDisplay(vehicle.vehicleType)}
                        </Text>
                        <Text className="text-gray-400 mx-2">•</Text>
                        <Text className="text-gray-500 font-pmedium">
                          {vehicle.year}
                        </Text>
                      </View>
                      
                      {/* Status Badge */}
                      <View className={`mt-3 px-4 py-1 rounded-full ${getStatusColor(vehicle.status).replace('text-', 'bg-')}/10`}>
                        <Text className={`font-pmedium ${getStatusColor(vehicle.status)}`}>
                          {getStatusDisplay(vehicle.status)}
                        </Text>
                      </View>
                    </View>
                    
                    {/* Registration Number */}
                    <View className="bg-gray-50 py-6 px-6 items-center border-t border-b border-gray-100">
                      <Text className="text-gray-500 font-pmedium text-sm mb-1">REGISTRATION NUMBER</Text>
                      <Text className="text-2xl font-pbold tracking-widest text-gray-900">
                        {vehicle.registrationNumber}
                      </Text>
                    </View>
                    
                    {/* Vehicle Details */}
                    <View className="px-6 py-6">
                      <Text className="text-xl font-pbold text-gray-900 mb-5">Vehicle Details</Text>
                      
                      <View className="space-y-5">
                        <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
                          <Text className="text-gray-600 font-pmedium">Make</Text>
                          <Text className="text-gray-900 font-psemibold">{vehicle.make}</Text>
                        </View>
                        
                        <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
                          <Text className="text-gray-600 font-pmedium">Model</Text>
                          <Text className="text-gray-900 font-psemibold">{vehicle.model}</Text>
                        </View>
                        
                        <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
                          <Text className="text-gray-600 font-pmedium">Vehicle Type</Text>
                          <Text className="text-gray-900 font-psemibold">{getVehicleTypeDisplay(vehicle.vehicleType)}</Text>
                        </View>
                        
                        <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
                          <Text className="text-gray-600 font-pmedium">Year</Text>
                          <Text className="text-gray-900 font-psemibold">{vehicle.year}</Text>
                        </View>
                        
                        <View className="flex-row justify-between items-center py-3 border-b border-gray-100">
                          <Text className="text-gray-600 font-pmedium">Added On</Text>
                          <Text className="text-gray-900 font-psemibold">{formatDate(vehicle.createdAt)}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

export default VehicleDetailsScreen 