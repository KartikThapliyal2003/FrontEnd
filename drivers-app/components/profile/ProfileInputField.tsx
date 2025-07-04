import React from "react";
import { View, Text, TextInput } from "react-native";
import { Colours } from "@/constants/colours";

interface ProfileInputFieldProps {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad" | "number-pad" | "decimal-pad" | "visible-password" | "ascii-capable" | "numbers-and-punctuation" | "url" | "name-phone-pad" | "twitter" | "web-search";
  editable?: boolean;
  multiline?: boolean;
  note?: string;
}

const ProfileInputField = ({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  keyboardType = "default", 
  editable = true, 
  multiline = false, 
  note 
}: ProfileInputFieldProps) => {
  return (
    <View className="mb-6">
      <Text className="text-sm font-pmedium text-textSecondary mb-2 flex-row items-center">
        {label}
      </Text>
      <View className="flex-row items-center bg-white border border-gray-200 rounded-xl overflow-hidden">
       
        <TextInput
          className={`flex-1 px-3 py-3 text-base font-pmedium text-textPrimary ${!editable ? 'bg-gray-50' : ''}`}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          editable={editable}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          style={multiline ? { textAlignVertical: 'top', minHeight: 80 } : {}}
          autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
        />
      </View>
      {note && (
        <Text className="text-xs font-pregular text-textSecondary mt-1">
          {note}
        </Text>
      )}
    </View>
  );
};

export default ProfileInputField;