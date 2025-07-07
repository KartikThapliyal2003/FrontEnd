import React from "react"
import {
  View,
  Text,
  TouchableOpacity,
} from "react-native"
import { Calendar } from "lucide-react-native"
import DateTimePicker from "@react-native-community/datetimepicker"
import { Colours } from "@/constants/colours"

interface ExpiryDatePickerProps {
  label: string
  value: string
  showDatePicker: boolean
  onDatePickerShow: () => void
  onDateChange: (event: any, selectedDate?: Date) => void
}

const ExpiryDatePicker = ({
  label,
  value,
  showDatePicker,
  onDatePickerShow,
  onDateChange,
}: ExpiryDatePickerProps) => {
  return (
    <View className="mb-4">
      <Text className="text-sm font-pmedium text-gray-700 mb-2">
        {label}
      </Text>
      <TouchableOpacity
        onPress={onDatePickerShow}
        className="h-12 px-3 border border-gray-300 rounded-lg flex-row items-center"
      >
        <Calendar size={18} color={Colours.primary} style={{ marginRight: 8 }} />
        <Text className={`flex-1 font-pregular ${value ? 'text-gray-800' : 'text-gray-500'}`}>
          {value || "Select expiry date"}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="default"
          onChange={onDateChange}
          minimumDate={new Date()}
        />
      )}
    </View>
  )
}

export default ExpiryDatePicker 