import React from "react"
import {
  View,
  Text,
} from "react-native"

const ImportantNote = () => {
  return (
    <View className="mb-6 p-4 bg-blue-50 rounded-lg">
      <Text className="text-sm font-pmedium text-blue-700 mb-2">
        Important Note:
      </Text>
      <Text className="text-sm text-blue-600">
        • All documents should be clear and readable{'\n'}
        • File size should not exceed 5MB each{'\n'}
        • Accepted formats: JPG, PNG, PDF{'\n'}
        • Make sure all document numbers and expiry dates are correct{'\n'}
        • Documents will be verified within 24-48 hours
      </Text>
    </View>
  )
}

export default ImportantNote 