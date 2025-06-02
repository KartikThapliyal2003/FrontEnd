import CustomButton from "@/components/custom-button"
import FormInput from "@/components/form-input"
import { useUserContext } from "@/context/userContextProvider"
import { updateUserProfile } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import { router } from "expo-router"
import React, { useState } from "react"
import { Keyboard, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function EditProfileScreen() {
  const { user, fetchUser } = useUserContext()
  const [name, setName] = useState(user?.name || "")
  const [email, setEmail] = useState(user?.email || "")
  const [isLoading, setIsLoading] = useState(false)
  const [nameError, setNameError] = useState("")
  const [emailError, setEmailError] = useState("")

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
      showErrorToast("Error", errorMessage)
      console.error("Edit Profile Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-5 py-4">
          <Text className="text-2xl font-pbold text-textPrimary">
            Edit Profile
          </Text>
        </View>

        {/* Form */}
        <View className="px-5 space-y-6">
          <FormInput
            name="Name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChangeFunction={setName}
            errorText={nameError}
            setErrorText={setNameError}
          />

          <FormInput
            name="Email (Optional)"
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

        {/* Bottom Spacer */}
        <View className="h-7" />
      </ScrollView>
    </SafeAreaView>
  )
}
