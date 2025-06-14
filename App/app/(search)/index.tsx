import {
    BackButton,
    LocationBottomSheet,
    MapComponent,
} from "@/components/search"
import RideOptions from "@/components/search/RideOptions"
import {
    decodePolyline,
    getCoordinatesFromAddress,
    getRouteDetails,
} from "@/lib/mapFunctions"
import { supabase } from "@/lib/supabase"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import * as Location from "expo-location"
import { useRouter } from "expo-router"
import React, { useEffect, useState } from "react"
import { Alert, Dimensions, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

// Define types for our data
type RecentPlace = {
  id: string
  name: string
  address: string
  icon: React.ComponentProps<
    typeof import("@expo/vector-icons").Ionicons
  >["name"]
}

type Coordinates = {
  latitude: number
  longitude: number
}

import type { RideOption } from "@/types/ride-types"

// Mock ride options data
const rideOptions: RideOption[] = [
  {
    id: "bike-lite",
    name: "Bike Lite",
    image: require("@/assets/images/search/bike-lite.png"),
    price: 49,
    duration: "18 mins",
    distance: "-- km",
    capacity: 1,
  },
  {
    id: "bike",
    name: "Bike",
    image: require("@/assets/images/search/bike.png"),
    price: 69,
    duration: "18 mins",
    distance: "-- km",
    capacity: 1,
  },
  {
    id: "auto",
    name: "Auto",
    image: require("@/assets/images/search/auto.png"),
    price: 99,
    duration: "20 mins",
    distance: "-- km",
    capacity: 3,
  },
  {
    id: "economy",
    name: "Cab Economy",
    image: require("@/assets/images/search/cab-economy.png"),
    price: 149,
    duration: "22 mins",
    distance: "-- km",
    capacity: 4,
  },
  {
    id: "premium",
    name: "Cab Premium",
    image: require("@/assets/images/search/cab-premium.png"),
    price: 249,
    duration: "22 mins",
    distance: "-- km",
    capacity: 4,
  },
  {
    id: "xl",
    name: "Cab XL",
    image: require("@/assets/images/search/cab-xl.png"),
    price: 349,
    duration: "25 mins",
    distance: "-- km",
    capacity: 6,
  },
]

// Mock history data
const recentSearches: RecentPlace[] = [
  { id: "1", name: "Home", address: "123 Home Street", icon: "home-outline" },
  {
    id: "2",
    name: "Work",
    address: "456 Office Avenue",
    icon: "briefcase-outline",
  },
  {
    id: "3",
    name: "Mall",
    address: "789 Shopping Center",
    icon: "cart-outline",
  },
  {
    id: "4",
    name: "Airport",
    address: "International Airport Terminal",
    icon: "airplane-outline",
  },
  {
    id: "5",
    name: "Restaurant",
    address: "123 Dining Street",
    icon: "restaurant-outline",
  },
]

export default function SearchScreen() {
  const router = useRouter()

  // Initial region for the map - will be updated with user location
  const [region, setRegion] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  })

  // Location states
  const [pickup, setPickup] = useState("")
  const [destination, setDestination] = useState("")
  const [pickupCoords, setPickupCoords] = useState<Coordinates | null>(null)
  const [destinationCoords, setDestinationCoords] =
    useState<Coordinates | null>(null)
  const [routeCoordinates, setRouteCoordinates] = useState<Coordinates[]>([])
  const [locationPermissionGranted, setLocationPermissionGranted] =
    useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedRideOption, setSelectedRideOption] = useState("economy")
  const [showRideOptions, setShowRideOptions] = useState(false)
  const [rideOptionsSheetHeight, setRideOptionsSheetHeight] = useState(0)

  // Add state to track bottom sheet position
  const [bottomSheetPosition, setBottomSheetPosition] = useState(0)
  const windowHeight = Dimensions.get("window").height

  // Add state for dynamic ride options
  const [rideOptions, setRideOptions] = useState<RideOption[]>([
    {
      id: "bike-lite",
      name: "Bike Lite",
      image: require("@/assets/images/search/bike-lite.png"),
      price: 49,
      duration: "-- mins",
      distance: "--",
      capacity: 1,
      fareBreakdown: {
        baseFare: 30,
        distanceFare: 19,
        minimumFare: 49,
      },
    },
    {
      id: "bike",
      name: "Bike",
      image: require("@/assets/images/search/bike.png"),
      price: 69,
      duration: "-- mins",
      distance: "--",
      capacity: 1,
      fareBreakdown: {
        baseFare: 40,
        distanceFare: 29,
        minimumFare: 69,
      },
    },
    {
      id: "auto",
      name: "Auto",
      image: require("@/assets/images/search/auto.png"),
      price: 99,
      duration: "-- mins",
      distance: "--",
      capacity: 3,
      fareBreakdown: {
        baseFare: 50,
        distanceFare: 49,
        minimumFare: 99,
      },
    },
    {
      id: "economy",
      name: "Economy",
      image: require("@/assets/images/search/cab-economy.png"),
      price: 149,
      duration: "-- mins",
      distance: "--",
      capacity: 4,
      fareBreakdown: {
        baseFare: 60,
        distanceFare: 89,
        minimumFare: 149,
      },
    },
    {
      id: "premium",
      name: "Premium",
      image: require("@/assets/images/search/cab-premium.png"),
      price: 249,
      duration: "-- mins",
      distance: "--",
      capacity: 4,
      fareBreakdown: {
        baseFare: 80,
        distanceFare: 169,
        minimumFare: 249,
      },
    },
    {
      id: "xl",
      name: "XL",
      image: require("@/assets/images/search/cab-xl.png"),
      price: 349,
      duration: "-- mins",
      distance: "--",
      capacity: 6,
      fareBreakdown: {
        baseFare: 100,
        distanceFare: 249,
        minimumFare: 349,
      },
    },
  ])

  const [showLocationPicker, setShowLocationPicker] = useState(true)

  // Handle bottom sheet position changes
  const handleSheetChanges = (index: number) => {
    // Convert snap point index to actual position
    // index 0 = 30%, index 1 = 70%
    const position = index === 0 ? 0.3 : 0.7
    setBottomSheetPosition(position)
  }

  // Function to get coordinates from address using our backend
  const getLocationCoords = async (address: string) => {
    try {
      return await getCoordinatesFromAddress(address)
    } catch (error) {
      console.error("Error getting coordinates:", error)
      return null
    }
  }

  // Function to get route between two points using our backend
  const getRoute = async (origin: Coordinates, destination: Coordinates) => {
    try {
      const data = await getRouteDetails(origin, destination)
      if (data) {
        const decodedPoints = decodePolyline(data.polyline)
        setRouteCoordinates(decodedPoints)
        setShowRideOptions(true)

        // Update ride durations and distances based on the actual route
        const duration = data.duration.text
        const distance = data.distance.text

        // Map the backend fare IDs to our ride option IDs
        const fareMapping = {
          bike_lite: "bike-lite",
          bike: "bike",
          auto: "auto",
          cab_economy: "economy",
          cab_premium: "premium",
          cab_xl: "xl",
        }

        const updatedOptions = rideOptions.map((option) => {
          // Get the corresponding backend fare ID
          const backendFareId = Object.entries(fareMapping).find(
            ([_, val]) => val === option.id
          )?.[0]
          const fare = backendFareId ? data.fares[backendFareId] : null

          return {
            ...option,
            duration: duration,
            distance: distance,
            price: fare ? Math.ceil(fare.estimated_fare) : option.price, // Round up to nearest integer
            fareBreakdown: fare
              ? {
                  baseFare: fare.fare_breakdown.base_fare,
                  distanceFare: fare.fare_breakdown.distance_fare,
                  minimumFare: fare.fare_breakdown.minimum_fare,
                }
              : null,
          }
        })

        setRideOptions(updatedOptions)
      }
    } catch (error) {
      console.error("Error getting route:", error)
    }
  }

  // Handle back button in ride options
  const handleRideOptionsBack = async () => {
    setShowRideOptions(false)
    setShowLocationPicker(true)
    // Clear destination and route when going back
    setDestination("")
    setDestinationCoords(null)
    setRouteCoordinates([])

    // Focus map on current location
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      })
      const { latitude, longitude } = location.coords

      // Update the map region to focus on current location
      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      })
    } catch (error) {
      console.error("Error getting location:", error)
    }
  }

  // Handle location selection
  const handleLocationSelected = async (
    location: string,
    type: "pickup" | "destination"
  ) => {
    const coords = await getLocationCoords(location)
    if (coords) {
      if (type === "pickup") {
        setPickupCoords(coords)
      } else {
        setDestinationCoords(coords)
        setShowLocationPicker(false)
      }
    }
  }

  // Function to get the user's current location
  const getCurrentLocation = async () => {
    try {
      if (!locationPermissionGranted) {
        const { status } = await Location.requestForegroundPermissionsAsync()
        if (status !== "granted") {
          Alert.alert(
            "Permission Denied",
            "Please allow location access to use this feature."
          )
          return
        }
        setLocationPermissionGranted(true)
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      })

      const { latitude, longitude } = location.coords

      // Update the map region
      const newRegion = {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
      setRegion(newRegion)

      // Only set pickup coordinates if we're in pickup mode
      if (!destinationCoords) {
        setPickupCoords({ latitude, longitude })
      }

      // Get the address for the current location
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      })

      if (addresses && addresses.length > 0) {
        const address = addresses[0]
        const formattedAddress = [
          address.name,
          address.street,
          address.district,
          address.city,
          address.region,
          address.postalCode,
        ]
          .filter(Boolean)
          .join(", ")

        setPickup(formattedAddress)
        return formattedAddress
      }
    } catch (error) {
      console.error("Error getting current location:", error)
      Alert.alert(
        "Location Error",
        "Unable to get your current location. Please try again."
      )
    }
    return ""
  }

  // Request location permission and get user's current location on initial load
  useEffect(() => {
    ;(async () => {
      try {
        setIsLoading(true)
        await getCurrentLocation()
      } catch (error) {
        console.error("Error getting location:", error)
        Alert.alert(
          "Location Error",
          "Unable to get your current location. Please try again."
        )
      } finally {
        setIsLoading(false)
      }
    })()
  }, [])

  // Effect to get route when both coordinates are available
  useEffect(() => {
    if (pickupCoords && destinationCoords) {
      getRoute(pickupCoords, destinationCoords)
    } else {
      // Clear route and hide ride options when coordinates are not available
      setRouteCoordinates([])
      setShowRideOptions(false)
    }
  }, [pickupCoords, destinationCoords])

  const handleBookRide = async () => {
    try {
      // Get the selected ride option
      const selectedRide = rideOptions.find(
        (option) => option.id === selectedRideOption
      )

      if (!selectedRide) {
        showErrorToast("Selection Error", "Please select a ride option")
        return
      }

      // Map our ride IDs to backend vehicle types
      const vehicleTypeMapping = {
        "bike-lite": "bike_lite",
        bike: "bike",
        auto: "auto",
        economy: "cab_economy",
        premium: "cab_premium",
        xl: "cab_xl",
      }

      const vehicleType =
        vehicleTypeMapping[
          selectedRideOption as keyof typeof vehicleTypeMapping
        ]

      // Book the ride
      const { data: ride, error } = await supabase
        .from("rides")
        .insert({
          pickup_location: `(${pickupCoords?.latitude},${pickupCoords?.longitude})`,
          dropoff_location: `(${destinationCoords?.latitude},${destinationCoords?.longitude})`,
          pickup_address: pickup,
          dropoff_address: destination,
          request_time: new Date().toISOString(),
          status: "requested",
          base_fare: selectedRide.fareBreakdown?.baseFare || 0,
          distance_fare: selectedRide.fareBreakdown?.distanceFare || 0,
          total_fare: selectedRide.price,
          distance: parseFloat(selectedRide.distance),
        })
        .select()
        .single()

      if (error) {
        console.error("Error booking ride:", error)
        showErrorToast("Booking Error", "Could not book ride. Please try again.")
        return
      }

      showSuccessToast("Ride Requested", "Looking for drivers near you")

      // Navigate to booking screen
      router.push({
        pathname: "/(search)/booking",
        params: {
          rideId: ride.ride_id,
          pickupLat: pickupCoords?.latitude,
          pickupLng: pickupCoords?.longitude,
          destLat: destinationCoords?.latitude,
          destLng: destinationCoords?.longitude,
          pickupAddress: pickup,
          dropoffAddress: destination,
          vehicleType: selectedRideOption,
        },
      })
    } catch (error) {
      console.error("Error booking ride:", error)
      showErrorToast("Booking Error", "Could not book ride. Please try again.")
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View style={{ flex: 1, position: "relative" }}>
        <MapComponent
          region={region}
          pickupCoords={
            showRideOptions && pickupCoords ? pickupCoords : undefined
          }
          destinationCoords={
            showRideOptions && destinationCoords ? destinationCoords : undefined
          }
          routeCoordinates={routeCoordinates}
          bottomSheetHeight={rideOptionsSheetHeight}
        />

        <BackButton />

        {showLocationPicker && (
          <LocationBottomSheet
            pickup={pickup}
            destination={destination}
            setPickup={setPickup}
            setDestination={setDestination}
            isLoading={isLoading}
            recentSearches={recentSearches}
            onMyLocationPress={getCurrentLocation}
            onLocationSelected={handleLocationSelected}
          />
        )}

        {showRideOptions && (
          <View
            className="absolute bottom-0 left-0 right-0"
            onLayout={(event) => {
              const { height } = event.nativeEvent.layout
              setRideOptionsSheetHeight(height)
            }}
          >
            <RideOptions
              options={rideOptions}
              selectedOption={selectedRideOption}
              onSelectOption={setSelectedRideOption}
              onBookRide={handleBookRide}
              onBack={handleRideOptionsBack}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  )
}
