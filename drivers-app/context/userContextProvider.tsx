import {
  getUserProfile,
  isAuthenticated,
  logout,
  updateDriverAvailability,
  updateDriverLocation,
} from "@/lib/auth"
import { UserContextType, DriverType } from "@/types/context-types"
import { showErrorToast } from "@/utils/toast"
import { AxiosError } from "axios"
import React, { createContext, useContext, useEffect, useState, useRef } from "react"
import { supabase } from "@/lib/supabase"
import * as Location from "expo-location"

type UserProviderPropType = {
  children: React.ReactNode
}

export const UserContext = createContext<UserContextType | null>(null)

// Create variables to store the Supabase subscription and throttle timeout
let locationUpdateThrottleTimeout: number | null = null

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
  const supabaseSubscription = useRef<{ unsubscribe: () => void } | null>(null)

  // Fetch user data from the backend
  const fetchUser = async () => {
    try {
      setIsLoading(true)
      const authStatus = await isAuthenticated()
      setIsUserAuthenticated(authStatus)

      if (!authStatus) {
        setUser(null)
        return
      }

      const profile = await getUserProfile()

      if (profile) {
        console.log("User profile fetched:", profile)
        setUser(profile)
      } else {
        setUser(null)
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        console.error("Error fetching user:", error.response?.data)
        if (error.response?.status !== 401) {
          // Don't show error for auth issues
          showErrorToast("Profile Error", "Failed to load your profile")
        }
      } else {
        console.error("Error fetching user:", error)
        showErrorToast("Connection Error", "Please check your connection")
      }
      setUser(null)
      setIsUserAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  const logoutUser = async () => {
    try {
      setIsLoading(true)
      await logout()
      setIsUserAuthenticated(false)
      setUser(null)
    } catch (error) {
      console.error("Error logging out:", error)
      showErrorToast("Logout Error", "Failed to logout properly")
      // Still clear user data even if logout API fails
      setIsUserAuthenticated(false)
      setUser(null)
    } finally {
      setIsLoading(false)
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

  // Set up Supabase real-time subscription for driver location updates
  useEffect(() => {
    if (user?.driver_id) {
      // Clean up any existing subscription
      if (supabaseSubscription.current) {
        supabaseSubscription.current.unsubscribe()
      }

      // Subscribe to changes on the drivers table for this driver
      const subscription = supabase
        .channel(`driver-${user.driver_id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'drivers',
            filter: `driver_id=eq.${user.driver_id}`,
          },
          (payload) => {
            console.log('Driver data updated:', payload)
            // Update the local user state with the new data
            if (payload.new) {
              setUser(prev => prev ? { ...prev, ...payload.new } : null)
            }
          }
        )
        .subscribe()

      supabaseSubscription.current = subscription

      return () => {
        subscription.unsubscribe()
      }
    }
  }, [user?.driver_id])

  // Check authentication and fetch user data on initial load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true)
        const authStatus = await isAuthenticated()
        setIsUserAuthenticated(authStatus)

        if (authStatus) {
          await fetchUser()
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
  // Function to update driver location in the database
  const updateLocation = async (location: { latitude: number; longitude: number }) => {
    if (!user?.driver_id) return
    
    // Throttle location updates to avoid excessive database writes
    if (locationUpdateThrottleTimeout) {
      return
    }
    
    locationUpdateThrottleTimeout = setTimeout(() => {
      locationUpdateThrottleTimeout = null
    }, 10000) // Update location at most once every 10 seconds
    
    try {
      await updateDriverLocation(user.driver_id, location)
      console.log('Driver location updated:', location)
    } catch (error) {
      console.error("Failed to update driver location:", error)
    }
  }
  
  // Function to start location tracking when driver goes online
  const startLocationTracking = async () => {
    if (!user?.driver_id || !user.is_available) return
    
    try {
      // Check if we have location permissions
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        console.log('Location permission denied')
        return
      }
      
      // Get current position and update in database
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      })
      
      await updateLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      })
    } catch (error) {
      console.error('Error starting location tracking:', error)
    }
  }
  
  // Start location tracking when driver goes online
  useEffect(() => {
    if (user?.is_available) {
      startLocationTracking()
    }
  }, [user?.is_available])

  return (
    <UserContext.Provider
      value={{
        user,
        isLoading,
        fetchUser,
        logoutUser,
        isAuthenticated: isUserAuthenticated,
        toggleAvailability,
        updateLocation,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
