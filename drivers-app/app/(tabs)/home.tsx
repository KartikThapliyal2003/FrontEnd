import React, { useState, useEffect } from "react"
import { useUserContext } from "@/context/userContextProvider"

import TopHeader from "@/components/home/TopHeader"
import AppLayout from "@/components/ui/AppLayout"
import RideHistory from "@/components/home/RideHistory"
import OnlineToggle from "@/components/home/OnlineToggle"
import TodaySummary from "@/components/home/TodaySummary"

const demoTransactions = [
  {
    id: "1",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
    status: "completed",
  },
]

export default function Home() {
  const { user } = useUserContext()
  const [isOnline, setIsOnline] = useState(user?.is_available!)

  const toggleOnlineStatus = async () => {
    setIsOnline(!isOnline)
  }

  return (
    <AppLayout statusBarColor="white" statusBarStyle="dark">
      <TopHeader
        name={user?.users.name!}
        avatar={user?.users.profile_picture}
        rating={4.79}
        todayEarnings="987"
      />
      <OnlineToggle />
      <TodaySummary />
      <RideHistory transactions={demoTransactions} onViewAll={() => {}} />
    </AppLayout>
  )
}
