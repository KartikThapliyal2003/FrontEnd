import InfoCard from "@/components/ui/InfoCard"
import { Text, View } from "react-native"

export default function InviteCard() {
  // Generate a random invite code
  const inviteCode = Math.floor(100000 + Math.random() * 900000)
    .toString(36)
    .toUpperCase()
    .slice(0, 6)
    .padEnd(6, "0")
    
  const inviteCodeContent = (
    <View className="mb-3">
      <Text className="text-xs font-medium text-text-light">
        Your Invite Code
      </Text>
      <Text className="text-lg font-bold text-primary tracking-wide">
        {inviteCode}
      </Text>
    </View>
  )

  return (
    <InfoCard
      title="Invite a Friend"
      description="Invite friends and earn 20 Dela coins with each successful referral"
      buttonText="Share Code"
      image={require("@/assets/images/home/invite.png")}
      extraContent={inviteCodeContent}
    />
  )
}
