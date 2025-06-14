import CustomButton from "@/components/custom-button"
import ScreenLayout from "@/components/ui/ScreenLayout"
import UserAvatar from "@/components/ui/UserAvatar"
import { useUserContext } from "@/context/userContextProvider"
import { router } from "expo-router"
import React from "react"
import { Text, View } from "react-native"

export default function ProfileScreen() {
  const { user } = useUserContext()

  const navigateToEditProfile = () => {
    router.push("/edit-profile")
  }

  const headerRight = (
    <CustomButton
      text="Edit"
      type="secondary"
      onPressFunction={navigateToEditProfile}
      tailwindClasses="px-6"
      icon={null}
      isLoading={false}
      isDisabled={false}
    />
  )

  return (
    <ScreenLayout title="Profile" headerRight={headerRight}>
      <View className="px-5">
        {/* Profile Info */}
        <View className="mb-6 p-6 bg-white rounded-2xl shadow-sm">
          <View className="items-center mb-4">
            <UserAvatar size="large" />
            <Text className="text-xl font-psemibold text-textPrimary mt-3">
              {user?.name || "User"}
            </Text>
          </View>

          <View className="gap-4">
            <View className="flex-col items-start justify-between gap-2">
              <Text className="text-sm font-pregular text-textSecondary">
                Phone Number
              </Text>
              <Text className="text-base font-pmedium text-textPrimary">
                {user?.phone?.slice(0, 3) + " " + user?.phone?.slice(3, 13)}
              </Text>
            </View>
            <View className="flex-col items-start justify-between gap-2">
              <Text className="text-sm font-pregular text-textSecondary">
                Email
              </Text>
              <Text className="text-base font-pmedium text-textPrimary">
                {user?.email || "No email"}
              </Text>
            </View>
          </View>
        </View>

        {/* Activity Section */}
        <View className="mb-6">
          <Text className="mb-2 text-sm font-psemibold text-textSecondary">
            Recent Activity
          </Text>
          <View className="bg-white px-5 py-4 rounded-xl">
            <Text className="text-base font-pregular text-textSecondary text-center">
              No recent activity
            </Text>
          </View>
        </View>
      </View>
    </ScreenLayout>
  )
}
