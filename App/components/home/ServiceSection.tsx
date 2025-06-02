import ServiceCard from "@/components/ui/ServiceCard"
import { Text, View } from "react-native"

// Service cards data
const serviceCards = [
  {
    id: "1",
    title: "Ride",
    image: require("@/assets/images/home/services/1.png"),
  },
  {
    id: "2",
    title: "Rentals",
    image: require("@/assets/images/home/services/2.png"),
  },
  {
    id: "3",
    title: "Intercity",
    image: require("@/assets/images/home/services/3.png"),
  },
  {
    id: "4",
    title: "Package",
    image: require("@/assets/images/home/services/4.png"),
  },
]

export default function ServiceSection() {
  return (
    <View className="mb-5">
      <Text className="text-lg font-semibold mb-4 text-primary">Services</Text>
      <View className="flex-row justify-between px-0.5">
        {serviceCards.map((service) => (
          <ServiceCard
            key={service.id}
            title={service.title}
            image={service.image}
          />
        ))}
      </View>
    </View>
  )
}
