import React, { useState, useEffect, useRef } from "react"
import { StyleSheet, View, Dimensions } from "react-native"
import MapView, { PROVIDER_GOOGLE } from "react-native-maps"
import * as Location from "expo-location"
import { useUserContext } from "@/context/userContextProvider"

type DriverMapProps = {
  onLocationChange?: (location: Location.LocationObject) => void
  mapRef: React.RefObject<MapView | null>
}

const DriverMap = ({ onLocationChange, mapRef }: DriverMapProps) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null)
  const { user, updateLocation } = useUserContext()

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
      onLocationChange?.(currentLocation)
      
      // Update location in the database if user is available
      if (user?.is_available) {
        updateLocation({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude
        })
      }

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
        onLocationChange?.(newLocation)
        
        // Update location in the database if user is available
        if (user?.is_available) {
          updateLocation({
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude
          })
        }
      }
    )

    return () => {
      subscription.then((sub) => sub.remove())
    }
  }, [])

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
