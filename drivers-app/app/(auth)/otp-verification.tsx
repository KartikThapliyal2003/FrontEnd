import CustomButton from "@/components/custom-button"
import OtpInput from "@/components/otp-input"
import AuthLayout from "@/components/ui/AuthLayout"
import { useUserContext } from "@/context/userContextProvider"
import { sendOTP, verifyOTP } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import { router, useLocalSearchParams } from "expo-router"
import React, { useEffect, useState } from "react"
import { ActivityIndicator, Keyboard, Pressable, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function OtpVerification() {
  const { phone } = useLocalSearchParams<{ phone: string }>()
  const {
    fetchUser,
    isLoading: isLoadingUser,
    user,
    isAuthenticated,
  } = useUserContext()
  const [otp, setOtp] = useState("")
  const [errorText, setErrorText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [countdown, setCountdown] = useState(60)
  const [isResendActive, setIsResendActive] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null

    if (countdown > 0 && !isResendActive) {
      timer = setTimeout(() => {
        setCountdown((prev) => prev - 1)
      }, 1000)
    } else if (countdown === 0 && !isResendActive) {
      setIsResendActive(true)
    }

    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [countdown, isResendActive])

  const handleResend = async () => {
    if (isResendActive && phone) {
      try {
        setIsLoading(true)
        await sendOTP(phone)
        setCountdown(60)
        setIsResendActive(false)
        showSuccessToast("Sent", "New verification code sent")
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Failed to send verification code"
        showErrorToast("Error", errorMessage)
        console.error("Resend OTP Error:", error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleVerify = async () => {
    try {
      Keyboard.dismiss()
      setErrorText("")
      setIsLoading(true)
      setIsVerifying(true)

      if (!otp || otp.length < 6) {
        setErrorText("Please enter the complete 6-digit verification code")
        setIsVerifying(false)
        return
      }

      if (!phone) {
        setErrorText("Phone number is missing")
        setIsVerifying(false)
        return
      }

      const response = await verifyOTP(phone, otp)

      if (!response.access_token) {
        throw new Error("Authentication failed: No token received")
      }

      await fetchUser()

      showSuccessToast("Success", "Phone number verified successfully")

      if (response.isNewUser) {
        router.replace({
          pathname: "/(auth)/complete-profile",
          params: { phone },
        })
      } else {
        router.replace("/(tabs)/home")
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to verify code"
      showErrorToast("Error", errorMessage)
      setErrorText(errorMessage)
      console.error("Verify OTP Error:", error)
    } finally {
      setIsLoading(false)
      setIsVerifying(false)
    }
  }

  // If user is already logged in, redirect to home
  useEffect(() => {
    if (isAuthenticated && !isVerifying) {
      router.replace("/(tabs)/home")
    }
  }, [isAuthenticated, isVerifying])

  // Show loading indicator while checking authentication status
  if (isLoadingUser) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#000" />
          <Text className="mt-4 text-textSecondary font-pregular">
            Checking authentication...
          </Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <AuthLayout
      title="Verify your phone"
      subtitle={`Enter the 6-digit verification code sent to ${phone || "your phone"}`}
    >
      <OtpInput onOtpComplete={(value) => setOtp(value)} />

      {errorText ? (
        <Text className="text-red-500 text-sm mt-1 mb-2 w-[85vw]">
          {errorText}
        </Text>
      ) : null}

      <CustomButton
        text="Verify & Continue"
        tailwindClasses="w-[85vw] mt-3"
        onPressFunction={handleVerify}
        type="primary"
        icon={null}
        isLoading={isLoading}
        isDisabled={otp.length < 6}
      />

      <View className="w-[85vw] flex items-end mt-2">
        <Pressable
          onPress={handleResend}
          disabled={!isResendActive || isLoading}
        >
          <Text
            className={`text-sm ${
              isResendActive && !isLoading
                ? "text-primary"
                : "text-gray-500"
            }`}
          >
            {isResendActive ? "Resend OTP" : `Resend OTP in ${countdown}s`}
          </Text>
        </Pressable>
      </View>
    </AuthLayout>
  )
}
