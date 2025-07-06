import { Text, TouchableOpacity, View, ActivityIndicator } from "react-native"
import { useEffect, useState } from "react"
import { ApiRide } from "@/types/ride-types"
import { Colours } from "@/constants/colours"

type SummaryData = {
  earnings: number
  rides: number
  distance: number
}

type TodaySummaryProps = {
  rides: ApiRide[]
  isLoading: boolean
  onViewAll?: () => void
}

const TodaySummary = ({ rides, isLoading, onViewAll }: TodaySummaryProps) => {
  const [summaryData, setSummaryData] = useState<SummaryData>({
    earnings: 0,
    rides: 0,
    distance: 0,
  })

  useEffect(() => {
    if (!isLoading && rides.length > 0) {
      // Calculate summary data from completed rides only
      const completedRides = rides.filter(ride => ride.status === 'completed')
      const totalEarnings = completedRides.reduce((sum: number, ride: ApiRide) => sum + (ride.total_fare || 0), 0)
      const totalDistance = completedRides.reduce((sum: number, ride: ApiRide) => sum + (ride.distance || 0), 0)
      
      setSummaryData({
        earnings: totalEarnings,
        rides: completedRides.length,
        distance: totalDistance,
      })
    } else if (!isLoading) {
      // Reset to zero when no rides or loading finished
      setSummaryData({
        earnings: 0,
        rides: 0,
        distance: 0,
      })
    }
  }, [rides, isLoading])

  return (
    <View className="p-4">
      <View className=" bg-white p-6 rounded-3xl gap-4">
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <Text className="text-primary text-xl font-pbold">
            Today's Summary
          </Text>
          {onViewAll && (
            <TouchableOpacity onPress={onViewAll}>
              <Text className="text-primary font-psemibold">View All</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Summary Cards */}
        {isLoading ? (
          <View className="py-4 items-center">
            <ActivityIndicator size="small" color={Colours.primary} />
          </View>
        ) : (
          <View className="flex-row justify-between">
            {/* Earnings Card */}
            <View className="flex-1 items-center py-2">
              <Text className="text-textSecondary font-pmedium">Earnings</Text>
              <Text className="text-gray-900 text-xl font-pbold">
                ₹{summaryData.earnings.toFixed(0)}
              </Text>
            </View>

            {/* Trips Card */}
            <View className="flex-1 items-center py-2 border-x-2 border-gray-200">
              <Text className="text-textSecondary font-pmedium">Rides</Text>
              <Text className="text-gray-900 text-xl font-pbold">{summaryData.rides}</Text>
            </View>

            {/* Distance Card */}
            <View className="flex-1 items-center py-2">
              <Text className="text-textSecondary font-pmedium">Distance</Text>
              <Text className="text-gray-900 text-xl font-pbold">{summaryData.distance.toFixed(1)} km</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  )
}

export default TodaySummary
