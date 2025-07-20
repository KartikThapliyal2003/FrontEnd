import InfoCard from "@/components/ui/InfoCard"

export default function InviteCard() {
  return (
    <InfoCard
      title="Invite a Friend"
      description="Share Dela with your friends and family. Help them discover convenient rides!"
      buttonText="Invite Friends"
      image={require("@/assets/images/home/invite.png")}
    />
  )
}
