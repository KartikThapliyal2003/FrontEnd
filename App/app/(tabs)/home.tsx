import React from "react"
import { ScrollView, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

// Import components
import DelaCoinsCard from "@/components/home/DelaCoinsCard"
import Header from "@/components/home/Header"
import InviteCard from "@/components/home/InviteCard"
import SearchBar from "@/components/home/SearchBar"
import ServiceSection from "@/components/home/ServiceSection"

export default function Home() {
  return (
    <SafeAreaView className="flex-1">
      <ScrollView
        className="flex-1 bg-background px-5"
        showsVerticalScrollIndicator={false}
      >
        <Header />
        <SearchBar />
        <ServiceSection />
        <InviteCard />
        <DelaCoinsCard />

        {/* Bottom Spacer */}
        <View className="h-7" />
      </ScrollView>
    </SafeAreaView>
  )
}
