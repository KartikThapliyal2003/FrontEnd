"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import CustomButton from "@/components/ui/Button"
import { showError, showSuccess } from "@/utils/toast"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ContentCard from "@/components/driver/ContentCard"
import DocumentUploadItem from "@/components/driver/DocumentUploadItem"
import { AUTH } from "@/constants/endpoints"
import axios from "axios"
import useAxiosPrivate from "@/hooks/useAxiosPrivate"

function DocumentsUpload() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [files, setFiles] = useState({
    adharCard: null as File | null,
    rcBook: null as File | null,
    drivingLicense: null as File | null,
  })
  const privateApi = useAxiosPrivate()

  const handleFileChange = (type: keyof typeof files, file: File) => {
    setFiles((prev) => ({ ...prev, [type]: file }))
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()

    if (!files.adharCard || !files.rcBook || !files.drivingLicense) {
      showError("Please upload all required documents")
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("adharCard", files.adharCard)
      formData.append("rcBook", files.rcBook)
      formData.append("drivingLicense", files.drivingLicense)

      await privateApi.post(AUTH.UPLOAD_DRIVER_DOCUMENT, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      showSuccess("Documents uploaded successfully")
      router.push("/driver/profile")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            "Failed to upload documents. Please try again."
        )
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
        subtitle="Please upload clear images of these documents to complete your driver verification"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          <DocumentUploadItem
            title="Adhar Card"
            file={files.adharCard}
            onChange={(file) => handleFileChange("adharCard", file)}
          />

          <DocumentUploadItem
            title="RC Book"
            file={files.rcBook}
            onChange={(file) => handleFileChange("rcBook", file)}
          />

          <DocumentUploadItem
            title="Driving License"
            file={files.drivingLicense}
            onChange={(file) => handleFileChange("drivingLicense", file)}
          />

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
