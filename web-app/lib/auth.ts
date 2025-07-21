import { supabase } from "./supabase"

// Driver type definition
export interface DriverType {
  driver_id: string
  user_id: string | null
  is_available: boolean | null
  is_online: boolean | null
  average_rating: number | null
  total_rides: number | null
  verification_status: string | null
  documents_verification_status: string | null
  documents_verification_date: string | null
  documents_rejection_reason: string | null
  documents_verified_by: string | null
  license_number: string | null
  license_document_number: string | null
  license_expiry_date: string | null
  license_file_path: string | null
  insurance_document_number: string | null
  insurance_expiry_date: string | null
  insurance_file_path: string | null
  rc_number: string | null
  rc_expiry_date: string | null
  rc_file_path: string | null
  address: string | null
  current_location: unknown | null
  created_at: string | null
  updated_at: string | null
  vehicles?: any[]
  users?: {
    user_id: string
    name: string | null
    phone: string
    email: string | null
    profile_picture: string | null
    status: string | null
    created_at: string | null
    updated_at: string | null
  }
}

// Send OTP to phone number using Supabase auth
export const sendOTP = async (phone: string) => {
  const { data, error } = await supabase.auth.signInWithOtp({
    phone,
  })

  if (error) {
    throw new Error(error.message)
  }

  return { message: "OTP sent successfully" }
}

// Verify OTP and sign in user
export const verifyOTP = async (phone: string, otp: string) => {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token: otp,
    type: 'sms'
  })

  if (error) {
    throw new Error(error.message)
  }

  const { user, session } = data
  
  if (!user || !session) {
    throw new Error("Invalid OTP")
  }

  // Check if user record exists in users table
  let { data: userRecord, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('phone', phone)
    .single()

  let isNewUser = false

  // Create user record if it doesn't exist
  if (userError && userError.code === 'PGRST116') {
    isNewUser = true
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({
        phone: phone,
        status: 'active',
        auth_id: user.id  // Add the Supabase auth user ID
      })
      .select()
      .single()

    if (insertError) {
      throw new Error(`Failed to create user: ${insertError.message}`)
    }

    userRecord = newUser

    // Create driver record for new users
    const { error: driverError } = await supabase
      .from('drivers')
      .insert({
        user_id: userRecord.user_id,
        verification_status: 'pending',
        is_online: false,
        is_available: false,
        total_rides: 0,
        average_rating: 0.00
      })

    if (driverError) {
      throw new Error(`Failed to create driver record: ${driverError.message}`)
    }
  } else if (userError) {
    throw new Error(`Error fetching user: ${userError.message}`)
  }

  return { 
    access_token: session.access_token,
    isNewUser 
  }
}

// Get driver profile with user details
export const getUserProfile = async (): Promise<DriverType> => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user data first
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  // Get driver data
  const { data: driverData, error: driverError } = await supabase
    .from('drivers')
    .select(`
      *,
      vehicles (*)
    `)
    .eq('user_id', userData.user_id)
    .single()

  if (driverError) {
    throw new Error(`Failed to get driver profile: ${driverError.message}`)
  }

  // Combine user and driver data according to DriverType interface
  return {
    ...driverData,
    users: {
      user_id: userData.user_id,
      name: userData.name,
      phone: userData.phone,
      email: userData.email,
      profile_picture: userData.profile_picture,
      status: userData.status,
      created_at: userData.created_at,
      updated_at: userData.updated_at,
    }
  }
}

// Create user account
export const createAccount = async (data: {
  phone: string
  name: string
  email: string
  address: string
}) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Update user record
  const { error: userError } = await supabase
    .from('users')
    .update({
      name: data.name,
      email: data.email
    })
    .eq('phone', data.phone)

  if (userError) {
    throw new Error(`Failed to update user: ${userError.message}`)
  }

  // Update driver record
  const { data: userData } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', data.phone)
    .single()

  if (userData) {
    const { error: driverError } = await supabase
      .from('drivers')
      .update({
        address: data.address
      })
      .eq('user_id', userData.user_id)

    if (driverError) {
      throw new Error(`Failed to update driver: ${driverError.message}`)
    }
  }

  return { success: true }
}

