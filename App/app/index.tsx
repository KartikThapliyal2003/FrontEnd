import CustomButton from "@/components/custom-button"
import PhoneInput from "@/components/phone-input"
import { useUserContext } from "@/context/userContextProvider"
import { sendOTP } from "@/lib/authFunctions"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import { router } from "expo-router"
import { useEffect, useState } from "react"
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Index() {
  const { isLoading: isLoadingUser, user } = useUserContext()
  const [phoneNumber, setPhoneNumber] = useState("")
  const [errorText, setErrorText] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleContinue = async () => {
    try {
      Keyboard.dismiss()
      setErrorText("")
      setIsLoading(true)

      // Basic validation
      if (!phoneNumber || phoneNumber.length < 10) {
        setErrorText("Please enter a valid phone number")
        return
      }

      // Format phone number with country code
      const formattedPhone = `+91${phoneNumber}`

      // Send OTP to the phone number
      await sendOTP(formattedPhone)

      showSuccessToast(
        "OTP Sent",
        `Verification code sent to ${formattedPhone}`
      )

      // Navigate to OTP verification screen with phone number as parameter
      router.push({
        pathname: "/(auth)/otp-verification",
        params: { phone: formattedPhone },
      })
    } catch (error: any) {
      // Handle specific API errors
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to send verification code"
      showErrorToast("Error", errorMessage)
      console.log("OTP Send Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Redirect to home if already logged in
  useEffect(() => {
    if (!isLoadingUser && user) {
      router.replace("/home")
    }
  }, [isLoadingUser, user])

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            <View
              className={`flex-1 w-full flex gap-5 justify-center items-center bg-backgroundColor py-6`}
            >
              <View className="flex items-center justify-center mb-8">
                <Image
                  source={require("@/assets/images/dela-logo.png")}
                  style={{ width: 100, height: 100 }}
                  resizeMode="contain"
                  className="rounded-xl"
                />
                <Text className="text-4xl font-pextrabold text-textSecondary mt-4">
                  Dela
                </Text>
              </View>

              <Text className="text-lg font-pregular text-textSecondary w-[85vw] text-center mb-6">
                Your reliable ride, just a tap away. Fast, safe & affordable.
              </Text>

              <PhoneInput
                name="Phone Number"
                placeholder="Enter your mobile number"
                countryCode="+91"
                value={phoneNumber}
                onChangeFunction={setPhoneNumber}
                errorText={errorText}
                setErrorText={setErrorText}
              />

              <CustomButton
                isLoading={isLoading}
                isDisabled={phoneNumber.length < 10}
                text="Continue"
                tailwindClasses="w-[85vw] mt-3"
                onPressFunction={handleContinue}
                type="primary"
                icon={null}
              />
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
