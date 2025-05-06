"use client"

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import api from "@/utils/api"
import { AUTH } from "@/constants/endpoints"

interface UserProfile {
  id: string
  name: string
  email: string
  phone: string | null
  address: string | null
  vehicleNumber: string | null
  vehicleModel: string | null
  vehicleYear: string | null
  avatarUrl: string | null
  adharCardUrl: string | null
  rcBookUrl: string | null
  drivingLicenseUrl: string | null
  isEmailVerified: boolean
  createdAt: string
}

interface AuthContextType {
  user: UserProfile | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<any>
  logout: () => void
  register: (name: string, email: string, password: string) => Promise<any>
  updateProfile: (profileData: Partial<UserProfile>) => Promise<void>
  refreshUserData: () => Promise<void>
  hasAdharCard: boolean
  hasRcBook: boolean
  hasDrivingLicense: boolean
  isProfileComplete: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

const checkDocumentField = (
  profile: UserProfile | null,
  fields: string[]
): boolean => {
  if (!profile) return false
  return fields.some((field) => Boolean((profile as any)[field]))
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)

  const hasAdharCard = checkDocumentField(user, [
    "adhar_card_url",
    "adharCardUrl",
    "adharCard",
  ])
  const hasRcBook = checkDocumentField(user, [
    "rc_book_url",
    "rcBookUrl",
    "rcBook",
  ])
  const hasDrivingLicense = checkDocumentField(user, [
    "driving_license_url",
    "drivingLicenseUrl",
    "drivingLicense",
  ])

  const isProfileComplete = user
    ? Boolean(
        user.phone &&
          user.address &&
          user.vehicleNumber &&
          user.vehicleModel &&
          user.vehicleYear
      )
    : false

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("driverToken")

      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const response = await api.get(AUTH.PROFILE)
        setUser(response.data)
        setIsAuthenticated(true)
      } catch (error) {
        console.error("Authentication error:", error)
        localStorage.removeItem("driverToken")
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post(AUTH.SIGNIN, { email, password })
      localStorage.setItem("driverToken", response.data.access_token)

      const profileResponse = await api.get(AUTH.PROFILE)
      setUser(profileResponse.data)
      setIsAuthenticated(true)

      return profileResponse.data
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem("driverToken")
    setUser(null)
    setIsAuthenticated(false)
    router.push("/driver/login")
  }

  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await api.post(AUTH.SIGNUP, { name, email, password })
      localStorage.setItem("driverToken", response.data.access_token)

      setIsAuthenticated(true)

      return response.data
    } catch (error) {
      throw error
    }
  }

  const updateProfile = async (profileData: Partial<UserProfile>) => {
    try {
      await api.patch(AUTH.PROFILE, profileData)
      await refreshUserData()
    } catch (error) {
      throw error
    }
  }

  const refreshUserData = async () => {
    try {
      setIsLoading(true)
      const response = await api.get(AUTH.PROFILE)
      setUser(response.data)
    } catch (error) {
      console.error("Error refreshing user data:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
        register,
        updateProfile,
        refreshUserData,
        hasAdharCard,
        hasRcBook,
        hasDrivingLicense,
        isProfileComplete,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
