import React from "react"
import { View, Text, FlatList, StatusBar } from "react-native"
import RideCard from "@/components/home/RideCard"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { Ride } from "@/types/ride-types"

const demoTrips: Ride[] = [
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
  {
    id: "2",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
    status: "ongoing",
  },
  {
    id: "3",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
    status: "cancelled",
  },
  {
    id: "4",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
    status: "completed",
  },
  {
    id: "5",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
    status: "completed",
  },
  {
    id: "6",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
    status: "completed",
  },
]

export default function TripsScreen() {
  return (
    <SafeAreaProvider>
      <SafeAreaView className="bg-white">
        <StatusBar
          animated={true}
          backgroundColor="white"
          barStyle={"dark-content"}
        />
        <View className="p-6 pt-6">
          <Text className="text-4xl font-psemibold">Trips History</Text>
        </View>
        <View className="mb-36">
          <FlatList
            data={demoTrips}
            renderItem={({ item }) => (
              <RideCard
                classProps="bg-white p-6 rounded-xl my-[6px]"
                item={item}
              />
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              padding: 8,
              paddingTop: 0,
            }}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
