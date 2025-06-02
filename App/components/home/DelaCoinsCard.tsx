import InfoCard from "@/components/ui/InfoCard"

export default function DelaCoinsCard() {
  return (
    <InfoCard
      title="Earn DelaCoins"
      description="Complete trips and earn DelaCoins with every transaction"
      buttonText="Learn More"
      image={require("@/assets/images/home/dela-coin.png")}
    />
  )
}
