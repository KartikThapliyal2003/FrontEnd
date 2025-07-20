import React, { useState } from "react"
import { View, Text, TouchableOpacity, Modal } from "react-native"
import {
  User,
  Languages,
  CreditCard,
  MapPin,
  FileText,
  Lock,
  X,
  HelpCircle,
  Info,
} from "lucide-react-native"
import { useUserContext } from "@/context/userContextProvider"
import ScreenLayout from "@/components/ui/ScreenLayout"
import { Colours } from "@/constants/colours"
import SettingsItem from "@/components/settings/SettingsItem"
import ProfileHeader from "@/components/settings/ProfileHeader"
import { SettingItemType } from "@/types/component-types"
import { useRouter } from "expo-router"
import { showSuccessToast } from "@/utils/toast"

const SettingsScreen = () => {
  const { user, logoutUser } = useUserContext()
  const router = useRouter()
  const [showLanguageModal, setShowLanguageModal] = useState(false)

  const handleLogout = async () => {
    try {
      await logoutUser()
      showSuccessToast("Logged out", "You have been successfully logged out")
      router.replace("/")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const settingsItems: SettingItemType[] = [
    {
      id: "profile",
      icon: User,
      title: "Profile",
      onPress: () => router.push("/(profile)/profile"),
    },
    {
      id: "language",
      icon: Languages,
      title: "Language",
      onPress: () => setShowLanguageModal(true),
    },
    {
      id: "help",
      icon: HelpCircle,
      title: "Help Center",
      onPress: () => console.log("Help pressed"),
    },
    {
      id: "about",
      icon: Info,
      title: "About Us",
      onPress: () => console.log("About pressed"),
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
    <ScreenLayout title="Settings">
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => router.push("/(profile)/profile")}
      >
        <ProfileHeader
          name={user?.name || "User"}
          avatar={user?.avatar}
          phone={user?.phone || "+1234567890"}
        />
      </TouchableOpacity>

      {/* Account Settings Section */}
      <View className="mb-6">
        <Text className="text-2xl font-psemibold text-textPrimary px-5 mb-4">
          Account Settings
        </Text>
        <View>
          {settingsItems.slice(0, 2).map((item, index) => (
            <View key={item.id}>
              <SettingsItem item={item} />
            </View>
          ))}
        </View>
      </View>

      {/* Support Section */}
      <View className="mb-6">
        <Text className="text-2xl font-psemibold text-gray-900 px-5 mb-4">
          Support
        </Text>
        <View>
          {settingsItems.slice(2, 4).map((item, index) => (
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

      {/* Logout Button */}
      <View className="px-5 mb-6">
        <TouchableOpacity
          onPress={handleLogout}
          className="bg-red-500 py-4 px-6 rounded-xl"
          activeOpacity={0.8}
        >
          <Text className="text-white font-psemibold text-center text-lg">
            Logout
          </Text>
        </TouchableOpacity>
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
                We're working on adding multiple language support to make the app more accessible for users.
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
    </ScreenLayout>
  )
}

export default SettingsScreen
