"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import PhoneInput from "@/components/driver/PhoneInput"
import api from "@/utils/api"
import { showError, showSuccess } from "@/utils/toast"
import withAuth from "@/utils/withAuth"
import { useAuth } from "@/contexts/AuthContext"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ContentCard from "@/components/driver/ContentCard"
import AvatarUpload from "@/components/driver/AvatarUpload"
import { ArrowLeft } from "lucide-react"
import { AUTH } from "@/constants/endpoints"
import axios from "axios"

interface ProfileData {
  name: string
  phone: string | null
  address: string | null
  vehicleNumber: string | null
  vehicleModel: string | null
  vehicleYear: string | null
  avatarUrl: string | null
}

interface ProfileErrors {
  name?: string
  phone?: string
  address?: string
  vehicleNumber?: string
  vehicleModel?: string
  vehicleYear?: string
  avatar?: string
}

function EditProfile() {
  const router = useRouter()
  const { user, isLoading, updateProfile } = useAuth()
  const [formData, setFormData] = useState<ProfileData>({
    name: "",
    phone: "",
    address: "",
    vehicleNumber: "",
    vehicleModel: "",
    vehicleYear: "",
    avatarUrl: null,
  })
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [avatar, setAvatar] = useState<File | null>(null)

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
        vehicleNumber: user.vehicleNumber || "",
        vehicleModel: user.vehicleModel || "",
        vehicleYear: user.vehicleYear || "",
        avatarUrl: user.avatarUrl || null,
      })
    }
  }, [user])

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handlePhoneChange = (value: string) => {
    setFormData((prev) => ({ ...prev, phone: value }))
    setErrors((prev) => ({ ...prev, phone: undefined }))
  }

  const handleAvatarChange = (file: File | null) => {
    setAvatar(file)
    setErrors((prev) => ({ ...prev, avatar: undefined }))
  }

  const validateForm = () => {
    const newErrors: ProfileErrors = {}

    if (!formData.name) {
      newErrors.name = "Name is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      setIsSubmitting(true)

      await updateProfile({
        name: formData.name,
        phone: formData.phone || null,
        address: formData.address || null,
        vehicleNumber: formData.vehicleNumber || null,
        vehicleModel: formData.vehicleModel || null,
        vehicleYear: formData.vehicleYear || null,
      })

      if (avatar) {
        const formDataObj = new FormData()
        formDataObj.append("avatar", avatar)

        try {
          await api.post(AUTH.UPLOAD_AVATAR, formDataObj, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          })
        } catch (avatarError) {
          console.error("Error uploading avatar:", avatarError)
          showError("Profile updated but failed to upload avatar.")
          router.push("/driver/profile")
          return
        }
      }

      showSuccess("Profile updated successfully")
      router.push("/driver/profile")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          showError("Session expired. Please log in again.")
          localStorage.removeItem("driverToken")
          router.push("/driver/login")
        } else if (error.response?.status === 403) {
          showError("Email verification required to update profile.")
        } else {
          showError("Failed to update profile. Please try again.")
        }
      } else {
        showError("An unexpected error occurred. Please try again later.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const backButton = (
    <Link href="/driver/profile">
      <CustomButton
        variant="primary"
        className="flex items-center gap-2 border border-secondary"
      >
        <ArrowLeft size={20} className="text-secondary" />
        Back to Profile
      </CustomButton>
    </Link>
  )

  return (
    <DriverPageLayout loading={isLoading}>
      <ContentCard
        title="Edit Profile"
        subtitle="Update your personal information"
        headerRight={backButton}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <AvatarUpload
            name={formData.name}
            avatarUrl={formData.avatarUrl}
            onChange={handleAvatarChange}
            error={errors.avatar}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              error={errors.name}
              placeholder="Enter your full name"
            />

            <PhoneInput
              value={formData.phone || ""}
              onChange={handlePhoneChange}
              error={errors.phone}
            />

            <Input
              label="Address"
              name="address"
              value={formData.address || ""}
              onChange={handleInputChange}
              error={errors.address}
              multiline
              rows={6}
              placeholder="Enter your complete address"
            />

            <div className="space-y-6">
              <Input
                label="Vehicle Number"
                name="vehicleNumber"
                value={formData.vehicleNumber || ""}
                onChange={handleInputChange}
                error={errors.vehicleNumber}
                placeholder="e.g., MH01AB1234"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Vehicle Model"
                  name="vehicleModel"
                  value={formData.vehicleModel || ""}
                  onChange={handleInputChange}
                  error={errors.vehicleModel}
                  placeholder="e.g., Honda City, Maruti Swift"
                />

                <Input
                  label="Vehicle Year"
                  name="vehicleYear"
                  type="number"
                  value={formData.vehicleYear || ""}
                  onChange={handleInputChange}
                  error={errors.vehicleYear}
                  placeholder="e.g., 2020"
                  min="1990"
                  max={new Date().getFullYear()}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-8">
            <CustomButton className="min-w-[150px]">
              {isSubmitting ? "Saving..." : "Save Changes"}
            </CustomButton>
          </div>
        </form>
      </ContentCard>
    </DriverPageLayout>
  )
}

const ProtectedEditProfile = withAuth(EditProfile, {
  requiredVerification: true,
  requiredCompletion: false,
  requiredDocuments: false,
})

export default ProtectedEditProfile
