import React, { ReactNode } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { Colours } from "@/constants/colours";

interface ProfileSectionProps {
  title: string;
  children: ReactNode;
  actionText?: string;
  onAction?: () => void;
}

const ProfileSection = ({ title, children, actionText, onAction }: ProfileSectionProps) => {
  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-xl font-pbold text-textPrimary">
          {title}
        </Text>
        {actionText && onAction && (
          <TouchableOpacity 
            onPress={onAction} 
            activeOpacity={0.7}
            className="flex-row items-center"
          >
            <Text className="text-sm font-pmedium text-primary mr-1">{actionText}</Text>
            <ChevronRight size={16} color={Colours.primary} />
          </TouchableOpacity>
        )}
      </View>
      {children}
    </View>
  );
};

export default ProfileSection;