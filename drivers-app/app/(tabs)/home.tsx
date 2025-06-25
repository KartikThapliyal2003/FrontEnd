import React, { useState, useEffect } from "react"
import { useRouter } from "expo-router"
import { useUserContext } from "@/context/userContextProvider"

import TopHeader from "@/components/home/TopHeader"
import AppLayout from "@/components/ui/AppLayout"
import RideHistory from "@/components/home/RideHistory"

const demoTransactions = [
  {
    id: "1",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
]

export default function Home() {
  const { user } = useUserContext()

  return (
    <AppLayout>
      <TopHeader name={user?.users?.name!} rating={4.79} todayEarnings="987" />
      <RideHistory transactions={demoTransactions} />
    </AppLayout>
  )
}
