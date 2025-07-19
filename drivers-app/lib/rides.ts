import { supabase } from "./supabase"

// Get available rides for driver
export const getAvailableRides = async () => {
  const { data, error } = await supabase
    .from('rides')
    .select(`
      *,
      users!rides_user_id_fkey (name, phone, profile_picture)
    `)
    .eq('status', 'requested')
    .is('driver_id', null)
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(`Failed to get available rides: ${error.message}`)
  }

  return data
}

// Accept a ride
export const acceptRide = async (rideId: string, vehicleId?: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('driver_id, is_available')
    .eq('user_id', userData.user_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  if (!driverData.is_available) {
    throw new Error('Driver is not available')
  }

  // Get vehicle if not provided
  let selectedVehicleId = vehicleId
  if (!selectedVehicleId) {
    const { data: vehicles, error: vehicleError } = await supabase
      .from('vehicles')
      .select('vehicle_id')
      .eq('driver_id', driverData.driver_id)
      .limit(1)

    if (vehicleError || !vehicles || vehicles.length === 0) {
      throw new Error('No vehicle found for driver')
    }

    selectedVehicleId = vehicles[0].vehicle_id
  }

  // Check if ride is still available
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('*')
    .eq('ride_id', rideId)
    .eq('status', 'requested')
    .is('driver_id', null)
    .single()

  if (rideError || !ride) {
    throw new Error('Ride not available')
  }

  // Accept the ride
  const { data: updatedRide, error: updateError } = await supabase
    .from('rides')
    .update({
      driver_id: driverData.driver_id,
      vehicle_id: selectedVehicleId,
      status: 'accepted',
      pickup_time: new Date().toISOString()
    })
    .eq('ride_id', rideId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to accept ride: ${updateError.message}`)
  }

  // Update driver availability
  await supabase
    .from('drivers')
    .update({ is_available: false })
    .eq('driver_id', driverData.driver_id)

  return updatedRide
}

// Start ride
export const startRide = async (rideId: string, otpCode: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('driver_id')
    .eq('user_id', userData.user_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  // Verify OTP and start ride
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('*')
    .eq('ride_id', rideId)
    .eq('driver_id', driverData.driver_id)
    .eq('status', 'accepted')
    .single()

  if (rideError || !ride) {
    throw new Error('Ride not found')
  }

  // Check OTP
  if (ride.ride_otp !== otpCode) {
    throw new Error('Invalid OTP')
  }

  // Check if OTP is expired
  if (new Date() > new Date(ride.ride_otp_expires_at!)) {
    throw new Error('OTP expired')
  }

  // Start the ride
  const { data: updatedRide, error: updateError } = await supabase
    .from('rides')
    .update({
      status: 'in_progress',
      pickup_time: new Date().toISOString()
    })
    .eq('ride_id', rideId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to start ride: ${updateError.message}`)
  }

  return updatedRide
}

// Complete ride
export const completeRide = async (rideId: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('driver_id')
    .eq('user_id', userData.user_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  // Complete the ride
  const { data: updatedRide, error: updateError } = await supabase
    .from('rides')
    .update({
      status: 'completed',
      dropoff_time: new Date().toISOString()
    })
    .eq('ride_id', rideId)
    .eq('driver_id', driverData.driver_id)
    .eq('status', 'in_progress')
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to complete ride: ${updateError.message}`)
  }

  if (!updatedRide) {
    throw new Error('Ride not found or not in progress')
  }

  // Update driver availability
  await supabase
    .from('drivers')
    .update({ is_available: true })
    .eq('driver_id', driverData.driver_id)

  // Update driver stats
  await supabase.rpc('increment', {
    table_name: 'drivers',
    row_id: driverData.driver_id,
    column_name: 'total_rides',
    increment_by: 1
  })

  return updatedRide
}

// End ride early with OTP
export const endRideEarly = async (rideId: string, otpCode: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('driver_id')
    .eq('user_id', userData.user_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  // Verify early end OTP
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('*')
    .eq('ride_id', rideId)
    .eq('driver_id', driverData.driver_id)
    .eq('status', 'in_progress')
    .single()

  if (rideError || !ride) {
    throw new Error('Ride not found')
  }

  // Check early end OTP
  if (ride.early_end_otp !== otpCode) {
    throw new Error('Invalid early end OTP')
  }

  // Check if OTP is expired
  if (new Date() > new Date(ride.early_end_otp_expires_at!)) {
    throw new Error('Early end OTP expired')
  }

  // End ride early
  const { data: updatedRide, error: updateError } = await supabase
    .from('rides')
    .update({
      status: 'completed',
      dropoff_time: new Date().toISOString(),
      cancellation_reason: 'Early end requested'
    })
    .eq('ride_id', rideId)
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to end ride early: ${updateError.message}`)
  }

  // Update driver availability
  await supabase
    .from('drivers')
    .update({ is_available: true })
    .eq('driver_id', driverData.driver_id)

  return updatedRide
}

// Generate early end OTP
export const generateEarlyEndOTP = async (rideId: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('driver_id')
    .eq('user_id', userData.user_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  // Generate OTP
  const earlyEndOtp = Math.floor(100000 + Math.random() * 900000).toString()
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

  // Update ride with early end OTP
  const { data: updatedRide, error: updateError } = await supabase
    .from('rides')
    .update({
      early_end_otp: earlyEndOtp,
      early_end_otp_expires_at: otpExpiry.toISOString()
    })
    .eq('ride_id', rideId)
    .eq('driver_id', driverData.driver_id)
    .eq('status', 'in_progress')
    .select()
    .single()

  if (updateError) {
    throw new Error(`Failed to generate early end OTP: ${updateError.message}`)
  }

  if (!updatedRide) {
    throw new Error('Ride not found or not in progress')
  }

  return { earlyEndOtp }
}

// Get current active ride for driver
export const getCurrentRide = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver record
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select('driver_id')
    .eq('user_id', userData.user_id)
    .single()

  if (driverError || !driverData) {
    throw new Error('Driver not found')
  }

  // Get current ride (accepted or in_progress)
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select(`
      *,
      users!rides_user_id_fkey (name, phone, profile_picture),
      vehicles (make, model, vehicle_type, license_plate)
    `)
    .eq('driver_id', driverData.driver_id)
    .in('status', ['accepted', 'in_progress'])
    .single()

  if (rideError) {
    if (rideError.code === 'PGRST116') {
      return null // No current ride
    }
    throw new Error(`Failed to get current ride: ${rideError.message}`)
  }

  return ride
}

// Subscribe to ride requests (for real-time updates)
export const subscribeToRideRequests = (callback: (payload: any) => void) => {
  const subscription = supabase
    .channel('ride-requests')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'rides',
        filter: 'status=eq.requested'
      },
      callback
    )
    .subscribe()

  return subscription
}

// Subscribe to ride updates for driver
export const subscribeToRideUpdates = (driverId: string, callback: (payload: any) => void) => {
  const subscription = supabase
    .channel('ride-updates')
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'rides',
        filter: `driver_id=eq.${driverId}`
      },
      callback
    )
    .subscribe()

  return subscription
} 