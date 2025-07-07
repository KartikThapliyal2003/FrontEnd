import { AUTH } from "@/constants/endpoints"
import * as SecureStore from "expo-secure-store"
import api from "./api"
import { AxiosError } from "axios"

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
    const response = await api.post(AUTH.SEND_OTP, { phone })
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to verify OTP
export const verifyOTP = async (phone: string, otp: string) => {
  try {
    const response = await api.post<AuthResponse>(AUTH.VERIFY_OTP, {
      phone,
      otp,
      isDriver: false,
    })

    const { access_token } = response.data
    if (access_token) {
      await SecureStore.setItemAsync("access_token", access_token)
    }

    return response.data
  } catch (error) {
    throw error
  }
}

// Function to get user profile
export const getUserProfile = async () => {
  try {
    const response = await api.get<UserProfile>(AUTH.PROFILE)
    return response.data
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
    const response = await api.post<UserProfile>(AUTH.PROFILE, data)
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to upload profile picture
export const uploadProfilePicture = async (file: FormData) => {
  try {
    console.log("Uploading profile picture with FormData:", file);
    
    const response = await api.post(AUTH.PROFILE_PICTURE, file, {
      headers: {
        "Content-Type": "multipart/form-data",
        "Accept": "application/json",
      },
    });
    
    console.log("Profile picture upload response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    throw error;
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
    const response = await api.post(AUTH.SIGNUP, data)
    return response.data
  } catch (error) {
    throw error
  }
}

// Function to logout
export const logout = async () => {
  try {
    // Get the current token to ensure we have it for the logout request
    const token = await SecureStore.getItemAsync("access_token")
    if (!token) {
      console.log("No access token found, clearing local storage only")
      await SecureStore.deleteItemAsync("access_token")
      return
    }

    // Make the logout request with the token
    await api.post(AUTH.LOGOUT)
    await SecureStore.deleteItemAsync("access_token")
  } catch (error) {
    if (error instanceof AxiosError) {
      console.log("Error logging out:", error.response?.data)
      console.log("Error status:", error.response?.status)
    }
    // Even if the API call fails, clear the local token
    await SecureStore.deleteItemAsync("access_token")
    throw error
  }
}

// Function to logout from all devices
export const logoutAll = async () => {
  try {
    // Get the current token to ensure we have it for the logout request
    const token = await SecureStore.getItemAsync("access_token")
    if (!token) {
      console.log("No access token found, clearing local storage only")
      await SecureStore.deleteItemAsync("access_token")
      return
    }

    // Make the logout request with the token
    await api.post(AUTH.LOGOUT_ALL)
    await SecureStore.deleteItemAsync("access_token")
  } catch (error) {
    if (error instanceof AxiosError) {
      console.log("Error logging out from all devices:", error.response?.data)
      console.log("Error status:", error.response?.status)
    }
    // Even if the API call fails, clear the local token
    await SecureStore.deleteItemAsync("access_token")
    throw error
  }
}

// Function to check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const token = await SecureStore.getItemAsync("access_token")
    return !!token
  } catch (error) {
    return false
  }
}
