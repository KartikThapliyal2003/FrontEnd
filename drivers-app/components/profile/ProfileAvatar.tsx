import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Camera } from "lucide-react-native";
import UserAvatar from "@/components/ui/UserAvatar";

interface ProfileAvatarProps {
  name: string;
  imageUri: string | null;
  onImagePick?: () => void;
  editable?: boolean;
  newImageSelected?: boolean;
  showName?: boolean;
}

const ProfileAvatar = ({ 
  name, 
  imageUri, 
  onImagePick, 
  editable = false,
  newImageSelected = false,
  showName = true
}: ProfileAvatarProps) => {
  return (
    <View className="items-center px-6 pt-6 mb-6">
      <View className="relative">
        <View className="bg-white p-1 rounded-full shadow-lg">
          <UserAvatar 
            name={name || ""} 
            imageUri={imageUri} 
            size="xlarge" 
          />
        </View>
        {editable && onImagePick && (
          <TouchableOpacity 
            className="absolute bottom-0 right-0 bg-primary rounded-full p-3 shadow-md"
            onPress={onImagePick}
            activeOpacity={0.7}
          >
            <Camera size={18} color="white" />
          </TouchableOpacity>
        )}
      </View>
      {showName && (
        <Text className="mt-4 text-2xl font-pbold text-textPrimary">
          {name || "No Name"}
        </Text>
      )}
    </View>
  );
};

export default ProfileAvatar;