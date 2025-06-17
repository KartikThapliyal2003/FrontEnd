import CustomButton from "@/components/custom-button"
import PhoneInput from "@/components/phone-input"
import { useUserContext } from "@/context/userContextProvider"
import { sendOTP } from "@/lib/auth"
import { showErrorToast } from "@/utils/toast"
import { router } from "expo-router"
import React, { useEffect, useState } from "react"
import { Keyboard, ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function LoginScreen() {
  const { isLoading: isLoadingUser, user } = useUserContext()
  const [phone, setPhone] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorText, setErrorText] = useState("")

  const handleContinue = async () => {
    try {
      Keyboard.dismiss()
      setErrorText("")
      setIsLoading(true)

      // Basic validation
      if (!phone || phone.length < 8) {
        setErrorText("Please enter a valid phone number")
        return
      }

      // Send OTP to the phone number
      await sendOTP(phone)

      // Navigate to OTP verification screen
      router.push({
        pathname: "/otp-verification",
        params: { phone },
      })
    } catch (error: any) {
      showErrorToast(
        "Error",
        error.response?.data?.message || "Failed to send verification code"
      )
      console.error("Send OTP Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!isLoadingUser && user) {
      router.replace("/home")
    }
  }, [isLoadingUser, user])

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 w-full flex gap-3 justify-center items-center bg-backgroundColor py-6">
          <Text className="text-3xl font-pextrabold text-textSecondary mb-2 w-[85vw]">
            Enter your phone
          </Text>
          <Text className="text-sm font-pregular text-textSecondary mb-6 w-[85vw]">
            We'll send you a verification code to confirm your identity
          </Text>

          <PhoneInput
            name="Phone Number"
            value={phone}
            onChangeFunction={(text) => setPhone(text)}
            placeholder="Enter your phone number"
            countryCode="+1"
            errorText={errorText}
            setErrorText={setErrorText}
          />

          <CustomButton
            text="Continue"
            tailwindClasses="w-[85vw] mt-3"
            onPressFunction={handleContinue}
            type="primary"
            icon={null}
            isLoading={isLoading}
            isDisabled={!phone || phone.length < 8}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
