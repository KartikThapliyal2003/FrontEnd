import React, { useState, useEffect, useCallback } from "react"
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity, Image, Modal } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { ArrowLeft, FileText, AlertCircle, Download, Eye, Edit, X } from "lucide-react-native"
import { useRouter } from "expo-router"
import { useUserContext } from "@/context/userContextProvider"
import { Colours } from "@/constants/colours"
import * as DocumentPicker from "expo-document-picker"
import { uploadDriverDocuments } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import CustomButton from "@/components/custom-button"
import { DocumentCard, ImportantNote } from "@/components/documents"

type DocumentType = {
  id: string
  name: string
  type: 'license' | 'insurance' | 'rc'
  status: 'pending' | 'verified' | 'rejected'
  filePath?: string
  documentNumber?: string
  expiryDate?: string
  uploadedAt: string
  verifiedAt?: string
  rejectionReason?: string
}

const DocumentsScreen = () => {
  const { user, fetchUser } = useUserContext()
  const [documents, setDocuments] = useState<DocumentType[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const router = useRouter()

  // Edit document states
  const [licenseFile, setLicenseFile] = useState<string | null>(null)
  const [licenseFileName, setLicenseFileName] = useState<string | null>(null)
  const [licenseNumber, setLicenseNumber] = useState("")
  const [licenseExpiryDate, setLicenseExpiryDate] = useState("")
  const [showLicenseDatePicker, setShowLicenseDatePicker] = useState(false)
  
  const [insuranceFile, setInsuranceFile] = useState<string | null>(null)
  const [insuranceFileName, setInsuranceFileName] = useState<string | null>(null)
  const [insuranceNumber, setInsuranceNumber] = useState("")
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState("")
  const [showInsuranceDatePicker, setShowInsuranceDatePicker] = useState(false)
  
  const [rcFile, setRcFile] = useState<string | null>(null)
  const [rcFileName, setRcFileName] = useState<string | null>(null)
  const [rcNumber, setRcNumber] = useState("")
  const [rcExpiryDate, setRcExpiryDate] = useState("")
  const [showRcDatePicker, setShowRcDatePicker] = useState(false)

  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      if (!user) {
        setDocuments([])
        return
      }
      
      // Create documents from driver data
      const driverDocuments: DocumentType[] = []
      
      // License Document
      if (user.license_file_path || user.license_document_number) {
        console.log("License document found:", user.license_file_path, user.license_document_number)
        console.log("User data for documents:", {
          license_file_path: user.license_file_path,
          insurance_file_path: user.insurance_file_path,
          rc_file_path: user.rc_file_path,
          documents_verification_status: user.documents_verification_status
        })
        driverDocuments.push({
          id: 'license',
          name: 'Driving License',
          type: 'license',
          status: (user.documents_verification_status as 'pending' | 'verified' | 'rejected') || 'pending',
          filePath: user.license_file_path || undefined,
          documentNumber: user.license_document_number || undefined,
          expiryDate: user.license_expiry_date || undefined,
          uploadedAt: user.created_at || new Date().toISOString(),
          verifiedAt: user.documents_verification_date || undefined,
          rejectionReason: user.documents_rejection_reason || undefined
        })
      }
      
      // Insurance Document
      if (user.insurance_file_path || user.insurance_document_number) {
        driverDocuments.push({
          id: 'insurance',
          name: 'Vehicle Insurance',
          type: 'insurance',
          status: (user.documents_verification_status as 'pending' | 'verified' | 'rejected') || 'pending',
          filePath: user.insurance_file_path || undefined,
          documentNumber: user.insurance_document_number || undefined,
          expiryDate: user.insurance_expiry_date || undefined,
          uploadedAt: user.created_at || new Date().toISOString(),
          verifiedAt: user.documents_verification_date || undefined,
          rejectionReason: user.documents_rejection_reason || undefined
        })
      }
      
      // RC Document
      if (user.rc_file_path || user.rc_number) {
        driverDocuments.push({
          id: 'rc',
          name: 'Registration Certificate',
          type: 'rc',
          status: (user.documents_verification_status as 'pending' | 'verified' | 'rejected') || 'pending',
          filePath: user.rc_file_path || undefined,
          documentNumber: user.rc_number || undefined,
          uploadedAt: user.created_at || new Date().toISOString(),
          verifiedAt: user.documents_verification_date || undefined,
          rejectionReason: user.documents_rejection_reason || undefined
        })
      }
      
      setDocuments(driverDocuments)
    } catch (err) {
      console.error("Error fetching documents:", err)
      setError("Failed to load documents")
      setDocuments([])
    } finally {
      setLoading(false)
    }
  }, [user])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await fetchDocuments()
    setRefreshKey(prev => prev + 1) // Force re-render of document images
    setRefreshing(false)
  }, [fetchDocuments])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Initialize edit form when user data changes
  useEffect(() => {
    if (user) {
      setLicenseNumber(user.license_document_number || "")
      setLicenseExpiryDate(user.license_expiry_date || "")
      setInsuranceNumber(user.insurance_document_number || "")
      setInsuranceExpiryDate(user.insurance_expiry_date || "")
      setRcNumber(user.rc_number || "")
      setRcExpiryDate(user.rc_expiry_date || "")
    }
  }, [user])

  // Refresh documents when user data changes
  useEffect(() => {
    if (user) {
      fetchDocuments()
    }
  }, [user, fetchDocuments])

  // Reset form when modal opens
  const openEditModal = () => {
    if (user) {
      setLicenseNumber(user.license_document_number || "")
      setLicenseExpiryDate(user.license_expiry_date || "")
      setInsuranceNumber(user.insurance_document_number || "")
      setInsuranceExpiryDate(user.insurance_expiry_date || "")
      setRcNumber(user.rc_number || "")
      setRcExpiryDate(user.rc_expiry_date || "")
      
      // Clear any previously selected files
      setLicenseFile(null)
      setLicenseFileName(null)
      setInsuranceFile(null)
      setInsuranceFileName(null)
      setRcFile(null)
      setRcFileName(null)
    }
    setShowEditModal(true)
  }

  const pickDocument = async (type: 'license' | 'insurance' | 'rc') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*'],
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

  const handleUpdateDocuments = async () => {
    // Validate required fields
    if (!licenseNumber || !licenseExpiryDate) {
      showErrorToast("Error", "Please complete license document details")
      return
    }

    if (!insuranceNumber || !insuranceExpiryDate) {
      showErrorToast("Error", "Please complete insurance document details")
      return
    }

    setIsUpdating(true)

    try {
      const formData = new FormData()

      // Add license file if new file is selected
      if (licenseFile) {
        formData.append("licenseFile", {
          uri: licenseFile,
          type: "image/jpeg",
          name: "license.jpg",
        } as any)
      }
      formData.append("licenseNumber", licenseNumber)
      formData.append("licenseExpiryDate", licenseExpiryDate)

      // Add insurance file if new file is selected
      if (insuranceFile) {
        formData.append("insuranceFile", {
          uri: insuranceFile,
          type: "image/jpeg",
          name: "insurance.jpg",
        } as any)
      }
      formData.append("insuranceNumber", insuranceNumber)
      formData.append("insuranceExpiryDate", insuranceExpiryDate)

      // Add RC file if provided
      if (rcFile && rcNumber) {
        formData.append("rcFile", {
          uri: rcFile,
          type: "image/jpeg",
          name: "rc.jpg",
        } as any)
        formData.append("rcNumber", rcNumber)
        if (rcExpiryDate) {
          formData.append("rcExpiryDate", rcExpiryDate)
        }
      }

      await uploadDriverDocuments(formData)

      showSuccessToast("Success", "Documents updated successfully")
      
      // Refresh user data and close modal
      await fetchUser()
      setShowEditModal(false)
      
      // Clear any selected files
      setLicenseFile(null)
      setLicenseFileName(null)
      setInsuranceFile(null)
      setInsuranceFileName(null)
      setRcFile(null)
      setRcFileName(null)
      
      // Refresh documents list after a short delay to ensure user data is updated
      setTimeout(() => {
        fetchDocuments()
        setRefreshKey(prev => prev + 1) // Force re-render of document images
      }, 500)
    } catch (error) {
      console.error("Error updating documents:", error)
      showErrorToast("Error", "Failed to update documents")
    } finally {
      setIsUpdating(false)
    }
  }

  const getDocumentIcon = (type: DocumentType['type']) => {
    switch (type) {
      case 'license':
        return '🚗'
      case 'insurance':
        return '🛡️'
      case 'rc':
        return '📋'
      default:
        return '📄'
    }
  }

  const getStatusColor = (status: DocumentType['status']) => {
    switch (status) {
      case 'verified':
        return 'text-green-600'
      case 'pending':
        return 'text-yellow-600'
      case 'rejected':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusDisplay = (status: DocumentType['status']) => {
    const statusMap = {
      verified: "Verified",
      pending: "Pending Review",
      rejected: "Rejected"
    }
    return statusMap[status] || status
  }

  const getStatusBackground = (status: DocumentType['status']) => {
    switch (status) {
      case 'verified':
        return 'bg-green-50'
      case 'pending':
        return 'bg-yellow-50'
      case 'rejected':
        return 'bg-red-50'
      default:
        return 'bg-gray-50'
    }
  }
  
  // Get overall verification status
  const getOverallStatus = () => {
    if (documents.length === 0) return 'pending'
    
    if (documents.some(doc => doc.status === 'rejected')) {
      return 'rejected'
    }
    
    if (documents.some(doc => doc.status === 'pending')) {
      return 'pending'
    }
    
    return 'verified'
  }
  
  const getOverallStatusMessage = () => {
    const status = getOverallStatus()
    switch (status) {
      case 'verified':
        return 'All documents verified'
      case 'pending':
        return 'Verification Pending'
      case 'rejected':
        return 'Verification Rejected'
      default:
        return 'No documents uploaded'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const handleViewDocument = (document: DocumentType) => {
    if (document.filePath) {
      router.push({
        pathname: "/document-preview",
        params: {
          documentUrl: document.filePath,
          documentName: document.name,
          documentType: document.type
        }
      })
    } else {
      console.log("No document file path available to preview")
      // Could show an alert or toast here
    }
  }

  const handleDownloadDocument = (document: DocumentType) => {
    // TODO: Implement document download functionality
    console.log("Download document:", document.name)
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView className="bg-white min-h-screen">
        {/* Header */}
        <View className="flex-row items-center px-6 py-4 border-b border-gray-200">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-4"
          >
            <ArrowLeft size={24} color={Colours.textPrimary} />
          </TouchableOpacity>
          <Text className="text-2xl font-psemibold text-textPrimary">
            Documents
          </Text>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {loading && !refreshing ? (
            <View className="flex-1 justify-center items-center py-20">
              <ActivityIndicator size="large" color={Colours.primary} />
              <Text className="text-gray-600 mt-4 font-pmedium">Loading documents...</Text>
            </View>
          ) : error ? (
            <View className="flex-1 justify-center items-center py-20 px-6">
              <AlertCircle size={48} color={Colours.toastError} />
              <Text className="text-gray-600 mt-4 font-pmedium text-center">{error}</Text>
              <TouchableOpacity 
                onPress={fetchDocuments}
                className="mt-4 bg-primary px-6 py-3 rounded-lg"
              >
                <Text className="text-white font-psemibold">Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : documents.length === 0 ? (
            <View className="flex-1 justify-center items-center py-20 px-6">
              <FileText size={48} color={Colours.textSecondary} />
              <Text className="text-gray-600 mt-4 font-pmedium text-center">No documents found</Text>
              <Text className="text-gray-400 mt-2 font-pregular text-center">
                Your uploaded documents will appear here
              </Text>
            </View>
          ) : (
            <View className="p-6">
              {/* Overall Verification Status */}
              <View className={`mb-4 p-5 rounded-xl ${getStatusBackground(getOverallStatus())}`}>
                <View className="flex-row items-center">
                  {getOverallStatus() === 'verified' && (
                    <View className="bg-green-100 p-3 rounded-full mr-4">
                      <FileText size={24} color="#16a34a" />
                    </View>
                  )}
                  {getOverallStatus() === 'pending' && (
                    <View className="bg-yellow-100 p-3 rounded-full mr-4">
                      <FileText size={24} color="#ca8a04" />
                    </View>
                  )}
                  {getOverallStatus() === 'rejected' && (
                    <View className="bg-red-100 p-3 rounded-full mr-4">
                      <FileText size={24} color="#dc2626" />
                    </View>
                  )}
                  <View>
                    <Text className={`font-pbold text-lg ${getStatusColor(getOverallStatus())}`}>
                      {getOverallStatusMessage()}
                    </Text>
                    <Text className="text-gray-600 font-pmedium text-sm">
                      {documents.length} document{documents.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Edit Documents Button */}
              <View className="mb-6">
                <TouchableOpacity 
                  onPress={openEditModal}
                  className="bg-primary py-4 px-6 rounded-xl flex-row items-center justify-center"
                >
                  <Edit size={20} color="white" />
                  <Text className="text-white font-psemibold ml-3 text-lg">Edit Documents</Text>
                </TouchableOpacity>
              </View>

              {/* Documents List */}
              <View className="space-y-6">
                {documents.map((document, index) => (
                  <View 
                    key={`${document.id}-${index}-${refreshKey}`} 
                    className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm"
                  >
                    {/* Document Preview */}
                    <View className="bg-gray-50 p-4 items-center justify-center">
                      {document.filePath ? (
                        <Image 
                          source={{ 
                            uri: `${document.filePath}?t=${Date.now()}`,
                            cache: 'reload'
                          }} 
                          className="w-full h-48 rounded-lg"
                          resizeMode="contain"
                        />
                      ) : (
                        <View className="w-full h-48 bg-gray-200 rounded-lg items-center justify-center">
                          <FileText size={48} color={Colours.textSecondary} />
                          <Text className="text-gray-500 mt-2 font-pmedium">No preview available</Text>
                        </View>
                      )}
                      <Text className="text-xl font-pbold text-gray-900 mt-3 text-center">
                        {document.name}
                      </Text>
                    </View>

                    {/* Document Info */}
                    <View className="p-5">
                      <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-gray-500 font-pmedium">
                          Uploaded {formatDate(document.uploadedAt)}
                        </Text>
                        {document.verifiedAt && (
                          <Text className="text-green-600 text-sm font-pmedium">
                            ✓ Verified
                          </Text>
                        )}
                      </View>
                      
                      {/* Document Details */}
                      {(document.documentNumber || document.expiryDate) && (
                        <View className="mb-4 space-y-2">
                          {document.documentNumber && (
                            <View className="flex-row justify-between">
                              <Text className="text-gray-600 font-pmedium">Document Number</Text>
                              <Text className="text-gray-900 font-psemibold">{document.documentNumber}</Text>
                            </View>
                          )}
                          {document.expiryDate && (
                            <View className="flex-row justify-between">
                              <Text className="text-gray-600 font-pmedium">Expiry Date</Text>
                              <Text className="text-gray-900 font-psemibold">{document.expiryDate}</Text>
                            </View>
                          )}
                        </View>
                      )}

                      {/* Document Actions */}
                      <TouchableOpacity 
                        onPress={() => handleViewDocument(document)}
                        className="flex-row items-center justify-center bg-primary py-3 rounded-lg"
                      >
                        <Eye size={18} color="white" />
                        <Text className="text-white font-psemibold ml-2">View Full Document</Text>
                      </TouchableOpacity>
                      
                      {/* Rejection Reason */}
                      {document.rejectionReason && (
                        <View className="mt-4 pt-3 border-t border-gray-100">
                          <Text className="text-red-600 text-sm font-pmedium">
                            ✗ {document.rejectionReason}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Edit Documents Modal */}
        <Modal
          visible={showEditModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowEditModal(false)}
        >
          <SafeAreaView className="flex-1 bg-white">
            {/* Modal Header */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
              <View className="flex-row items-center">
                <TouchableOpacity 
                  onPress={() => setShowEditModal(false)}
                  className="mr-4"
                >
                  <X size={24} color={Colours.textPrimary} />
                </TouchableOpacity>
                <Text className="text-2xl font-psemibold text-textPrimary">
                  Edit Documents
                </Text>
              </View>
            </View>

            {/* Modal Content */}
            <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
              <View className="mt-6">
                <Text className="text-base font-pregular text-textSecondary mb-8">
                  Update your document information. Only upload new files if you want to replace the existing ones.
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

                <View className="mt-8 mb-8">
                  <CustomButton
                    text="Update Documents"
                    onPressFunction={handleUpdateDocuments}
                    isLoading={isUpdating}
                    icon={null}
                    type="primary"
                    isDisabled={false}
                    tailwindClasses="w-full"
                  />
                </View>
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

export default DocumentsScreen 