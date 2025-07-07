import { Database } from "./supabase"
import { CurrentRide, ApiRide } from "./ride-types"

type DriverDB = Database["public"]["Tables"]["drivers"]["Row"]

export interface UserContextType {
  user: DriverType | null
  isLoading: boolean
  fetchUser: () => Promise<void>
  logoutUser: () => Promise<void>
  isAuthenticated: boolean
  toggleAvailability: () => Promise<void>
  toggleOnlineStatus: () => Promise<void>
  currentRide: CurrentRide | null
  fetchCurrentRide: () => Promise<void>
  clearCurrentRide: () => void
  // New rides management
  rides: ApiRide[]
  ridesLoading: boolean
  fetchRides: () => Promise<void>
  refreshRides: () => Promise<void>
  getTodayRides: () => ApiRide[]
  getCompletedRides: () => ApiRide[]
  getRidesByStatus: (status: string) => ApiRide[]
  // Profile completion check
  isProfileComplete: boolean
  // Document verification check
  areDocumentsVerified: boolean
  // Ready to go online check
  isReadyToGoOnline: boolean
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

export interface DriverType extends DriverDB {
  users: UserType
}
