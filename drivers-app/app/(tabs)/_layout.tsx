import { Colours } from "@/constants/colours"
import { useUserContext } from "@/context/userContextProvider"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { router } from "expo-router"
import React, { useEffect } from "react"
import { ActivityIndicator, Text, View } from "react-native"

// Import screens
import Home from "./home"
import NotificationsScreen from "./notifications"
import SettingsScreen from "./settings"
import TripsScreen from "./trips"
import { Bell, Bolt, CarFront, Gauge, MapPin } from "lucide-react-native"
import Map from "./map"

const Tab = createBottomTabNavigator()

const TabsLayout = () => {
  const { user, isLoading, isAuthenticated, isProfileComplete } = useUserContext()

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/")
      } else if (!isProfileComplete) {
        // Redirect to appropriate onboarding step
        if (!user?.users.name || !user?.address || !user?.license_number) {
          router.replace("/(auth)/complete-profile")
        } else {
          router.replace("/(auth)/vehicle-details")
        }
      }
    }
  }, [isLoading, isAuthenticated, isProfileComplete, user])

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

  // If user is not authenticated, don't render tabs
  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colours.primary,
        tabBarInactiveTintColor: Colours.placeholder,
        tabBarStyle: {
          backgroundColor: Colours.cardBg,
          elevation: 8, // Android shadow
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          height: 65,
          borderTopWidth: 0, // Remove default border
        },
        tabBarItemStyle: {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: "Poppins-Medium",
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="dashboard"
        component={Home}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ color, size }) => <Gauge size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="rides"
        component={TripsScreen}
        options={{
          tabBarLabel: "Rides",
          tabBarIcon: ({ color, size }) => (
            <CarFront size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="map"
        component={Map}
        options={{
          tabBarLabel: "Map",
          tabBarIcon: ({ color, size }) => <MapPin size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="notifications"
        component={NotificationsScreen}
        options={{
          tabBarLabel: "Updates",
          tabBarIcon: ({ color, size }) => (
            <View>
              <Bell size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: "Settings",
          tabBarIcon: ({ color, size }) => <Bolt size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  )
}

export default TabsLayout
