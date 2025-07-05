import React, { useRef, useState, useEffect } from "react"
import DriverMap from "@/components/map/DriverMap"
import DriverBottomSheet from "@/components/map/DriverBottomSheet"
import { View } from "react-native"
import MapView from "react-native-maps"
import BottomSheet from "@gorhom/bottom-sheet"
import * as Location from "expo-location"
import { NearbyRide, ApiRide } from "@/types/ride-types"
import { useUserContext } from "@/context/userContextProvider"
import EmptyState from "@/components/ui/EmptyState"
import { WifiOff } from "lucide-react-native"
import OnlineToggle from "@/components/home/OnlineToggle"
import AppLayout from "@/components/ui/AppLayout"
import { supabase } from "@/lib/supabase"
import haversine from "haversine-distance"
import { RIDES } from "@/constants/endpoints"
import api from "@/lib/api"
import { getRideById } from "@/lib/auth"

const Map = () => {
  const { user } = useUserContext()
  const isOnline = user?.is_available ?? false

  const bottomSheetRef = useRef<BottomSheet>(null)
  const mapRef = useRef<MapView>(null)
  const [selectedRide, setSelectedRide] = useState<string | null>(null)
  const [currentLocation, setCurrentLocation] =
    useState<Location.LocationObject | null>(null)
  const [nearbyRides, setNearbyRides] = useState<NearbyRide[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Subscribe to rides table when driver goes online
  useEffect(() => {
    let subscription: any = null

    const subscribeToRides = async () => {
      if (isOnline && currentLocation) {
        // Subscribe to rides with status "requested"
        subscription = supabase
          .channel('public:rides')
          .on('postgres_changes', 
            { event: '*', schema: 'public', table: 'rides' },
            (payload) => {
              console.log('Change received!', payload)
              if (payload.eventType === 'UPDATE' && payload.new.status !== 'requested') {
                // If a ride's status is changed to something other than "requested",
                // remove it from the nearby rides list
                setNearbyRides(prev => prev.filter(ride => ride.id !== payload.new.ride_id))
              } else {
                // When a new ride is added or updated with "requested" status, check if it's nearby
                updateNearbyRides()
              }
            }
          )
          .subscribe()

        // Initial fetch of requested rides
        updateNearbyRides()
      }
    }

    subscribeToRides()

    return () => {
      // Clean up subscription when component unmounts or driver goes offline
      if (subscription) {
        supabase.removeChannel(subscription)
      }
    }
  }, [isOnline, currentLocation])

  // Function to update nearby rides
  const updateNearbyRides = async () => {
    if (!currentLocation) return

    try {
      setIsLoading(true)
      // Fetch all requested rides
      const { data: rides, error } = await supabase
        .from('rides')
        .select(`
          ride_id,
          user_id,
          pickup_location,
          dropoff_location,
          pickup_address,
          dropoff_address,
          request_time,
          status,
          base_fare,
          distance_fare,
          total_fare,
          distance,
          users (name, profile_picture)
        `)
        .eq('status', 'requested')

      if (error) throw error

      if (rides) {
        // Filter rides within 5km radius
        const nearby = rides.filter((ride) => {
          console.log("Checking ride:", ride)
          // Parse pickup_location from PostgreSQL point format (x,y) where x is longitude and y is latitude
          const pickupLocationStr = ride.pickup_location as string
          console.log("Pickup Location:", pickupLocationStr)
          const match = pickupLocationStr.match(/\(([-\d.]+),([-\d.]+)\)/)
          console.log("Match:", match)
          
          if (!match) return false
          
          const pickupLongitude = parseFloat(match[2])
          const pickupLatitude = parseFloat(match[1])
          
          // Calculate distance using haversine formula
          const pickupCoords = { latitude: pickupLatitude, longitude: pickupLongitude }
          const driverCoords = { 
            latitude: currentLocation.coords.latitude, 
            longitude: currentLocation.coords.longitude 
          }
          console.log("Pickup Coords:", pickupCoords)
          console.log("Driver Coords:", driverCoords)
          
          const distanceInMeters = haversine(pickupCoords, driverCoords)
          console.log("Distance:", distanceInMeters)
          // Return true if ride is within 5km (5000 meters)
          return distanceInMeters <= 5000
        })

        // Transform to NearbyRide format
        const nearbyRidesFormatted = nearby.map((ride) => {
          // Parse pickup_location from PostgreSQL point format
          const pickupLocationStr = ride.pickup_location as string
          const match = pickupLocationStr.match(/\(([-\d.]+),([-\d.]+)\)/)
          
          const pickupLongitude = match ? parseFloat(match[1]) : 0
          const pickupLatitude = match ? parseFloat(match[2]) : 0
          
          // Calculate distance using haversine formula
          const pickupCoords = { latitude: pickupLatitude, longitude: pickupLongitude }
          const driverCoords = { 
            latitude: currentLocation.coords.latitude, 
            longitude: currentLocation.coords.longitude 
          }
          
          const distanceInMeters = haversine(pickupCoords, driverCoords)
          
          return {
            id: ride.ride_id,
            pickupAddress: ride.pickup_address || 'Unknown location',
            dropoffAddress: ride.dropoff_address || 'Unknown location',
            distance: `${(ride.distance || 0).toFixed(1)} km`,
            duration: `${Math.round((ride.distance || 0) * 3)} mins`, // Estimate: 3 mins per km
            fare: ride.total_fare || 0,
            timestamp: new Date(ride.request_time),
            rider: {
              name: ride.users?.name || 'Anonymous',
              rating: 4.5, // Default rating if not available
              totalRides: 10, // Default rides count if not available
            },
            estimatedEarning: {
              base: ride.base_fare || 0,
              distance: ride.distance_fare || 0,
              total: ride.total_fare || 0,
            },
          }
        })

        setNearbyRides(nearbyRidesFormatted)
      }
    } catch (error) {
      console.error('Error fetching nearby rides:', error)
    } finally {
      setIsLoading(false)
    }
  }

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

  const handleAcceptRide = async (rideId: string) => {
    try {
      if (!user?.driver_id) {
        console.error('Driver ID not found')
        return
      }

      // Update ride status to accepted and set driver_id
      const { error } = await supabase
        .from('rides')
        .update({ 
          status: 'accepted', 
          driver_id: user.driver_id,
          updated_at: new Date().toISOString()
        })
        .eq('ride_id', rideId)

      if (error) throw error

      console.log('Accepted ride:', rideId)
      
      // Remove the accepted ride from the nearby rides list
      setNearbyRides(prev => prev.filter(ride => ride.id !== rideId))
    } catch (error) {
      console.error('Error accepting ride:', error)
    }
  }

  const handleRideSelect = async (rideId: string) => {
    try {
      setSelectedRide(rideId)
      bottomSheetRef.current?.snapToIndex(0)
      const ride = nearbyRides.find((r) => r.id === rideId)
      if (ride) {
        console.log("Selected ride:", ride)
        const fetchedRide = await getRideById(rideId)
        console.log("Fetched ride:", fetchedRide)
      }
    } catch (error) {
      console.log("Error selecting ride:", error)
    }
  }

  const handleLocationChange = (location: Location.LocationObject) => {
    setCurrentLocation(location)
  }

  // If user is offline, show offline state
  if (!isOnline) {
    return (
      <AppLayout>
      <View className="flex-1">
        <View className="padding-20">
          <OnlineToggle />
        </View>
        <EmptyState
          icon={WifiOff}
          title="You're currently offline"
          description="Go online to view the map and receive nearby ride requests"
        />
      </View>
      </AppLayout>
    )
  }

  return (
    <>
      <DriverMap mapRef={mapRef} onLocationChange={handleLocationChange} />
      <DriverBottomSheet
        onMyLocationPress={handleMyLocationPress}
        bottomSheetRef={bottomSheetRef}
        nearbyRides={nearbyRides}
        onAcceptRide={handleAcceptRide}
        selectedRideId={selectedRide}
        onRideSelect={handleRideSelect}
        isLoading={isLoading}
      />
      </>

  )
}

export default Map
