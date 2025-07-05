import React, { useState, useEffect } from "react"
import { useUserContext } from "@/context/userContextProvider"
import { useRouter } from "expo-router"

import TopHeader from "@/components/home/TopHeader"
import AppLayout from "@/components/ui/AppLayout"
import RideHistory from "@/components/home/RideHistory"
import OnlineToggle from "@/components/home/OnlineToggle"
import TodaySummary from "@/components/home/TodaySummary"
import { getTodayRides } from "@/lib/auth"
import { ApiRide } from "@/types/ride-types"

export default function Home() {
  const { user } = useUserContext()
  const [isOnline, setIsOnline] = useState(user?.is_available!)
  const [todayEarnings, setTodayEarnings] = useState("0")
  const [isLoading, setIsLoading] = useState(true)
  const [todayRides, setTodayRides] = useState<ApiRide[]>([])
  const router = useRouter()

  useEffect(() => {
    const fetchTodayRides = async () => {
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
      } finally {
        setIsLoading(false)
      }
    }

    fetchTodayRides()
  }, [])

  const handleViewAllRides = () => {
    // Navigate to rides history page
    router.push("/trips")
  }

  return (
    <AppLayout statusBarColor="white" statusBarStyle="dark">
      <TopHeader
        name={user?.users.name!}
        avatar={user?.users.profile_picture}
        rating={user?.average_rating || 4.5}
        todayEarnings={todayEarnings}
        isLoading={isLoading}
      />
      <OnlineToggle />
      <TodaySummary rides={todayRides} isLoading={isLoading} />
      <RideHistory rides={todayRides} isLoading={isLoading} onViewAll={handleViewAllRides} />
    </AppLayout>
  )
}
