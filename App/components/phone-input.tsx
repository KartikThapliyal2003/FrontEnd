import { Colours } from "@/constants/colours"
import React, { useEffect, useRef } from "react"
import { Text, TextInput, View } from "react-native"

export interface PhoneInputProps {
  name: string
  placeholder: string
  countryCode: string
  errorText: string
  value: string
  setErrorText: (text: string) => void
  onChangeFunction: (text: string) => void
}

export default function PhoneInput({
  name,
  placeholder,
  countryCode,
  errorText,
  value,
  onChangeFunction,
  setErrorText,
}: PhoneInputProps) {
  const textInputRef = useRef<TextInput>(null)

  useEffect(() => {
    setErrorText("")
  }, [value])

  useEffect(() => {
    if (errorText) {
      textInputRef.current?.focus()
    }
  }, [errorText])

  return (
    <View className="flex-col gap-1">
      <Text className="text-textSecondary mx-1 font-psemibold">{name}</Text>
      <View
        className={`h-14 w-[85vw] flex-row items-center px-0 rounded-2xl bg-secondary ${
          errorText ? "border-red-400" : "border-transparent"
        } border-2 overflow-hidden`}
      >
        <View className="h-full flex items-center justify-center px-4 bg-secondary/80 border-r border-gray-600/30">
          <Text className="font-pbold text-textSecondary">{countryCode}</Text>
        </View>
        <TextInput
          ref={textInputRef}
          selectionHandleColor={Colours.primary}
          cursorColor={Colours.primary}
          selectionColor={Colours.selectionColour}
          className="font-pmedium flex-1 min-w-0 text-textSecondary border-none focus:border-none pl-3"
          placeholder={placeholder}
          placeholderTextColor={Colours.placeholder}
          keyboardType="numeric"
          value={value}
          onChangeText={(text) => onChangeFunction(text.replace(/[^0-9]/g, ""))}
          maxLength={10}
        />
      </View>
      <Text
        className={`${
          !errorText && "hidden"
        } text-sm font-pregular text-red-400`}
      >
        {errorText}
      </Text>
    </View>
  )
}
