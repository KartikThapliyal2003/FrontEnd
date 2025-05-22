import api from "@/utils/api"
import { AUTH, DRIVER } from "@/constants/endpoints"
import axios from "axios"

// No need for localStorage functions since we're using cookies and context
export const signOut = async (): Promise<void> => {
  try {
    await api.post(AUTH.LOGOUT)
  } catch (error) {
    console.error("Logout error:", error)
  }
}

export const getUserFromDB = async () => {
  try {
    const response = await api.get(AUTH.PROFILE)
    return response.data
  } catch (error) {
    console.error("Error fetching user:", error)
    return null
  }
}

// OTP specific functions
export const sendOtp = async (phone: string): Promise<void> => {
  const fullPhone = phone.startsWith("+91") ? phone : `+91${phone}`
  await api.post(AUTH.SEND_OTP, { phone: fullPhone })
}

export const verifyOtp = async (
  phone: string,
  otp: string,
  isDriver: boolean
): Promise<UserResponse> => {
  const fullPhone = phone.startsWith("+91") ? phone : `+91${phone}`
  const response = await api.post(AUTH.VERIFY_OTP, {
    phone: fullPhone,
    otp,
    isDriver,
  })
  return response.data
}

// Refresh token function
export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    // The refresh token will be automatically sent in the cookie
    const response = await api.post(AUTH.REFRESH_TOKEN)
    return response.data.access_token
  } catch (error) {
    console.error("Error refreshing token:", error)
    return null
  }
}

export interface ProfileUpdateData {
  name?: string
  phone?: string | null
  email?: string
  address?: string | null
  isDriver?: boolean
}

export const updateProfile = async (profileData: ProfileUpdateData) => {
  try {
    const response = await api.post(AUTH.UPDATE_PROFILE, {
      ...profileData,
      isDriver: true,
    })
    return response.data
  } catch (error) {
    console.error("Error updating profile:", error)
    throw error
  }
}

// Vehicle management functions
export const getVehicles = async () => {
  try {
    const response = await api.get(DRIVER.VEHICLES)
    console.log("response.data.vehicles", response.data.vehicles)
    return response.data.vehicles
  } catch (error) {
    console.error("Error fetching vehicles:", error)
    return null
  }
}

export interface VehicleData {
  vehicleType:
    | "bike_lite"
    | "bike"
    | "auto"
    | "cab_economy"
    | "cab_premium"
    | "cab_xl"
  registrationNumber: string
  model: string
  make: string
  year: number
}

export interface Vehicle extends VehicleData {
  id: string
  driverId: string
  isActive: boolean
  verificationStatus: string
  createdAt: string
}

export const createVehicle = async (vehicleData: VehicleData) => {
  try {
    const response = await api.post(DRIVER.VEHICLES, vehicleData)
    return response.data
  } catch (error) {
    console.error("Error creating vehicle:", error)
    throw error
  }
}

export const updateVehicle = async (
  vehicleId: string,
  vehicleData: Partial<VehicleData>
) => {
  try {
    const response = await api.put(
      `${DRIVER.VEHICLES}/${vehicleId}`,
      vehicleData
    )
    return response.data
  } catch (error) {
    console.error("Error updating vehicle:", error)
    throw error
  }
}

export const deleteVehicle = async (vehicleId: string) => {
  try {
    const response = await api.delete(`${DRIVER.VEHICLES}/${vehicleId}`)
    return response.data
  } catch (error) {
    console.error("Error deleting vehicle:", error)
    throw error
  }
}

export interface UserResponse {
  isNewUser: boolean
  token?: string
  userId?: string
}

export interface SignupData {
  phone: string
  name: string
  email: string
  address: string
  profilePhoto?: File
}

export async function createAccount(data: SignupData): Promise<void> {
  const fullPhone = data.phone.startsWith("+91")
    ? data.phone
    : `+91${data.phone}`
  await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
    ...data,
    phone: fullPhone,
  })
}
