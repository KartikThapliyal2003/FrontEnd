import { getLocalToken, signOut } from "@/lib/authFunctions"
import axios from "axios"

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use(
  async (config) => {
    try {
      const token = await getLocalToken()
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`
      }
    } catch (error) {
      console.error("Error accessing secure storage:", error)
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Handle 401 Unauthorized errors globally
    if (error.response && error.response.status === 401) {
      try {
        await signOut()
      } catch (storageError) {
        console.error("Error clearing token from storage:", storageError)
      }
    }
    return Promise.reject(error)
  }
)

export default api
