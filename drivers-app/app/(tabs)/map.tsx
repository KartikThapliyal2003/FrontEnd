import React, { useRef, useState, useEffect, useCallback } from "react"
import DriverMap from "@/components/map/DriverMap"
import DriverBottomSheet from "@/components/map/DriverBottomSheet"
import AcceptedRideView from "@/components/map/AcceptedRideView"
import { View } from "react-native"
import MapView from "react-native-maps"
import BottomSheet from "@gorhom/bottom-sheet"
import * as Location from "expo-location"
import { NearbyRide, CurrentRide } from "@/types/ride-types"
import { useUserContext } from "@/context/userContextProvider"
import EmptyState from "@/components/ui/EmptyState"
import { WifiOff } from "lucide-react-native"
import OnlineToggle from "@/components/home/OnlineToggle"
import AppLayout from "@/components/ui/AppLayout"
import { supabase } from "@/lib/supabase"
import haversine from "haversine-distance"
import { getRouteDetails, acceptRide } from "@/lib/mapFunctions"
import { updateDriverAvailability } from "@/lib/auth"
import * as Linking from "expo-linking"
import { showSuccessToast, showErrorToast } from "@/utils/toast"

const Map = () => {
  const { user, currentRide, fetchCurrentRide, clearCurrentRide, fetchUser, refreshRides } = useUserContext()
  const isOnline = user?.is_online ?? false
  const isAvailable = user?.is_available ?? false

  // Helper function to convert CurrentRide to NearbyRide
  const convertCurrentRideToNearbyRide = (currentRide: CurrentRide): NearbyRide => {
    // Parse pickup_location from PostgreSQL point format (x,y) where x is longitude and y is latitude
    const pickupMatch = currentRide.pickup_location.match(/\(([-\d.]+),([-\d.]+)\)/)
    const dropoffMatch = currentRide.dropoff_location.match(/\(([-\d.]+),([-\d.]+)\)/)
    
    if (!pickupMatch || !dropoffMatch) {
      throw new Error('Invalid location format')
    }
    
    // PostgreSQL format: (latitude,longitude) - first is latitude, second is longitude
    const pickupLat = parseFloat(pickupMatch[1])
    const pickupLng = parseFloat(pickupMatch[2])
    const dropoffLat = parseFloat(dropoffMatch[1])
    const dropoffLng = parseFloat(dropoffMatch[2])
    
    console.log("Current ride pickup location:", currentRide.pickup_location)
    console.log("Current ride dropoff location:", currentRide.dropoff_location)
    console.log("pickupLat:", pickupLat)
    console.log("pickupLng:", pickupLng)
    console.log("dropoffLat:", dropoffLat)
    console.log("dropoffLng:", dropoffLng)
    
    return {
      id: currentRide.ride_id,
      pickupAddress: currentRide.pickup_address,
      dropoffAddress: currentRide.dropoff_address,
      pickupLocation: {
        latitude: pickupLat,
        longitude: pickupLng
      },
      dropoffLocation: {
        latitude: dropoffLat,
        longitude: dropoffLng
      },
      distance: `${currentRide.distance.toFixed(1)} km`,
      duration: `${Math.round(currentRide.distance * 3)} mins`, // Estimate: 3 mins per km
      fare: currentRide.total_fare,
      timestamp: new Date(currentRide.request_time),
      rider: {
        name: currentRide.user?.name || 'Unknown Rider',
        rating: 4.5, // Default rating
        totalRides: 10, // Default rides count
      },
      estimatedEarning: {
        base: currentRide.base_fare,
        distance: currentRide.distance_fare,
        total: currentRide.total_fare,
      },
    }
  }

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
          
          const pickupLatitude = parseFloat(match[1])
          const pickupLongitude = parseFloat(match[2])
          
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
          
          const pickupLatitude = pickupMatch ? parseFloat(pickupMatch[1]) : 0
          const pickupLongitude = pickupMatch ? parseFloat(pickupMatch[2]) : 0
          
          // Parse dropoff_location from PostgreSQL point format
          const dropoffLocationStr = ride.dropoff_location as string
          const dropoffMatch = dropoffLocationStr.match(/\(([-\d.]+),([-\d.]+)\)/)
          
          const dropoffLatitude = dropoffMatch ? parseFloat(dropoffMatch[1]) : 0
          const dropoffLongitude = dropoffMatch ? parseFloat(dropoffMatch[2]) : 0
          
          console.log("Ride ID:", ride.ride_id)
          console.log("Dropoff location string:", dropoffLocationStr)
          console.log("Dropoff match:", dropoffMatch)
          console.log("Dropoff coordinates:", { latitude: dropoffLatitude, longitude: dropoffLongitude })
          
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
      // Clean up any existing subscription first
      if (subscription) {
        supabase.removeChannel(subscription)
      }
      
      if (isOnline && isAvailable && currentLocation) {
        // Subscribe to rides with status "requested"
        subscription = supabase
          .channel('public:rides')
          .on('postgres_changes', 
            { event: '*', schema: 'public', table: 'rides' },
            async (payload) => {
              console.log('Change received!', payload)
              
              // Handle status changes
              if (payload.eventType === 'UPDATE') {
                const newStatus = payload.new.status;
                const rideId = payload.new.ride_id;
                
                // Check if this is our current ride (either from context or accepted state)
                const isOurRide = (currentRide && currentRide.ride_id === rideId) || 
                                (currentAcceptedRide && currentAcceptedRide.id === rideId);
                
                if (isOurRide) {
                  if (newStatus === 'cancelled') {
                    console.log(`Ride ${rideId} was cancelled, resetting UI`);
                    showErrorToast("Ride Cancelled", "This ride has been cancelled");
                    
                    // Set driver as available again since ride was cancelled
                    if (user?.driver_id) {
                      await updateDriverAvailability(user.driver_id, true);
                      // Refresh user data to update context
                      await fetchUser();
                    }
                    
                    // Reset all states
                    setCurrentAcceptedRide(null);
                    setAcceptedRides(prev => {
                      const newSet = new Set(prev);
                      newSet.delete(rideId);
                      return newSet;
                    });
                    clearCurrentRide();
                    setSelectedRide(null);
                    selectedRideRef.current = null;
                    
                    // Refresh rides data after a short delay
                    setTimeout(() => {
                      refreshRides();
                    }, 1000);
                    
                  } else if (newStatus === 'completed') {
                    console.log(`Ride ${rideId} was completed, resetting UI`);
                    showSuccessToast("Ride Completed", "This ride has been completed");
                    
                    // Set driver as available again since ride was completed
                    if (user?.driver_id) {
                      await updateDriverAvailability(user.driver_id, true);
                      // Refresh user data to update context
                      await fetchUser();
                    }
                    
                    // Reset all states
                    setCurrentAcceptedRide(null);
                    setAcceptedRides(prev => {
                      const newSet = new Set(prev);
                      newSet.delete(rideId);
                      return newSet;
                    });
                    clearCurrentRide();
                    setSelectedRide(null);
                    selectedRideRef.current = null;
                  } else if (newStatus === 'in_progress') {
                    // If our ride changed to in_progress, refresh the current ride data
                    fetchCurrentRide();
                    showSuccessToast("Ride Started", "Your ride is now in progress");
                  }
                }
                
                // For any non-requested ride, remove from nearby rides
                if (newStatus !== 'requested') {
                  setNearbyRides(prev => prev.filter(ride => ride.id !== rideId));
                  
                  // Clear selection if the removed ride was selected
                  if (selectedRideRef.current === rideId) {
                    setSelectedRide(null);
                    selectedRideRef.current = null;
                  }
                } else {
                  // When a ride is updated with "requested" status, refresh nearby rides
                  updateNearbyRides();
                }
              } else if (payload.eventType === 'INSERT') {
                // When a new ride is added, refresh nearby rides
                updateNearbyRides();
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
  }, [isOnline, isAvailable, currentLocation, updateNearbyRides, currentRide, currentAcceptedRide, user?.driver_id, fetchUser, clearCurrentRide, refreshRides, fetchCurrentRide])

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

      // Set driver as unavailable since they now have a ride
      await updateDriverAvailability(user.driver_id, false)
      
      // Fetch current ride to update context
      await fetchCurrentRide()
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
      // If we have a current ride and it's in progress, navigate to dropoff
      // Otherwise navigate to pickup
      let destination;
      if (currentRide && currentRide.status === "in_progress" && currentRide.ride_id === rideId) {
        // Navigate to dropoff location
        const { latitude, longitude } = ride.dropoffLocation
        destination = `${latitude},${longitude}`
      } else {
        // Navigate to pickup location
        const { latitude, longitude } = ride.pickupLocation
        destination = `${latitude},${longitude}`
      }
      
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`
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
  
  // Check for current ride when the app loads or when user goes online
  useEffect(() => {
    if (isOnline && user) {
      fetchCurrentRide()
    }
  }, [isOnline, user])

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

  // If there's a current ride from context (driver restarted app mid-ride), show it
  if (currentRide) {
    const convertedRide = convertCurrentRideToNearbyRide(currentRide)
    // Make sure the ride ID is the same as in the current ride
    convertedRide.id = currentRide.ride_id
    
    return (
      <AppLayout>
        <AcceptedRideView 
          ride={convertedRide}
          rideStatus={currentRide.status}
          onOpenNavigation={handleOpenNavigation}
          onRideStarted={(rideId) => {
            // Refresh the current ride data after starting
            console.log("Ride started:", rideId)
            fetchCurrentRide()
          }}
          onRideCompleted={async (rideId) => {
            // Handle ride completed - clear everything and go back to map
            console.log("Ride completed:", rideId)
            
            // Set driver as available again
            if (user?.driver_id) {
              await updateDriverAvailability(user.driver_id, true)
              await fetchUser()
            }
            
            setCurrentAcceptedRide(null)
            setAcceptedRides(new Set())
            clearCurrentRide()
            
            // Refresh rides data
            await refreshRides()
          }}
        />
      </AppLayout>
    )
  }

  // If there's an accepted ride, show the accepted ride view
  if (currentAcceptedRide) {
    return (
      <AppLayout>
        <AcceptedRideView 
          ride={currentAcceptedRide}
          rideStatus="accepted"
          onOpenNavigation={handleOpenNavigation}
          onRideStarted={(rideId) => {
            // Refresh the current ride data after starting
            console.log("Ride started:", rideId)
            fetchCurrentRide()
          }}
          onRideCompleted={async (rideId) => {
            // Handle ride completed - clear everything and go back to map
            console.log("Ride completed:", rideId)
            
            // Set driver as available again
            if (user?.driver_id) {
              await updateDriverAvailability(user.driver_id, true)
              await fetchUser()
            }
            
            setCurrentAcceptedRide(null)
            setAcceptedRides(new Set())
            clearCurrentRide()
            
            // Refresh rides data
            await refreshRides()
          }}
        />
      </AppLayout>
    )
  }

  return (
    <>
      <DriverMap 
        mapRef={mapRef} 
        onLocationChange={handleLocationChange}
        selectedRide={selectedRide ? nearbyRides.find(r => r.id === selectedRide) || null : null}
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
      />
      </>
  )
}

export default Map
