import { Colours } from "@/constants/colours"
import React from "react"
import { Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"

interface EarningsSummaryProps {
  todayEarnings: string
  weeklyEarnings: string
  onViewDetails: () => void
}

export default function EarningsSummary({
  todayEarnings,
  weeklyEarnings,
  onViewDetails,
}: EarningsSummaryProps) {
  return (
    <View className="bg-cardBg rounded-3xl p-6 shadow-sm mb-5 mx-4">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-xl font-psemibold text-textPrimary">Earnings</Text>
        <TouchableOpacity 
          onPress={onViewDetails}
          className="flex-row items-center"
        >
          <Text className="font-pmedium text-accent mr-1">Details</Text>
          <Ionicons name="chevron-forward" size={16} color={Colours.accent} />
        </TouchableOpacity>
      </View>
      
      <View className="flex-row justify-between mt-2">
        <View className="bg-inputBg rounded-xl py-4 px-5 w-[48%]">
          <Text className="font-pmedium text-textSecondary text-sm">Today</Text>
          <Text className="font-pbold text-textPrimary text-xl mt-1">{todayEarnings}</Text>
        </View>
        
        <View className="bg-inputBg rounded-xl py-4 px-5 w-[48%]">
          <Text className="font-pmedium text-textSecondary text-sm">This Week</Text>
          <Text className="font-pbold text-textPrimary text-xl mt-1">{weeklyEarnings}</Text>
        </View>
      </View>
      
      <TouchableOpacity 
        onPress={onViewDetails}
        className="mt-4 py-4 rounded-xl flex-row justify-center items-center bg-inputBg"
      >
        <Ionicons name="stats-chart" size={18} color={Colours.textPrimary} style={{ marginRight: 8 }}/>
        <Text className="font-pbold text-textPrimary">VIEW EARNINGS HISTORY</Text>
      </TouchableOpacity>
    </View>
  )
} 