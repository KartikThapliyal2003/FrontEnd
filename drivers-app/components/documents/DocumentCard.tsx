import React from "react"
import {
  View,
  Text,
} from "react-native"
import { FileText } from "lucide-react-native"
import { Colours } from "@/constants/colours"
import DocumentUploadSection from "./DocumentUploadSection"
import DocumentNumberInput from "./DocumentNumberInput"
import ExpiryDatePicker from "./ExpiryDatePicker"

interface DocumentCardProps {
  title: string
  description: string
  type: 'license' | 'insurance' | 'rc'
  file: string | null
  fileName: string | null
  number: string
  expiryDate: string
  showDatePicker: boolean
  onUpload: () => void
  onRemove: () => void
  onNumberChange: (value: string) => void
  onDatePickerShow: () => void
  onDateChange: (event: any, selectedDate?: Date) => void
  required?: boolean
}

const DocumentCard = ({
  title,
  description,
  type,
  file,
  fileName,
  number,
  expiryDate,
  showDatePicker,
  onUpload,
  onRemove,
  onNumberChange,
  onDatePickerShow,
  onDateChange,
  required = false,
}: DocumentCardProps) => {
  const getNumberLabel = () => {
    switch (type) {
      case 'license':
        return "License Number"
      case 'insurance':
        return "Insurance Number"
      case 'rc':
        return "RC Number"
      default:
        return "Document Number"
    }
  }

  const getExpiryLabel = () => {
    switch (type) {
      case 'license':
        return "License Expiry Date"
      case 'insurance':
        return "Insurance Expiry Date"
      case 'rc':
        return "RC Expiry Date"
      default:
        return "Expiry Date"
    }
  }

  return (
    <View className="mb-6 p-4 bg-white rounded-xl border-2 border-gray-100">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-1">
          <Text className="text-lg font-psemibold text-gray-900">
            {title} {required && <Text className="text-red-500">*</Text>}
          </Text>
          <Text className="text-sm text-gray-500">{description}</Text>
        </View>
        <FileText size={24} color={Colours.primary} />
      </View>

      <DocumentUploadSection
        title="Document"
        description="Upload your document"
        file={file}
        fileName={fileName}
        onUpload={onUpload}
        onRemove={onRemove}
        required={required}
      />

      <DocumentNumberInput
        label={getNumberLabel()}
        value={number}
        onChangeText={onNumberChange}
        placeholder={`Enter ${title.toLowerCase()} number`}
      />

      <ExpiryDatePicker
        label={getExpiryLabel()}
        value={expiryDate}
        showDatePicker={showDatePicker}
        onDatePickerShow={onDatePickerShow}
        onDateChange={onDateChange}
      />
    </View>
  )
}

export default DocumentCard 