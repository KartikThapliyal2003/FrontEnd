import ScreenLayout from "@/components/ui/ScreenLayout"
import ActiveRideCard from "@/components/ActiveRideCard"
import { getCurrentRide } from "@/lib/rides"
import { useUserContext } from "@/context/userContextProvider"
import React, { useEffect, useState } from "react"
import { View } from "react-native"
import { supabase } from "@/lib/supabase"

// Import components
import DelaCoinsCard from "@/components/home/DelaCoinsCard"
import Header from "@/components/home/Header"
import InviteCard from "@/components/home/InviteCard"
import SearchBar from "@/components/home/SearchBar"
import ServiceSection from "@/components/home/ServiceSection"

export default function Home() {
  const { user } = useUserContext()
  const [activeRide, setActiveRide] = useState<any>(null)
  const [isLoadingRide, setIsLoadingRide] = useState(true)

  useEffect(() => {
    const checkActiveRide = async () => {
      try {
        setIsLoadingRide(true)
        const ride = await getCurrentRide()
        setActiveRide(ride)
      } catch (error) {
        console.error("Error checking active ride:", error)
        setActiveRide(null)
      } finally {
        setIsLoadingRide(false)
      }
    }

    if (user) {
      checkActiveRide()
    }
  }, [user])

  // Real-time subscription to ride status updates
  useEffect(() => {
    if (!activeRide?.ride_id) return

    console.log("Setting up real-time subscription for ride:", activeRide.ride_id)
    
    const channel = supabase
      .channel(`ride-status-updates:${activeRide.ride_id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rides",
          filter: `ride_id=eq.${activeRide.ride_id}`,
        },
        (payload) => {
          console.log("Ride status update received:", payload.new)
          const updatedRide = payload.new
          
          // Update the active ride with new status
          setActiveRide((prevRide: any) => ({
            ...prevRide,
            status: updatedRide.status,
            driver_id: updatedRide.driver_id,
            pickup_time: updatedRide.pickup_time,
            dropoff_time: updatedRide.dropoff_time,
          }))
          
          // If ride is completed or cancelled, remove it from active rides
          if (updatedRide.status === "completed" || updatedRide.status === "cancelled") {
            setActiveRide(null)
          }
        }
      )
      .subscribe()

    return () => {
      console.log("Removing ride status subscription")
      supabase.removeChannel(channel)
    }
  }, [activeRide?.ride_id])

  return (
    <ScreenLayout showHeader={false}>
      <View className="px-5">
        <Header />
        <SearchBar />
        <ServiceSection />
        <InviteCard />
        <DelaCoinsCard />
      </View>
      
      {/* Show active ride card if there's an active ride */}
      {activeRide && (
        <ActiveRideCard 
          ride={{
            ride_id: activeRide.ride_id,
            status: activeRide.status,
            vehicle_type: activeRide.vehicle_type,
          }} 
        />
      )}
    </ScreenLayout>
  )
}
