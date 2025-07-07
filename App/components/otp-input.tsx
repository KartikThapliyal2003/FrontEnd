import React, { useState } from "react"
import { View, Text, Keyboard, StyleSheet } from "react-native"
import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from "react-native-confirmation-code-field"
import { Colours } from "@/constants/colours"

interface OtpInputProps {
  onOtpComplete: (otp: string) => void
}

const CELL_COUNT = 6

const OtpInput: React.FC<OtpInputProps> = ({ onOtpComplete }) => {
  const [value, setValue] = useState("")
  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT })
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  })

  // Handle OTP value changes
  const handleChange = (text: string) => {
    setValue(text)
    
    // If OTP is complete, call the callback
    if (text.length === CELL_COUNT) {
      onOtpComplete(text)
      setTimeout(() => Keyboard.dismiss(), 100)
    }
  }

  return (
    <View className="w-full mb-4 items-center">
      <CodeField
        ref={ref}
        {...props}
        value={value}
        onChangeText={handleChange}
        cellCount={CELL_COUNT}
        rootStyle={styles.codeFieldRoot}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoFocus={true}
        renderCell={({ index, symbol, isFocused }) => (
          <View
            key={index}
            className={`
              w-[45px] h-[45px] border-2 rounded-lg items-center justify-center
              ${isFocused ? 'border-primary bg-gray-50' : symbol ? 'border-gray-400' : 'border-gray-300'}
            `}
            onLayout={getCellOnLayoutHandler(index)}
          >
            <Text className="text-xl font-pmedium text-gray-800 text-center">
              {symbol || (isFocused ? <Cursor /> : null)}
            </Text>
          </View>
        )}
      />
    </View>
  )
}

// We still need a small StyleSheet for the rootStyle prop
const styles = StyleSheet.create({
  codeFieldRoot: {
    width: '85%',
    marginTop: 8,
  },
});

export default OtpInput
