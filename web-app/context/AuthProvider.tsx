"use client"

import { getUserFromDB, signOut, type DriverType } from "@/lib/authFunctions"
import { supabase } from "@/lib/supabase"
import {
  createContext,
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useState,
} from "react"

type AuthProviderPropType = {
  children: React.ReactNode
}

type AuthContextType = {
  user: DriverType | undefined
  accessToken: string | null
  setAccessToken: Dispatch<SetStateAction<string | null>>
  isLoadingContextUser: boolean
  fetchUser: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }: AuthProviderPropType) => {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [user, setUser] = useState<DriverType | undefined>(undefined)
  const [isLoadingContextUser, setIsLoadingContextUser] = useState<boolean>(true)

  // Initialize Supabase auth listener
  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAccessToken(session?.access_token || null)
    })

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccessToken(session?.access_token || null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUser = async () => {
    try {
      setIsLoadingContextUser(true)
      const fetchedUser = await getUserFromDB()
      if (fetchedUser) {
        setUser(fetchedUser)
      } else {
        setUser(undefined)
      }
    } catch (error) {
      setUser(undefined)
      console.error("Error fetching user:", error)
    } finally {
      setIsLoadingContextUser(false)
    }
  }

  const logout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error("Error during logout:", error)
    } finally {
      setAccessToken(null)
      setUser(undefined)
    }
  }

  // Fetch user when access token changes
  useEffect(() => {
    if (accessToken) {
      fetchUser()
    } else {
      setUser(undefined)
      setIsLoadingContextUser(false)
    }
  }, [accessToken])

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        setAccessToken,
        isLoadingContextUser,
        fetchUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
