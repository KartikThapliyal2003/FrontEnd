"use client"

import { AUTH } from "@/constants/endpoints"
import { getUserFromDB, signOut } from "@/lib/authFunctions"
import { Database } from "@/types/supabase"
import api from "@/utils/api"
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

interface AuthType {
  accessToken: string | null
  setAccessToken: Dispatch<SetStateAction<string | null>>
  user: DriverType | undefined
  isLoadingContextUser: boolean
  fetchUser: () => Promise<void>
  logout: () => Promise<void>
}

type DriverDB = Database["public"]["Tables"]["drivers"]["Row"]
interface DriverType extends DriverDB {
  users: UserType
}

interface UserType {
  user_id: string | null
  name: string | null
  phone: string | null
  email: string | null
  profile_picture: string | null
  status: string | null
  created_at: string | null
  updated_at: string | null
}

// interface Driver2Type {
//   adhar_card_file_path: null
//   adhar_card_number: null
//   average_rating: number
//   created_at: string
//   current_location: null
//   documents_rejection_reason: null
//   documents_verification_date: null
//   documents_verification_status: string
//   documents_verified_by: null
//   driver_id: string
//   insurance_document_number: null
//   insurance_expiry_date: null
//   insurance_file_path: null
//   is_available: boolean
//   license_document_number: null
//   license_expiry_date: null
//   license_file_path: null
//   license_number: null
//   registration_document_number: null
//   registration_expiry_date: null
//   registration_file_path: null
//   total_rides: number
//   updated_at: string
//   address: string
//   user: {
//     email: string
//     name: string
//     phone: string
//     profile_picture: null
//     status: string
//     user_id: string
//   }
// }

const AuthContext = createContext<AuthType | undefined>(undefined)

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuthContext must be used within a AuthProvider")
  }
  return context
}

// Function to get the access token from localStorage
const getAccessToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token")
  }
  return null
}

// Function to set the access token in localStorage
const setAccessTokenInStorage = (token: string | null): void => {
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("access_token", token)
    } else {
      localStorage.removeItem("access_token")
    }
  }
}

export const AuthProvider = ({ children }: AuthProviderPropType) => {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [user, setUser] = useState<DriverType | undefined>(undefined)
  const [isLoadingContextUser, setIsLoadingContextUser] = useState<boolean>(true)

  // Initialize access token from localStorage on mount
  useEffect(() => {
    const token = getAccessToken()
    setAccessToken(token)
  }, [])

  // Sync access token with localStorage whenever it changes
  useEffect(() => {
    setAccessTokenInStorage(accessToken)
  }, [accessToken])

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

  // Auto-fetch user on mount if token exists
  useEffect(() => {
    const token = getAccessToken()
    if (token && !user) {
      fetchUser()
    }
  }, [])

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
