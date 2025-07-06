import React from "react"
import { View, Text, TouchableOpacity, Modal } from "react-native"
import { Colours } from "@/constants/colours"
import { AlertTriangle, X } from "lucide-react-native"

type EarlyEndModalProps = {
  visible: boolean
  onConfirm: () => void
  onCancel: () => void
}

const EarlyEndModal = ({ visible, onConfirm, onCancel }: EarlyEndModalProps) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-3xl p-6 w-full max-w-sm">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center mr-3">
                <AlertTriangle size={20} color="#f97316" />
              </View>
              <Text className="text-xl font-pbold text-textSecondary">
                Early End Required
              </Text>
            </View>
            <TouchableOpacity onPress={onCancel}>
              <X size={24} color={Colours.textLight} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <Text className="text-base font-pregular text-textTertiary mb-6 leading-6">
            You are more than 10 meters away from the dropoff location. An early end OTP is required to complete this ride.
          </Text>

          {/* Buttons */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 py-3 px-4 rounded-2xl border border-gray-300"
            >
              <Text className="text-center font-pmedium text-textSecondary">
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={onConfirm}
              className="flex-1 py-3 px-4 rounded-2xl bg-primary"
              style={{
                shadowColor: Colours.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 4,
              }}
            >
              <Text className="text-center font-pmedium text-white">
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

export default EarlyEndModal 