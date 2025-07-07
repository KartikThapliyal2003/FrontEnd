import { AUTH, DRIVER, RIDES } from "@/constants/endpoints"
import * as SecureStore from "expo-secure-store"
import api from "./api"
import { DriverType } from "@/types/context-types"
import { supabase } from "./supabase"
import { AxiosError } from "axios"

export type AuthResponse = {
  access_token: string
  isNewUser: boolean
}

// Function to send OTP
export const sendOTP = async (phone: string) => {
  try {
    const response = await api.post(AUTH.SEND_OTP, { phone })
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to verify OTP
export const verifyOTP = async (phone: string, otp: string) => {
  try {
    const response = await api.post<AuthResponse>(AUTH.VERIFY_OTP, {
      phone,
      otp,
      isDriver: true,
    })

    const { access_token } = response.data
    if (access_token) {
      await SecureStore.setItemAsync("access_token", access_token)
    }

    return response.data
  } catch (error) {
    throw error
  }
}

// Function to get user profile
export const getUserProfile = async () => {
  try {
    const response = await api.get<DriverType>(DRIVER.PROFILE)
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to update user profile
export const updateUserProfile = async (data: {
  name?: string
  email?: string
  address?: string
  licenseNumber?: string
}) => {
  try {
    console.log("A1")
    console.log(data)
    const response = await api.post<DriverType>(AUTH.PROFILE, {...data, isDriver: true})
    console.log("A2")
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to upload profile picture
export const uploadProfilePicture = async (file: FormData) => {
  try {
    console.log("Uploading profile picture with FormData:", file)

    const response = await api.post(AUTH.PROFILE_PICTURE, file, {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    })

    console.log("Profile picture upload response:", response.data)
    return response.data
  } catch (error) {
    console.error("Error uploading profile picture:", error)
    throw error
  }
}

// Function to sign up / complete profile
export const signUp = async (data: {
  phone: string
  name?: string
  email?: string
  profilePicture?: string
}) => {
  try {
    const response = await api.post(AUTH.SIGNUP, data)
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to logout
export const logout = async () => {
  try {
    // Get the current token to ensure we have it for the logout request
    const token = await SecureStore.getItemAsync("access_token")
    if (!token) {
      console.log("No access token found, clearing local storage only")
      await SecureStore.deleteItemAsync("access_token")
      return
    }

    // Make the logout request with the token
    await api.post(AUTH.LOGOUT)
    await SecureStore.deleteItemAsync("access_token")
  } catch (error) {
    if (error instanceof AxiosError) {
      console.log("Error logging out:", error.request)
      console.log("Error logging out:", error.response?.data)
      console.log("Error status:", error.response?.status)
    }
    // Even if the API call fails, clear the local token
    await SecureStore.deleteItemAsync("access_token")
    throw error
  }
}

// Function to logout from all devices
export const logoutAll = async () => {
  try {
    // Get the current token to ensure we have it for the logout request
    const token = await SecureStore.getItemAsync("access_token")
    if (!token) {
      console.log("No access token found, clearing local storage only")
      await SecureStore.deleteItemAsync("access_token")
      return
    }

    // Make the logout request with the token
    await api.post(AUTH.LOGOUT_ALL)
    await SecureStore.deleteItemAsync("access_token")
  } catch (error) {
    if (error instanceof AxiosError) {
      console.log("Error logging out from all devices:", error.response?.data)
      console.log("Error status:", error.response?.status)
    }
    // Even if the API call fails, clear the local token
    await SecureStore.deleteItemAsync("access_token")
    throw error
  }
}

// Function to check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const token = await SecureStore.getItemAsync("access_token")
    return !!token
  } catch (error) {
    return false
  }
}

// Function to update driver availability status
export const updateDriverAvailability = async (
  driverId: string,
  isAvailable: boolean
) => {
  try {
    const { error } = await supabase
      .from("drivers")
      .update({ is_available: isAvailable })
      .eq("driver_id", driverId)

    if (error) throw error
  } catch (error) {
    throw error
  }
}

// Function to update driver online status
export const updateDriverOnlineStatus = async (
  driverId: string,
  isOnline: boolean
) => {
  try {
    const { error } = await supabase
      .from("drivers")
      .update({ is_online: isOnline })
      .eq("driver_id", driverId)

    if (error) throw error
  } catch (error) {
    throw error
  }
}

// Function to update driver location
export const updateDriverLocation = async (
  driverId: string,
  location: { latitude: number; longitude: number }
) => {
  try {
    console.log("Updating location in database")
    const { error } = await supabase
      .from("drivers")
      .update({
        current_location: `(${location.longitude},${location.latitude})`,
        updated_at: new Date().toISOString()
      })
      .eq("driver_id", driverId)

    if (error) throw error
  } catch (error) {
    throw error
  }
}

// Function to get all rides for a driver
export const getAllRides = async (status?: string) => {
  try {
    const params = status ? { status } : {}
    const response = await api.get(RIDES.ALL, { params })
    return response.data
  } catch (error) {
    console.error("Error fetching all rides:", error)
    throw error
  }
}

export const getRideById = async (rideId: string) => {
  try {
    const response = await api.get(RIDES.ALL + "/" + rideId)
    return response.data
  } catch (error) {
    console.error("Error fetching ride by id:", error)
    throw error
  }
}

// Function to get driver's vehicles
export const getDriverVehicles = async () => {
  try {
    const response = await api.get(DRIVER.VEHICLES)
    return response.data
  } catch (error) {
    console.error("Error fetching driver vehicles:", error)
    throw error
  }
}

// Function to create vehicle
export const createVehicle = async (data: {
  vehicleType: "bike_lite" | "bike" | "auto" | "cab_economy" | "cab_premium" | "cab_xl"
  registrationNumber: string
  model: string
  make: string
  year: number
}) => {
  try {
    const response = await api.post(DRIVER.VEHICLES, data)
    return response.data
  } catch (error) {
    console.error("Error creating vehicle:", error)
    throw error
  }
}

// Function to upload driver documents
export const uploadDriverDocuments = async (formData: FormData) => {
  try {
    const response = await api.post(DRIVER.DOCUMENTS, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    })
    return response.data
  } catch (error) {
    console.error("Error uploading driver documents:", error)
    throw error
  }
}
