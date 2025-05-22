"use client"

import { AUTH } from "@/constants/endpoints"
import useAxiosPrivate from "@/hooks/useAxiosPrivate"
import useRefreshToken from "@/hooks/useRefreshToken"
import { signOut } from "@/lib/authFunctions"
import api from "@/utils/api"
import {
  createContext,
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react"

type AuthProviderPropType = {
  children: React.ReactNode
}

interface AuthType {
  accessToken: string | null
  setAccessToken: Dispatch<SetStateAction<string | null>>
  user: UserType | undefined
  isLoadingContextUser: boolean
  fetchUser: () => Promise<void>
}
interface UserType {
  adhar_card_file_path: null
  adhar_card_number: null
  average_rating: number
  created_at: string
  current_location: null
  documents_rejection_reason: null
  documents_verification_date: null
  documents_verification_status: string
  documents_verified_by: null
  driver_id: string
  insurance_document_number: null
  insurance_expiry_date: null
  insurance_file_path: null
  is_available: boolean
  license_document_number: null
  license_expiry_date: null
  license_file_path: null
  license_number: null
  registration_document_number: null
  registration_expiry_date: null
  registration_file_path: null
  total_rides: number
  updated_at: string
  address: string
  user: {
    email: string
    name: string
    phone: string
    profile_picture: null
    status: string
    user_id: string
  }
}

const AuthContext = createContext<AuthType | undefined>(undefined)

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuthContext must be used within a AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }: AuthProviderPropType) => {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [user, setUser] = useState<any | undefined>(undefined)
  const [isLoadingContextUser, setIsLoadingContextUser] =
    useState<boolean>(true)
  const privateApi = useAxiosPrivate()

  const fetchUser = async () => {
    try {
      console.log("Ran fetchuser")
      const fetchedUser = await privateApi.get(AUTH.DRIVER_PROFILE)
      if (fetchedUser) {
        setUser(fetchedUser.data)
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
  useEffect(() => {
    setIsLoadingContextUser(true)
    fetchUser()
  }, [accessToken])
  const refresh = useRefreshToken()

  useLayoutEffect(() => {
    const requestIntercept = api.interceptors.request.use(
      (config) => {
        console.log("Access token:", accessToken)
        if (!config.headers["Authorization"]) {
          config.headers["Authorization"] = `Bearer ${accessToken}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    const responseIntercept = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const prevRequest = error?.config
        if (error?.response?.status === 401 && !prevRequest?.sent) {
          prevRequest.sent = true
          const newAccessToken = await refresh()
          setAccessToken(newAccessToken)
          prevRequest.headers["Authorization"] = `Bearer ${newAccessToken}`
          return api(prevRequest)
        } else if (error?.response?.status === 403 && prevRequest?.sent) {
          setAccessToken(null)
          await signOut()
          setUser(undefined)
        }
        return Promise.reject(error)
      }
    )

    return () => {
      api.interceptors.request.eject(requestIntercept)
      api.interceptors.response.eject(responseIntercept)
    }
  }, [accessToken, refresh])

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        setAccessToken,
        isLoadingContextUser,
        fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
