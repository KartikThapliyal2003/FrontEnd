import { getLocalToken, getUserFromDB, signOut } from "@/lib/authFunctions"
import { UserContextType, UserType } from "@/types/context-types"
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
  const [token, setToken] = useState<string | null>(null)

  // Fetch user data from the backend
  const fetchUser = async () => {
    try {
      setIsLoading(true)

      // Get the current token (in case it was just updated)
      const currentToken = await getLocalToken()
      setToken(currentToken)

      // If no token, we can't fetch user data
      if (!currentToken) {
        setUser(undefined)
        return
      }

      const response = await getUserFromDB()

      if (response) {
        setUser({
          id: response.id,
          name: response.name || null,
          email: response.email || null,
          avatar: response.profile_picture || null,
          phone: response.phone || null,
        })
      } else {
        setUser(undefined)
      }
    } catch (error) {
      console.error("Error fetching user:", error)
      setUser(undefined)
    } finally {
      setIsLoading(false)
    }
  }

  const logoutUser = async () => {
    try {
      setIsLoading(true)
      await signOut()
      setToken(null)
      setUser(undefined)
    } catch (error) {
      console.error("Error logging out:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Check for a token and fetch user data on initial load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true)
        const storedToken = await getLocalToken()
        setToken(storedToken)

        if (storedToken) {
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
        isAuthenticated: !!token,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
