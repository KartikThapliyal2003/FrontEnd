import React from "react"
import {
  View,
  Text,
  TouchableOpacity,
} from "react-native"
import { AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react-native"
import { useUserContext } from "@/context/userContextProvider"
import { Colours } from "@/constants/colours"

const DocumentVerificationStatus = () => {
  const { user, areDocumentsVerified } = useUserContext()

  if (!user) return null

  const getVerificationStatus = () => {
    if (!user.license_file_path || !user.insurance_file_path) {
      return {
        status: 'not_uploaded',
        title: 'Documents Not Uploaded',
        message: 'Please upload your required documents to start verification',
        icon: AlertCircle,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200'
      }
    }

    switch (user.documents_verification_status) {
      case 'verified':
        return {
          status: 'verified',
          title: 'Documents Verified',
          message: 'Your documents have been verified successfully',
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200'
        }
      case 'rejected':
        return {
          status: 'rejected',
          title: 'Documents Rejected',
          message: user.documents_rejection_reason || 'Your documents were rejected. Please upload new documents.',
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200'
        }
      case 'pending':
      default:
        return {
          status: 'pending',
          title: 'Documents Under Verification',
          message: 'Your documents are being reviewed. This usually takes 24-48 hours.',
          icon: Clock,
          color: 'text-[#ca8a04]',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-transparent'
        }
    }
  }

  const statusInfo = getVerificationStatus()
  const IconComponent = statusInfo.icon

  // Don't show if documents are verified
  if (statusInfo.status === 'verified') return null

  return (
    <View className={`mx-6 m-4 p-4 rounded-xl border ${statusInfo.bgColor} ${statusInfo.borderColor}`}>
      <View className="flex-row items-start gap-3">
        <IconComponent size={20} color={Colours.primary} className="mt-0.5" />
        <View className="flex-1">
          <Text className={`text-sm font-pbold ${statusInfo.color} mb-1`}>
            {statusInfo.title}
          </Text>
          <Text className="text-sm text-gray-600 font-pregular">
            {statusInfo.message}
          </Text>
          {statusInfo.status === 'rejected' && (
            <TouchableOpacity 
              className="mt-2"
              onPress={() => {
                // Navigate to documents page to re-upload
                // This would need to be implemented with navigation
              }}
            >
              <Text className="text-sm font-pmedium text-primary">
                Upload New Documents
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  )
}

export default DocumentVerificationStatus 