import React from "react"
import {
  View,
  Text,
  TextInput,
} from "react-native"

interface DocumentNumberInputProps {
  label: string
  value: string
  onChangeText: (value: string) => void
  placeholder: string
}

const DocumentNumberInput = ({
  label,
  value,
  onChangeText,
  placeholder,
}: DocumentNumberInputProps) => {
  return (
    <View className="mb-4">
      <Text className="text-sm font-pmedium text-gray-700 mb-2">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        className="h-12 px-3 border border-gray-300 rounded-lg font-pregular text-gray-800"
        style={{ fontFamily: 'Poppins-Regular' }}
        autoCorrect={false}
        autoCapitalize="none"
        blurOnSubmit={false}
      />
    </View>
  )
}

export default DocumentNumberInput 