import { Colours } from "@/constants/colours"
import BottomSheet, {
  BottomSheetView,
  BottomSheetFlatList,
} from "@gorhom/bottom-sheet"
import React, { useCallback, useMemo } from "react"
import { Text, TouchableOpacity, View, ActivityIndicator } from "react-native"
import type { NearbyRide } from "@/types/ride-types"
import {
  Banknote,
  Car,
  Clock,
  Locate,
  Ruler,
  Star,
  User,
  Navigation,
} from "lucide-react-native"
import EmptyState from "../ui/EmptyState"

type DriverBottomSheetProps = {
  onMyLocationPress: () => void
  bottomSheetRef: React.RefObject<BottomSheet | null>
  nearbyRides?: NearbyRide[]
  onAcceptRide?: (rideId: string) => void
  selectedRideId?: string | null
  onRideSelect?: (rideId: string) => void
  isLoading?: boolean
  acceptedRides?: Set<string>
  onOpenNavigation?: (rideId: string) => void
  currentAcceptedRide?: NearbyRide | null
}

const CustomHandle = ({
  onMyLocationPress,
}: {
  onMyLocationPress: () => void
}) => {
  return (
    <View className="relative w-full">
      {/* Handle Indicator */}
      <View className="self-center w-10 h-1 rounded-full bg-tertiary mt-2 mb-5" />

      {/* Location Button */}
      <TouchableOpacity
        className="absolute -top-16 right-4 bg-cardBg w-12 h-12 rounded-full justify-center items-center shadow-lg border border-cardBorder"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 5,
        }}
        onPress={onMyLocationPress}
      >
        <Locate size={24} color={Colours.primary} />
      </TouchableOpacity>
    </View>
  )
}

