import React, { useState, useRef, useEffect } from "react"
import { View, Text, TouchableOpacity, TextInput } from "react-native"
import { Colours } from "@/constants/colours"
import { Play, ArrowLeft } from "lucide-react-native"

type StartRideOTPProps = {
  rideId: string
  onStartRide: (rideId: string, otp: string) => Promise<void>
  onBack: () => void
  isLoading?: boolean
}

const StartRideOTP = ({ rideId, onStartRide, onBack, isLoading = false }: StartRideOTPProps) => {
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")
  const [isButtonEnabled, setIsButtonEnabled] = useState(false)
  const inputRef = useRef<TextInput>(null)

  // Handle button enable/disable based on OTP length
  useEffect(() => {
    setIsButtonEnabled(otp.length === 6)
  }, [otp])

  const handleStartRide = async () => {
    setError("")
    try {
      await onStartRide(rideId, otp)
    } catch (error) {
      setError("Invalid OTP. Please try again.")
    }
  }

  return (
    <View className="flex-1 bg-backgroundColor">
      {/* Header */}
      <View className="bg-primary px-6 py-8 rounded-b-3xl">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity
            onPress={onBack}
            className="w-10 h-10 bg-white/20 rounded-full items-center justify-center"
          >
            <ArrowLeft size={20} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-pbold ml-4">
            Start Ride
          </Text>
        </View>
        <Text className="text-white/80 text-center font-pmedium">
          Enter the OTP provided by the rider to start the trip
        </Text>
      </View>

      <View className="flex-1 px-6 py-8">
        {/* OTP Input */}
        <View className="bg-cardBg p-6 rounded-2xl mb-6 border border-cardBorder">
          <Text className="text-lg font-pbold text-textSecondary mb-4 text-center">
            Enter OTP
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
              Enter the 6-digit OTP from the rider
            </Text>
          )}
        </View>

        {/* Start Ride Button */}
        <TouchableOpacity
          onPress={handleStartRide}
          disabled={isLoading || !isButtonEnabled}
          className={`py-4 px-6 rounded-2xl mb-6 ${
            isLoading || !isButtonEnabled ? "bg-gray-300" : "bg-primary"
          }`}
          style={{
            shadowColor: isButtonEnabled ? Colours.primary : "#ccc",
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
              <Play size={24} color="white" />
            )}
            <Text className="text-white text-lg font-pbold ml-3">
              {isLoading ? "Starting Ride..." : "Start Ride"}
            </Text>
          </View>
        </TouchableOpacity>

     
      </View>
    </View>
  )
}

export default StartRideOTP 