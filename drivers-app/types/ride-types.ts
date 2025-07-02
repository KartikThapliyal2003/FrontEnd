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
}
