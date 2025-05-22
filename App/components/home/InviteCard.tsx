import { Image, Text, TouchableOpacity, View } from "react-native"

export default function InviteCard() {
  // Generate a random invite code
  const inviteCode = Math.floor(100000 + Math.random() * 900000)
    .toString(36)
    .toUpperCase()
    .slice(0, 6)
    .padEnd(6, "0")

  return (
    <View className="mb-5">
      <TouchableOpacity
        className="flex-row rounded-2xl p-5 bg-cardBg shadow-md border border-cardBorder"
        activeOpacity={0.8}
      >
        <View className="flex-[0.7] pr-2.5">
          <Text className="text-lg font-semibold mb-1 text-primary">
            Invite a Friend
          </Text>
          <Text className="text-sm font-normal text-text-secondary mb-3">
            Invite friends and earn 20 Dela coins with each successful referral
          </Text>
          <View className="mb-3">
            <Text className="text-xs font-medium text-text-light">
              Your Invite Code
            </Text>
            <Text className="text-lg font-bold text-primary tracking-wide">
              {inviteCode}
            </Text>
          </View>
          <View className="bg-button-primary self-start px-4 py-2.5 rounded-full">
            <Text className="text-button-text text-xs font-semibold">
              Share Code
            </Text>
          </View>
        </View>
        <View className="flex-[0.3] justify-center items-center">
          <Image
            source={require("@/assets/images/home/invite.png")}
            className="w-[110px] h-[110px]"
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
    </View>
  )
}
