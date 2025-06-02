import SearchInput from "@/components/ui/SearchInput"
import React from "react"
import { View } from "react-native"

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
  const locationDot = (
    <View
      className={`w-3 h-3 rounded-full ${
        isOrigin ? "bg-green-500" : "bg-red-500"
      }`}
    />
  )

  return (
    <SearchInput
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      onFocus={onFocus}
      onBlur={onBlur}
      isLoading={isLoading}
      leftIcon={locationDot}
    />
  )
}
