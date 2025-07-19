import { supabase } from "./supabase"
import { DriverType } from "@/types/context-types"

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
  console.log("getUserProfile: called");
  const { data: { user } } = await supabase.auth.getUser()
  console.log("getUserProfile: supabase.auth.getUser() returned user:", user);
  if (!user) {
    console.log("getUserProfile: No user found, throwing error");
    throw new Error("User not authenticated")
  }
  // Get user data first
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('phone', "+"+user.phone)
    .single()
  console.log("getUserProfile: userData:", userData, "userError:", userError);
  if (userError) {
    console.log("getUserProfile: Failed to get user, throwing error:", userError.message);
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
  console.log("getUserProfile: driverData:", driverData, "driverError:", driverError);
  if (driverError) {
    console.log("getUserProfile: Failed to get driver profile, throwing error:", driverError.message);
    throw new Error(`Failed to get driver profile: ${driverError.message}`)
  }
  // Combine user and driver data according to DriverType interface
  const result = {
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
  console.log("getUserProfile: returning result:", result);
  return result
}

// Update driver profile
export const updateUserProfile = async (data: {
  name?: string
  email?: string
  address?: string
  license_number?: string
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
    ...(data.address && { address: data.address }),
    ...(data.license_number && { license_number: data.license_number })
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

// Upload profile picture to Supabase storage
export const uploadProfilePicture = async (imageUri: string) => {
  console.log("uploadProfilePicture called with imageUri:", imageUri);
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    console.error("User not authenticated in uploadProfilePicture");
    throw new Error("User not authenticated")
  }

  // Get user's auth_id from the database
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('auth_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (userError) {
    throw new Error(`Failed to get user auth_id: ${userError.message}`)
  }

  const authId = userData.auth_id
  const folderName = `${authId}/`
  const fileName = `profile-${Date.now()}.jpg`
  const fullPath = `${folderName}${fileName}`
  
  console.log("Using auth_id as folder:", authId);
  console.log("Full file path:", fullPath);

  // First, delete the entire folder for this user
  console.log("Deleting entire folder for user:", authId);
  const { data: existingFiles, error: listError } = await supabase.storage
    .from('profile_pictures')
    .list(folderName)

  if (listError) {
    console.error("Error listing existing files:", listError);
  } else if (existingFiles && existingFiles.length > 0) {
    const filesToDelete = existingFiles.map(file => `${folderName}${file.name}`);
    console.log("Deleting files:", filesToDelete);
    
    const { error: deleteError } = await supabase.storage
      .from('profile_pictures')
      .remove(filesToDelete)

    if (deleteError) {
      console.error("Error deleting existing files:", deleteError);
    } else {
      console.log("Successfully deleted entire folder");
    }
  }

  // Convert image URI to file
  console.log("Fetching image from URI...");
  const response = await fetch(imageUri)
  const blob = await response.blob()
  
  // Convert blob to array buffer for React Native
  const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result)
      } else {
        reject(new Error('Failed to convert blob to ArrayBuffer'))
      }
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(blob)
  })
  console.log("Image fetched and converted to arrayBuffer");

  // Upload to Supabase storage
  console.log("Uploading image to Supabase storage...");
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('profile_pictures')
    .upload(fullPath, arrayBuffer, {
      contentType: 'image/jpeg',
    })

  if (uploadError) {
    console.error("Failed to upload image to Supabase storage:", uploadError);
    throw new Error(`Failed to upload image: ${uploadError.message}`)
  }
  console.log("Image uploaded to Supabase storage:", uploadData);

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('profile_pictures')
    .getPublicUrl(fullPath)
  console.log("Public URL for uploaded image:", urlData?.publicUrl);

  // Update user profile with image URL
  console.log("Updating user profile with image URL...");
  const { data, error } = await supabase
    .from('users')
    .update({ profile_picture: urlData.publicUrl })
    .eq('phone', "+" + user.phone)
    .select()
    .single()

  if (error) {
    console.error("Failed to update user profile with image URL:", error);
    throw new Error(`Failed to update profile with image: ${error.message}`)
  }

  console.log("User profile updated with new profile picture:", data);
  return data
}

// Sign out user
export const logout = async () => {
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`)
  }
}

// Check if user is authenticated
export const isAuthenticated = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return !!user
}

// Update driver availability status
export const updateDriverAvailability = async (
  driverId: string,
  isAvailable: boolean
) => {
    const { error } = await supabase
      .from("drivers")
      .update({ is_available: isAvailable })
      .eq("driver_id", driverId)

  if (error) throw new Error(`Failed to update availability: ${error.message}`)
}

// Update driver online status
export const updateDriverOnlineStatus = async (
  driverId: string,
  isOnline: boolean
) => {
    const { error } = await supabase
      .from("drivers")
      .update({ is_online: isOnline })
      .eq("driver_id", driverId)

  if (error) throw new Error(`Failed to update online status: ${error.message}`)
}

// Update driver location
export const updateDriverLocation = async (
  driverId: string,
  location: { latitude: number; longitude: number }
) => {
    const { error } = await supabase
      .from("drivers")
      .update({
        current_location: `(${location.longitude},${location.latitude})`,
        updated_at: new Date().toISOString()
      })
      .eq("driver_id", driverId)

  if (error) throw new Error(`Failed to update location: ${error.message}`)
}

// Get all rides for a driver
export const getAllRides = async (status?: string) => {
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

  let query = supabase
    .from('rides')
    .select(`
      *,
      users!rides_user_id_fkey (name, phone, profile_picture),
      vehicles (make, model, vehicle_type, license_plate)
    `)
    .eq('driver_id', driverData.driver_id)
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
      vehicles (make, model, vehicle_type, license_plate),
      drivers!rides_driver_id_fkey (
        users!drivers_user_id_fkey (name, phone, profile_picture)
      )
    `)
    .eq('ride_id', rideId)
    .single()

  if (error) {
    throw new Error(`Failed to get ride: ${error.message}`)
  }

  return data
}

