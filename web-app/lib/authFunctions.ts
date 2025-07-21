// Re-export all functions from auth.ts
export {
  sendOTP as sendOtp,
  verifyOTP as verifyOtp,
  createAccount,
  createVehicle,
  uploadDriverDocuments,
  signOut,
  getUserProfile as getUserFromDB,
  getVehicles,
  updateProfile,
  uploadProfilePicture,
  updateVehicle,
  deleteVehicle,
  isAuthenticated,
  type DriverType
} from "./auth"

// Vehicle type definition
export interface Vehicle {
  vehicle_id: string
  driver_id: string | null
  make: string
  model: string
  year: number
  license_plate: string
  vehicle_type: string | null
  created_at: string | null
  updated_at: string | null
}

// Type definitions
export interface UserResponse {
  isNewUser: boolean
  access_token?: string
  token?: string
  userId?: string
}

export interface ProfileUpdateData {
  name?: string
  phone?: string | null
  email?: string
  address?: string | null
  isDriver?: boolean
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

export interface SignupData {
  phone: string
  name: string
  email: string
  address: string
  profilePhoto?: File
}
