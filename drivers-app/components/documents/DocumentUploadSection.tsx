import React from "react"
import {
  View,
  Text,
  TouchableOpacity,
  Image,
} from "react-native"
import { Upload, FileText, X } from "lucide-react-native"
import { Colours } from "@/constants/colours"

interface DocumentUploadSectionProps {
  title: string
  description: string
  file: string | null
  fileName: string | null
  onUpload: () => void
  onRemove: () => void
  required?: boolean
}

const DocumentUploadSection = ({
  title,
  description,
  file,
  fileName,
  onUpload,
  onRemove,
  required = false,
}: DocumentUploadSectionProps) => {
  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-1">
          <Text className="text-sm font-pmedium text-gray-700">
            {title} {required && <Text className="text-red-500">*</Text>}
          </Text>
          <Text className="text-xs text-gray-500">{description}</Text>
        </View>
      </View>

      {!file ? (
        <TouchableOpacity
          onPress={onUpload}
          className="border-2 border-dashed border-gray-300 rounded-xl p-6 items-center"
        >
          <Upload size={32} color={Colours.primary} />
          <Text className="text-sm font-pmedium text-primary mt-2">
            Click to upload or drag and drop
          </Text>
          <Text className="text-xs text-gray-500 mt-1">
            Accepted formats: JPG, PNG, PDF
          </Text>
        </TouchableOpacity>
      ) : (
        <View className="relative p-4 bg-gray-50 rounded-xl">
          <View className="flex-row items-center gap-3">
            <View className="flex-shrink-0">
              {fileName?.toLowerCase().endsWith('.pdf') ? (
                <View className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <FileText size={24} color={Colours.primary} />
                </View>
              ) : (
                <View className="relative w-12 h-12 rounded-lg overflow-hidden">
                  <Image
                    source={{ uri: file }}
                    className="w-12 h-12 rounded-lg"
                    resizeMode="cover"
                  />
                </View>
              )}
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-sm font-pmedium text-gray-900 truncate">
                {fileName}
              </Text>
              <Text className="text-sm text-gray-500">
                Document uploaded
              </Text>
            </View>
            <TouchableOpacity
              onPress={onRemove}
              className="p-1 rounded-full hover:bg-gray-200"
            >
              <X size={20} color={Colours.primary} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  )
}

export default DocumentUploadSection 