"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import api from "@/utils/api"
import { showSuccess, showError } from "@/utils/toast"
import AuthLayout from "@/components/driver/AuthLayout"
import PasswordInput from "@/components/ui/PasswordInput"
import { AUTH } from "@/constants/endpoints"
import axios from "axios"

interface FormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

interface FormErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export default function DriverRegister() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("driverToken")
    if (token) {
      router.push("/driver/profile")
    }
  }, [router])

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validateForm = () => {
    const newErrors: FormErrors = {}

    if (!formData.name) {
      newErrors.name = "Name is required"
    }

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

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

    if (validateForm()) {
      try {
        setIsSubmitting(true)

        const response = await api.post(AUTH.SIGNUP, {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        })

        const { access_token } = response.data

        localStorage.setItem("driverToken", access_token)

        showSuccess("Registration successful! Please verify your email.")

        router.push(`/driver/verify-email?email=${formData.email}`)
      } catch (error) {
        if (axios.isAxiosError(error)) {
          showError(
            error.response?.data?.message ||
              "Registration failed. Please try again."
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
      title="Driver Registration"
      subtitle="Create an account to get started"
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

        <PasswordInput
          label="Password"
          name="password"
          value={formData.password}
          onChange={handleInputChange}
          error={errors.password}
        />

        <PasswordInput
          label="Confirm Password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          error={errors.confirmPassword}
        />

        <p className="text-xs text-gray-600">
          After registration, you&apos;ll need to verify your email and complete
          your profile with additional information.
        </p>

        <CustomButton className="w-full">
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </CustomButton>
      </form>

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
    </AuthLayout>
  )
}
