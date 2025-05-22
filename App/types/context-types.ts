export interface UserContextType {
  user: UserType | undefined
  isLoading: boolean
  fetchUser: () => Promise<void>
  logoutUser: () => Promise<void>
  isAuthenticated: boolean
}

export interface UserType {
  id: string | null
  name: string | null
  email: string | null
  avatar: string | null
  phone: string | null
}
