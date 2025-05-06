"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import DriverNavBar from "@/components/driver/DriverNavBar"
import AnimatedBackground from "@/components/ui/AnimatedBackground"
import Image from "next/image"
import api from "@/utils/api"
import { showError, showSuccess } from "@/utils/toast"
import { AUTH } from "@/constants/endpoints"
import AuthLayout from "@/components/driver/AuthLayout"
import axios from "axios"

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email") || ""

  const [otp, setOtp] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [remainingTime, setRemainingTime] = useState(0)
  const [canResend, setCanResend] = useState(true)

  useEffect(() => {
    if (remainingTime > 0) {
      const timer = setTimeout(() => {
        setRemainingTime((prev) => prev - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (remainingTime === 0 && !canResend) {
      setCanResend(true)
    }
  }, [remainingTime, canResend])

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (/^\d*$/.test(value) && value.length <= 6) {
      setOtp(value)
      setError("")
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!otp) {
      setError("Please enter verification code")
      return
    }

    if (otp.length !== 6) {
      setError("Please enter a valid 6-digit verification code")
      return
    }

    try {
      setIsSubmitting(true)

      const response = await api.post(AUTH.VERIFY_EMAIL, {
        email,
        otp,
      })

      localStorage.setItem("driverToken", response.data.access_token)

      showSuccess("Email verification successful!")
      router.push("/driver/profile")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            "Verification failed. Please check your code and try again."
        )
      } else {
        showError("An unexpected error occurred. Please try again later.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResendCode = async () => {
    if (!email) {
      showError("Email address is missing. Please go back and try again.")
      return
    }

    try {
      setCanResend(false)
      setRemainingTime(60)

      await api.post(`${AUTH.RESEND_OTP}/${email}`)

      showSuccess("Verification code resent. Please check your email.")
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            "Failed to resend verification code. Please try again later."
        )
      } else {
        showError("An unexpected error occurred. Please try again later.")
      }
      setCanResend(true)
      setRemainingTime(0)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24">
      <div className="max-w-6xl w-full mx-auto grid md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:block rounded-3xl relative h-[430px]">
          <Image
            src="/login-image.png"
            alt="Email Verification"
            fill
            className="object-fill rounded-3xl"
            priority
          />
        </div>
        <div className="w-full max-w-md mx-auto">
          <div className="bg-white p-8 rounded-xl shadow-sm">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-secondary">
                Email Verification
              </h2>
              <p className="mt-2 text-secondary-hover">
                We&apos;ve sent a verification code to {email || "your email"}
              </p>
            </div>

            <form onSubmit={handleVerify} className="mt-8 space-y-6">
              <Input
                label="Verification Code"
                type="text"
                name="otp"
                value={otp}
                onChange={handleOtpChange}
                error={error}
                placeholder="Enter 6-digit code"
              />

              <CustomButton className="w-full">
                {isSubmitting ? "Verifying..." : "Verify Email"}
              </CustomButton>
            </form>

            <div className="text-center mt-4">
              <p className="text-secondary-hover">
                Didn&apos;t receive the code?{" "}
                {canResend ? (
                  <button
                    onClick={handleResendCode}
                    className="text-secondary hover:text-secondary-hover font-medium"
                  >
                    Resend Code
                  </button>
                ) : (
                  <span className="text-gray-500">
                    Resend in {remainingTime}s
                  </span>
                )}
              </p>
            </div>

            <div className="text-center mt-4">
              <Link
                href="/driver/login"
                className="text-secondary hover:text-secondary-hover font-medium"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function VerifyEmailLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-center">
        <div className="h-8 w-64 bg-gray-200 rounded mb-4 mx-auto"></div>
        <div className="h-4 w-48 bg-gray-200 rounded mx-auto"></div>
      </div>
    </div>
  )
}

export default function VerifyEmail() {
  return (
    <AnimatedBackground>
      <DriverNavBar />
      <Suspense fallback={<VerifyEmailLoading />}>
        <VerifyEmailContent />
      </Suspense>
    </AnimatedBackground>
  )
}
