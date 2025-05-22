import {
  BackButton,
  LocationBottomSheet,
  MapComponent,
} from "@/components/search"
import * as Location from "expo-location"
import React, { useEffect, useState } from "react"
import { Alert, View } from "react-native"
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
  const [locationPermissionGranted, setLocationPermissionGranted] =
    useState(false)
  const [isLoading, setIsLoading] = useState(true)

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

      const location = await Location.getCurrentPositionAsync({})
      const { latitude, longitude } = location.coords

      // Update the map region
      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      })

      // Get the address for the current location
      const addresses = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      })

      if (addresses && addresses.length > 0) {
        const address = addresses[0]
        const formattedAddress = [
          address.street,
          address.city,
          address.region,
          address.postalCode,
        ]
          .filter(Boolean)
          .join(", ")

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
        const formattedAddress = await getCurrentLocation()
        if (formattedAddress) {
          setPickup(formattedAddress)
        }
        setIsLoading(false)
      } catch (error) {
        console.error("Error getting location:", error)
        setIsLoading(false)
        Alert.alert(
          "Location Error",
          "Unable to get your current location. Please try again."
        )
      }
    })()
  }, [])

  // Handle my location button press
  const handleMyLocationPress = async () => {
    setIsLoading(true)
    const formattedAddress = await getCurrentLocation()
    setIsLoading(false)
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View style={{ flex: 1, position: "relative" }}>
        {/* Map View */}
        <MapComponent
          region={region}
          onMyLocationPress={handleMyLocationPress}
        />

        {/* Back Button */}
        <BackButton />

        {/* Bottom Sheet */}
        <LocationBottomSheet
          pickup={pickup}
          destination={destination}
          setPickup={setPickup}
          setDestination={setDestination}
          isLoading={isLoading}
          recentSearches={recentSearches}
        />
      </View>
    </SafeAreaView>
  )
}
