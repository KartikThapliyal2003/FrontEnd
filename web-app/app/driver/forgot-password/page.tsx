"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import api from "@/utils/api"
import { showError, showSuccess } from "@/utils/toast"
import { CheckCircle } from "lucide-react"
import AuthLayout from "@/components/driver/AuthLayout"
import { AUTH } from "@/constants/endpoints"
import axios from "axios"
export default function ForgotPassword() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [isEmailSent, setIsEmailSent] = useState(false)

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value)
    setError("")
  }

  const validateEmail = () => {
    if (!email) {
      setError("Email is required")
      return false
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address")
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateEmail()) return

    try {
      setIsSubmitting(true)

      await api.post(AUTH.FORGOT_PASSWORD, { email })

      setIsEmailSent(true)
      showSuccess("Password reset instructions sent to your email")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            "Unable to process your request. Please try again later."
        )
      } else {
        showError("An unexpected error occurred. Please try again later.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={!isEmailSent ? "Forgot Password" : ""}
      subtitle={!isEmailSent ? "Enter your email to reset your password" : ""}
    >
      {!isEmailSent ? (
        <>
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <Input
              label="Email"
              type="email"
              name="email"
              value={email}
              onChange={handleEmailChange}
              error={error}
              placeholder="Enter your email address"
            />

            <CustomButton className="w-full">
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </CustomButton>
          </form>

          <div className="text-center mt-4">
            <Link
              href="/driver/login"
              className="text-secondary hover:text-secondary-hover font-medium"
            >
              Back to Login
            </Link>
          </div>
        </>
      ) : (
        <div className="text-center py-4">
          <div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center bg-green-100 rounded-full">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-secondary mb-4">
            Email Sent!
          </h2>
          <p className="text-secondary-hover mb-8">
            We&apos;ve sent password reset instructions to{" "}
            <strong>{email}</strong>. Please check your email and follow the
            instructions.
          </p>
          <CustomButton
            className="w-full"
            clickFunction={() => router.push("/driver/login")}
          >
            Back to Login
          </CustomButton>
        </div>
      )}
    </AuthLayout>
  )
}
