export const AUTH = {
  SEND_OTP: "/auth/send-otp",
  VERIFY_OTP: "/auth/verify-otp",
  REFRESH_TOKEN: "/auth/refresh",
  LOGOUT: "/auth/logout",
  LOGOUT_ALL: "/auth/logout-all",
  PROFILE: "/auth/profile",
  PROFILE_PICTURE: "/auth/profile/picture",
  SIGNUP: "/auth/signup",
} as const

export const DRIVER = {
  PROFILE: "/auth/driver-profile",
  DOCUMENTS: "/auth/driver/documents",
  VEHICLES: "/drivers/vehicles",
} as const

export const RIDES = {
  TODAY: "/rides/driver/today",
  ALL: "/rides/driver/all",
  ACCEPT: (id: string) => `/rides/${id}/accept`,
} as const

export const MAPS = {
  AUTOCOMPLETE: "/maps/places/autocomplete",
  GEOCODE: "/maps/geocode",
  DIRECTIONS: "/maps/directions",
  PLACE_DETAILS: "/maps/place/details",
} as const
