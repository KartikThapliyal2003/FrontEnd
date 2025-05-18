export const AUTH = {
  SEND_OTP: "/auth/send-otp",
  VERIFY_OTP: "/auth/verify-otp",
  LOGOUT: "/auth/logout",
  REFRESH_TOKEN: "/auth/refresh",
  PROFILE: "/auth/profile",
  UPDATE_PROFILE: "/auth/profile",
  UPLOAD_PROFILE_PICTURE: "/auth/profile/picture",
  DRIVER_PROFILE: "/auth/driver-profile",
  UPLOAD_DRIVER_DOCUMENT: "/auth/driver/documents",
}

export const DRIVER = {
  RIDES: "/driver/rides",
  CURRENT_RIDE: "/driver/current-ride",
  RIDE_HISTORY: "/driver/ride-history",
  EARNINGS: "/driver/earnings",
  VEHICLES: "/drivers/vehicles",
}

export const USER = {
  PROFILE: "/user/profile",
  BOOKINGS: "/user/bookings",
  PAYMENT_METHODS: "/user/payment-methods",
}