const RideCard = ({
  ride,
  onAccept,
  isSelected,
  onSelect,
  isAccepted,
  onOpenNavigation,
}: {
  ride: NearbyRide
  onAccept: (id: string) => void
  isSelected: boolean
  onSelect: () => void
  isAccepted?: boolean
  onOpenNavigation?: (rideId: string) => void
}) => {
  return (
    <View
      className={`bg-cardBg p-4 rounded-xl mb-4 border-2 ${
        isSelected ? "border-primary" : "border-transparent"
      }`}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      {/* Make only the card content touchable, not the whole card */}
      <TouchableOpacity
        onPress={onSelect}
        activeOpacity={1} // This prevents opacity effect
        className="w-full"
      >
        {/* Header Section with Enhanced Design */}
        <View className="flex-row justify-between items-start mb-4">
          <View className="flex-1 flex-row items-center">
            <View className="w-12 h-12 bg-primary/10 rounded-full items-center justify-center">
              <User size={24} color={Colours.primary} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-pbold text-lg text-textSecondary">
                {ride.rider.name}
              </Text>
              <View className="flex-row items-center">
                <View className="flex-row items-center bg-yellow-50 px-2 py-1 rounded-full">
                  <Star fill="#ca8a04" size={14} color="#FFB800" />
                  <Text className="text-xs font-pmedium text-yellow-600 ml-1">
                    {ride.rider.rating}
                  </Text>
                </View>
                <Text className="text-xs font-pregular text-textTertiary ml-2">
                  {ride.rider.totalRides} rides
                </Text>
              </View>
            </View>
          </View>
          {isAccepted ? (
            <TouchableOpacity
              onPress={() => onOpenNavigation?.(ride.id)}
              className="bg-green-600 px-6 py-3 rounded-xl"
              style={{
                shadowColor: "#059669",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <View className="flex-row items-center">
                <Navigation size={16} color="white" />
                <Text className="text-white font-pbold ml-2">Navigation</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => onAccept(ride.id)}
              className="bg-primary px-6 py-3 rounded-xl"
              style={{
                shadowColor: Colours.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <Text className="text-white font-pbold">Accept</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Route Details with Enhanced Visual Hierarchy */}
        <View className="bg-gray-50 p-4 rounded-xl mb-4">
          <View className="space-y-4">
            <View className="flex-row items-center">
              <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center">
                <View className="w-3 h-3 rounded-full bg-green-500" />
              </View>
              <Text
                className="flex-1 text-sm font-pmedium text-textSecondary ml-3"
                numberOfLines={1}
              >
                {ride.pickupAddress}
              </Text>
            </View>
            <View className="flex-row items-center">
              <View className="w-8 h-8 bg-red-100 rounded-full items-center justify-center">
                <View className="w-3 h-3 rounded-full bg-red-500" />
              </View>
              <Text
                className="flex-1 text-sm font-pmedium text-textSecondary ml-3"
                numberOfLines={1}
              >
                {ride.dropoffAddress}
              </Text>
            </View>
          </View>
        </View>

        {/* Route to Pickup Information - Only show when ride is selected */}
        {isSelected && ride.routeToPickup && (
          <View className="bg-blue-50 p-4 rounded-xl mb-4 border border-blue-200">
            <Text className="text-sm font-pmedium text-blue-800 mb-2">
              Route to Pickup
            </Text>
            <View className="flex-row justify-between items-center">
              <View className="flex-col gap-1 items-center flex-1 p-3 bg-white rounded-xl mr-2">
                <Ruler size={20} color={Colours.textPrimary} />
                <Text className="text-xs font-pmedium text-textPrimary">
                  Distance
                </Text>
                <Text className="font-pbold text-blue-800">
                  {ride.routeToPickup.distance}
                </Text>
              </View>
              <View className="flex-col gap-1 items-center flex-1 p-3 bg-white rounded-xl">
                <Clock size={20} color={Colours.textPrimary} />
                <Text className="text-xs font-pmedium text-textPrimary">
                  Duration
                </Text>
                <Text className="font-pbold text-blue-800">
                  {ride.routeToPickup.duration}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Trip Metrics with Enhanced Visual Design */}
        <View className="flex-row justify-between items-center">
          <View className="flex-col gap-1 items-center flex-1 p-3 bg-gray-50 rounded-xl mr-2">
            <Ruler size={20} color={Colours.textPrimary} />
            <Text className="text-xs font-pmedium text-textPrimary">
              Trip Distance
            </Text>
            <Text className="font-pbold text-textSecondary">
              {ride.distance}
            </Text>
          </View>
          <View className="flex-col gap-1 items-center flex-1 p-3 bg-gray-50 rounded-xl mr-2">
            <Clock size={20} color={Colours.textPrimary} />
            <Text className="text-xs font-pmedium text-textPrimary">
              Trip Duration
            </Text>
            <Text className="font-pbold text-textSecondary">
              {ride.duration}
            </Text>
          </View>
          <View className="flex-col gap-1 items-center flex-1 p-3 bg-gray-50 rounded-xl">
            <Banknote size={20} color={Colours.textPrimary} />
            <Text className="text-xs font-pmedium text-textPrimary">
              Earning
            </Text>
            <Text className="font-pbold text-textSecondary">
              ₹{ride.estimatedEarning.total}
            </Text>
          </View>
        </View>

        {/* Fare Breakdown with Enhanced Design */}
        <View className="mt-4 pt-4 border-t border-gray-100">
          <Text className="text-sm font-pmedium text-textSecondary mb-2">
            Fare breakdown
          </Text>
          <View className="space-y-2">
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
          </View>
        </View>
      </TouchableOpacity>
    </View>
  )
}

const DriverBottomSheet = ({
  onMyLocationPress,
  bottomSheetRef,
  nearbyRides = [],
  onAcceptRide = () => {},
  selectedRideId,
  onRideSelect = () => {},
  isLoading = false,
  acceptedRides = new Set(),
  onOpenNavigation = () => {},
  currentAcceptedRide = null,
}: DriverBottomSheetProps) => {
  const snapPoints = useMemo(() => ["15%", "75%"], [])

  const renderRide = useCallback(
    ({ item }: { item: NearbyRide }) => (
      <RideCard
        ride={item}
        onAccept={onAcceptRide}
        isSelected={selectedRideId === item.id}
        onSelect={() => onRideSelect(item.id)}
        isAccepted={acceptedRides.has(item.id)}
        onOpenNavigation={onOpenNavigation}
      />
    ),
    [onAcceptRide, selectedRideId, onRideSelect, acceptedRides, onOpenNavigation]
  )

  return (
    <BottomSheet
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      handleComponent={() => (
        <CustomHandle onMyLocationPress={onMyLocationPress} />
      )}
      enablePanDownToClose={false}
      backgroundStyle={{
        backgroundColor: Colours.backgroundColor,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
      }}
    >
      <BottomSheetView className="flex-1 px-4">
        {currentAcceptedRide ? (
          // Show accepted ride details
          <View className="flex-1">
            <Text className="text-lg font-pbold text-textSecondary mb-4">
              Accepted Ride
            </Text>
            <RideCard
              ride={currentAcceptedRide}
              onAccept={() => {}} // No-op since already accepted
              isSelected={false}
              onSelect={() => {}}
              isAccepted={true}
              onOpenNavigation={onOpenNavigation}
            />
          </View>
        ) : (
          // Show nearby rides
          <>
            <Text className="text-lg font-pbold text-textSecondary mb-4">
              Nearby Rides
            </Text>
            {isLoading ? (
              <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color={Colours.primary} />
                <Text className="mt-4 text-textSecondary font-pmedium">
                  Finding nearby rides...
                </Text>
              </View>
            ) : nearbyRides.length === 0 ? (
              <EmptyState
                icon={Car}
                title="No nearby rides"
                description="There are no ride requests in your area at the moment"
              />
            ) : (
              <BottomSheetFlatList
                data={nearbyRides}
                renderItem={renderRide}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              />
            )}
          </>
        )}
      </BottomSheetView>
    </BottomSheet>
  )
}

export default DriverBottomSheet
