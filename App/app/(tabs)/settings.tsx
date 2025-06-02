import CustomButton from "@/components/custom-button"
import ListItem from "@/components/ui/ListItem"
import ScreenLayout from "@/components/ui/ScreenLayout"
import UserAvatar from "@/components/ui/UserAvatar"
import { useUserContext } from "@/context/userContextProvider"
import { router } from "expo-router"
import React from "react"
import { Text, TouchableOpacity, View } from "react-native"

export default function SettingsScreen() {
  const { user, logoutUser } = useUserContext()

  const handleLogout = async () => {
    await logoutUser()
    router.replace("/")
  }

  const navigateToProfile = () => {
    router.push("/(profile)/profile")
  }

  const navigateToEditProfile = () => {
    router.push("/(profile)/edit-profile")
  }

  return (
    <ScreenLayout title="Settings">
      {/* Profile Card */}
      <TouchableOpacity
        onPress={navigateToProfile}
        className="mx-5 mb-6 p-4 bg-white rounded-2xl shadow-sm"
      >
        <View className="flex-row items-center">
          <UserAvatar size="medium" />
          <View className="flex-1 ml-4">
            <Text className="text-lg font-psemibold text-textPrimary">
              {user?.name || "User"}
            </Text>
            <Text className="text-sm font-pregular text-textSecondary">
              {user?.phone || "No phone"}
            </Text>
          </View>
          <CustomButton
            text="Edit"
            type="secondary"
            onPressFunction={navigateToEditProfile}
            tailwindClasses="px-6"
            icon={null}
            isLoading={false}
            isDisabled={false}
          />
        </View>
      </TouchableOpacity>

      {/* Settings Groups */}
      <View className="mb-6">
        <Text className="px-5 mb-2 text-sm font-psemibold text-textSecondary">
          Account
        </Text>
        <View className="bg-white">
          <ListItem
            title="Profile"
            leftIcon="person-outline"
            leftIconBgColor="#f5f5f5"
            leftIconColor="#111"
            onPress={navigateToProfile}
          />
          <ListItem
            title="Payment Methods"
            leftIcon="card-outline"
            leftIconBgColor="#f5f5f5"
            leftIconColor="#111"
            onPress={() => {}}
          />
          <ListItem
            title="Addresses"
            leftIcon="location-outline"
            leftIconBgColor="#f5f5f5"
            leftIconColor="#111"
            onPress={() => {}}
            showBorder={false}
          />
        </View>
      </View>

      <View className="mb-6">
        <Text className="px-5 mb-2 text-sm font-psemibold text-textSecondary">
          Support
        </Text>
        <View className="bg-white">
          <ListItem
            title="Help Center"
            leftIcon="help-circle-outline"
            leftIconBgColor="#f5f5f5"
            leftIconColor="#111"
            onPress={() => {}}
          />
          <ListItem
            title="About Us"
            leftIcon="information-circle-outline"
            leftIconBgColor="#f5f5f5"
            leftIconColor="#111"
            onPress={() => {}}
            showBorder={false}
          />
        </View>
      </View>

      {/* Logout Button */}
      <View className="px-5">
        <CustomButton
          text="Logout"
          type="secondary"
          onPressFunction={handleLogout}
          icon={null}
          isLoading={false}
          isDisabled={false}
          tailwindClasses="w-full"
        />
      </View>
    </ScreenLayout>
  )
}
