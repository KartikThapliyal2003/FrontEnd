import { Colours } from "@/constants/colours"
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet"
import React, { useCallback, useMemo, useRef, useState } from "react"
import { Text, View } from "react-native"
import LocationInput from "./LocationInput"
import PlaceItem from "./PlaceItem"

// Define types for our data
type RecentPlace = {
  id: string
  name: string
  address: string
  icon: React.ComponentProps<
    typeof import("@expo/vector-icons").Ionicons
  >["name"]
}

type LocationBottomSheetProps = {
  pickup: string
  destination: string
  setPickup: (text: string) => void
  setDestination: (text: string) => void
  isLoading: boolean
  recentSearches: RecentPlace[]
}

const LocationBottomSheet = ({
  pickup,
  destination,
  setPickup,
  setDestination,
  isLoading,
  recentSearches,
}: LocationBottomSheetProps) => {
  // Set up bottom sheet
  const bottomSheetRef = useRef<BottomSheet>(null)
  const snapPoints = useMemo(() => ["30%", "70%"], [])

  // Handle sheet changes
  const handleSheetChanges = useCallback((index: number) => {}, [])

  // Local state for focus management
  const [isPickupFocused, setIsPickupFocused] = useState(false)
  const [isDestinationFocused, setIsDestinationFocused] = useState(false)

  // Function to render the suggestions section based on which input is focused
  const renderSuggestions = () => {
    if (!isPickupFocused && !isDestinationFocused) {
      // No input focused, show recent places section
      return (
        <View className="mt-2.5">
          <Text className="text-primary font-semibold text-base mb-3">
            Recent Places
          </Text>
          {recentSearches.map((place) => (
            <PlaceItem
              key={place.id}
              id={place.id}
              name={place.name}
              address={place.address}
              icon={place.icon}
              onPress={() => setDestination(place.address)}
            />
          ))}
        </View>
      )
    } else {
      // Show suggestions as autocomplete
      const placeholder = isPickupFocused ? "pickup" : "destination"
      const currentValue = isPickupFocused ? pickup : destination
      const setValue = isPickupFocused ? setPickup : setDestination

      // Filter suggestions based on current input value
      const filteredSuggestions =
        currentValue.length > 0
          ? recentSearches.filter(
              (place) =>
                place.name.toLowerCase().includes(currentValue.toLowerCase()) ||
                place.address.toLowerCase().includes(currentValue.toLowerCase())
            )
          : recentSearches

      return (
        <View className="mt-2.5">
          {/* Suggestions/Autocomplete list */}
          {filteredSuggestions.map((place) => (
            <PlaceItem
              key={place.id}
              id={place.id}
              name={place.name}
              address={place.address}
              icon={place.icon}
              onPress={() => setValue(place.address)}
            />
          ))}

          {filteredSuggestions.length === 0 && currentValue.length > 0 && (
            <Text className="text-textSecondary font-pregular py-3 text-center">
              No matching places found
            </Text>
          )}
        </View>
      )
    }
  }

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      onChange={handleSheetChanges}
      handleIndicatorStyle={{ backgroundColor: Colours.tertiary, width: 40 }}
      backgroundStyle={{
        backgroundColor: Colours.backgroundColor,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
      }}
      style={{ zIndex: 999 }}
      enablePanDownToClose={false}
    >
      <BottomSheetView className="flex-1 p-4">
        {/* Pickup Location Input */}
        <LocationInput
          placeholder="Pickup location"
          value={pickup}
          onChangeText={setPickup}
          onFocus={() => {
            setIsPickupFocused(true)
            setIsDestinationFocused(false)
            bottomSheetRef.current?.snapToIndex(1)
          }}
          onBlur={() => setIsPickupFocused(false)}
          isOrigin={true}
          isLoading={isLoading}
        />

        {/* Destination Input */}
        <LocationInput
          placeholder="Where to?"
          value={destination}
          onChangeText={setDestination}
          onFocus={() => {
            setIsDestinationFocused(true)
            setIsPickupFocused(false)
            bottomSheetRef.current?.snapToIndex(1)
          }}
          onBlur={() => setIsDestinationFocused(false)}
        />

        {/* Suggestions/Recent Places Section */}
        {renderSuggestions()}
      </BottomSheetView>
    </BottomSheet>
  )
}

export default LocationBottomSheet
