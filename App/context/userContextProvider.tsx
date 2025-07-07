import { getUserProfile, isAuthenticated, logout } from "@/lib/auth"
import { UserContextType, UserType } from "@/types/context-types"
import { showErrorToast } from "@/utils/toast"
import { AxiosError } from "axios"
import React, { createContext, useContext, useEffect, useState } from "react"

type UserProviderPropType = {
  children: React.ReactNode
}

export const UserContext = createContext<UserContextType | undefined>(undefined)

export const useUserContext = () => {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUserContext must be used within a UserProvider")
  }
  return context
}

export const UserProvider = ({ children }: UserProviderPropType) => {
  const [user, setUser] = useState<UserType | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(true)
  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false)

  // Fetch user data from the backend
  const fetchUser = async () => {
    try {
      setIsLoading(true)
      const authStatus = await isAuthenticated()
      setIsUserAuthenticated(authStatus)

      if (!authStatus) {
        setUser(undefined)
        return
      }

      const profile = await getUserProfile()

      if (profile) {
        console.log("User profile fetched:", profile)
        setUser({
          id: profile.userId,
          name: profile.name || null,
          email: profile.email || null,
          avatar: profile.profilePicture || null,
          phone: profile.phone || null,
        })
      } else {
        setUser(undefined)
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        console.error("Error fetching user:", error.response?.data)
        if (error.response?.status !== 401) { // Don't show error for auth issues
          showErrorToast("Profile Error", "Failed to load your profile")
        }
      } else {
        console.error("Error fetching user:", error)
        showErrorToast("Connection Error", "Please check your connection")
      }
      setUser(undefined)
      setIsUserAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  const logoutUser = async () => {
    try {
      // Immediately update authentication state to trigger redirect
      setIsUserAuthenticated(false)
      setUser(undefined)
      
      // Then attempt to logout from server
      await logout()
    } catch (error) {
      console.error("Error logging out:", error)
      showErrorToast("Logout Error", "Failed to logout properly")
      // Authentication state is already cleared above, so no need to clear again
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
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
