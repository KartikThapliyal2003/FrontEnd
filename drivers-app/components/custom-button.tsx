import { Colours } from "@/constants/colours"
import { ButtonType } from "@/types/component-types"
import AntDesign from "@expo/vector-icons/AntDesign"
import React from "react"
import { Text, TouchableOpacity, View } from "react-native"

export default function CustomButton({
  text,
  onPressFunction,
  tailwindClasses = "w-[85vw]",
  type,
  icon,
  isLoading,
  isDisabled,
}: ButtonType) {
  return (
    <View>
      <TouchableOpacity
        className={`min-h-14 flex-row gap-3 ${
          type === "primary"
            ? "border-textPrimary bg-primary border-2"
            : "border-0 bg-transparent"
        } justify-center items-center rounded-2xl p-3 hover:cursor-pointer ${tailwindClasses} ${
          isDisabled || isLoading ? "opacity-50 hover:cursor-default" : ""
        }`}
        onPress={onPressFunction}
        disabled={isDisabled || isLoading}
        activeOpacity={type === "primary" ? 0.5 : 0.2}
      >
        {icon && (
          <AntDesign
            name={icon}
            size={24}
            color={type === "primary" ? Colours.textPrimary : Colours.primary}
          />
        )}
        <Text
          className={`${
            type === "primary" ? "text-buttonText" : "text-primary"
          } font-pbold`}
        >
          {text}
        </Text>
      </TouchableOpacity>
    </View>
  )
}