// Create vehicle
export const createVehicle = async (data: {
  vehicleType: "bike_lite" | "bike" | "auto" | "cab_economy" | "cab_premium" | "cab_xl"
  registrationNumber: string
  model: string
  make: string
  year: number
}) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver ID first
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

  if (driverError) {
    throw new Error(`Failed to get driver: ${driverError.message}`)
  }

  // Check if license plate already exists
  const { data: existingVehicle } = await supabase
    .from('vehicles')
    .select('vehicle_id')
    .eq('license_plate', data.registrationNumber)
    .single()

  if (existingVehicle) {
    throw new Error('License plate number already exists')
  }

  const { data: vehicle, error } = await supabase
    .from('vehicles')
    .insert({
      driver_id: driverData.driver_id,
      make: data.make,
      model: data.model,
      year: data.year,
      license_plate: data.registrationNumber,
      vehicle_type: data.vehicleType
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create vehicle: ${error.message}`)
  }

  return vehicle
}

// Upload driver documents
export const uploadDriverDocuments = async (formData: FormData) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver ID first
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

  if (driverError) {
    throw new Error(`Failed to get driver: ${driverError.message}`)
  }

  const authId = user.id  // Use Supabase auth user ID
  const folderName = `${authId}/`

  // Prepare update data
  const updateData: any = {}

  // Handle license document
  const licenseFile = formData.get('licenseFile') as File
  if (licenseFile && licenseFile.size > 0) {
    const fileName = `license-${Date.now()}.jpg`
    const fullPath = `${folderName}${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('driver_documents')
      .upload(fullPath, licenseFile, {
        cacheControl: '3600',
        upsert: true
      })

    if (uploadError) {
      throw new Error(`Failed to upload license document: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('driver_documents')
      .getPublicUrl(fullPath)

    updateData.license_file_path = urlData.publicUrl
  }

  // Handle insurance document
  const insuranceFile = formData.get('insuranceFile') as File
  if (insuranceFile && insuranceFile.size > 0) {
    const fileName = `insurance-${Date.now()}.jpg`
    const fullPath = `${folderName}${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('driver_documents')
      .upload(fullPath, insuranceFile, {
        cacheControl: '3600',
        upsert: true
      })

    if (uploadError) {
      throw new Error(`Failed to upload insurance document: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('driver_documents')
      .getPublicUrl(fullPath)

    updateData.insurance_file_path = urlData.publicUrl
  }

  // Handle RC document
  const rcFile = formData.get('rcFile') as File
  if (rcFile && rcFile.size > 0) {
    const fileName = `rc-${Date.now()}.jpg`
    const fullPath = `${folderName}${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('driver_documents')
      .upload(fullPath, rcFile, {
        cacheControl: '3600',
        upsert: true
      })

    if (uploadError) {
      throw new Error(`Failed to upload RC document: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('driver_documents')
      .getPublicUrl(fullPath)

    updateData.rc_file_path = urlData.publicUrl
  }

  // Add document numbers and expiry dates
  const licenseNumber = formData.get('licenseNumber') as string
  if (licenseNumber) updateData.license_document_number = licenseNumber

  const licenseExpiryDate = formData.get('licenseExpiryDate') as string
  if (licenseExpiryDate) updateData.license_expiry_date = licenseExpiryDate

  const insuranceNumber = formData.get('insuranceNumber') as string
  if (insuranceNumber) updateData.insurance_document_number = insuranceNumber

  const insuranceExpiryDate = formData.get('insuranceExpiryDate') as string
  if (insuranceExpiryDate) updateData.insurance_expiry_date = insuranceExpiryDate

  const rcNumber = formData.get('rcNumber') as string
  if (rcNumber) updateData.rc_number = rcNumber

  const rcExpiryDate = formData.get('rcExpiryDate') as string
  if (rcExpiryDate) updateData.rc_expiry_date = rcExpiryDate

  // Update driver record
  const { data, error } = await supabase
    .from('drivers')
    .update({
      ...updateData,
      documents_verification_status: 'pending'
    })
    .eq('driver_id', driverData.driver_id)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update documents: ${error.message}`)
  }

  return data
}

// Sign out user
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`)
  }
}

// Get vehicles
export const getVehicles = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get driver ID first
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

  if (driverError) {
    throw new Error(`Failed to get driver: ${driverError.message}`)
  }

  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('driver_id', driverData.driver_id)

  if (error) {
    throw new Error(`Failed to get vehicles: ${error.message}`)
  }
  console.log("getVehicles: data:", data)
  return data
}

// Update profile
export const updateProfile = async (data: {
  name?: string
  email?: string
  address?: string
}) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get user ID first
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('user_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user: ${userError.message}`)
  }

  // Separate user and driver fields
  const userFields = {
    ...(data.name && { name: data.name }),
    ...(data.email && { email: data.email })
  }

  const driverFields = {
    ...(data.address && { address: data.address })
  }

  // Update user fields if any
  if (Object.keys(userFields).length > 0) {
    const { error: updateUserError } = await supabase
      .from('users')
      .update(userFields)
      .eq('user_id', userData.user_id)

    if (updateUserError) {
      throw new Error(`Failed to update user: ${updateUserError.message}`)
    }
  }

  // Update driver fields if any
  if (Object.keys(driverFields).length > 0) {
    const { error: updateDriverError } = await supabase
      .from('drivers')
      .update(driverFields)
      .eq('user_id', userData.user_id)

    if (updateDriverError) {
      throw new Error(`Failed to update driver: ${updateDriverError.message}`)
    }
  }

  // Return updated profile
  return await getUserProfile()
}

// Upload profile picture
export const uploadProfilePicture = async (file: File) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Use Supabase auth user ID for folder structure
  const authId = user.id
  const folderName = `${authId}/`
  const fileName = `profile-${Date.now()}.jpg`
  const fullPath = `${folderName}${fileName}`

  // First, delete the entire folder for this user
  const { data: existingFiles, error: listError } = await supabase.storage
    .from('profile_pictures')
    .list(folderName)

  if (listError) {
    console.error("Error listing existing files:", listError)
  } else if (existingFiles && existingFiles.length > 0) {
    const filesToDelete = existingFiles.map(file => `${folderName}${file.name}`)
    
    const { error: deleteError } = await supabase.storage
      .from('profile_pictures')
      .remove(filesToDelete)

    if (deleteError) {
      console.error("Error deleting existing files:", deleteError)
    } else {
      console.log("Successfully deleted existing profile pictures")
    }
  }

  // Upload to Supabase storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('profile_pictures')
    .upload(fullPath, file, {
      cacheControl: '3600',
      upsert: true
    })

  if (uploadError) {
    throw new Error(`Failed to upload image: ${uploadError.message}`)
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('profile_pictures')
    .getPublicUrl(fullPath)

  // Update user profile with image URL
  const { data, error } = await supabase
    .from('users')
    .update({ profile_picture: urlData.publicUrl })
    .eq('phone', "+" + user.phone)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update profile with image: ${error.message}`)
  }

  return data
}

// Delete vehicle
export const deleteVehicle = async (vehicleId: string) => {
  const { error } = await supabase
    .from('vehicles')
    .delete()
    .eq('vehicle_id', vehicleId)

  if (error) {
    throw new Error(`Failed to delete vehicle: ${error.message}`)
  }

  return { success: true }
}

// Update vehicle
export const updateVehicle = async (
  vehicleId: string,
  vehicleData: {
    make?: string
    model?: string
    year?: number
    license_plate?: string
    vehicle_type?: string
  }
) => {
  const { data, error } = await supabase
    .from('vehicles')
    .update(vehicleData)
    .eq('vehicle_id', vehicleId)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update vehicle: ${error.message}`)
  }

  return data
}

// Check if user is authenticated
export const isAuthenticated = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return !!user
} 