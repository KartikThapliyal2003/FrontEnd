import React, { useState, useEffect, useRef } from "react"
import { StyleSheet, View, Dimensions } from "react-native"
import MapView, { PROVIDER_GOOGLE } from "react-native-maps"
import * as Location from "expo-location"
import BottomSheet from "@gorhom/bottom-sheet"
import DriverBottomSheet from "./DriverBottomSheet"
import type { NearbyRide } from "@/types/ride-types"

const DriverMap = () => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null)
  const bottomSheetRef = useRef<BottomSheet>(null)
  const mapRef = useRef<MapView>(null)
  const [selectedRide, setSelectedRide] = useState<string | null>(null)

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

  useEffect(() => {
    ;(async () => {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== "granted") {
        console.error("Permission to access location was denied")
        return
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })
      setLocation(currentLocation)

      mapRef.current?.animateToRegion(
        {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      )
    })()

    const subscription = Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 10,
      },
      (newLocation) => {
        setLocation(newLocation)
      }
    )

    return () => {
      subscription.then((sub) => sub.remove())
    }
  }, [])

  const handleMyLocationPress = () => {
    if (location) {
      mapRef.current?.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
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

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: location?.coords.latitude || 28.6139,
          longitude: location?.coords.longitude || 77.209,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        followsUserLocation={true}
      />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  map: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
})

export default DriverMap
