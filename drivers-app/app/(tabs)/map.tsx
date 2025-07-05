import React, { useRef, useState, useEffect, useCallback } from "react"
import DriverMap from "@/components/map/DriverMap"
import DriverBottomSheet from "@/components/map/DriverBottomSheet"
import { View } from "react-native"
import MapView from "react-native-maps"
import BottomSheet from "@gorhom/bottom-sheet"
import * as Location from "expo-location"
import { NearbyRide } from "@/types/ride-types"
import { useUserContext } from "@/context/userContextProvider"
import EmptyState from "@/components/ui/EmptyState"
import { WifiOff } from "lucide-react-native"
import OnlineToggle from "@/components/home/OnlineToggle"
import AppLayout from "@/components/ui/AppLayout"
import { supabase } from "@/lib/supabase"
import haversine from "haversine-distance"
import { getRouteDetails, acceptRide } from "@/lib/mapFunctions"
import * as Linking from "expo-linking"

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
  const [acceptedRides, setAcceptedRides] = useState<Set<string>>(new Set())
  const [currentAcceptedRide, setCurrentAcceptedRide] = useState<NearbyRide | null>(null)
  const selectedRideRef = useRef<string | null>(null)

  // Function to update nearby rides
  const updateNearbyRides = useCallback(async () => {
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
          console.log("Distance:", distanceInMeters, "meters")
          // Return true if ride is within 5km (5000 meters)
          return distanceInMeters <= 5000
        })

        // Transform to NearbyRide format
        const nearbyRidesFormatted = nearby.map((ride) => {
          // Parse pickup_location from PostgreSQL point format
          const pickupLocationStr = ride.pickup_location as string
          const pickupMatch = pickupLocationStr.match(/\(([-\d.]+),([-\d.]+)\)/)
          
          const pickupLongitude = pickupMatch ? parseFloat(pickupMatch[2]) : 0
          const pickupLatitude = pickupMatch ? parseFloat(pickupMatch[1]) : 0
          
          // Parse dropoff_location from PostgreSQL point format
          const dropoffLocationStr = ride.dropoff_location as string
          const dropoffMatch = dropoffLocationStr.match(/\(([-\d.]+),([-\d.]+)\)/)
          
          const dropoffLongitude = dropoffMatch ? parseFloat(dropoffMatch[2]) : 0
          const dropoffLatitude = dropoffMatch ? parseFloat(dropoffMatch[1]) : 0
          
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
            pickupLocation: {
              latitude: pickupLatitude,
              longitude: pickupLongitude
            },
            dropoffLocation: {
              latitude: dropoffLatitude,
              longitude: dropoffLongitude
            },
            distance: `${(ride.distance || 0).toFixed(1)} km`,
            duration: `${Math.round((ride.distance || 0) * 3)} mins`, // Estimate: 3 mins per km
            fare: ride.total_fare || 0,
            timestamp: new Date(ride.request_time),
            rider: {
              name: ride.users?.name || '',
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

        // Preserve route information for currently selected ride
        setNearbyRides(prev => {
          const currentSelectedRide = prev.find(r => r.id === selectedRideRef.current)
          const updatedRides = nearbyRidesFormatted.map(newRide => {
            // If this is the currently selected ride, preserve its route information
            if (currentSelectedRide && newRide.id === currentSelectedRide.id) {
              return {
                ...newRide,
                routeToPickup: currentSelectedRide.routeToPickup
              }
            }
            return newRide
          })
          return updatedRides
        })
      }
    } catch (error) {
      console.error('Error fetching nearby rides:', error)
    } finally {
      setIsLoading(false)
    }
  }, [currentLocation])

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
                // Clear selection if the removed ride was selected
                if (selectedRideRef.current === payload.new.ride_id) {
                  setSelectedRide(null)
                  selectedRideRef.current = null
                }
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
  }, [isOnline, currentLocation, updateNearbyRides])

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

      // Get the ride details
      const ride = nearbyRides.find(r => r.id === rideId)
      if (!ride) {
        console.error('Ride not found')
        return
      }

      // Accept the ride using the API
      const acceptedRide = await acceptRide(rideId)
      console.log('Accepted ride:', acceptedRide)
      
      // Add to accepted rides set
      setAcceptedRides(prev => new Set(prev).add(rideId))
      
      // Store the accepted ride details
      setCurrentAcceptedRide(ride)
      
      // Remove the accepted ride from the nearby rides list
      setNearbyRides(prev => prev.filter(ride => ride.id !== rideId))
      
      // Clear selected ride but keep the accepted ride visible
      setSelectedRide(null)
      selectedRideRef.current = null
    } catch (error) {
      console.error('Error accepting ride:', error)
    }
  }

  const handleRideSelect = async (rideId: string) => {
    try {
      setSelectedRide(rideId)
      selectedRideRef.current = rideId
      bottomSheetRef.current?.snapToIndex(0)
      const ride = nearbyRides.find((r) => r.id === rideId)
      if (ride && currentLocation) {
        console.log("Selected ride:", ride)
        // Get route from driver's current location to pickup location
        const driverLocation = {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude
        }
        
        try {
          const routeDetails = await getRouteDetails(driverLocation, ride.pickupLocation)
          console.log("Route details:", routeDetails)
          
          // Update the ride with route information
          if (routeDetails && routeDetails.polyline) {
            const updatedRide = {
              ...ride,
              routeToPickup: {
                distance: routeDetails.distance?.text || 'Unknown',
                duration: routeDetails.duration?.text || 'Unknown',
                polyline: routeDetails.polyline || ''
              }
            }
            
            // Update the nearbyRides state with the route information
            setNearbyRides(prev => 
              prev.map(r => r.id === rideId ? updatedRide : r)
            )
          } else {
            console.warn("No route details received from API")
          }
        } catch (routeError) {
          console.error("Error fetching route details:", routeError)
          // Optionally show a toast or error message to the user
        }
      }
    } catch (error) {
      console.log("Error selecting ride:", error)
    }
  }

  const handleLocationChange = (location: Location.LocationObject) => {
    setCurrentLocation(location)
  }

  const handleOpenNavigation = (rideId: string) => {
    const ride = nearbyRides.find(r => r.id === rideId) || currentAcceptedRide
    if (ride && ride.id === rideId) {
      const { latitude, longitude } = ride.pickupLocation
      const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
      Linking.openURL(url)
    }
  }

  // Clear selection if the selected ride is no longer in nearby rides
  useEffect(() => {
    if (selectedRide && !nearbyRides.find(r => r.id === selectedRide)) {
      setSelectedRide(null)
      selectedRideRef.current = null
    }
  }, [selectedRide, nearbyRides])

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
      <DriverMap 
        mapRef={mapRef} 
        onLocationChange={handleLocationChange}
        selectedRide={selectedRide ? nearbyRides.find(r => r.id === selectedRide) || null : currentAcceptedRide}
        acceptedRide={currentAcceptedRide}
      />
      <DriverBottomSheet
        onMyLocationPress={handleMyLocationPress}
        bottomSheetRef={bottomSheetRef}
        nearbyRides={nearbyRides}
        onAcceptRide={handleAcceptRide}
        selectedRideId={selectedRide}
        onRideSelect={handleRideSelect}
        isLoading={isLoading}
        acceptedRides={acceptedRides}
        onOpenNavigation={handleOpenNavigation}
        currentAcceptedRide={currentAcceptedRide}
      />
      </>

  )
}

export default Map
