import React from "react"
import { Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Colours } from "@/constants/colours"

interface QuickStatsProps {
  stats: {
    totalTrips: number
    rating: number
    hoursOnline: number
    completionRate: string
  }
}

export default function QuickStats({ stats }: QuickStatsProps) {
  return (
    <View className="bg-cardBg rounded-3xl p-6 shadow-sm mb-5 mx-4">
      <Text className="text-xl font-psemibold text-textPrimary mb-4">Quick Stats</Text>
      
      <View className="flex-row flex-wrap justify-between">
        <View className="bg-inputBg rounded-2xl p-5 w-[48%] mb-4">
          <View className="flex-row items-center mb-3">
            <View className="h-9 w-9 rounded-full bg-accent/20 items-center justify-center mr-2">
              <Ionicons name="car" size={16} color={Colours.accent} />
            </View>
            <Text className="font-pmedium text-textSecondary text-sm">Total Trips</Text>
          </View>
          <Text className="font-pbold text-textPrimary text-xl">{stats.totalTrips}</Text>
        </View>
        
        <View className="bg-inputBg rounded-2xl p-5 w-[48%] mb-4">
          <View className="flex-row items-center mb-3">
            <View className="h-9 w-9 rounded-full bg-accent/20 items-center justify-center mr-2">
              <Ionicons name="star" size={16} color={Colours.accent} />
            </View>
            <Text className="font-pmedium text-textSecondary text-sm">Rating</Text>
          </View>
          <Text className="font-pbold text-textPrimary text-xl">{stats.rating.toFixed(1)}</Text>
        </View>
        
        <View className="bg-inputBg rounded-2xl p-5 w-[48%]">
          <View className="flex-row items-center mb-3">
            <View className="h-9 w-9 rounded-full bg-accent/20 items-center justify-center mr-2">
              <Ionicons name="time" size={16} color={Colours.accent} />
            </View>
            <Text className="font-pmedium text-textSecondary text-sm">Hours Online</Text>
          </View>
          <Text className="font-pbold text-textPrimary text-xl">{stats.hoursOnline.toFixed(1)}</Text>
        </View>
        
        <View className="bg-inputBg rounded-2xl p-5 w-[48%]">
          <View className="flex-row items-center mb-3">
            <View className="h-9 w-9 rounded-full bg-accent/20 items-center justify-center mr-2">
              <Ionicons name="checkmark-circle" size={16} color={Colours.accent} />
            </View>
            <Text className="font-pmedium text-textSecondary text-sm">Completion</Text>
          </View>
          <Text className="font-pbold text-textPrimary text-xl">{stats.completionRate}</Text>
        </View>
      </View>
    </View>
  )
} 