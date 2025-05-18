import axios from "axios"
import { refreshAccessToken } from "@/lib/authFunctions"
import { AUTH } from "@/constants/endpoints"

// List of public paths that don't require authentication
const PUBLIC_PATHS = [
  "/driver/login",
  "/driver/register",
  "/auth/send-otp",
  "/auth/verify-otp",
  "/auth/refresh-token",
  "/auth/logout",
]

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for handling cookies
})

console.log(`API base URL: ${process.env.NEXT_PUBLIC_API_URL}`)

// List of endpoints that don't require authentication
const PUBLIC_ENDPOINTS = [
  AUTH.SEND_OTP,
  AUTH.VERIFY_OTP,
  AUTH.REFRESH_TOKEN,
  AUTH.LOGOUT,
]

console.log("Public endpoints:", PUBLIC_ENDPOINTS)

// Helper to check if a URL is a public path
const isPublicPath = (url: string | undefined): boolean => {
  if (!url) return false
  return PUBLIC_PATHS.some((path) => url.includes(path))
}

// Create a function to create an interceptor with the current token
export const createAuthInterceptor = (getToken: () => string | null) => {
  return api.interceptors.request.use(
    (config) => {
      // Don't add auth header for public paths
      if (isPublicPath(config.url)) {
        return config
      }

      const token = getToken()
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error)
  )
}

// Response interceptor to handle auth errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Skip refresh for public paths
    if (isPublicPath(originalRequest.url)) {
      return Promise.reject(error)
    }

    // If error is not 401 or request has already been retried, reject
    if (error.response?.status !== 401 || originalRequest._retry) {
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

      return Promise.reject(error)
    } catch (refreshError) {
      return Promise.reject(refreshError)
    }
  }
)

export default api
