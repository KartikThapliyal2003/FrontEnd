import React, { useState, useEffect } from "react"
import { View } from "react-native"
import { useRouter } from "expo-router"
import { useUserContext } from "@/context/userContextProvider"

// Import components
import ModernLayout from "@/components/ui/ModernLayout"
import HeaderBar from "@/components/home/HeaderBar"
// import OnlineStatusCard from "@/components/home/OnlineStatusCard"
import EarningsSummary from "@/components/home/EarningsSummary"
import QuickStats from "@/components/home/QuickStats"
import RecentActivity from "@/components/home/RecentActivity"
import { Colours } from "@/constants/colours"

// Sample data
const SAMPLE_TRIPS = [
  {
    id: "1",
    passengerName: "John Doe",
    pickupLocation: "123 Main St",
    dropLocation: "456 Elm St",
    fare: "$24.50",
    time: "14:30",
    date: "Today"
  },
  {
    id: "2",
    passengerName: "Sarah Smith",
    pickupLocation: "789 Oak Ave",
    dropLocation: "321 Pine Rd",
    fare: "$18.75",
    time: "09:15",
    date: "Today"
  }
]

export default function Home() {
  const router = useRouter()
  const { user } = useUserContext()
  const [isOnline, setIsOnline] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  
  const toggleOnlineStatus = () => {
    setIsOnline(prev => !prev)
  }
  
  const handleViewEarnings = () => {
    router.push("/(tabs)/trips")
  }
  
  const handleViewAllTrips = () => {
    router.push("/(tabs)/trips")
  }
  
  const handleProfilePress = () => {
    router.push("/(tabs)/settings")
  }
  
  const onRefresh = () => {
    setRefreshing(true)
    // Simulate data refresh
    setTimeout(() => {
      setRefreshing(false)
    }, 1000)
  }
  
  const stats = {
    totalTrips: 156,
    rating: 4.8,
    hoursOnline: 24.5,
    completionRate: "98%"
  }
  
  return (
    <ModernLayout
      refreshing={refreshing}
      onRefresh={onRefresh}
      statusBarColor={Colours.primary}
      headerComponent={
        <HeaderBar 
          driverName={user?.name || "Driver"}
          profilePictureUrl={user?.avatar}
          onProfilePress={handleProfilePress}
          message={isOnline ? "You're online and accepting rides" : "Go online to start accepting rides"}
        />
      }
    >
      <View className="pt-4">
        {/* <OnlineStatusCard 
          isOnline={isOnline}
          toggleOnlineStatus={toggleOnlineStatus}
        /> */}
        
        <EarningsSummary 
          todayEarnings="$145.75"
          weeklyEarnings="$875.50"
          onViewDetails={handleViewEarnings}
        />
        
        <QuickStats stats={stats} />
        
        <RecentActivity 
          trips={SAMPLE_TRIPS}
          onViewAllTrips={handleViewAllTrips}
        />
      </View>
    </ModernLayout>
  )
}