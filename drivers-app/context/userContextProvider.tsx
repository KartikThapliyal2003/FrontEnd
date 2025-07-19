import {
  getUserProfile,
  isAuthenticated,
  logout,
  updateDriverAvailability,
  updateDriverOnlineStatus,
  updateDriverLocation,
  getAllRides,
} from "@/lib/auth"
import { UserContextType, DriverType } from "@/types/context-types"
import { CurrentRide, ApiRide } from "@/types/ride-types"
import { getCurrentRide } from "@/lib/rides"
import { showErrorToast } from "@/utils/toast"

import React, { createContext, useContext, useEffect, useState, useRef } from "react"
import * as Location from "expo-location"

type UserProviderPropType = {
  children: React.ReactNode
}

export const UserContext = createContext<UserContextType | null>(null)

export const useUserContext = () => {
  const context = useContext(UserContext)
  if (context === null) {
    throw new Error("useUserContext must be used within a UserProvider")
  }
  return context
}

export const UserProvider = ({ children }: UserProviderPropType) => {
  const [user, setUser] = useState<DriverType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false)
  const [currentRide, setCurrentRide] = useState<CurrentRide | null>(null)
  const [rides, setRides] = useState<ApiRide[]>([])
  const [ridesLoading, setRidesLoading] = useState(false)
  const locationSubscription = useRef<Location.LocationSubscription | null>(null)

  // Fetch user data from the backend
  const fetchUser = async () => {
    try {
      console.log("fetchUser: Start fetching user");
      setIsLoading(true)
      const authStatus = await isAuthenticated()
      console.log("fetchUser: isAuthenticated returned", authStatus);
      setIsUserAuthenticated(authStatus)

      if (!authStatus) {
        console.log("fetchUser: User is not authenticated, setting user to null");
        setUser(null)
        return
      }

      const profile = await getUserProfile()
      console.log("fetchUser: getUserProfile returned", profile);
      if (profile) {
        console.log("User profile fetched:", profile)
        setUser(profile)
      } else {
        console.log("fetchUser: No profile found, setting user to null");
        setUser(null)
      }
    } catch (error) {
      console.error("Error fetching user:", error)
      showErrorToast("Profile Error", "Failed to load your profile")
      setUser(null)
      setIsUserAuthenticated(false)
    } finally {
      setIsLoading(false)
      console.log("fetchUser: Finished fetching user, isLoading set to false");
    }
  }

  const logoutUser = async () => {
    try {
      // Immediately update authentication state to trigger redirect
      setIsUserAuthenticated(false)
      setUser(null)
      
      // Then attempt to logout from server
      await logout()
    } catch (error) {
      console.error("Error logging out:", error)
      showErrorToast("Logout Error", "Failed to logout properly")
      // Authentication state is already cleared above, so no need to clear again
    }
  }

  // Start location tracking and update driver's location in the database
  const startLocationTracking = async () => {
    try {
      // Check if we already have a subscription
      if (locationSubscription.current) {
        return
      }

      // Request permissions first
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        console.error("Location permission denied")
        return
      }

      // Start watching position
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 10, // Update every 10 meters
          timeInterval: 3000,   // Or at least every 5 seconds
        },
        async (location) => {
          if (user?.driver_id) {
            try {
              console.log("Updating location in database")
              // Update location in database
              await updateDriverLocation(user.driver_id, {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              })
            } catch (error) {
              console.error("Error updating driver location:", error)
            }
          }
        }
      )

      locationSubscription.current = subscription
    } catch (error) {
      console.error("Error starting location tracking:", error)
    }
  }

  // Stop location tracking
  const stopLocationTracking = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove()
      locationSubscription.current = null
    }
  }

  const toggleAvailability = async () => {
    if (!user) return

    try {
      const newStatus = !user.is_available
      setUser((prev) => (prev ? { ...prev, is_available: newStatus } : null))

      await updateDriverAvailability(user.driver_id, newStatus)
    } catch (error) {
      setUser((prev) =>
        prev ? { ...prev, is_available: !prev.is_available } : null
      )
      console.error("Error updating availability:", error)
      showErrorToast("Update Error", "Failed to update availability status")
    }
  }

  const toggleOnlineStatus = async () => {
    if (!user) return

    try {
      const newStatus = !user.is_online
      setUser((prev) => (prev ? { ...prev, is_online: newStatus } : null))

      await updateDriverOnlineStatus(user.driver_id, newStatus)
      
      // Start or stop location tracking based on online status
      if (newStatus) {
        console.log("Starting location tracking")
        await startLocationTracking()
      } else {
        console.log("Stopping location tracking")
        stopLocationTracking()
      }
    } catch (error) {
      setUser((prev) =>
        prev ? { ...prev, is_online: !prev.is_online } : null
      )
      console.error("Error updating online status:", error)
      showErrorToast("Update Error", "Failed to update online status")
    }
  }

  // Fetch current ride for the driver
  const fetchCurrentRide = async () => {
    try {
      const ride = await getCurrentRide()
      setCurrentRide(ride)
      console.log("Current ride fetched:", ride)
    } catch (error) {
      console.error("Error fetching current ride:", error)
      setCurrentRide(null)
    }
  }

  // Clear current ride
  const clearCurrentRide = () => {
    setCurrentRide(null)
  }

  // Fetch all rides for the driver
  const fetchRides = async () => {
    try {
      setRidesLoading(true)
      const ridesData = await getAllRides()
      setRides(ridesData)
      console.log("Rides fetched:", ridesData.length)
    } catch (error) {
      console.error("Error fetching rides:", error)
      setRides([])
    } finally {
      setRidesLoading(false)
    }
  }

  // Refresh rides (for pull-to-refresh)
  const refreshRides = async () => {
    await fetchRides()
  }

  // Get today's rides (client-side filtering)
  const getTodayRides = (): ApiRide[] => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    return rides.filter(ride => {
      const rideDate = new Date(ride.request_time)
      rideDate.setHours(0, 0, 0, 0)
      return rideDate.getTime() === today.getTime()
    })
  }

  // Get completed rides
  const getCompletedRides = (): ApiRide[] => {
    return rides.filter(ride => ride.status === 'completed')
  }

  // Get rides by status
  const getRidesByStatus = (status: string): ApiRide[] => {
    return rides.filter(ride => ride.status === status)
  }

  // Clean up location subscription when component unmounts
  useEffect(() => {
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove()
      }
    }
  }, [])

  // Start location tracking if user is already online
  useEffect(() => {
    if (user?.is_online) {
      startLocationTracking()
    }
  }, [user])

  // Check if user profile is complete
  const isProfileComplete = (user: DriverType | null): boolean => {
    if (!user) return false
    
    // Check if basic profile info is complete
    const hasBasicInfo = !!(user.users.name && user.address && user.license_number)
    
    // Check if documents are uploaded
    const hasDocuments = !!(user.license_file_path && user.insurance_file_path)
    
    return hasBasicInfo && hasDocuments
  }

  // Check if user is fully ready to go online
  const isReadyToGoOnline = (user: DriverType | null): boolean => {
    if (!user) return false
    
    // Check if profile is complete
    const profileComplete = isProfileComplete(user)
    
    // Check if documents are verified
    const documentsVerified = areDocumentsVerified(user)
    
    return profileComplete && documentsVerified
  }

  // Check if documents are verified
  const areDocumentsVerified = (user: DriverType | null): boolean => {
    if (!user) return false
    return user.documents_verification_status === 'verified'
  }

  // Check authentication and fetch user data on initial load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true)
        const authStatus = await isAuthenticated()
        setIsUserAuthenticated(authStatus)

        if (authStatus) {
          await fetchUser()
          // Fetch current ride and rides if user is authenticated
          await Promise.all([
            fetchCurrentRide(),
            fetchRides()
          ])
        }
      } catch (error) {
        console.error("Error initializing auth:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // Expose these values to the entire app
  return (
    <UserContext.Provider
      value={{
        user,
        isLoading,
        fetchUser,
        logoutUser,
        isAuthenticated: isUserAuthenticated,
        toggleAvailability,
        toggleOnlineStatus,
        currentRide,
        fetchCurrentRide,
        clearCurrentRide,
        // New rides management
        rides,
        ridesLoading,
        fetchRides,
        refreshRides,
        getTodayRides,
        getCompletedRides,
        getRidesByStatus,
        // Profile completion check
        isProfileComplete: isProfileComplete(user),
        // Document verification check
        areDocumentsVerified: areDocumentsVerified(user),
        // Ready to go online check
        isReadyToGoOnline: isReadyToGoOnline(user),
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
