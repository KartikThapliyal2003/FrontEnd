import React from "react";
import { View, Text } from "react-native";
import { Shield } from "lucide-react-native";

interface VerificationStatusProps {
  status: "verified" | "pending" | string;
}

const VerificationStatus = ({ status }: VerificationStatusProps) => {
  const isVerified = status === "verified";
  
  return (
    <View className="mt-8 mb-4">
      <Text className="text-xl font-pbold text-textPrimary mb-4">
        Driver Status
      </Text>
      
      <View className="bg-primary/5 p-4 rounded-xl">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="bg-white p-2 rounded-full mr-3">
              <Shield size={24} color={isVerified ? "#10b981" : "#fbbf24"} />
            </View>
            <View>
              <Text className="text-base font-pmedium text-textPrimary">
                {isVerified ? "Verified Account" : "Verification Pending"}
              </Text>
              <Text className="text-xs font-pregular text-textSecondary">
                {isVerified ? "Your account is fully verified" : "Your account is awaiting verification"}
              </Text>
            </View>
          </View>
          <View className={`py-1 px-3 rounded-full ${isVerified ? "bg-green-100" : "bg-yellow-100"}`}>
            <Text className={`text-xs font-pmedium ${isVerified ? "text-green-700" : "text-yellow-700"}`}>
              {isVerified ? "Active" : "Pending"}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default VerificationStatus;