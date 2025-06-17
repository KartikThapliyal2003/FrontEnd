import ScreenLayout from "@/components/ui/ScreenLayout"
import React from "react"
import { View } from "react-native"

// Import components
import DelaCoinsCard from "@/components/home/DelaCoinsCard"
import Header from "@/components/home/Header"
import InviteCard from "@/components/home/InviteCard"
import SearchBar from "@/components/home/SearchBar"
import ServiceSection from "@/components/home/ServiceSection"

export default function Home() {
  return (
    <ScreenLayout showHeader={false}>
      <View className="px-5">
        <Header />
        <SearchBar />
        <ServiceSection />
        <InviteCard />
        <DelaCoinsCard />
      </View>
    </ScreenLayout>
  )
}
