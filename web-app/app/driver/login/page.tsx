"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import PasswordInput from "@/components/ui/PasswordInput"
import { useAuth } from "@/contexts/AuthContext"
import { showError, showSuccess } from "@/utils/toast"
import AuthLayout from "@/components/driver/AuthLayout"
import axios from "axios"

interface FormData {
  email: string
  password: string
}

interface FormErrors {
  email?: string
  password?: string
}

export default function DriverLogin() {
  const router = useRouter()
  const {
    login,
    isAuthenticated,
    isLoading,
    isProfileComplete,
    hasAdharCard,
    hasRcBook,
    hasDrivingLicense,
  } = useAuth()

  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push("/driver/profile")
    }
  }, [isAuthenticated, isLoading, router])

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validateForm = () => {
    const newErrors: FormErrors = {}

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (validateForm()) {
      try {
        setIsSubmitting(true)

        const profile = await login(formData.email, formData.password)

        if (!profile.isEmailVerified) {
          showSuccess("Login successful! Please verify your email.")
          router.push(`/driver/verify-email?email=${formData.email}`)
          return
        }

        if (!isProfileComplete) {
          showSuccess(
            "Login successful! Please complete your profile information"
          )
          router.push("/driver/profile/edit")
        } else if (!hasAdharCard || !hasRcBook || !hasDrivingLicense) {
          showSuccess("Login successful! Please upload your required documents")
          router.push("/driver/documents")
        } else {
          showSuccess("Login successful!")
          router.push("/driver/profile")
        }
      } catch (error) {
        if (axios.isAxiosError(error)) {
          showError(
            error.response?.data?.message ||
              "Invalid email or password. Please try again."
          )
        } else {
          showError("An unexpected error occurred. Please try again later.")
        }
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  return (
    <AuthLayout
      title="Driver Login"
      subtitle="Login with your email and password"
      loading={isLoading}
    >
      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          error={errors.email}
        />

        <PasswordInput
          label="Password"
          name="password"
          value={formData.password}
          onChange={handleInputChange}
          error={errors.password}
        />

        <div className="flex justify-end">
          <Link
            href="/driver/forgot-password"
            className="text-secondary hover:text-secondary-hover text-sm"
          >
            Forgot password?
          </Link>
        </div>

        <CustomButton className="w-full">
          {isSubmitting ? "Logging in..." : "Login"}
        </CustomButton>
      </form>

      <div className="text-center mt-4">
        <p className="text-secondary-hover">
          Don&apos;t have an account?{" "}
          <Link
            href="/driver/register"
            className="text-secondary hover:text-secondary-hover font-medium"
          >
            Register here
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
