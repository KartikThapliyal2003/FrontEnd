"use client"

import React, { useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import api from "@/utils/api"
import { showError, showSuccess } from "@/utils/toast"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ContentCard from "@/components/driver/ContentCard"
import PasswordInput from "@/components/ui/PasswordInput"
import { AlertCircle, CheckCircle } from "lucide-react"
import Image from "next/image"
import { AUTH } from "@/constants/endpoints"
import axios from "axios"

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState<{
    password?: string
    confirmPassword?: string
  }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResetComplete, setIsResetComplete] = useState(false)

  if (!token) {
    return (
      <div className="w-full max-w-md mx-auto">
        <ContentCard className="text-center">
          <div className="text-red-500 mb-4">
            <AlertCircle size={48} className="mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-secondary mb-4">
            Invalid Reset Link
          </h2>
          <p className="text-secondary-hover mb-6">
            The password reset link is invalid or has expired. Please request a
            new password reset link.
          </p>
          <Link href="/driver/forgot-password">
            <CustomButton className="w-full">
              Request New Reset Link
            </CustomButton>
          </Link>
        </ContentCard>
      </div>
    )
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validateForm = () => {
    const newErrors: { password?: string; confirmPassword?: string } = {}

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required"
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      setIsSubmitting(true)

      await api.post(AUTH.RESET_PASSWORD, {
        token,
        password: formData.password,
      })

      setIsResetComplete(true)
      showSuccess("Password has been reset successfully")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            "Failed to reset password. The link may be expired or invalid."
        )
      } else {
        showError("An unexpected error occurred. Please try again later.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <ContentCard>
        {!isResetComplete ? (
          <>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-secondary">
                Reset Password
              </h2>
              <p className="mt-2 text-secondary-hover">
                Enter your new password below
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <PasswordInput
                label="New Password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                error={errors.password}
              />

              <PasswordInput
                label="Confirm New Password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                error={errors.confirmPassword}
              />

              <CustomButton className="w-full">
                {isSubmitting ? "Resetting Password..." : "Reset Password"}
              </CustomButton>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center bg-green-100 rounded-full">
              <CheckCircle size={32} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-secondary mb-4">
              Password Reset Complete!
            </h2>
            <p className="text-secondary-hover mb-8">
              Your password has been reset successfully. You can now log in with
              your new password.
            </p>
            <Link href="/driver/login">
              <CustomButton className="w-full">Go to Login</CustomButton>
            </Link>
          </div>
        )}
      </ContentCard>
    </div>
  )
}

function ResetPasswordLoading() {
  return (
    <div className="w-full max-w-md mx-auto">
      <ContentCard>
        <div className="text-center">
          <h2 className="text-3xl font-bold text-secondary">Reset Password</h2>
          <p className="mt-2 text-secondary-hover">Loading...</p>
        </div>
      </ContentCard>
    </div>
  )
}

export default function ResetPassword() {
  return (
    <DriverPageLayout className="items-center justify-center">
      <div className="max-w-6xl w-full mx-auto grid md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:block rounded-3xl relative h-[430px]">
          <Image
            src="/login-image.png"
            alt="Reset Password"
            fill
            className="w-full h-full object-fill rounded-3xl"
          />
        </div>
        <Suspense fallback={<ResetPasswordLoading />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </DriverPageLayout>
  )
}