// Get driver's vehicles
export const getDriverVehicles = async () => {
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

  return data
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
export const uploadDriverDocuments = async (documentData: {
  licenseNumber?: string
  licenseExpiryDate?: string
  licenseImage?: string
  insuranceNumber?: string
  insuranceExpiryDate?: string
  insuranceImage?: string
  rcNumber?: string
  rcExpiryDate?: string
  rcImage?: string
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

  // Get user's auth_id for folder structure
  const { data: authUserData, error: authUserError } = await supabase
    .from('users')
    .select('auth_id')
    .eq('phone', "+" + user.phone)
    .single()

  if (authUserError) {
    throw new Error(`Failed to get user auth_id: ${authUserError.message}`)
  }

  const authId = authUserData.auth_id
  const folderName = `${authId}/`
  
  // Upload images to storage and prepare update data
  const updateData: any = {}

  if (documentData.licenseImage) {
    const fileName = `license-${Date.now()}.jpg`
    const fullPath = `${folderName}${fileName}`
    
    // First, delete existing license files in the folder
    const { data: existingFiles, error: listError } = await supabase.storage
      .from('driver_documents')
      .list(folderName)

    if (!listError && existingFiles && existingFiles.length > 0) {
      const licenseFiles = existingFiles.filter(file => file.name.startsWith('license-'));
      if (licenseFiles.length > 0) {
        const filesToDelete = licenseFiles.map(file => `${folderName}${file.name}`);
        await supabase.storage.from('driver_documents').remove(filesToDelete);
      }
    }

    const response = await fetch(documentData.licenseImage)
    const blob = await response.blob()
    
    // Convert blob to array buffer for React Native
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result)
        } else {
          reject(new Error('Failed to convert blob to ArrayBuffer'))
        }
      }
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(blob)
    })

    const { error: uploadError } = await supabase.storage
      .from('driver_documents')
      .upload(fullPath, arrayBuffer, {
        contentType: 'image/jpeg',
      })

    if (uploadError) {
      throw new Error(`Failed to upload license image: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('driver_documents')
      .getPublicUrl(fullPath)

    updateData.license_file_path = urlData.publicUrl
  }

  if (documentData.insuranceImage) {
    const fileName = `insurance-${Date.now()}.jpg`
    const fullPath = `${folderName}${fileName}`
    
    // First, delete existing insurance files in the folder
    const { data: existingFiles, error: listError } = await supabase.storage
      .from('driver_documents')
      .list(folderName)

    if (!listError && existingFiles && existingFiles.length > 0) {
      const insuranceFiles = existingFiles.filter(file => file.name.startsWith('insurance-'));
      if (insuranceFiles.length > 0) {
        const filesToDelete = insuranceFiles.map(file => `${folderName}${file.name}`);
        await supabase.storage.from('driver_documents').remove(filesToDelete);
      }
    }

    const response = await fetch(documentData.insuranceImage)
    const blob = await response.blob()
    
    // Convert blob to array buffer for React Native
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result)
        } else {
          reject(new Error('Failed to convert blob to ArrayBuffer'))
        }
      }
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(blob)
    })

    const { error: uploadError } = await supabase.storage
      .from('driver_documents')
      .upload(fullPath, arrayBuffer, {
        contentType: 'image/jpeg',
      })

    if (uploadError) {
      throw new Error(`Failed to upload insurance image: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('driver_documents')
      .getPublicUrl(fullPath)

    updateData.insurance_file_path = urlData.publicUrl
  }

  if (documentData.rcImage) {
    const fileName = `rc-${Date.now()}.jpg`
    const fullPath = `${folderName}${fileName}`
    
    // First, delete existing RC files in the folder
    const { data: existingFiles, error: listError } = await supabase.storage
      .from('driver_documents')
      .list(folderName)

    if (!listError && existingFiles && existingFiles.length > 0) {
      const rcFiles = existingFiles.filter(file => file.name.startsWith('rc-'));
      if (rcFiles.length > 0) {
        const filesToDelete = rcFiles.map(file => `${folderName}${file.name}`);
        await supabase.storage.from('driver_documents').remove(filesToDelete);
      }
    }

    const response = await fetch(documentData.rcImage)
    const blob = await response.blob()
    
    // Convert blob to array buffer for React Native
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result)
        } else {
          reject(new Error('Failed to convert blob to ArrayBuffer'))
        }
      }
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(blob)
    })

    const { error: uploadError } = await supabase.storage
      .from('driver_documents')
      .upload(fullPath, arrayBuffer, {
        contentType: 'image/jpeg',
      })

    if (uploadError) {
      throw new Error(`Failed to upload RC image: ${uploadError.message}`)
    }

    const { data: urlData } = supabase.storage
      .from('driver_documents')
      .getPublicUrl(fullPath)

    updateData.rc_file_path = urlData.publicUrl
  }

  // Add other document data
  if (documentData.licenseNumber) updateData.license_document_number = documentData.licenseNumber
  if (documentData.licenseExpiryDate) updateData.license_expiry_date = documentData.licenseExpiryDate
  if (documentData.insuranceNumber) updateData.insurance_document_number = documentData.insuranceNumber
  if (documentData.insuranceExpiryDate) updateData.insurance_expiry_date = documentData.insuranceExpiryDate
  if (documentData.rcNumber) updateData.rc_number = documentData.rcNumber
  if (documentData.rcExpiryDate) updateData.rc_expiry_date = documentData.rcExpiryDate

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
