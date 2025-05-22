import { Image, Text, TouchableOpacity, View } from "react-native"

export default function DelaCoinsCard() {
  return (
    <View className="mb-5">
      <TouchableOpacity
        className="flex-row rounded-2xl p-5 bg-cardBg shadow-md border border-cardBorder"
        activeOpacity={0.8}
      >
        <View className="flex-[0.7] pr-2.5">
          <Text className="text-lg font-semibold mb-1 text-primary">
            Earn DelaCoins
          </Text>
          <Text className="text-sm font-normal text-text-secondary mb-3">
            Complete trips and earn DelaCoins with every transaction
          </Text>
          <View className="bg-button-primary self-start px-4 py-2.5 rounded-full">
            <Text className="text-button-text text-xs font-semibold">
              Learn More
            </Text>
          </View>
        </View>
        <View className="flex-[0.3] justify-center items-center">
          <Image
            source={require("@/assets/images/home/dela-coin.png")}
            className="w-[110px] h-[110px]"
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
    </View>
  )
}
