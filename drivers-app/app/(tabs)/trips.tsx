import EmptyState from "@/components/ui/EmptyState"
import ScreenLayout from "@/components/ui/ScreenLayout"
import React from "react"
import { Text, TouchableOpacity, View } from "react-native"

export default function TripsScreen() {
  return (
    <ScreenLayout title="Your Trips">
      {/* Tabs */}
      <View className="flex-row px-5 mb-4">
        <TouchableOpacity className="flex-1 items-center py-2 border-b-2 border-primary">
          <Text className="font-pmedium text-primary">Upcoming</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 items-center py-2 border-b-2 border-transparent">
          <Text className="font-pmedium text-textSecondary">Past</Text>
        </TouchableOpacity>
      </View>

      <EmptyState
        icon="car-outline"
        title="No Trips Yet"
        description="Book your first trip and it will appear here"
      />
    </ScreenLayout>
  )
}
