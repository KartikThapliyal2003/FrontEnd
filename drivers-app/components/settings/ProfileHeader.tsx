import { Text, View } from "react-native"
import UserAvatar from "../ui/UserAvatar"
import { ChevronRight, PencilIcon } from "lucide-react-native"
import { Colours } from "@/constants/colours"

const ProfileHeader = ({
  name,
  avatar,
  phone,
}: {
  name: string
  avatar: string | undefined | null
  phone: string
}) => {
  function formatPhone(phone: string) {
    // Example input: "+919876543210"
    return `${phone.slice(0, 3)} ${phone.slice(3, 8)} ${phone.slice(8)}`
  }
  return (
    <View className="bg-white px-6 py-6 mb-6 rounded-b-[30px]">
      <View className="flex-row items-center gap-4">
        <UserAvatar name={name} size="medium" imageUri={avatar} />
        <View className="flex-1">
          <Text className="text-lg font-psemibold text-gray-900">{name}</Text>
          <Text className="text-gray-600 font-pregular">
            {formatPhone(phone)}
          </Text>
        </View>
        <PencilIcon size={20} color={Colours.textPrimary} />
      </View>
    </View>
  )
}

export default ProfileHeader
