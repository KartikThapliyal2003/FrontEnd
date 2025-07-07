import React, { useState } from "react"
import {
  View,
  Text,
  ScrollView,
  Alert,
} from "react-native"
import { useRouter } from "expo-router"
import * as DocumentPicker from "expo-document-picker"
import { useUserContext } from "@/context/userContextProvider"
import { uploadDriverDocuments } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import AuthLayout from "@/components/ui/AuthLayout"
import CustomButton from "@/components/custom-button"
import { DocumentCard, ImportantNote } from "@/components/documents"

const DocumentsScreen = () => {
  const router = useRouter()
  const { fetchUser } = useUserContext()
  const [isLoading, setIsLoading] = useState(false)
  
  // Separate states for each document type
  // License states
  const [licenseFile, setLicenseFile] = useState<string | null>(null)
  const [licenseFileName, setLicenseFileName] = useState<string | null>(null)
  const [licenseNumber, setLicenseNumber] = useState("")
  const [licenseExpiryDate, setLicenseExpiryDate] = useState("")
  const [showLicenseDatePicker, setShowLicenseDatePicker] = useState(false)
  
  // Insurance states
  const [insuranceFile, setInsuranceFile] = useState<string | null>(null)
  const [insuranceFileName, setInsuranceFileName] = useState<string | null>(null)
  const [insuranceNumber, setInsuranceNumber] = useState("")
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState("")
  const [showInsuranceDatePicker, setShowInsuranceDatePicker] = useState(false)
  
  // RC states
  const [rcFile, setRcFile] = useState<string | null>(null)
  const [rcFileName, setRcFileName] = useState<string | null>(null)
  const [rcNumber, setRcNumber] = useState("")
  const [rcExpiryDate, setRcExpiryDate] = useState("")
  const [showRcDatePicker, setShowRcDatePicker] = useState(false)

  const pickDocument = async (type: 'license' | 'insurance' | 'rc') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      })

      if (!result.canceled && result.assets[0]) {
        if (type === 'license') {
          setLicenseFile(result.assets[0].uri)
          setLicenseFileName(result.assets[0].name)
        } else if (type === 'insurance') {
          setInsuranceFile(result.assets[0].uri)
          setInsuranceFileName(result.assets[0].name)
        } else if (type === 'rc') {
          setRcFile(result.assets[0].uri)
          setRcFileName(result.assets[0].name)
        }
      }
    } catch (error) {
      console.error("Error picking document:", error)
      showErrorToast("Error", "Failed to pick document")
    }
  }

  const removeFile = (type: 'license' | 'insurance' | 'rc') => {
    if (type === 'license') {
      setLicenseFile(null)
      setLicenseFileName(null)
    } else if (type === 'insurance') {
      setInsuranceFile(null)
      setInsuranceFileName(null)
    } else if (type === 'rc') {
      setRcFile(null)
      setRcFileName(null)
    }
  }

  const handleDateChange = (type: 'license' | 'insurance' | 'rc', event: any, selectedDate?: Date) => {
    if (type === 'license') {
      setShowLicenseDatePicker(false)
      if (selectedDate) {
        setLicenseExpiryDate(selectedDate.toISOString().split('T')[0])
      }
    } else if (type === 'insurance') {
      setShowInsuranceDatePicker(false)
      if (selectedDate) {
        setInsuranceExpiryDate(selectedDate.toISOString().split('T')[0])
      }
    } else if (type === 'rc') {
      setShowRcDatePicker(false)
      if (selectedDate) {
        setRcExpiryDate(selectedDate.toISOString().split('T')[0])
      }
    }
  }

  const handleSubmit = async () => {
    // Validate required fields
    if (!licenseFile || !licenseNumber || !licenseExpiryDate) {
      showErrorToast("Error", "Please complete license document details")
      return
    }

    if (!insuranceFile || !insuranceNumber || !insuranceExpiryDate) {
      showErrorToast("Error", "Please complete insurance document details")
      return
    }

    setIsLoading(true)

    try {
      const formData = new FormData()

      // Add license file
      formData.append("licenseFile", {
        uri: licenseFile,
        type: "application/pdf",
        name: "license.pdf",
      } as any)
      formData.append("licenseNumber", licenseNumber)
      formData.append("licenseExpiryDate", licenseExpiryDate)

      // Add insurance file
      formData.append("insuranceFile", {
        uri: insuranceFile,
        type: "application/pdf",
        name: "insurance.pdf",
      } as any)
      formData.append("insuranceNumber", insuranceNumber)
      formData.append("insuranceExpiryDate", insuranceExpiryDate)

      // Add RC file if provided
      if (rcFile && rcNumber) {
        formData.append("rcFile", {
          uri: rcFile,
          type: "application/pdf",
          name: "rc.pdf",
        } as any)
        formData.append("rcNumber", rcNumber)
        if (rcExpiryDate) {
          formData.append("rcExpiryDate", rcExpiryDate)
        }
      }

      await uploadDriverDocuments(formData)

      showSuccessToast("Success", "Documents uploaded successfully")
      
      // Refresh user data and navigate to home
      await fetchUser()
      router.replace("/(tabs)/home")
    } catch (error) {
      console.error("Error uploading documents:", error)
      showErrorToast("Error", "Failed to upload documents")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout>
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="mt-8">
          <Text className="text-2xl font-pbold text-textPrimary mb-2">
            Upload Documents
          </Text>
          <Text className="text-base font-pregular text-textSecondary mb-8">
            Please provide the required documents
          </Text>

          <DocumentCard
            title="Driver's License"
            description="Upload a clear photo of your valid driver's license"
            type="license"
            file={licenseFile}
            fileName={licenseFileName}
            number={licenseNumber}
            expiryDate={licenseExpiryDate}
            showDatePicker={showLicenseDatePicker}
            onUpload={() => pickDocument('license')}
            onRemove={() => removeFile('license')}
            onNumberChange={setLicenseNumber}
            onDatePickerShow={() => setShowLicenseDatePicker(true)}
            onDateChange={(event, date) => handleDateChange('license', event, date)}
            required
          />

          <DocumentCard
            title="Vehicle Insurance"
            description="Valid vehicle insurance document"
            type="insurance"
            file={insuranceFile}
            fileName={insuranceFileName}
            number={insuranceNumber}
            expiryDate={insuranceExpiryDate}
            showDatePicker={showInsuranceDatePicker}
            onUpload={() => pickDocument('insurance')}
            onRemove={() => removeFile('insurance')}
            onNumberChange={setInsuranceNumber}
            onDatePickerShow={() => setShowInsuranceDatePicker(true)}
            onDateChange={(event, date) => handleDateChange('insurance', event, date)}
            required
          />

          <DocumentCard
            title="Vehicle Registration (RC)"
            description="Vehicle registration certificate"
            type="rc"
            file={rcFile}
            fileName={rcFileName}
            number={rcNumber}
            expiryDate={rcExpiryDate}
            showDatePicker={showRcDatePicker}
            onUpload={() => pickDocument('rc')}
            onRemove={() => removeFile('rc')}
            onNumberChange={setRcNumber}
            onDatePickerShow={() => setShowRcDatePicker(true)}
            onDateChange={(event, date) => handleDateChange('rc', event, date)}
          />

          <ImportantNote />

          <View className="mt-8">
            <CustomButton
              text="Complete Registration"
              onPressFunction={handleSubmit}
              isLoading={isLoading}
              icon={null}
              type="primary"
              isDisabled={false}
              tailwindClasses="w-full"
            />
          </View>
        </View>
      </ScrollView>
    </AuthLayout>
  )
}

export default DocumentsScreen