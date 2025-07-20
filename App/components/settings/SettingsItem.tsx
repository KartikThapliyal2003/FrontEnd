import { SettingItemType } from "@/types/component-types"
import { ChevronRight } from "lucide-react-native"
import { Text, TouchableOpacity, View } from "react-native"

const SettingsItem = ({ item }: { item: SettingItemType }) => {
  const IconComponent = item.icon

  return (
    <TouchableOpacity
      className="flex-row items-center gap-4 py-4 px-6 bg-white"
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <IconComponent size={26} color="#000" />
      <View className="flex-1">
        <Text className="text-lg font-pmedium text-textPrimary">
          {item.title}
        </Text>
      </View>
      <ChevronRight size={20} color="#C1C1C1" />
    </TouchableOpacity>
  )
}

export default SettingsItem 