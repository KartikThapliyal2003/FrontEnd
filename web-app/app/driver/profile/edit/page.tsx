"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import PhoneInput from "@/components/driver/PhoneInput"
import { showError, showSuccess } from "@/utils/toast"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ContentCard from "@/components/driver/ContentCard"
import AvatarUpload from "@/components/driver/AvatarUpload"
import { ArrowLeft, Car } from "lucide-react"
import { AUTH } from "@/constants/endpoints"
import axios from "axios"
import { useAuthContext } from "@/context/AuthProvider"
import useAxiosPrivate from "@/hooks/useAxiosPrivate"
import { updateProfile } from "@/lib/authFunctions"

interface ProfileData {
  name: string
  phone: string | null
  address: string | null
}

interface ProfileErrors {
  name?: string
  phone?: string
  address?: string
  avatar?: string
}

function EditProfile() {
  const router = useRouter()
  const { user, fetchUser } = useAuthContext()
  const [formData, setFormData] = useState<ProfileData>({
    name: "",
    phone: "",
    address: "",
  })
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [avatar, setAvatar] = useState<File | null>(null)

  const privateApi = useAxiosPrivate()

  useEffect(() => {
    if (user?.user) {
      setFormData({
        name: user.user.name || "",
        phone: user.user.phone || "",
        address: user.address,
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
      })

      if (avatar) {
        const formDataObj = new FormData()
        formDataObj.append("avatar", avatar)

        try {
          await privateApi.post(AUTH.UPLOAD_PROFILE_PICTURE, formDataObj, {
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
          localStorage.removeItem("access_token")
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
      console.log("fetchUser function:", fetchUser)
      await fetchUser()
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
    <DriverPageLayout loading={false}>
      <ContentCard
        title="Edit Profile"
        subtitle="Update your personal information"
        headerRight={backButton}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <AvatarUpload
            name={formData.name}
            // avatarUrl={formData.avatarUrl}
            avatarUrl={null}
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
          </div>

          <div className="flex justify-end mt-8">
            <CustomButton className="min-w-[150px]">
              {isSubmitting ? "Saving..." : "Save Changes"}
            </CustomButton>
          </div>
        </form>

        <div className="mt-8 pt-8 border-t">
          <h3 className="text-lg font-semibold mb-4">Vehicle Management</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/driver/profile/edit-vehicle">
              <div className="p-4 border rounded-lg bg-gray-50 flex items-center hover:bg-gray-100 transition-colors cursor-pointer">
                <Car size={24} className="text-secondary mr-3" />
                <div>
                  <h4 className="font-medium">Manage Vehicles</h4>
                  <p className="text-sm text-gray-600">
                    Add, edit, or remove your vehicles
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </ContentCard>
    </DriverPageLayout>
  )
}

export default EditProfile
