import { Colours } from "@/constants/colours";
import { FormInputType } from "@/types/component-types";
import Entypo from "@expo/vector-icons/Entypo";
import React, { useEffect, useRef, useState } from "react";
import { KeyboardTypeOptions, Text, TextInput, View } from "react-native";

export default function FormInput({
  name,
  placeholder,
  type,
  errorText,
  value,
  onChangeFunction,
  setErrorText,
}: FormInputType) {
  const [showPassword, setShowPassword] = useState(false);

  const keyboardType: { [key: string]: KeyboardTypeOptions } = {
    text: "default",
    password: "default",
    email: "email-address",
    number: "numeric",
  };
  const textInputRef = useRef<TextInput>(null);

  useEffect(() => {
    setErrorText("");
  }, [value]);

  useEffect(() => {
    if (errorText) {
      textInputRef.current?.focus();
    }
  }, [errorText]);

  return (
    <View className="flex-col gap-1">
      <Text className="text-textSecondary mx-1 font-psemibold">{name}</Text>
      <View
        className={`h-14 w-full flex-row items-center px-3 rounded-2xl bg-inputBg ${
          errorText ? "border-red-400" : "border-transparent"
        } border-2`}
      >
        <TextInput
          ref={textInputRef}
          selectionHandleColor={Colours.primary}
          cursorColor={Colours.primary}
          selectionColor={Colours.selectionColour}
          secureTextEntry={type === "password" && !showPassword}
          className="font-pregular flex-1 min-w-0 text-textSecondary border-none focus:border-none w-full"
          placeholder={placeholder}
          placeholderTextColor={Colours.placeholder}
          keyboardType={keyboardType[type]}
          value={value}
          onChangeText={onChangeFunction}
        />
        {type === "password" && (
          <Entypo
            name={showPassword ? "eye-with-line" : "eye"}
            size={24}
            color={Colours.textSecondary}
            className="p-2 rounded-full active:bg-white/10 hover:cursor-pointer flex-shrink-0"
            onPress={() => setShowPassword(!showPassword)}
          />
        )}
      </View>
      <Text
        className={`${
          !errorText && "hidden"
        } text-sm font-pregular text-red-400`}
      >
        {errorText}
      </Text>
    </View>
  );
}
