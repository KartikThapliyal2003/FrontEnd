import React from "react"
import { View, Text, TouchableOpacity } from "react-native"
import {
  ArrowLeft,
  User,
  Languages,
  Car,
  FileText,
  Lock,
} from "lucide-react-native"
import { useUserContext } from "@/context/userContextProvider"
import AppLayout from "@/components/ui/AppLayout"
import { Colours } from "@/constants/colours"
import SettingsItem from "@/components/settings/SettingsItem"
import ProfileHeader from "@/components/settings/ProfileHeader"
import { SettingItemType } from "@/types/component-types"
import { useRouter } from "expo-router"

const SettingsScreen = () => {
  const { user } = useUserContext()
  const router = useRouter()
  const settingsItems: SettingItemType[] = [
    {
      id: "profile",
      icon: User,
      title: "Profile",
      onPress: () => router.push("/profile"),
    },
    {
      id: "language",
      icon: Languages,
      title: "Language",
      onPress: () => console.log("Language pressed"),
    },
    {
      id: "vehicle",
      icon: Car,
      title: "Vehicle Details",
      onPress: () => console.log("Vehicle Details pressed"),
    },
    {
      id: "terms",
      icon: FileText,
      title: "Terms of Service",
      onPress: () => console.log("Terms pressed"),
    },
    {
      id: "privacy",
      icon: Lock,
      title: "Privacy Policy",
      onPress: () => console.log("Privacy pressed"),
    },
  ]

  return (
    <AppLayout
      statusBarColor="white"
      statusBarStyle="dark"
      backgroundColor="white"
    >
      <View className="flex-row items-center px-6 py-4">
        <Text className="text-4xl/relaxed  font-psemibold text-textPrimary">
          Settings
        </Text>
      </View>

      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => router.push("/profile")}
      >
        <ProfileHeader
          name={user?.users.name!}
          avatar={user?.users.profile_picture}
          phone={user?.users.phone!}
        />
      </TouchableOpacity>

      {/* App Settings Section */}
      <View className="mb-6">
        <Text className="text-2xl font-psemibold text-textPrimary px-5 mb-4">
          Account Settings
        </Text>
        <View>
          {settingsItems.slice(0, 3).map((item, index) => (
            <View key={item.id}>
              <SettingsItem item={item} />
            </View>
          ))}
        </View>
      </View>

      {/* Legal Section */}
      <View className="mb-6">
        <Text className="text-2xl font-psemibold text-gray-900 px-5 mb-4">
          Legal
        </Text>
        <View>
          {settingsItems.slice(3, 5).map((item, index) => (
            <View key={item.id}>
              <SettingsItem item={item} />
            </View>
          ))}
        </View>
      </View>
    </AppLayout>
  )
}

export default SettingsScreen
