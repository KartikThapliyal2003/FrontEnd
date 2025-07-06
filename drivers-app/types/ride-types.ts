export type FareBreakdown = {
  baseFare: number
  distanceFare: number
  minimumFare: number
}

export type Rating = {
  id: string
  rideId: string
  driverId: string
  rating: number
  comment?: string
  createdAt: string
}

export type RideOption = {
  id: string
  name: string
  image: any
  price: number
  duration: string
  distance: string
  capacity: number
  fareBreakdown?: FareBreakdown | null
}

export interface Ride {
  id: string
  riderName: string
  pickupLocation: string
  dropLocation: string
  amount: string
  time: string
  distance: string
  status: "completed" | "cancelled" | "ongoing"
}

export type NearbyRide = {
  id: string
  pickupAddress: string
  dropoffAddress: string
  pickupLocation: {
    latitude: number
    longitude: number
  }
  dropoffLocation: {
    latitude: number
    longitude: number
  }
  distance: string
  duration: string
  fare: number
  timestamp: Date
  rider: {
    name: string
    rating: number
    totalRides: number
  }
  estimatedEarning: {
    base: number
    distance: number
    total: number
  }
  routeToPickup?: {
    distance: string
    duration: string
    polyline: string
  }
}

export type ApiRide = {
  ride_id: string
  user_id: string
  driver_id: string
  vehicle_id: string
  pickup_location: string
  dropoff_location: string
  pickup_address: string
  dropoff_address: string
  request_time: string
  pickup_time: string | null
  dropoff_time: string | null
  status: "requested" | "accepted" | "in_progress" | "completed" | "cancelled"
  base_fare: number
  distance_fare: number
  total_fare: number
  distance: number
  created_at: string
  updated_at: string
  user?: {
    name: string
    phone: string
    email: string
    profilePicture: string
    status: string
  }
}

export type CurrentRide = {
  ride_id: string
  user_id: string
  driver_id: string
  vehicle_id: string
  pickup_location: string
  dropoff_location: string
  pickup_address: string
  dropoff_address: string
  request_time: string
  pickup_time: string | null
  status: "accepted" | "in_progress"
  base_fare: number
  distance_fare: number
  total_fare: number
  distance: number
  created_at: string
  updated_at: string
  user?: {
    name: string
    phone: string
    email: string
    profilePicture: string
    status: string
  }
}
