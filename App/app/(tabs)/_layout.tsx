import { Colours } from "@/constants/colours"
import { useUserContext } from "@/context/userContextProvider"
import { Ionicons } from "@expo/vector-icons"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { router } from "expo-router"
import React, { useEffect } from "react"
import { ActivityIndicator, Text, View } from "react-native"

const Tab = createBottomTabNavigator()

// Import screens
import Home from "./home"
import NotificationsScreen from "./notifications"
import SettingsScreen from "./settings"
import TripsScreen from "./trips"

const TabsLayout = () => {
  const { user, isLoading, isAuthenticated } = useUserContext()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/")
    }
  }, [isLoading, isAuthenticated])

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={Colours.primary} />
        <Text style={{ marginTop: 10, color: Colours.textSecondary }}>
          Loading...
        </Text>
      </View>
    )
  }

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colours.primary,
        tabBarInactiveTintColor: Colours.placeholder,
        tabBarStyle: {
          backgroundColor: Colours.backgroundColor,
          elevation: 5,
          shadowOpacity: 0.1,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: "Poppins-Medium",
          paddingBottom: 5,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="home"
        component={Home}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="trips"
        component={TripsScreen}
        options={{
          tabBarLabel: "Trips",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="car" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="notifications"
        component={NotificationsScreen}
        options={{
          tabBarLabel: "Notifications",
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="notifications" size={size} color={color} />
              {/* Notification dot - Uncomment when notifications are implemented
              <View
                style={{
                  position: "absolute",
                  right: -6,
                  top: 0,
                  backgroundColor: Colours.accent,
                  borderRadius: 6,
                  width: 8,
                  height: 8,
                }}
              />
              */}
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  )
}

export default TabsLayout
