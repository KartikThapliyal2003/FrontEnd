import React from "react";
import { View, Text } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { Colours } from "@/constants/colours";

interface ProfileInfoItemProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

const ProfileInfoItem = ({ icon: Icon, label, value }: ProfileInfoItemProps) => {
  return (
    <View className="flex-row gap-4 items-center py-4">
      <Icon size={25} color={Colours.primary} />
      <View className="flex-1">
        <Text className="text-sm font-pregular text-gray-500">{label}</Text>
        <Text className="text-lg font-pmedium text-textPrimary">{value}</Text>
      </View>
    </View>
  );
};

export default ProfileInfoItem;