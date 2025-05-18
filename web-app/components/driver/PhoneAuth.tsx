"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import OtpInput from "@/components/driver/OtpInput"
import { showError, showSuccess } from "@/utils/toast"
import AuthLayout from "@/components/driver/AuthLayout"
import { sendOtp, verifyOtp } from "@/lib/authFunctions"

interface PhoneAuthProps {
  title: string
  subtitle: string
  isDriver?: boolean
  onSuccess?: () => void
  redirectPath?: string
}

export default function PhoneAuth({
  title,
  subtitle,
  isDriver = false,
  onSuccess,
  redirectPath,
}: PhoneAuthProps) {
  const router = useRouter()

  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [isOtpSent, setIsOtpSent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const validatePhone = (phoneNumber: string) => {
    // Basic E.164 format validation
    const phoneRegex = /^\+[1-9]\d{1,14}$/
    return phoneRegex.test(phoneNumber)
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setPhone(value)
    setError("")
  }

  const handleOtpChange = (value: string) => {
    setOtp(value)
    setError("")
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validatePhone(phone)) {
      setError(
        "Please enter a valid phone number in E.164 format (e.g., +1234567890)"
      )
      return
    }

    try {
      setIsSubmitting(true)
      await sendOtp(phone)
      setIsOtpSent(true)
      showSuccess("OTP sent successfully!")
    } catch (error: any) {
      showError(
        error.response?.data?.message || "Failed to send OTP. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit OTP")
      return
    }

    try {
      setIsSubmitting(true)
      await verifyOtp(phone, otp, isDriver)

      if (onSuccess) {
        onSuccess()
      } else if (redirectPath) {
        router.push(redirectPath)
      } else if (isDriver) {
        router.push("/driver/profile/edit")
      } else {
        router.push("/profile")
      }
    } catch (error: any) {
      showError(
        error.response?.data?.message || "Invalid OTP. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResendOtp = async () => {
    try {
      setIsSubmitting(true)
      await sendOtp(phone)
      showSuccess("OTP resent successfully!")
    } catch (error: any) {
      showError(
        error.response?.data?.message ||
          "Failed to resend OTP. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title={title} subtitle={subtitle} loading={false}>
      {!isOtpSent ? (
        <form onSubmit={handleSendOtp} className="mt-8 space-y-6">
          <Input
            label="Phone Number"
            type="tel"
            name="phone"
            value={phone}
            onChange={handlePhoneChange}
            error={error}
            placeholder="+1234567890"
          />

          <CustomButton className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send OTP"}
          </CustomButton>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
          <OtpInput value={otp} onChange={handleOtpChange} error={error} />

          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isSubmitting}
              className="text-secondary hover:text-secondary-hover text-sm"
            >
              Resend OTP
            </button>
            <button
              type="button"
              onClick={() => setIsOtpSent(false)}
              className="text-secondary hover:text-secondary-hover text-sm"
            >
              Change Phone
            </button>
          </div>

          <CustomButton className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Verifying..." : "Verify OTP"}
          </CustomButton>
        </form>
      )}
    </AuthLayout>
  )
}
