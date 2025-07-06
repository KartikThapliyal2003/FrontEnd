import { AUTH } from "@/constants/endpoints"
import axios, { AxiosError } from "axios"
import * as SecureStore from "expo-secure-store"

// List of public paths that don't require authentication
const PUBLIC_PATHS = [
  AUTH.SEND_OTP,
  AUTH.VERIFY_OTP,
  AUTH.REFRESH_TOKEN,
  AUTH.LOGOUT,
]

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for handling cookies
})

// Helper to check if a URL is a public path
const isPublicPath = (url: string | undefined): boolean => {
  if (!url) return false
  return PUBLIC_PATHS.some((path) => url.includes(path))
}

// Function to get the access token from secure storage
const getAccessToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync("access_token")
}

// Function to refresh the access token
export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const response = await api.post(AUTH.REFRESH_TOKEN)
    const { access_token } = response.data

    if (access_token) {
      await SecureStore.setItemAsync("access_token", access_token)
      return access_token
    }

    return null
  } catch (error) {
    console.error("Error refreshing token:", error)
    return null
  }
}

// Request interceptor to add auth header
api.interceptors.request.use(
  async (config) => {
    console.log("request made", config.url, config.params)
    // Don't add auth header for public paths
    if (isPublicPath(config.url)) {
      return config
    }

    const token = await getAccessToken()
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor to handle auth errors and token refresh
api.interceptors.response.use(
  (response) => {
    console.log("response", response.data)
    return response
  },
  async (error) => {
    const originalRequest = error.config

    // Skip refresh for public paths
    if (isPublicPath(originalRequest?.url)) {
      return Promise.reject(error)
    }

    // If error is not 401 or request has already been retried, reject
    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      // Try to refresh the access token
      const newAccessToken = await refreshAccessToken()

      if (newAccessToken) {
        // Update the original request's auth header
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`
        // Retry the original request
        return api(originalRequest)
      }

      // If refresh failed, clear tokens and reject
      await SecureStore.deleteItemAsync("access_token")
      return Promise.reject(error)
    } catch (refreshError) {
      // If refresh failed, clear tokens and reject
      await SecureStore.deleteItemAsync("access_token")
      return Promise.reject(refreshError)
    }
  }
)

// Start ride API function
export const startRide = async (rideId: string, otp: string) => {
  try {
    const response = await api.put(`/rides/${rideId}/start`, {
      otp: otp
    })
    return response.data
  } catch (error) {
    if (error instanceof AxiosError) {
      console.error("Error starting ride:", error.response?.data)
    }
    console.error("Error starting ride:", error)
    throw error
  }
}

// Get driver's current ride API function
export const getDriverCurrentRide = async () => {
  try {
    const response = await api.get("/rides/driver/current")
    return response.data
  } catch (error: any) {
    console.error("Error fetching driver current ride:", error)
    // If no current ride, the API returns null, so we don't throw an error
    if (error.response?.status === 404) {
      return null
    }
    throw error
  }
}

// Generate early end OTP API function
export const generateEarlyEndOTP = async (rideId: string) => {
  try {
    const response = await api.post(`/rides/${rideId}/early-end-otp`)
    return response.data
  } catch (error) {
    if (error instanceof AxiosError) {
      console.error("Error generating early end OTP:", error.response?.data)
      throw error
    }
    console.error("Error generating early end OTP:", error)
    throw error
  }
}

// Complete ride API function
export const completeRide = async (rideId: string, earlyEndOTP?: string) => {
  try {
    const requestBody = earlyEndOTP ? { early_end_otp: earlyEndOTP } : {}
    const response = await api.put(`/rides/${rideId}/complete`, requestBody)
    return response.data
  } catch (error) {
    if (error instanceof AxiosError) {
      console.error("Error completing ride:", error.response?.data)
      throw error
    }
    console.error("Error completing ride:", error)
    throw error
  }
}

export default api
