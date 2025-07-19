import React, { useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native"
import { Colours } from "@/constants/colours"
import { NearbyRide } from "@/types/ride-types"
import { Navigation, User, Star, Ruler, Clock, Banknote, MapPin, Play, CheckCircle } from "lucide-react-native"
import * as Linking from "expo-linking"
import * as Location from "expo-location"
import StartRideOTP from "./StartRideOTP"
import EarlyEndOTP from "./EarlyEndOTP"
import EarlyEndModal from "./EarlyEndModal"
import { startRide, completeRide, endRideEarly } from "@/lib/rides"
import { showSuccessToast, showErrorToast } from "@/utils/toast"
import haversine from "haversine-distance"

type AcceptedRideViewProps = {
  ride: NearbyRide
  onOpenNavigation: (rideId: string) => void
  onRideStarted?: (rideId: string) => void
  onRideCompleted?: (rideId: string) => void
  rideStatus?: "accepted" | "in_progress"
}

const AcceptedRideView = ({ 
  ride, 
  onOpenNavigation, 
  onRideStarted, 
  onRideCompleted,
  rideStatus = "accepted" 
}: AcceptedRideViewProps) => {
  const [showOTPInput, setShowOTPInput] = useState(false)
  const [showEarlyEndOTP, setShowEarlyEndOTP] = useState(false)
  const [showEarlyEndModal, setShowEarlyEndModal] = useState(false)
  const [isStartingRide, setIsStartingRide] = useState(false)
  const [isCompletingRide, setIsCompletingRide] = useState(false)

  const handleStartRide = async (rideId: string, otp: string) => {
    setIsStartingRide(true)
    try {
      await startRide(rideId, otp)
      showSuccessToast("Ride Started!", "Your trip is now in progress")
      onRideStarted?.(rideId)
    } catch (error) {
      console.error("Failed to start ride:", error)
      showErrorToast("Failed to start ride", "Please check the OTP and try again")
      throw error
    } finally {
      setIsStartingRide(false)
      setShowOTPInput(false)
    }
  }

  const checkDistanceToDropoff = async (): Promise<boolean> => {
    try {
      // Get current location
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        showErrorToast("Location Permission", "Location permission is required to complete the ride")
        return false
      }

      const location = await Location.getCurrentPositionAsync({})
      const currentCoords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      }

      const dropoffCoords = {
        latitude: ride.dropoffLocation.latitude,
        longitude: ride.dropoffLocation.longitude
      }

      console.log("Current coords:", currentCoords)
      console.log("Dropoff coords:", dropoffCoords)
      console.log("Ride:", ride)

      // Check if coordinates are valid
      if (isNaN(dropoffCoords.latitude) || isNaN(dropoffCoords.longitude)) {
        console.error("Invalid dropoff coordinates:", dropoffCoords)
        showErrorToast("Location Error", "Invalid dropoff location coordinates")
        return false
      }

      // Calculate distance to dropoff
      const distanceInMeters = haversine(currentCoords, dropoffCoords)
      console.log("Distance to dropoff:", distanceInMeters, "meters")
      
      // Return true if within 10 meters
      return distanceInMeters <= 10
    } catch (error) {
      console.error("Error checking distance:", error)
      showErrorToast("Location Error", "Unable to check your location")
      return false
    }
  }

  const handleCompleteRide = async () => {
    // Check if we're close enough to dropoff
    const isCloseToDropoff = await checkDistanceToDropoff()
    
    if (!isCloseToDropoff) {
      // Show early end modal
      setShowEarlyEndModal(true)
      return
    }

    // Proceed with normal completion
    setIsCompletingRide(true)
    try {
      await completeRide(ride.id)
      showSuccessToast("Ride Completed!", "The trip has been successfully completed")
      onRideCompleted?.(ride.id)
    } catch (error) {
      console.error("Failed to complete ride:", error)
      showErrorToast("Failed to complete ride", "Please try again")
    } finally {
      setIsCompletingRide(false)
    }
  }

  const handleEarlyEndComplete = async (otp: string) => {
    setIsCompletingRide(true)
    try {
      await endRideEarly(ride.id, otp)
      showSuccessToast("Ride Completed!", "The trip has been successfully completed")
      onRideCompleted?.(ride.id)
    } catch (error) {
      console.error("Failed to complete ride with early end OTP:", error)
      showErrorToast("Failed to complete ride", "Please check the OTP and try again")
    } finally {
      setIsCompletingRide(false)
      setShowEarlyEndOTP(false)
    }
  }

  if (showOTPInput) {
    return (
      <StartRideOTP
        rideId={ride.id}
        onStartRide={handleStartRide}
        onBack={() => setShowOTPInput(false)}
        isLoading={isStartingRide}
      />
    )
  }

  if (showEarlyEndOTP) {
    return (
      <EarlyEndOTP
        rideId={ride.id}
        onConfirm={handleEarlyEndComplete}
        onBack={() => setShowEarlyEndOTP(false)}
        isLoading={isCompletingRide}
      />
    )
  }

  return (
    <>
      <View className="flex-1 bg-backgroundColor">
        {/* Header */}
        <View className="bg-primary px-6 py-8 rounded-b-3xl">
          <Text className="text-white text-2xl font-pbold text-center mb-2">
            {rideStatus === "accepted" ? "Ride Accepted!" : "Ride In Progress"}
          </Text>
          <Text className="text-white/80 text-center font-pmedium">
            {rideStatus === "accepted" 
              ? "Head to the pickup location" 
              : "Drive to the destination"
            }
          </Text>
        </View>

        <ScrollView className="flex-1 px-6 py-6" showsVerticalScrollIndicator={false}>
          {/* Rider Information */}
          <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
            <View className="flex-row items-center mb-4">
              <View className="w-16 h-16 bg-primary/10 rounded-full items-center justify-center">
                <User size={32} color={Colours.primary} />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-xl font-pbold text-textSecondary">
                  {ride.rider.name}
                </Text>
                <View className="flex-row items-center mt-1">
                  <View className="flex-row items-center bg-yellow-50 px-3 py-1 rounded-full">
                    <Star fill="#ca8a04" size={16} color="#FFB800" />
                    <Text className="text-sm font-pmedium text-yellow-600 ml-1">
                      {ride.rider.rating}
                    </Text>
                  </View>
                  <Text className="text-sm font-pregular text-textTertiary ml-3">
                    {ride.rider.totalRides} rides
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Route Information */}
          <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
            <Text className="text-lg font-pbold text-textSecondary mb-4">
              Route Details
            </Text>
            
            {/* Pickup Location */}
            <View className="mb-4">
              <View className="flex-row items-center mb-2">
                <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center mr-3">
                  <View className="w-4 h-4 rounded-full bg-green-500" />
                </View>
                <Text className="text-sm font-pmedium text-textTertiary">
                  Pickup Location
                </Text>
              </View>
              <Text className="text-base font-pmedium text-textSecondary ml-11">
                {ride.pickupAddress}
              </Text>
            </View>

            {/* Dropoff Location */}
            <View className="mb-4">
              <View className="flex-row items-center mb-2">
                <View className="w-8 h-8 bg-red-100 rounded-full items-center justify-center mr-3">
                  <View className="w-4 h-4 rounded-full bg-red-500" />
                </View>
                <Text className="text-sm font-pmedium text-textTertiary">
                  Dropoff Location
                </Text>
              </View>
              <Text className="text-base font-pmedium text-textSecondary ml-11">
                {ride.dropoffAddress}
              </Text>
            </View>

            {/* Route to Pickup */}
            {ride.routeToPickup && (
              <View className="bg-blue-50 p-4 rounded-xl border border-blue-200">
                <Text className="text-sm font-pmedium text-blue-800 mb-3">
                  Route to Pickup
                </Text>
                <View className="flex-row justify-between">
                  <View className="flex-row items-center">
                    <Ruler size={20} color={Colours.textPrimary} />
                    <Text className="ml-2 text-sm font-pmedium text-textSecondary">
                      {ride.routeToPickup?.distance}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Clock size={20} color={Colours.textPrimary} />
                    <Text className="ml-2 text-sm font-pmedium text-textSecondary">
                      {ride.routeToPickup?.duration}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Trip Details */}
          <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
            <Text className="text-lg font-pbold text-textSecondary mb-4">
              Trip Details
            </Text>
            
            <View className="space-y-4">
              <View className="flex-row justify-between items-center">
                <View className="flex-row items-center">
                  <Ruler size={20} color={Colours.textPrimary} />
                  <Text className="ml-2 text-sm font-pmedium text-textTertiary">
                    Trip Distance
                  </Text>
                </View>
                <Text className="text-base font-pbold text-textSecondary">
                  {ride.distance}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <View className="flex-row items-center">
                  <Clock size={20} color={Colours.textPrimary} />
                  <Text className="ml-2 text-sm font-pmedium text-textTertiary">
                    Trip Duration
                  </Text>
                </View>
                <Text className="text-base font-pbold text-textSecondary">
                  {ride.duration}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center">
                <View className="flex-row items-center">
                  <Banknote size={20} color={Colours.textPrimary} />
                  <Text className="ml-2 text-sm font-pmedium text-textTertiary">
                    Total Earning
                  </Text>
                </View>
                <Text className="text-base font-pbold text-textSecondary">
                  ₹{ride.estimatedEarning.total}
                </Text>
              </View>
            </View>
          </View>

          {/* Fare Breakdown */}
          <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
            <Text className="text-lg font-pbold text-textSecondary mb-4">
              Fare Breakdown
            </Text>
            
            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Text className="text-sm font-pregular text-textTertiary">
                  Base fare
                </Text>
                <Text className="text-sm font-pmedium text-textSecondary">
                  ₹{ride.estimatedEarning.base}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm font-pregular text-textTertiary">
                  Distance fare
                </Text>
                <Text className="text-sm font-pmedium text-textSecondary">
                  ₹{ride.estimatedEarning.distance}
                </Text>
              </View>
              <View className="border-t border-gray-200 pt-3 mt-3">
                <View className="flex-row justify-between">
                  <Text className="text-base font-pbold text-textSecondary">
                    Total
                  </Text>
                  <Text className="text-base font-pbold text-textSecondary">
                    ₹{ride.estimatedEarning.total}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-col gap-4 mb-6">
            {/* Start/Complete Ride Button based on status */}
            {rideStatus === "accepted" ? (
              <TouchableOpacity
                onPress={() => setShowOTPInput(true)}
                className="bg-green-600 py-4 px-6 rounded-2xl"
                style={{
                  shadowColor: "#059669",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <View className="flex-row items-center justify-center">
                  <Play size={24} color="white" />
                  <Text className="text-white text-lg font-pbold ml-3">
                    Start Ride
                  </Text>
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleCompleteRide}
                disabled={isCompletingRide}
                className="bg-blue-600 py-4 px-6 rounded-2xl"
                style={{
                  shadowColor: "#2563eb",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                }}
              >
                <View className="flex-row items-center justify-center">
                  {isCompletingRide ? (
                    <View className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle size={24} color="white" />
                  )}
                  <Text className="text-white text-lg font-pbold ml-3">
                    {isCompletingRide ? "Completing..." : "Complete Ride"}
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {/* Navigation Button */}
            <TouchableOpacity
              onPress={() => onOpenNavigation(ride.id)}
              className="bg-primary py-4 px-6 rounded-2xl"
              style={{
                shadowColor: Colours.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <View className="flex-row items-center justify-center">
                <Navigation size={24} color="white" />
                <Text className="text-white text-lg font-pbold ml-3">
                  {rideStatus === "accepted" ? "Navigate to Pickup" : "Navigate to Dropoff"}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Early End Modal */}
      <EarlyEndModal
        visible={showEarlyEndModal}
        onConfirm={() => {
          setShowEarlyEndModal(false)
          setShowEarlyEndOTP(true)
        }}
        onCancel={() => setShowEarlyEndModal(false)}
      />
    </>

  )
}

export default AcceptedRideView 