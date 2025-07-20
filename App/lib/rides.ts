import { supabase } from "./supabase"
import { VehicleType } from "@/types/supabase"

export interface CreateRideData {
  pickup_location: {
    latitude: number
    longitude: number
  }
  dropoff_location: {
    latitude: number
    longitude: number
  }
  pickup_address: string
  dropoff_address: string
  vehicle_type: VehicleType
  distance: number
  duration?: number // Duration in minutes
  promo_code?: string
}

// Book a new ride
export const bookRide = async (rideData: CreateRideData) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  // Get fare details for the vehicle type
  const { data: fareData, error: fareError } = await supabase
    .from('vehicle_type_fares')
    .select('*')
    .eq('vehicle_type', rideData.vehicle_type)
    .single()

  if (fareError || !fareData) {
    throw new Error('Invalid vehicle type or fare not configured')
  }

  // Calculate fare
  const baseFare = fareData.base_fare
  const distanceFare = rideData.distance * fareData.per_km_rate
  let totalFare = baseFare + distanceFare
  
  // Ensure minimum fare
  if (totalFare < fareData.minimum_fare) {
    totalFare = fareData.minimum_fare
  }

  // Handle promo code if provided
  let promoCodeId = null
  if (rideData.promo_code) {
    const { data: promoData, error: promoError } = await supabase
      .from('promotional_offers')
      .select('*')
      .eq('code', rideData.promo_code)
      .eq('is_active', true)
      .gte('expiry_date', new Date().toISOString())
      .lt('current_uses', 'max_uses')
      .single()

    if (!promoError && promoData) {
      promoCodeId = promoData.promo_id
      
      // Apply discount
      if (promoData.discount_type === 'percentage') {
        const discount = (totalFare * promoData.discount_amount) / 100
        const maxDiscount = promoData.max_discount_amount || discount
        totalFare -= Math.min(discount, maxDiscount)
      } else {
        totalFare -= promoData.discount_amount
      }

      // Ensure total doesn't go below minimum
      if (totalFare < fareData.minimum_fare) {
        totalFare = fareData.minimum_fare
      }
    }
  }

  // Generate OTP for ride
  const rideOtp = Math.floor(100000 + Math.random() * 900000).toString()
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  // Create ride record
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .insert({
      user_id: userData.user_id,
      pickup_location: `(${rideData.pickup_location.longitude},${rideData.pickup_location.latitude})`,
      dropoff_location: `(${rideData.dropoff_location.longitude},${rideData.dropoff_location.latitude})`,
      pickup_address: rideData.pickup_address,
      dropoff_address: rideData.dropoff_address,
      vehicle_type: rideData.vehicle_type,
      request_time: new Date().toISOString(),
      status: 'requested',
      distance: rideData.distance,
      duration: rideData.duration || null, // Store duration if provided
      base_fare: baseFare,
      distance_fare: distanceFare,
      total_fare: totalFare,
      promo_code_id: promoCodeId,
      ride_otp: rideOtp,
      ride_otp_expires_at: otpExpiry.toISOString()
    })
    .select()
    .single()

  if (rideError) {
    throw new Error(`Failed to create ride: ${rideError.message}`)
  }

  return ride
}

// Get user's rides
export const getUserRides = async (status?: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  let query = supabase
    .from('rides')
    .select(`
      *,
      drivers!rides_driver_id_fkey (
        users!drivers_user_id_fkey (name, phone, profile_picture)
      ),
      vehicles (make, model, vehicle_type, license_plate)
    `)
    .eq('user_id', userData.user_id)
    .order('created_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) {
    throw new Error(`Failed to get rides: ${error.message}`)
  }

  return data
}

// Get ride by ID
export const getRideById = async (rideId: string) => {
  const { data, error } = await supabase
    .from('rides')
    .select(`
      *,
      users!rides_user_id_fkey (name, phone, profile_picture),
      drivers!rides_driver_id_fkey (
        users!drivers_user_id_fkey (name, phone, profile_picture)
      ),
      vehicles (make, model, vehicle_type, license_plate)
    `)
    .eq('ride_id', rideId)
    .single()

  if (error) {
    throw new Error(`Failed to get ride: ${error.message}`)
  }

  return data
}

// Cancel ride
export const cancelRide = async (rideId: string, reason: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  // Check if ride exists and belongs to user
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('*')
    .eq('ride_id', rideId)
    .eq('user_id', userData.user_id)
    .single()

  if (rideError || !ride) {
    throw new Error('Ride not found')
  }

  if (ride.status === 'completed' || ride.status === 'cancelled') {
    throw new Error('Cannot cancel this ride')
  }

  // Update ride status
  const { data: updatedRide, error: updateError } = await supabase
    .from('rides')
    .update({
      status: 'cancelled',
      cancellation_reason: reason
    })
    .eq('ride_id', rideId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to cancel ride: ${updateError.message}`)
  }

  return updatedRide
}

// Rate ride
export const rateRide = async (rideId: string, rating: number, review?: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  // Get ride details
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('driver_id')
    .eq('ride_id', rideId)
    .eq('user_id', userData.user_id)
    .single()

  if (rideError || !ride) {
    throw new Error('Ride not found')
  }

  if (!ride.driver_id) {
    throw new Error('No driver assigned to this ride')
  }

  // Get driver's user ID
  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('user_id')
    .eq('driver_id', ride.driver_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  // Check if rating already exists
  const { data: existingRating } = await supabase
    .from('ratings')
    .select('rating_id')
    .eq('ride_id', rideId)
    .eq('from_user_id', userData.user_id)
    .single()

  if (existingRating) {
    throw new Error('Ride already rated')
  }

  // Create rating
  const { data: newRating, error: ratingError } = await supabase
    .from('ratings')
    .insert({
      ride_id: rideId,
      from_user_id: userData.user_id,
      to_user_id: driverData.user_id,
      rating,
      review
    })
    .select()
    .single()

  if (ratingError) {
    throw new Error(`Failed to submit rating: ${ratingError.message}`)
  }

  return newRating
}

// Get vehicle fares
export const getVehicleFares = async () => {
  const { data, error } = await supabase
    .from('vehicle_type_fares')
    .select('*')
    .order('vehicle_type')

  if (error) {
    throw new Error(`Failed to get vehicle fares: ${error.message}`)
  }

  return data
}

// Get promotional offers
export const getActivePromoCodes = async () => {
  const { data, error } = await supabase
    .from('promotional_offers')
    .select('*')
    .eq('is_active', true)
    .gte('expiry_date', new Date().toISOString())
    .lt('current_uses', 'max_uses')

  if (error) {
    throw new Error(`Failed to get promo codes: ${error.message}`)
  }

  return data
} 

// Get current active ride for user
export const getCurrentRide = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  // Get current ride (requested, accepted, or in_progress)
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select(`
      *,
      drivers!rides_driver_id_fkey (
        users!drivers_user_id_fkey (name, phone, profile_picture)
      ),
      vehicles (make, model, vehicle_type, license_plate)
    `)
    .eq('user_id', userData.user_id)
    .in('status', ['requested', 'accepted', 'in_progress'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (rideError) {
    if (rideError.code === 'PGRST116') {
      return null // No current ride
    }
    throw new Error(`Failed to get current ride: ${rideError.message}`)
  }

  return ride
}

// Subscribe to ride updates for user
export const subscribeToRideUpdates = (userId: string, callback: (payload: any) => void) => {
  const subscription = supabase
    .channel('user-ride-updates')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'rides',
        filter: `user_id=eq.${userId}`
      },
      callback
    )
    .subscribe()

  return subscription
} 