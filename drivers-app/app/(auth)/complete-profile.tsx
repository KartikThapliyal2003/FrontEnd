import CustomButton from "@/components/custom-button"
import FormInput from "@/components/form-input"
import AuthLayout from "@/components/ui/AuthLayout"
import { useUserContext } from "@/context/userContextProvider"
import { signUp } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import { router, useLocalSearchParams } from "expo-router"
import React, { useEffect, useState } from "react"
import { Keyboard } from "react-native"

export default function CompleteProfile() {
  const { phone } = useLocalSearchParams<{ phone: string }>()
  const { fetchUser, isLoading: isLoadingUser, user } = useUserContext()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [nameError, setNameError] = useState("")

  const handleSubmit = async () => {
    try {
      Keyboard.dismiss()
      setNameError("")
      setIsLoading(true)

      // Basic validation
      if (!name.trim()) {
        setNameError("Please enter your name")
        return
      }

      if (!phone) {
        showErrorToast("Error", "Phone number is missing")
        return
      }

      // Complete user profile
      await signUp({
        phone,
        name: name.trim(),
        email: email.trim() || undefined,
      })

      // Refresh user data
      await fetchUser()

      showSuccessToast("Success", "Profile updated successfully")

      // Navigate to home screen
      router.replace("/(tabs)/home")
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to update profile"
      showErrorToast("Error", errorMessage)
      console.error("Complete Profile Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // If user is already registered, redirect to home
  useEffect(() => {
    if (!isLoadingUser && user) {
      router.replace("/(tabs)/home")
    }
  }, [isLoadingUser, user])

  return (
    <AuthLayout
      title="Complete your profile"
      subtitle="Please provide your details to complete registration"
    >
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
        errorText=""
        setErrorText={() => {}}
      />

      <CustomButton
        text="Complete Registration"
        tailwindClasses="w-[85vw] mt-6"
        onPressFunction={handleSubmit}
        type="primary"
        icon={null}
        isLoading={isLoading}
        isDisabled={!name.trim()}
      />
    </AuthLayout>
  )
}
