import React from "react"
import { View, Text, TouchableOpacity, Image } from "react-native"
import { router } from "expo-router"
import { Colours } from "@/constants/colours"
import { ChevronRight } from "lucide-react-native"

interface ActiveRideCardProps {
  ride: {
    ride_id: string
    status: string
    vehicle_type?: string | null
  }
}

const getVehicleImage = (vehicleType: string) => {
  switch (vehicleType) {
    case "bike_lite":
      return require("@/assets/images/search/bike-lite.png")
    case "bike":
      return require("@/assets/images/search/bike.png")
    case "auto":
      return require("@/assets/images/search/auto.png")
    case "cab_economy":
      return require("@/assets/images/search/cab-economy.png")
    case "cab_premium":
      return require("@/assets/images/search/cab-premium.png")
    case "cab_xl":
      return require("@/assets/images/search/cab-xl.png")
    default:
      return require("@/assets/images/search/cab-economy.png")
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case "requested":
      return "Ride Requested"
    case "accepted":
      return "Ride Accepted"
    case "in_progress":
      return "Ride In Progress"
    default:
      return "Active"
  }
}

export default function ActiveRideCard({ ride }: ActiveRideCardProps) {
  const handleViewRide = () => {
    router.push({
      pathname: "/(search)/booking",
      params: {
        rideId: ride.ride_id,
      },
    })
  }

  return (
    <TouchableOpacity
      onPress={handleViewRide}
      className="absolute bottom-4 w-full z-50 flex justify-center items-center"
      activeOpacity={0.8}
    >
      {/* Horizontal layout */}
      <View className="flex-row items-center bg-blue-600 gap-5 flex-1 h-20 justify-between rounded-full shadow-lg border border-gray-200 p-4">
        {/* Left side - Vehicle image */}
        <View className="flex-row items-center">
          {ride.vehicle_type && (
            <Image
              source={getVehicleImage(ride.vehicle_type)}
              className="w-14 h-14 mr-3"
              resizeMode="contain"
            />
          )}
          
          {/* Status text */}
          <Text className="font-psemibold text-xl text-white">
            {getStatusText(ride.status)}
          </Text>
        </View>

        {/* Right side - Arrow or indicator */}
        <View className="w-8 h-8 bg-white rounded-full items-center p-2 justify-center">
          <ChevronRight className=" text-blue-600" color={Colours.primary} size={20} strokeWidth={3} />
        </View>
      </View>
    </TouchableOpacity>
  )
} 