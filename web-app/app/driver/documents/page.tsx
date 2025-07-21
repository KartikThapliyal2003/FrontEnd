"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { showError, showSuccess } from "@/utils/toast"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ContentCard from "@/components/driver/ContentCard"
import DocumentUploadItem from "@/components/driver/DocumentUploadItem"
import { uploadDriverDocuments } from "@/lib/authFunctions"
import { useAuthContext } from "@/context/AuthProvider"

function DocumentsUpload() {
  const router = useRouter()
  const { user } = useAuthContext()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [files, setFiles] = useState({
    license: null as File | null,
    insurance: null as File | null,
    rc: null as File | null,
  })
  
  const [documentData, setDocumentData] = useState({
    licenseNumber: "",
    licenseExpiryDate: "",
    insuranceNumber: "",
    insuranceExpiryDate: "",
    rcNumber: "",
    rcExpiryDate: "",
  })

  // Load existing document data if available
  useEffect(() => {
    if (user) {
      setDocumentData({
        licenseNumber: user.license_document_number || "",
        licenseExpiryDate: user.license_expiry_date || "",
        insuranceNumber: user.insurance_document_number || "",
        insuranceExpiryDate: user.insurance_expiry_date || "",
        rcNumber: user.rc_number || "",
        rcExpiryDate: user.rc_expiry_date || "",
      })
    }
  }, [user])

  const handleFileChange = (type: keyof typeof files, file: File) => {
    setFiles((prev) => ({ ...prev, [type]: file }))
  }

  const handleInputChange = (field: keyof typeof documentData, value: string) => {
    setDocumentData((prev) => ({ ...prev, [field]: value }))
  }

  const validateForm = () => {
    const errors: string[] = []

    // Check if at least one file is uploaded
    if (!files.license && !files.insurance && !files.rc) {
      errors.push("Please upload at least one document")
    }

    // Validate expiry dates
    const today = new Date()
    const dates = [
      { date: documentData.licenseExpiryDate, label: "License" },
      { date: documentData.insuranceExpiryDate, label: "Insurance" },
      { date: documentData.rcExpiryDate, label: "RC" },
    ]

    for (const { date, label } of dates) {
      if (date && new Date(date) <= today) {
        errors.push(`${label} expiry date must be in the future`)
      }
    }

    if (errors.length > 0) {
      errors.forEach(error => showError(error))
      return false
    }

    return true
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      
      // Add files if they exist
      if (files.license) formData.append("licenseFile", files.license)
      if (files.insurance) formData.append("insuranceFile", files.insurance)
      if (files.rc) formData.append("rcFile", files.rc)
      
      // Add document numbers and expiry dates
      formData.append("licenseNumber", documentData.licenseNumber)
      formData.append("licenseExpiryDate", documentData.licenseExpiryDate)
      formData.append("insuranceNumber", documentData.insuranceNumber)
      formData.append("insuranceExpiryDate", documentData.insuranceExpiryDate)
      formData.append("rcNumber", documentData.rcNumber)
      formData.append("rcExpiryDate", documentData.rcExpiryDate)

      await uploadDriverDocuments(formData)

      showSuccess("Documents uploaded successfully")
      router.push("/driver/profile")
    } catch (error) {
      if (error instanceof Error) {
        showError(error.message)
      } else {
        showError("An unexpected error occurred. Please try again later.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DriverPageLayout>
      <ContentCard
        title="Upload Required Documents"
        subtitle="Please upload clear images of these documents and provide their details to complete your driver verification"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* License Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Driver's License</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                label="License Number"
                value={documentData.licenseNumber}
                onChange={(e) => handleInputChange("licenseNumber", e.target.value)}
                placeholder="Enter license number"
              />
              <Input
                label="Expiry Date"
                type="date"
                value={documentData.licenseExpiryDate}
                onChange={(e) => handleInputChange("licenseExpiryDate", e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <DocumentUploadItem
              title="License Document"
              file={files.license}
              onChange={(file) => handleFileChange("license", file)}
            />
          </div>

          {/* Insurance Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Insurance</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                label="Insurance Number"
                value={documentData.insuranceNumber}
                onChange={(e) => handleInputChange("insuranceNumber", e.target.value)}
                placeholder="Enter insurance number"
              />
              <Input
                label="Expiry Date"
                type="date"
                value={documentData.insuranceExpiryDate}
                onChange={(e) => handleInputChange("insuranceExpiryDate", e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <DocumentUploadItem
              title="Insurance Document"
              file={files.insurance}
              onChange={(file) => handleFileChange("insurance", file)}
            />
          </div>

          {/* RC Section */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Registration (RC)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input
                label="RC Number"
                value={documentData.rcNumber}
                onChange={(e) => handleInputChange("rcNumber", e.target.value)}
                placeholder="Enter RC number"
              />
              <Input
                label="Expiry Date"
                type="date"
                value={documentData.rcExpiryDate}
                onChange={(e) => handleInputChange("rcExpiryDate", e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <DocumentUploadItem
              title="RC Document"
              file={files.rc}
              onChange={(file) => handleFileChange("rc", file)}
            />
          </div>

          <div className="pt-2">
            <CustomButton
              className="w-full"
              disabled={isSubmitting}
              clickFunction={handleSubmit}
            >
              {isSubmitting ? "Uploading..." : "Upload Documents"}
            </CustomButton>
          </div>
        </form>
      </ContentCard>
    </DriverPageLayout>
  )
}

export default DocumentsUpload
