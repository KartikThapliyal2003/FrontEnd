import React, { useState, useEffect, useCallback } from "react"
import { useUserContext } from "@/context/userContextProvider"
import { useRouter, useFocusEffect } from "expo-router"
import { RefreshControl, ScrollView } from "react-native"

import TopHeader from "@/components/home/TopHeader"
import AppLayout from "@/components/ui/AppLayout"
import RideHistory from "@/components/home/RideHistory"
import OnlineToggle from "@/components/home/OnlineToggle"
import TodaySummary from "@/components/home/TodaySummary"
import { getTodayRides } from "@/lib/auth"
import { ApiRide } from "@/types/ride-types"

export default function Home() {
  const { user } = useUserContext()
  const [isOnline, setIsOnline] = useState(user?.is_online!)
  const [todayEarnings, setTodayEarnings] = useState("0")
  const [isLoading, setIsLoading] = useState(true)
  const [todayRides, setTodayRides] = useState<ApiRide[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const router = useRouter()

  const fetchTodayRides = useCallback(async () => {
    try {
      setIsLoading(true)
      const rides = await getTodayRides() as ApiRide[]
      setTodayRides(rides)
      
      // Calculate earnings from completed rides
      const completedRides = rides.filter(ride => ride.status === 'completed')
      const totalEarnings = completedRides.reduce(
        (sum: number, ride: ApiRide) => sum + (ride.total_fare || 0),
        0
      )
      setTodayEarnings(totalEarnings.toFixed(0))
    } catch (error) {
      console.error("Error fetching today's rides:", error)
      // Set default values on error
      setTodayRides([])
      setTodayEarnings("0")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchTodayRides()
    setRefreshing(false)
  }, [fetchTodayRides])

  useEffect(() => {
    fetchTodayRides()
  }, [fetchTodayRides])

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchTodayRides()
    }, [fetchTodayRides])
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
        isLoading={isLoading}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <OnlineToggle />
        <TodaySummary rides={todayRides} isLoading={isLoading} onViewAll={handleViewAllRides} />
        <RideHistory rides={todayRides} isLoading={isLoading} onViewAll={handleViewAllRides} />
      </ScrollView>
    </AppLayout>
  )
}
