import CustomButton from "@/components/custom-button"
import FormInput from "@/components/form-input"
import ScreenLayout from "@/components/ui/ScreenLayout"
import UserAvatar from "@/components/ui/UserAvatar"
import { useUserContext } from "@/context/userContextProvider"
import { updateUserProfile, uploadProfilePicture } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import { router } from "expo-router"
import React, { useState, useEffect } from "react"
import { Keyboard, View, TouchableOpacity, Alert } from "react-native"
import { Camera } from "lucide-react-native"
import * as ImagePicker from "expo-image-picker"

export default function EditProfileScreen() {
  const { user, fetchUser } = useUserContext()
  const [name, setName] = useState(user?.name || "")
  const [email, setEmail] = useState(user?.email || "")
  const [isLoading, setIsLoading] = useState(false)
  const [nameError, setNameError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [imageUri, setImageUri] = useState<string | null>(user?.avatar || null)
  const [newImageUri, setNewImageUri] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setName(user.name || "")
      setEmail(user.email || "")
      setImageUri(user.avatar || null)
    }
  }, [user])

  const handleImagePick = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      
      if (status !== "granted") {
        Alert.alert("Permission Required", "Please allow access to your photo library to change your profile picture.")
        return
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0]
        setImageUri(selectedImage.uri) // Update UI immediately
        setNewImageUri(selectedImage.uri) // Store for later upload
      }
    } catch (error) {
      console.error("Error picking image:", error)
      showErrorToast("Image Error", "Failed to select image")
    }
  }

  const uploadProfileImage = async (uri: string) => {
    try {
      // Upload image using the Supabase implementation
      await uploadProfilePicture(uri)
      
      showSuccessToast("Success", "Profile picture updated")
    } catch (error) {
      console.error("Error uploading profile picture:", error)
      showErrorToast("Upload Error", "Failed to upload profile picture")
      throw error // Re-throw to handle in the parent function
    }
  }

  const handleSubmit = async () => {
    try {
      Keyboard.dismiss()
      setNameError("")
      setEmailError("")
      setIsLoading(true)

      // Basic validation
      if (!name.trim()) {
        setNameError("Please enter your name")
        return
      }

      // Update user profile
      await updateUserProfile({
        name: name.trim(),
        email: email.trim() || undefined,
      })

      // Upload profile picture if a new one was selected
      if (newImageUri) {
        await uploadProfileImage(newImageUri)
      }

      // Refresh user data
      await fetchUser()

      showSuccessToast("Success", "Profile updated successfully")

      // Navigate back
      router.back()
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update profile"
      showErrorToast("Update Failed", errorMessage)
      console.error("Edit Profile Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ScreenLayout title="Edit Profile">
      <View className="px-5">
        {/* Avatar with Edit Button */}
        <View className="items-center my-6">
          <View className="relative">
            <View className="bg-white p-1 rounded-full shadow-lg">
              <UserAvatar size="large" imageUri={imageUri} />
            </View>
            <TouchableOpacity 
              className="absolute bottom-0 right-0 bg-primary rounded-full p-3 shadow-md"
              onPress={handleImagePick}
              activeOpacity={0.7}
            >
              <Camera size={18} color="white" />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Form */}
        <View className="gap-4">
          <FormInput
            name="Name*"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChangeFunction={setName}
            errorText={nameError}
            setErrorText={setNameError}
          />

          <FormInput
            name="Email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChangeFunction={setEmail}
            errorText={emailError}
            setErrorText={setEmailError}
          />

          <CustomButton
            text="Save Changes"
            type="primary"
            onPressFunction={handleSubmit}
            tailwindClasses="w-full"
            icon={null}
            isLoading={isLoading}
            isDisabled={!name.trim()}
          />

          <CustomButton
            text="Cancel"
            type="secondary"
            onPressFunction={() => router.back()}
            tailwindClasses="w-full"
            icon={null}
            isLoading={false}
            isDisabled={false}
          />
        </View>
      </View>
    </ScreenLayout>
  )
}
