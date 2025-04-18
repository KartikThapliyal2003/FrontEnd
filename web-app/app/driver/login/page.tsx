"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import PhoneInput from "@/components/driver/PhoneInput"
import OtpInput from "@/components/driver/OtpInput"
import CustomButton from "@/components/ui/Button"
import DriverNavBar from "@/components/driver/DriverNavBar"
import AnimatedBackground from "@/components/ui/AnimatedBackground"
import Image from "next/image"

interface FormData {
  phone: string
  otp: string
  showOtp: boolean
}

interface FormErrors {
  phone?: string
  otp?: string
}

export default function DriverLogin() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    phone: "",
    otp: "",
    showOtp: false,
  })
  const [errors, setErrors] = useState<FormErrors>({})

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.phone.length !== 10) {
      setErrors({ phone: "Please enter a valid 10-digit phone number" })
      return
    }
    // Will implement otp login here in next commit
    setFormData((prev) => ({ ...prev, showOtp: true }))
    setErrors({})
  }

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.otp.length !== 6) {
      setErrors({ otp: "Please enter a valid 6-digit OTP" })
      return
    }
    // Will implement otp login here in next commit
    router.push("/driver/dashboard")
  }

  const handlePhoneChange = (value: string) => {
    setFormData((prev) => ({ ...prev, phone: value }))
    setErrors((prev) => ({ ...prev, phone: undefined }))
  }

  const handleOtpChange = (value: string) => {
    setFormData((prev) => ({ ...prev, otp: value }))
    setErrors((prev) => ({ ...prev, otp: undefined }))
  }

  const handleChangePhone = () => {
    setFormData((prev) => ({ ...prev, showOtp: false, otp: "" }))
    setErrors({})
  }

  return (
    <AnimatedBackground>
      <DriverNavBar />
      <div className="min-h-screen flex items-center justify-center px-4 pt-24">
        <div className="max-w-6xl w-full mx-auto grid md:grid-cols-2 gap-8 items-center">
          <div className="hidden md:block rounded-3xl relative h-[430px]">
            <Image
              src="/login-image.png"
              alt="Driver Login"
              fill
              className="object-fill rounded-3xl"
              priority
            />
          </div>
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white p-8 rounded-xl shadow-sm">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-secondary">
                  Driver Login
                </h2>
                <p className="mt-2 text-secondary-hover">
                  {formData.showOtp
                    ? "Enter the OTP sent to your phone"
                    : "Login with your phone number"}
                </p>
              </div>

              {!formData.showOtp ? (
                <form onSubmit={handlePhoneSubmit} className="mt-8 space-y-6">
                  <PhoneInput
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    error={errors.phone}
                  />
                  <CustomButton className="w-full">Send OTP</CustomButton>
                </form>
              ) : (
                <form onSubmit={handleOtpSubmit} className="mt-8 space-y-6">
                  <OtpInput
                    value={formData.otp}
                    onChange={handleOtpChange}
                    error={errors.otp}
                  />
                  <CustomButton className="w-full">Verify OTP</CustomButton>
                  <button
                    type="button"
                    onClick={handleChangePhone}
                    className="text-secondary-hover hover:text-secondary text-sm"
                  >
                    Change Phone Number
                  </button>
                </form>
              )}

              <div className="text-center mt-4">
                <p className="text-secondary-hover">
                  Don't have an account?{" "}
                  <Link
                    href="/driver/register"
                    className="text-secondary hover:text-secondary-hover font-medium"
                  >
                    Register here
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AnimatedBackground>
  )
}
