"use client"

import React, { useState } from "react"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { showError, showSuccess } from "@/utils/toast"
import AuthLayout from "@/components/driver/AuthLayout"
import { sendOtp, verifyOtp } from "@/lib/authFunctions"
import { AxiosError } from "axios"

interface PhoneAuthProps {
  title: string
  subtitle: string
  isDriver: boolean
  onSuccess: () => void
}

export default function PhoneAuth({
  title,
  subtitle,
  isDriver,
  onSuccess,
}: PhoneAuthProps) {
  const [currentStep, setCurrentStep] = useState<"phone" | "otp">("phone")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setPhone(value)
    setError("")
  }

  const handleOtpChange = (index: number, value: string) => {
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    setError("")

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`)
      if (nextInput) nextInput.focus()
    }
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number")
      return
    }

    const fullPhone = `+91${phone}`

    try {
      setIsSubmitting(true)
      await sendOtp(fullPhone)
      setCurrentStep("otp")
      showSuccess("OTP sent successfully!")
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(
          error.response?.data?.message ||
            "Failed to send OTP. Please try again."
        )
      } else {
        showError("Failed to send OTP. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()

    const otpString = otp.join("")
    if (otpString.length !== 6) {
      setError("Please enter a valid 6-digit OTP")
      return
    }

    const fullPhone = `+91${phone}`

    try {
      setIsSubmitting(true)
      await verifyOtp(fullPhone, otpString, isDriver)
      onSuccess()
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(
          error.response?.data?.message || "Invalid OTP. Please try again."
        )
      } else {
        showError("Invalid OTP. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title={title} subtitle={subtitle} loading={false}>
      {currentStep === "phone" ? (
        <form onSubmit={handleSendOtp} className="mt-8 space-y-6">
          <Input
            label="Phone Number"
            type="tel"
            name="phone"
            value={phone}
            onChange={handlePhoneChange}
            error={error}
            placeholder="1234567890"
          />

          <CustomButton className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send OTP"}
          </CustomButton>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Enter OTP
            </label>
            <div className="flex gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-input-${index}`}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  className="w-12 h-12 text-center border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black"
                />
              ))}
            </div>
            {error && <p className="text-red-600 text-sm">{error}</p>}
          </div>
          <div className="flex flex-col gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-900"
            >
              {isSubmitting ? "Verifying..." : "Verify OTP"}
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep("phone")}
              className="text-secondary hover:text-secondary-hover text-sm"
            >
              Change Phone Number
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
