import React, { useState, useEffect, useCallback } from "react"
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity, Image } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { ArrowLeft, FileText, AlertCircle, Download, Eye } from "lucide-react-native"
import { useRouter } from "expo-router"
import { useUserContext } from "@/context/userContextProvider"
import { Colours } from "@/constants/colours"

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
  const { user } = useUserContext()
  const [documents, setDocuments] = useState<DocumentType[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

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
    setRefreshing(false)
  }, [fetchDocuments])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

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
        return 'Documents pending verification'
      case 'rejected':
        return 'Some documents need attention'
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
              <View className={`mb-6 p-5 rounded-xl ${getStatusBackground(getOverallStatus())}`}>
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

              {/* Documents List */}
              <View className="space-y-6">
                {documents.map((document) => (
                  <View 
                    key={document.id} 
                    className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm"
                  >
                    {/* Document Preview */}
                    <View className="bg-gray-50 p-4 items-center justify-center">
                      {document.filePath ? (
                        <Image 
                          source={{ uri: document.filePath }} 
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
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

export default DocumentsScreen 