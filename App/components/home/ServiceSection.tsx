import { Image, Text, TouchableOpacity, View } from "react-native"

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
          <TouchableOpacity
            key={service.id}
            className="w-[23%] rounded-xl mb-4 p-3 items-center shadow-md bg-inputBg border border-cardBorder"
          >
            <View className="h-[52px] mb-2 justify-center items-center">
              <Image
                source={service.image}
                className="w-[48px] h-[48px]"
                resizeMode="contain"
              />
            </View>
            <Text className="text-xs font-medium text-text-primary text-center">
              {service.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}
