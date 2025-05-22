import { Colours } from "@/constants/colours"
import React from "react"
import { ActivityIndicator, TextInput, View } from "react-native"

type LocationInputProps = {
  placeholder: string
  value: string
  onChangeText: (text: string) => void
  onFocus: () => void
  onBlur: () => void
  isOrigin?: boolean
  isLoading?: boolean
}

export default function LocationInput({
  placeholder,
  value,
  onChangeText,
  onFocus,
  onBlur,
  isOrigin = false,
  isLoading = false,
}: LocationInputProps) {
  return (
    <View className="flex-row items-center mb-4">
      <View className="w-6 h-10 items-center justify-center mr-2">
        <View
          className={`w-3 h-3 rounded-full ${
            isOrigin ? "bg-green-500" : "bg-red-500"
          }`}
        />
      </View>
      <View className="flex-1 relative">
        <TextInput
          className="flex-1 h-14 bg-inputBg rounded-xl px-4 font-pregular text-textSecondary text-base"
          placeholder={placeholder}
          placeholderTextColor={Colours.placeholder}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          selectionColor={Colours.selectionColour}
          cursorColor={Colours.primary}
          selectionHandleColor={Colours.primary}
        />
        {isLoading && (
          <View className="absolute right-3 top-[17px]">
            <ActivityIndicator size="small" color={Colours.secondary} />
          </View>
        )}
      </View>
    </View>
  )
}
