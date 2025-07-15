import React, { useState } from "react"
import { View, Text, TouchableOpacity, Modal } from "react-native"
import {
  User,
  Languages,
  Car,
  FileText,
  Lock,
  X,
  FolderOpen,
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
  const [showLanguageModal, setShowLanguageModal] = useState(false)
  
  const settingsItems: SettingItemType[] = [
    {
      id: "profile",
      icon: User,
      title: "Profile",
      onPress: () => router.push("/profile"),
    },
    {
      id: "documents",
      icon: FolderOpen,
      title: "Documents",
      onPress: () => router.push("/(settings)/documents"),
    },
    {
      id: "vehicle",
      icon: Car,
      title: "Vehicle Details",
      onPress: () => router.push("/(settings)/vehicle-details"),
    },
    {
      id: "language",
      icon: Languages,
      title: "Language",
      onPress: () => setShowLanguageModal(true),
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
          {settingsItems.slice(0, 4).map((item, index) => (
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
          {settingsItems.slice(4, 6).map((item, index) => (
            <View key={item.id}>
              <SettingsItem item={item} />
            </View>
          ))}
        </View>
      </View>

      {/* Language Coming Soon Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <View className="bg-primary/10 p-2 rounded-full mr-3">
                  <Languages size={24} color={Colours.primary} />
                </View>
                <Text className="text-xl font-pbold text-gray-900">Language</Text>
              </View>
              <TouchableOpacity 
                onPress={() => setShowLanguageModal(false)}
                className="p-1"
              >
                <X size={20} color={Colours.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <View className="items-center py-6">
              <View className="bg-gray-50 rounded-full p-4 mb-4">
                <Languages size={32} color={Colours.textSecondary} />
              </View>
              <Text className="text-lg font-pbold text-gray-900 text-center mb-2">
                Coming Soon!
              </Text>
              <Text className="text-gray-600 font-pmedium text-center leading-6">
                We're working on adding multiple language support to make the app more accessible for drivers.
              </Text>
            </View>

            {/* Button */}
            <TouchableOpacity 
              onPress={() => setShowLanguageModal(false)}
              className="bg-primary py-3 rounded-xl mt-4"
            >
              <Text className="text-white font-psemibold text-center">
                Got it
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </AppLayout>
  )
}

export default SettingsScreen
