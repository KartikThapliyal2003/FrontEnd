import axios from "axios"
import { AUTH } from "@/constants/endpoints"

// List of public paths that don't require authentication
const PUBLIC_PATHS = [
  AUTH.SEND_OTP,
  AUTH.VERIFY_OTP,
  AUTH.REFRESH_TOKEN,
  AUTH.LOGOUT,
]

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for handling cookies
})

console.log(`API base URL: ${process.env.NEXT_PUBLIC_API_URL}`)

// Helper to check if a URL is a public path
const isPublicPath = (url: string | undefined): boolean => {
  if (!url) return false
  return PUBLIC_PATHS.some((path) => url.includes(path))
}

// Function to get the access token from localStorage
const getAccessToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("access_token")
  }
  return null
}

// Function to set the access token in localStorage
const setAccessToken = (token: string | null): void => {
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("access_token", token)
    } else {
      localStorage.removeItem("access_token")
    }
  }
}

// Function to refresh the access token
export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const response = await api.post(AUTH.REFRESH_TOKEN)
    const { access_token } = response.data

    if (access_token) {
      setAccessToken(access_token)
      return access_token
    }

    return null
  } catch (error) {
    console.error("Error refreshing token:", error)
    // Clear token on refresh failure
    setAccessToken(null)
    return null
  }
}

// Request interceptor to add auth header
api.interceptors.request.use(
  (config) => {
    // Don't add auth header for public paths
    if (isPublicPath(config.url)) {
      return config
    }

    const token = getAccessToken()
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor to handle auth errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Skip refresh for public paths
    if (isPublicPath(originalRequest?.url)) {
      return Promise.reject(error)
    }

    // Handle 403 - user not signed in, logout and redirect
    if (error.response?.status === 403) {
      // Clear tokens
      setAccessToken(null)
      
      // Redirect to login page if we're in browser
      if (typeof window !== "undefined") {
        window.location.href = "/driver/login"
      }
      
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
      setAccessToken(null)
      return Promise.reject(error)
    } catch (refreshError) {
      // If refresh failed, clear tokens and reject
      setAccessToken(null)
      return Promise.reject(refreshError)
    }
  }
)

export default api
