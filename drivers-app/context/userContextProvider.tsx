import {
  getUserProfile,
  isAuthenticated,
  logout,
  updateDriverAvailability,
} from "@/lib/auth"
import { UserContextType, DriverType } from "@/types/context-types"
import { showErrorToast } from "@/utils/toast"
import { AxiosError } from "axios"
import React, { createContext, useContext, useEffect, useState } from "react"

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
  return (
    <UserContext.Provider
      value={{
        user,
        isLoading,
        fetchUser,
        logoutUser,
        isAuthenticated: isUserAuthenticated,
        toggleAvailability,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
