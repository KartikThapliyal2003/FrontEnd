import { supabase } from "./supabase"
import * as SecureStore from "expo-secure-store"

export type AuthResponse = {
  access_token: string
  isNewUser: boolean
}

export type UserProfile = {
  userId: string
  name: string
  phone: string
  email: string
  profilePicture: string
  status: string
  createdAt: string
}

// Function to send OTP
export const sendOTP = async (phone: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
    })

    if (error) {
      throw error
    }

    return { message: "OTP sent successfully" }
  } catch (error) {
    throw error
  }
}

// Function to verify OTP
export const verifyOTP = async (phone: string, otp: string) => {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'sms'
    })

    if (error) {
      throw error
    }

    const { user, session } = data
    
    if (!user || !session) {
      throw new Error("Invalid OTP")
    }

    // Store the access token
    if (session.access_token) {
      await SecureStore.setItemAsync("access_token", session.access_token)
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
      isNewUser 
    }
  } catch (error) {
    throw error
  }
}

// Function to get user profile
export const getUserProfile = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('phone', "+" + user.phone)
      .single()

    if (error) {
      throw new Error(`Failed to get user: ${error.message}`)
    }

    return {
      userId: userData.user_id,
      name: userData.name || '',
      phone: userData.phone,
      email: userData.email || '',
      profilePicture: userData.profile_picture || '',
      status: userData.status,
      createdAt: userData.created_at,
    }
  } catch (error) {
    throw error
  }
}

// Function to update user profile
export const updateUserProfile = async (data: {
  name?: string
  email?: string
  address?: string
}) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('user_id')
      .eq('phone', "+" + user.phone)
      .single()

    if (userError) {
      throw new Error(`Failed to get user: ${userError.message}`)
    }

    const updateData: any = {}
    if (data.name) updateData.name = data.name
    if (data.email) updateData.email = data.email

    const { data: updatedUser, error: updateError } = await supabase
      .from('users')
      .update(updateData)
      .eq('user_id', userData.user_id)
      .select()
      .single()

    if (updateError) {
      throw new Error(`Failed to update user: ${updateError.message}`)
    }

    return {
      userId: updatedUser.user_id,
      name: updatedUser.name || '',
      phone: updatedUser.phone,
      email: updatedUser.email || '',
      profilePicture: updatedUser.profile_picture || '',
      status: updatedUser.status,
      createdAt: updatedUser.created_at,
    }
  } catch (error) {
    throw error
  }
}

// Function to upload profile picture
export const uploadProfilePicture = async (imageUri: string) => {
  try {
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
  } catch (error) {
    throw error
  }
}

// Function to sign up / complete profile
export const signUp = async (data: {
  phone: string
  name?: string
  email?: string
  profilePicture?: string
}) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error("User not authenticated")
    }

    const updateData: any = {}
    if (data.name) updateData.name = data.name
    if (data.email) updateData.email = data.email

    const { data: updatedUser, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('phone', "+" + user.phone)
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to update user: ${error.message}`)
    }

    return {
      userId: updatedUser.user_id,
      name: updatedUser.name || '',
      phone: updatedUser.phone,
      email: updatedUser.email || '',
      profilePicture: updatedUser.profile_picture || '',
      status: updatedUser.status,
      createdAt: updatedUser.created_at,
    }
  } catch (error) {
    throw error
  }
}

// Function to logout
export const logout = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      throw new Error(`Failed to sign out: ${error.message}`)
    }

    // Clear local storage
    await SecureStore.deleteItemAsync("access_token")
  } catch (error) {
    console.error("Error logging out:", error)
    // Even if the API call fails, clear the local token
    await SecureStore.deleteItemAsync("access_token")
    throw error
  }
}

// Function to logout from all devices
export const logoutAll = async () => {
  try {
    // Supabase doesn't have a built-in logout from all devices
    // We'll just do a regular logout
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      throw new Error(`Failed to sign out: ${error.message}`)
    }

    // Clear local storage
    await SecureStore.deleteItemAsync("access_token")
  } catch (error) {
    console.error("Error logging out from all devices:", error)
    // Even if the API call fails, clear the local token
    await SecureStore.deleteItemAsync("access_token")
    throw error
  }
}

// Function to check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    return !!user
  } catch (error) {
    return false
  }
}
