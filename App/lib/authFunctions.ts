import { supabase } from "@/lib/supabase"
import * as SecureStore from "expo-secure-store"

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
    .eq('phone', "+" + phone)
    .single()

  let isNewUser = false

  // Create user record if it doesn't exist
  if (userError && userError.code === 'PGRST116') {
    isNewUser = true
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({
        phone: "+" + phone,
        status: 'active',
        auth_id: user.id  // Add the Supabase auth user ID
      })
      .select()
      .single()

    if (insertError) {
      throw new Error(`Failed to create user: ${insertError.message}`)
    }

    userRecord = newUser
  } else if (userError) {
    throw new Error(`Error fetching user: ${userError.message}`)
  }

  return { 
    access_token: session.access_token,
    isNewUser,
    user: userRecord 
  }
}

// Get user profile from database
export const getUserFromDB = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('phone', "+" + user.phone)
    .single()

  if (error) {
    throw new Error(`Failed to get user profile: ${error.message}`)
  }

  return data
}

// Update user profile
export const updateUserProfile = async (profileData: {
  name?: string
  email?: string
}) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error("User not authenticated")
  }

  const { data, error } = await supabase
    .from('users')
    .update(profileData)
    .eq('phone', "+" + user.phone)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update profile: ${error.message}`)
  }

  return data
}

// Upload profile picture to Supabase storage
export const uploadProfilePicture = async (imageUri: string) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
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

  // First, delete existing profile pictures for this user
  const { data: existingFiles, error: listError } = await supabase.storage
    .from('profile_pictures')
    .list(folderName)

  if (!listError && existingFiles && existingFiles.length > 0) {
    const filesToDelete = existingFiles.map(file => `${folderName}${file.name}`);
    await supabase.storage.from('profile_pictures').remove(filesToDelete);
  }

  // Convert image URI to file
  const response = await fetch(imageUri)
  const blob = await response.blob()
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

  // Upload to Supabase storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('profile_pictures')
    .upload(fullPath, arrayBuffer, {
      contentType: 'image/jpeg',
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

// Sign out user
export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`)
  }

  // Clear any locally stored tokens
  try {
    await SecureStore.deleteItemAsync("userToken")
  } catch (error) {
    // Ignore error if key doesn't exist
  }
}

// Check if user is authenticated
export const isAuthenticated = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return !!user
}

// Get current session
export const getCurrentSession = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}
