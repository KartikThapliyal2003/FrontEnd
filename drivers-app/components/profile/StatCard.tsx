import React from "react";
import { View, Text } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { Colours } from "@/constants/colours";

interface StatCardProps {
  value: string;
  label: string;
  icon: LucideIcon;
}

const StatCard = ({ value, label, icon: Icon }: StatCardProps) => {
  return (
    <View className="bg-white rounded-xl p-4 shadow-sm flex-1 items-center justify-center">
      <View className="bg-primary/5 p-2 rounded-full mb-2">
        <Icon size={20} color={Colours.primary} />
      </View>
      <Text className="text-xl font-pbold text-primary">{value}</Text>
      <Text className="text-xs font-pregular text-textSecondary">{label}</Text>
    </View>
  );
};

export default StatCard;