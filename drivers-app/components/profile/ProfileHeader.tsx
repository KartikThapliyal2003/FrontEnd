import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { Colours } from "@/constants/colours";
import { useRouter } from "expo-router";

interface ProfileHeaderProps {
  title: string;
  showBackButton?: boolean;
  rightContent?: React.ReactNode;
}

const ProfileHeader = ({ title, showBackButton = true, rightContent }: ProfileHeaderProps) => {
  const router = useRouter();

  return (
    <View className="w-full pb-6 px-6 bg-white">
      <View className="flex-row items-center justify-between">
        {showBackButton ? (
          <TouchableOpacity 
            onPress={() => router.back()} 
            activeOpacity={0.7}
            className="bg-gray-100 p-2 rounded-full"
          >
            <ArrowLeft size={24} color={Colours.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
        <Text className="text-xl font-psemibold text-textPrimary">
          {title}
        </Text>
        {rightContent ? rightContent : <View style={{ width: 40 }} />}
      </View>
    </View>
  );
};

export default ProfileHeader;