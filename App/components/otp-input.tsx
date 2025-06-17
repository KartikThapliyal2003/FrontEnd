import React, { useRef, useState } from "react"
import {
  NativeSyntheticEvent,
  TextInput,
  TextInputKeyPressEventData,
  View,
} from "react-native"

interface OtpInputProps {
  onOtpComplete: (otp: string) => void
}

const OtpInput: React.FC<OtpInputProps> = ({ onOtpComplete }) => {
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""])
  const inputRefs = useRef<TextInput[]>([])

  const handleChange = (value: string, index: number) => {
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Auto-move to next input on entry
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus()
    }

    // Check if OTP is complete and call the callback
    if (newOtp.every((digit) => digit) && newOtp.length === 6) {
      onOtpComplete(newOtp.join(""))
    }
  }

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    // Move to previous input on backspace when current is empty
    if (
      e.nativeEvent.key === "Backspace" &&
      !otp[index] &&
      index > 0 &&
      inputRefs.current[index - 1]
    ) {
      inputRefs.current[index - 1].focus()
    }
  }

  return (
    <View className="flex-row justify-between w-[85vw] mb-4">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <TextInput
          key={index}
          ref={(el) => {
            if (el) inputRefs.current[index] = el
          }}
          className="w-12 h-12 border-2 border-gray-300 rounded-lg text-center font-pbold text-sm"
          maxLength={1}
          keyboardType="number-pad"
          value={otp[index]}
          onChangeText={(value) => handleChange(value, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
        />
      ))}
    </View>
  )
}

export default OtpInput
