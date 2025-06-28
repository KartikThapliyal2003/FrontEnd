import React from "react"
import { View, Text, FlatList, StatusBar } from "react-native"
import RideCard from "@/components/home/RideCard"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"

const demoTrips = [
  {
    id: "1",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
  {
    id: "2",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
  {
    id: "3",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
  {
    id: "4",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
  {
    id: "5",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
  {
    id: "6",
    riderName: "Vikram Godara",
    pickupLocation: "Sector 17, Chandigarh",
    dropLocation: "Sector 22, Chandigarh",
    amount: "₹150",
    time: "Today, 3:50 pm",
    distance: "17",
  },
]

export default function TripsScreen() {
  return (
    <SafeAreaProvider>
      <SafeAreaView>
        <StatusBar
          animated={true}
          backgroundColor="white"
          barStyle={"dark-content"}
        />
        <View className="bg-white p-4">
          <Text className="text-4xl font-pbold">Trips History</Text>
        </View>
        <View className="mb-36">
          <FlatList
            data={demoTrips}
            renderItem={({ item }) => (
              <RideCard classProps="bg-white p-6 rounded-xl my-1" item={item} />
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              padding: 16,
            }}
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
