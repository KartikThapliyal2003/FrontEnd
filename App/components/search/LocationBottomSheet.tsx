import { Colours } from "@/constants/colours"
import { getPlaceSuggestions } from "@/lib/mapFunctions"
import { Ionicons } from "@expo/vector-icons"
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ActivityIndicator,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"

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
  recentSearches?: RecentPlace[]
  onMyLocationPress: () => void
  onLocationSelected: (location: string, type: "pickup" | "destination") => void
}

type PlaceSuggestion = {
  place_id: string
  description: string
  structured_formatting: {
    main_text: string
    secondary_text: string
  }
}

const CustomHandle = ({
  onMyLocationPress,
}: {
  onMyLocationPress: () => void
}) => {
  return (
    <View className="relative w-full">
      {/* Default Handle Indicator */}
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
        <Ionicons name="locate" size={24} color={Colours.primary} />
      </TouchableOpacity>
    </View>
  )
}

const LocationBottomSheet = ({
  pickup,
  destination,
  setPickup,
  setDestination,
  isLoading,
  onMyLocationPress,
  onLocationSelected,
}: LocationBottomSheetProps) => {
  const bottomSheetRef = useRef<BottomSheet>(null)
  const snapPoints = useMemo(() => ["30%", "70%"], []) // Minimized and expanded states
  const [currentSnapIndex, setCurrentSnapIndex] = useState(0)

  const [isPickupFocused, setIsPickupFocused] = useState(false)
  const [isDestinationFocused, setIsDestinationFocused] = useState(false)
  const [pickupSuggestions, setPickupSuggestions] = useState<PlaceSuggestion[]>(
    []
  )
  const [destinationSuggestions, setDestinationSuggestions] = useState<
    PlaceSuggestion[]
  >([])
  const [tempPickup, setTempPickup] = useState(pickup)
  const [tempDestination, setTempDestination] = useState(destination)

  // Callback when bottom sheet position changes
  const handleSheetChange = useCallback((index: number) => {
    setCurrentSnapIndex(index)
    if (index === 0) {
      // Sheet is minimized
      Keyboard.dismiss()
      setIsPickupFocused(false)
      setIsDestinationFocused(false)
    }
  }, [])

  // Callback when an input field gains focus
  const handleInputFocus = useCallback(
    (inputType: "pickup" | "destination") => {
      if (inputType === "pickup") {
        setIsPickupFocused(true)
        setIsDestinationFocused(false)
      } else {
        setIsDestinationFocused(true)
        setIsPickupFocused(false)
      }
      bottomSheetRef.current?.snapToIndex(1) // Expand sheet
    },
    []
  )

  // Callback when an input field loses focus
  const handleInputBlur = useCallback(
    (inputType: "pickup" | "destination") => {
      // Only change focus state if the sheet is minimized by dragging
      // If it's minimized due to selection, the focus state is handled there.
      if (currentSnapIndex === 0) {
        if (inputType === "pickup") {
          setIsPickupFocused(false)
        } else {
          setIsDestinationFocused(false)
        }
      }
    },
    [currentSnapIndex]
  )

  // Function to fetch place suggestions
  const fetchPlaceSuggestions = async (
    input: string,
    setResults: (results: PlaceSuggestion[]) => void
  ) => {
    if (!input.trim()) {
      setResults([])
      return
    }
    try {
      const predictions = await getPlaceSuggestions(input)
      if (predictions) {
        const filteredResults = predictions.filter(
          (prediction: any) =>
            !prediction.types?.includes("administrative_area_level_1") &&
            !prediction.types?.includes("country")
        )
        setResults(filteredResults)
      } else {
        setResults([])
      }
    } catch (error) {
      if (error) {
        console.error("Error fetching suggestions:", error)
      }
      setResults([])
    }
  }

  // Debounce hook
  const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value)
    useEffect(() => {
      if (!value.trim()) {
        setDebouncedValue("") // Clear immediately if input is empty
        return
      }
      const handler = setTimeout(() => {
        setDebouncedValue(value)
      }, delay)
      return () => {
        clearTimeout(handler)
      }
    }, [value, delay])
    return debouncedValue
  }

  const debouncedPickup = useDebounce(tempPickup, 500)
  const debouncedDestination = useDebounce(tempDestination, 500)

  // Fetch suggestions for pickup input
  useEffect(() => {
    if (isPickupFocused && debouncedPickup.trim()) {
      fetchPlaceSuggestions(debouncedPickup, setPickupSuggestions)
    } else {
      setPickupSuggestions([])
    }
  }, [debouncedPickup, isPickupFocused])

  // Fetch suggestions for destination input
  useEffect(() => {
    if (isDestinationFocused && debouncedDestination.trim()) {
      fetchPlaceSuggestions(debouncedDestination, setDestinationSuggestions)
    } else {
      setDestinationSuggestions([])
    }
  }, [debouncedDestination, isDestinationFocused])

  // Sync temp inputs with props
  useEffect(() => {
    setTempPickup(pickup)
  }, [pickup])

  useEffect(() => {
    setTempDestination(destination)
  }, [destination])

  // Handle selection of a place suggestion
  const handleLocationSelect = (
    suggestion: PlaceSuggestion,
    type: "pickup" | "destination"
  ) => {
    Keyboard.dismiss() // Dismiss keyboard first
    if (type === "pickup") {
      setTempPickup(suggestion.description)
      setPickup(suggestion.description) // Update actual pickup value
      onLocationSelected(suggestion.description, "pickup")
      setPickupSuggestions([])
      setIsPickupFocused(false)
      // Optionally, you might want to focus on destination or minimize sheet here
    } else {
      setTempDestination(suggestion.description)
      setDestination(suggestion.description) // Update actual destination value
      onLocationSelected(suggestion.description, "destination")
      setDestinationSuggestions([])
      setIsDestinationFocused(false)
      bottomSheetRef.current?.snapToIndex(0) // Minimize sheet after destination select
    }
  }

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={0} // Start minimized
      snapPoints={snapPoints}
      onChange={handleSheetChange} // Hook into sheet changes
      handleComponent={() => (
        <CustomHandle onMyLocationPress={onMyLocationPress} />
      )}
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
        <View className="flex-row items-center mb-4">
          <View className="w-6 h-10 items-center justify-center mr-2">
            <View className="w-3 h-3 rounded-full bg-green-500" />
          </View>
          <View className="flex-1">
            <TextInput
              className="h-14 bg-inputBg rounded-xl px-4 font-pregular text-textSecondary text-base"
              placeholder="Pickup location"
              placeholderTextColor={Colours.placeholder}
              value={tempPickup}
              onChangeText={setTempPickup}
              onFocus={() => handleInputFocus("pickup")}
              onBlur={() => handleInputBlur("pickup")}
            />
            {isLoading && (
              <View className="absolute right-3 top-[17px]">
                <ActivityIndicator size="small" color={Colours.secondary} />
              </View>
            )}
          </View>
        </View>

        {/* Destination Input */}
        <View className="flex-row items-center mb-4">
          <View className="w-6 h-10 items-center justify-center mr-2">
            <View className="w-3 h-3 rounded-full bg-red-500" />
          </View>
          <View className="flex-1">
            <TextInput
              className="h-14 bg-inputBg rounded-xl px-4 font-pregular text-textSecondary text-base"
              placeholder="Where to?"
              placeholderTextColor={Colours.placeholder}
              value={tempDestination}
              onChangeText={setTempDestination}
              onFocus={() => handleInputFocus("destination")}
              onBlur={() => handleInputBlur("destination")}
            />
          </View>
        </View>

        {/* Suggestions List - only shown when sheet is expanded and corresponding input is focused */}
        {currentSnapIndex === 1 && (
          <View className="flex-1">
            {isPickupFocused && pickupSuggestions.length > 0 && (
              <View className="bg-cardBg rounded-xl shadow-lg">
                {pickupSuggestions.map((suggestion: PlaceSuggestion) => (
                  <TouchableOpacity
                    key={suggestion.place_id}
                    className="p-4 border-b border-gray-200"
                    onPress={() => handleLocationSelect(suggestion, "pickup")}
                  >
                    <Text className="text-textSecondary font-pregular">
                      {suggestion.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {isDestinationFocused && destinationSuggestions.length > 0 && (
              <View className="bg-cardBg rounded-xl shadow-lg mt-2">
                {destinationSuggestions.map((suggestion: PlaceSuggestion) => (
                  <TouchableOpacity
                    key={suggestion.place_id}
                    className="p-4 border-b border-gray-200"
                    onPress={() =>
                      handleLocationSelect(suggestion, "destination")
                    }
                  >
                    <Text className="text-textSecondary font-pregular">
                      {suggestion.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}
      </BottomSheetView>
    </BottomSheet>
  )
}

export default LocationBottomSheet
