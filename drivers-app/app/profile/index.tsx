import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Edit2, Phone, Mail, MapPin, Car, Star } from "lucide-react-native";
import { useUserContext } from "@/context/userContextProvider";
import AppLayout from "@/components/ui/AppLayout";
import { Colours } from "@/constants/colours";

// Import custom components
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import ProfileInfoItem from "@/components/profile/ProfileInfoItem";
import ProfileSection from "@/components/profile/ProfileSection";
import StatCard from "@/components/profile/StatCard";
import VerificationStatus from "@/components/profile/VerificationStatus";

const ProfileScreen = () => {
  const router = useRouter();
  const { user } = useUserContext();

  if (!user) {
    return (
      <AppLayout statusBarColor="white" statusBarStyle="dark">
        <View className="flex-1 justify-center items-center">
          <Text className="text-lg font-pmedium text-textPrimary">
            Loading profile...
          </Text>
        </View>
      </AppLayout>
    );
  }

  const formatPhone = (phone: string) => {
    return `${phone.slice(0, 3)} ${phone.slice(3, 8)} ${phone.slice(8)}`;
  };

  // Create header with edit button
  const headerRightContent = (
    <TouchableOpacity 
      onPress={() => router.push("/profile/edit")} 
      activeOpacity={0.7}
      className="bg-gray-100 p-2 rounded-full"
    >
      <Edit2 size={20} color={Colours.primary} />
    </TouchableOpacity>
  );

  return (
    <AppLayout statusBarColor="white" statusBarStyle="dark" backgroundColor="white">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <ProfileHeader 
          title="My Profile" 
          rightContent={headerRightContent} 
        />

        {/* Profile Avatar and Name */}
        <ProfileAvatar 
          name={user.users.name || ""} 
          imageUri={user.users.profile_picture} 
        />

        {/* Stats Cards */}
        <View className="flex-row px-6 w-full gap-4 mb-6">
          <StatCard 
            value={user.total_rides?.toString() || "0"} 
            label="Total Rides" 
            icon={Car} 
          />
          <StatCard 
            value={user.average_rating ? `${user.average_rating.toFixed(1)}` : "0.0"} 
            label="Rating" 
            icon={Star} 
          />
        </View>

        {/* Profile Information */}
        <View className="bg-white rounded-t-3xl px-6 pt-6 pb-8">
          <ProfileSection 
            title="Personal Information" 
            actionText="Edit"
            onAction={() => router.push("/profile/edit")}
          >
            <ProfileInfoItem 
              icon={Phone} 
              label="Phone Number" 
              value={formatPhone(user.users.phone || "")} 
            />
            
            <ProfileInfoItem 
              icon={Mail} 
              label="Email" 
              value={user.users.email || "Not provided"} 
            />
            
            <ProfileInfoItem 
              icon={MapPin} 
              label="Address" 
              value={user.address || "Not provided"} 
            />
          </ProfileSection>

          <VerificationStatus status={user.verification_status!} />
        </View>
      </ScrollView>
    </AppLayout>
  );
};

export default ProfileScreen;