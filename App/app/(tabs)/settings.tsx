import { useUserContext } from "@/context/userContextProvider"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import React from "react"
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

// Type for Ionicons names
type IconName = React.ComponentProps<typeof Ionicons>["name"]

export default function SettingsScreen() {
  const { user, logoutUser } = useUserContext()
  const [darkMode, setDarkMode] = React.useState(false)
  const [notifications, setNotifications] = React.useState(true)

  const handleLogout = async () => {
    await logoutUser()
    router.replace("/")
  }

  const renderSettingItem = (
    icon: IconName,
    title: string,
    action: any,
    isSwitch = false,
    value = false
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={isSwitch ? undefined : action}
      activeOpacity={isSwitch ? 1 : 0.7}
    >
      <View style={styles.settingIconContainer}>
        <Ionicons name={icon} size={22} color="#333" />
      </View>
      <Text style={styles.settingText}>{title}</Text>
      {isSwitch ? (
        <Switch
          value={value}
          onValueChange={action}
          trackColor={{ false: "#e0e0e0", true: "#111" }}
          thumbColor="#fff"
        />
      ) : (
        <Ionicons name="chevron-forward" size={20} color="#999" />
      )}
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Text style={styles.screenTitle}>Settings</Text>

        <View style={styles.profileSection}>
          <View style={styles.profileImagePlaceholder}>
            <Text style={styles.profileInitial}>
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || "User"}</Text>
            <Text style={styles.profilePhone}>{user?.phone || "No phone"}</Text>
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>Account</Text>
          {renderSettingItem("person-outline", "Profile", () => {})}
          {renderSettingItem("card-outline", "Payment Methods", () => {})}
          {renderSettingItem("location-outline", "Addresses", () => {})}
        </View>

        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>Preferences</Text>
          {renderSettingItem("moon", "Dark Mode", setDarkMode, true, darkMode)}
          {renderSettingItem(
            "notifications",
            "Notifications",
            setNotifications,
            true,
            notifications
          )}
          {renderSettingItem("globe-outline", "Language", () => {})}
        </View>

        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>Support</Text>
          {renderSettingItem("help-circle-outline", "Help", () => {})}
          {renderSettingItem("information-circle-outline", "About", () => {})}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#ff3b30" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fefaf6",
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: "bold",
    padding: 20,
    fontFamily: "Poppins-Bold",
  },
  profileSection: {
    flexDirection: "row",
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginHorizontal: 15,
    marginBottom: 20,
    alignItems: "center",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  profileImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111",
    fontFamily: "Poppins-Bold",
  },
  profileInfo: {
    marginLeft: 15,
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "Poppins-SemiBold",
  },
  profilePhone: {
    fontSize: 14,
    color: "#666",
    fontFamily: "Poppins-Regular",
  },
  editButton: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editText: {
    fontWeight: "500",
    color: "#333",
    fontFamily: "Poppins-Medium",
  },
  settingsGroup: {
    marginBottom: 25,
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
    paddingHorizontal: 20,
    marginBottom: 10,
    fontFamily: "Poppins-SemiBold",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    marginBottom: 1,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    marginRight: 15,
  },
  settingText: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Poppins-Regular",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    backgroundColor: "#fff",
    marginTop: 20,
    borderRadius: 12,
    marginHorizontal: 15,
  },
  logoutText: {
    color: "#ff3b30",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 10,
    fontFamily: "Poppins-SemiBold",
  },
})
