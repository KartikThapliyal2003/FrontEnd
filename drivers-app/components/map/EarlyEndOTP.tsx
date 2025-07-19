import React, { useState, useRef, useEffect } from "react"
import { View, Text, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from "react-native"
import { Colours } from "@/constants/colours"
import { ArrowLeft, CheckCircle } from "lucide-react-native"
import { generateEarlyEndOTP } from "@/lib/rides"
import { showSuccessToast, showErrorToast } from "@/utils/toast"

type EarlyEndOTPProps = {
  rideId: string
  onConfirm: (otp: string) => void
  onBack: () => void
  isLoading?: boolean
}

const EarlyEndOTP = ({ rideId, onConfirm, onBack, isLoading = false }: EarlyEndOTPProps) => {
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")
  const [isGeneratingOTP, setIsGeneratingOTP] = useState(false)
  const [otpGenerated, setOtpGenerated] = useState(false)
  const [isButtonEnabled, setIsButtonEnabled] = useState(false)
  const inputRef = useRef<TextInput>(null)

  // Handle button enable/disable based on OTP length
  useEffect(() => {
    setIsButtonEnabled(otp.length === 6)
  }, [otp])

  const handleGenerateOTP = async () => {
    setIsGeneratingOTP(true)
    try {
      const response = await generateEarlyEndOTP(rideId)
      console.log("Early end OTP generated:", response.earlyEndOtp)
      setOtpGenerated(true)
      showSuccessToast("OTP Sent", "Early end OTP has been generated")
    } catch (error) {
      console.error("Failed to generate early end OTP:", error)
      showErrorToast("OTP Generation Failed", "Failed to generate early end OTP")
    } finally {
      setIsGeneratingOTP(false)
    }
  }

  const handleConfirm = () => {
    setError("")
    if (otp.length !== 6) {
      setError("Please enter a 6-digit OTP")
      return
    }
    onConfirm(otp)
  }

  return (
    <KeyboardAvoidingView 
      className="flex-1 bg-backgroundColor"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      {/* Header */}
      <View className="bg-primary px-6 py-8 rounded-b-3xl">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={onBack} className="mr-4">
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-pbold">
            Early End OTP
          </Text>
        </View>
        <Text className="text-white/80 font-pmedium">
          Enter the early end OTP to complete the ride
        </Text>
      </View>

      <View className="flex-1 px-6 py-6">
        {/* OTP Generation Section */}
        {!otpGenerated && (
          <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
            <Text className="text-lg font-pbold text-textSecondary mb-4">
              Generate Early End OTP
            </Text>
            <Text className="text-sm font-pregular text-textTertiary mb-4">
              You are more than 10 meters away from the dropoff location. An early end OTP is required to complete this ride.
            </Text>
            <TouchableOpacity
              onPress={handleGenerateOTP}
              disabled={isGeneratingOTP}
              className="bg-primary py-4 px-6 rounded-2xl"
              style={{
                shadowColor: Colours.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              }}
            >
              <View className="flex-row items-center justify-center">
                {isGeneratingOTP ? (
                  <View className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <CheckCircle size={24} color="white" />
                )}
                <Text className="text-white text-lg font-pbold ml-3">
                  {isGeneratingOTP ? "Generating..." : "Generate OTP"}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* OTP Input Section */}
        {otpGenerated && (
          <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
            <Text className="text-lg font-pbold text-textSecondary mb-4 text-center">
              Enter Early End OTP
            </Text>
            
            <TextInput
              ref={inputRef}
              value={otp}
              onChangeText={setOtp}
              placeholder="000000"
              placeholderTextColor={Colours.textLight}
              className="text-center text-3xl h-20 font-pbold text-textSecondary border-b-2 border-gray-200"
              keyboardType="numeric"
              maxLength={6}
            />
            
            {error ? (
              <Text className="text-red-500 text-sm font-pmedium mt-2 text-center">
                {error}
              </Text>
            ) : (
              <Text className="text-textLight text-sm font-pregular mt-2 text-center">
                Enter the 6-digit OTP that was generated
              </Text>
            )}
          </View>
        )}

        {/* Confirm Button */}
        {otpGenerated && (
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={isLoading || !isButtonEnabled}
            className={`py-4 px-6 rounded-2xl mb-6 ${
              isLoading || !isButtonEnabled ? "bg-gray-300" : "bg-green-600"
            }`}
            style={{
              shadowColor: isButtonEnabled ? "#059669" : "#ccc",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <View className="flex-row items-center justify-center">
              {isLoading ? (
                <View className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle size={24} color="white" />
              )}
              <Text className="text-white text-lg font-pbold ml-3">
                {isLoading ? "Completing..." : "Complete Ride"}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}

export default EarlyEndOTP 