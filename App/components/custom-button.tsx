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
            ? "border-textPrimary bg-primary"
            : "border-transparent bg-secondary"
        }  border-2 justify-center items-center rounded-2xl p-3 hover:cursor-pointer ${tailwindClasses} ${
          isDisabled || isLoading ? "opacity-50 hover:cursor-default" : ""
        }`}
        onPress={onPressFunction}
        disabled={isDisabled || isLoading}
        activeOpacity={0.5}
      >
        {icon && (
          <AntDesign
            name={icon}
            size={24}
            color={
              type === "primary" ? Colours.textPrimary : Colours.textSecondary
            }
          />
        )}
        <Text
          className={`${
            type === "primary" ? "text-textPrimary" : "text-textSecondary"
          } font-pbold`}
        >
          {text}
        </Text>
      </TouchableOpacity>
    </View>
  )
}
