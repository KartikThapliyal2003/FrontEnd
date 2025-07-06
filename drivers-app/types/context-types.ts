import { Database } from "./supabase"
import { CurrentRide } from "./ride-types"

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
