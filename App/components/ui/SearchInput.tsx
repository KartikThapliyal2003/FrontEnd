import { Colours } from "@/constants/colours"
import React, { ReactNode } from "react"
import { ActivityIndicator, TextInput, View } from "react-native"

interface SearchInputProps {
  placeholder: string
  value: string
  onChangeText: (text: string) => void
  onFocus?: () => void
  onBlur?: () => void
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export default function SearchInput({
  placeholder,
  value,
  onChangeText,
  onFocus,
  onBlur,
  isLoading = false,
  leftIcon,
  rightIcon,
}: SearchInputProps) {
  return (
    <View className="flex-row items-center mb-4">
      {leftIcon && (
        <View className="w-6 h-10 items-center justify-center mr-2">
          {leftIcon}
        </View>
      )}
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
        {!isLoading && rightIcon && (
          <View className="absolute right-3 top-[17px]">
            {rightIcon}
          </View>
        )}
      </View>
    </View>
  )
} 