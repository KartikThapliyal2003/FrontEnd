"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { showError, showSuccess } from "@/utils/toast"
import AuthLayout from "@/components/driver/AuthLayout"
import PhoneAuth from "@/components/driver/PhoneAuth"
import { updateProfile } from "@/lib/authFunctions"

interface ProfileFormData {
  name: string
  email: string
  address: string
}

interface ProfileFormErrors {
  name?: string
  email?: string
  address?: string
}

export default function DriverRegister() {
  const router = useRouter()
  const [isPhoneVerified, setIsPhoneVerified] = useState(false)
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    email: "",
    address: "",
  })
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validateForm = () => {
    const newErrors: ProfileFormErrors = {}

    if (!formData.name) {
      newErrors.name = "Name is required"
    }

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (!formData.address) {
      newErrors.address = "Address is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (validateForm()) {
      try {
        setIsSubmitting(true)

        await updateProfile({
          name: formData.name,
          email: formData.email,
          address: formData.address,
          isDriver: true,
        })

        showSuccess("Registration completed successfully!")
        router.push("/driver/documents")
      } catch (error: any) {
        showError(
          error.response?.data?.message ||
            "Failed to complete registration. Please try again."
        )
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  if (!isPhoneVerified) {
    return (
      <div>
        <PhoneAuth
          title="Driver Registration"
          subtitle="Create an account to get started"
          isDriver={true}
          onSuccess={() => setIsPhoneVerified(true)}
        />

        <div className="text-center mt-4">
          <p className="text-secondary-hover">
            Already have an account?{" "}
            <Link
              href="/driver/login"
              className="text-secondary hover:text-secondary-hover font-medium"
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <AuthLayout
      title="Complete Your Profile"
      subtitle="Please provide your details to complete registration"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Full Name"
          name="name"
          value={formData.name}
          onChange={handleInputChange}
          error={errors.name}
        />

        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          error={errors.email}
        />

        <Input
          label="Address"
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          error={errors.address}
        />

        <p className="text-xs text-gray-600">
          After completing your profile, you&apos;ll need to upload your
          required documents (License, Insurance, Registration, and Aadhar
          Card).
        </p>

        <CustomButton className="w-full" disabled={isSubmitting}>
          {isSubmitting
            ? "Completing Registration..."
            : "Complete Registration"}
        </CustomButton>
      </form>
    </AuthLayout>
  )
}
