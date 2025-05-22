import { AUTH } from "@/constants/endpoints"
import api from "@/utils/api"
import AsyncStorage from "@react-native-async-storage/async-storage"

// Get user profile
export const getUserFromDB = async () => {
  const response = await api.get(AUTH.PROFILE)
  return response.data
}

// Sign up or login with phone number (sends OTP)
export const sendOTP = async (phone: string) => {
  const response = await api.post(AUTH.SIGNUP, { phone })
  return response.data
}

// Verify OTP and get token
export const verifyOTP = async (phone: string, otp: string) => {
  const response = await api.post(AUTH.VERIFY, { phone, otp })

  // Save JWT token if verification is successful
  if (response.data && response.data.access_token) {
    await AsyncStorage.setItem("userToken", response.data.access_token)
  }

  return response.data
}

// Update user profile
export const updateUserProfile = async (profileData: {
  name?: string
  gender?: string
  email?: string
}) => {
  const response = await api.put(AUTH.UPDATE_PROFILE, profileData)
  return response.data
}

// Upload profile picture
export const uploadProfilePicture = async (imageUri: string) => {
  const formData = new FormData()

  // Extract filename from uri
  const filename = imageUri.split("/").pop() || "profile.jpg"
  const match = /\.(\w+)$/.exec(filename)
  const type = match ? `image/${match[1]}` : "image/jpeg"

  // @ts-ignore
  formData.append("file", {
    uri: imageUri,
    name: filename,
    type,
  })

  const response = await api.post(AUTH.UPLOAD_PROFILE_PICTURE, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  })

  return response.data
}

// Get token from storage
export const getLocalToken = async () => {
  try {
    return await AsyncStorage.getItem("userToken")
  } catch (error) {
    console.error("Error retrieving token:", error)
    return null
  }
}

// Sign out user
export const signOut = async () => {
  try {
    await AsyncStorage.removeItem("userToken")
  } catch (error) {
    console.error("Error signing out:", error)
  }
}
