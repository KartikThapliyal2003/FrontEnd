import React from "react"
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native"
import { Colours } from "@/constants/colours"
import UserAvatar from "@/components/ui/UserAvatar"
import { AntDesign } from "@expo/vector-icons"

type TopHeaderProps = {
  name: string | null
  rating: number
  todayEarnings: string
  avatar?: string | null
  onProfilePress?: () => void
  isLoading?: boolean
}

const TopHeader = ({
  name,
  rating,
  todayEarnings,
  avatar,
  onProfilePress,
  isLoading = false,
}: TopHeaderProps) => {
  
  // Format name according to requirements
  const formatName = (fullName: string | null): string => {
    if (!fullName) return ""
    
    // Get first name only (split by space and take first part)
    const firstName = fullName.split(' ')[0]
    
    // If first name is 8 letters or less, show as is
    if (firstName.length <= 8) {
      return firstName
    }
    
    // If more than 8 letters, show first 5 letters + "..."
    return firstName.substring(0, 5) + "..."
  }

  const displayName = formatName(name)
  return (
    <View className="h-64 flex flex-col justify-center rounded-b-[28px] bg-white">
      <View className="flex-row justify-between px-8 items-center w-full">
        <View className="flex-col gap-4">
          {rating !== 0 && (
            <View className="flex-row items-center -mb-2">
              <Text className="text-yellow-400 font-pbold mr-1 pt-1">
                {rating.toFixed(1)}
              </Text>
              <AntDesign name="star" size={16} color={Colours.accent} />
            </View>
          )}
          <Text className="text-textPrimary font-pbold text-4xl">{displayName}</Text>
          <Text className="text-textPrimary/70 font-pmedium text-sm uppercase">
            TODAY'S EARNINGS
          </Text>
          {isLoading ? (
            <View className="h-10 justify-center">
              <ActivityIndicator size="small" color={Colours.primary} />
            </View>
          ) : (
            <Text className="text-textPrimary font-pbold text-4xl">
              ₹{todayEarnings || "0"}
            </Text>
          )}
        </View>
        <TouchableOpacity onPress={onProfilePress}>
          <UserAvatar
            size="xlarge"
            name={name}
            imageUri={avatar}
            rounded={false}
          />
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default TopHeader
