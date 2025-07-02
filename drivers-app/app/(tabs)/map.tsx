import React, { useRef, useState } from "react"
import DriverMap from "@/components/map/DriverMap"
import DriverBottomSheet from "@/components/map/DriverBottomSheet"
import { View } from "react-native"
import MapView from "react-native-maps"
import BottomSheet from "@gorhom/bottom-sheet"
import * as Location from "expo-location"
import { NearbyRide } from "@/types/ride-types"

const Map = () => {
  const demoRides: NearbyRide[] = [
    {
      id: "1",
      pickupAddress: "123 Main Street, New Delhi",
      dropoffAddress: "456 Park Avenue, New Delhi",
      distance: "2.5 km",
      duration: "12 mins",
      fare: 149,
      timestamp: new Date(),
      rider: {
        name: "John Doe",
        rating: 4.8,
        totalRides: 42,
      },
      estimatedEarning: {
        base: 49,
        distance: 100,
        total: 149,
      },
    },
    {
      id: "2",
      pickupAddress: "789 Market Road, New Delhi",
      dropoffAddress: "321 Ring Road, New Delhi",
      distance: "3.8 km",
      duration: "15 mins",
      fare: 199,
      timestamp: new Date(),
      rider: {
        name: "Jane Smith",
        rating: 4.6,
        totalRides: 30,
      },
      estimatedEarning: {
        base: 59,
        distance: 140,
        total: 199,
      },
    },
    {
      id: "3",
      pickupAddress: "555 Metro Station, New Delhi",
      dropoffAddress: "777 Shopping Mall, New Delhi",
      distance: "5.2 km",
      duration: "20 mins",
      fare: 249,
      timestamp: new Date(),
      rider: {
        name: "Alice Brown",
        rating: 4.9,
        totalRides: 50,
      },
      estimatedEarning: {
        base: 69,
        distance: 180,
        total: 249,
      },
    },
  ]

  const bottomSheetRef = useRef<BottomSheet>(null)
  const mapRef = useRef<MapView>(null)
  const [selectedRide, setSelectedRide] = useState<string | null>(null)
  const [currentLocation, setCurrentLocation] =
    useState<Location.LocationObject | null>(null)

  const handleMyLocationPress = () => {
    if (currentLocation) {
      mapRef.current?.animateToRegion({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      })
    }
  }

  const handleAcceptRide = (rideId: string) => {
    console.log("Accepted ride:", rideId)
  }

  const handleRideSelect = (rideId: string) => {
    setSelectedRide(rideId)
    bottomSheetRef.current?.snapToIndex(0)
    const ride = demoRides.find((r) => r.id === rideId)
    if (ride) {
      console.log("Selected ride:", rideId)
    }
  }

  const handleLocationChange = (location: Location.LocationObject) => {
    setCurrentLocation(location)
  }

  return (
    <View style={{ flex: 1 }}>
      <DriverMap mapRef={mapRef} onLocationChange={handleLocationChange} />
      <DriverBottomSheet
        onMyLocationPress={handleMyLocationPress}
        bottomSheetRef={bottomSheetRef}
        nearbyRides={demoRides}
        onAcceptRide={handleAcceptRide}
        selectedRideId={selectedRide}
        onRideSelect={handleRideSelect}
      />
    </View>
  )
}

export default Map
