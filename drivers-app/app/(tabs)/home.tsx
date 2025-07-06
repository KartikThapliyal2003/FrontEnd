import React, { useState, useEffect, useCallback } from "react"
import { useUserContext } from "@/context/userContextProvider"
import { useRouter, useFocusEffect } from "expo-router"
import { RefreshControl, ScrollView } from "react-native"

import TopHeader from "@/components/home/TopHeader"
import AppLayout from "@/components/ui/AppLayout"
import RideHistory from "@/components/home/RideHistory"
import OnlineToggle from "@/components/home/OnlineToggle"
import TodaySummary from "@/components/home/TodaySummary"
import { ApiRide } from "@/types/ride-types"

export default function Home() {
  const { 
    user, 
    getTodayRides, 
    ridesLoading, 
    refreshRides 
  } = useUserContext()
  const [isOnline, setIsOnline] = useState(user?.is_online!)
  const [todayEarnings, setTodayEarnings] = useState("0")
  const [todayRides, setTodayRides] = useState<ApiRide[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const router = useRouter()

  const updateTodayData = useCallback(() => {
    const todayRidesData = getTodayRides()
    setTodayRides(todayRidesData)
    
    // Calculate earnings from completed rides
    const completedRides = todayRidesData.filter(ride => ride.status === 'completed')
    const totalEarnings = completedRides.reduce(
      (sum: number, ride: ApiRide) => sum + (ride.total_fare || 0),
      0
    )
    setTodayEarnings(totalEarnings.toFixed(0))
  }, [getTodayRides])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await refreshRides()
    setRefreshing(false)
  }, [refreshRides])

  useEffect(() => {
    updateTodayData()
  }, [updateTodayData])

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      updateTodayData()
    }, [updateTodayData])
  )

  const handleViewAllRides = () => {
    // Navigate to rides history page
    router.push("/trips")
  }

  return (
    <AppLayout statusBarColor="white" statusBarStyle="dark">
      <TopHeader
        name={user?.users.name!}
        avatar={user?.users.profile_picture}
        rating={user?.average_rating || 0}
        todayEarnings={todayEarnings}
        isLoading={ridesLoading}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <OnlineToggle />
        <TodaySummary rides={todayRides} isLoading={ridesLoading} onViewAll={handleViewAllRides} />
        <RideHistory rides={todayRides} isLoading={ridesLoading} onViewAll={handleViewAllRides} />
      </ScrollView>
    </AppLayout>
  )
}
