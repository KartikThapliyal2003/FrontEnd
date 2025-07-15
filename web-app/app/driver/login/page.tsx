"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { showError, showSuccess } from "@/utils/toast"
import {
  sendOtp,
  verifyOtp,
  createAccount,
  createVehicle,
  VehicleData,
} from "@/lib/authFunctions"
import StepIndicator from "@/components/auth/StepIndicator"
import PhoneInput from "@/components/auth/PhoneInput"
import OtpInput from "@/components/auth/OtpInput"
import SignupForm from "@/components/auth/SignupForm"
import VehicleDetailsForm from "@/components/auth/VehicleDetailsForm"
import DocumentsUploadForm from "@/components/auth/DocumentsUploadForm"
import api from "@/utils/api"
import { AUTH } from "@/constants/endpoints"
import { useAuthContext } from "@/context/AuthProvider"
import NavBar from "@/components/NavBar"
import { AxiosError } from "axios"

interface SignupFormData {
  phone: string
  name: string
  email: string
  address: string
  profilePicture?: string
  isDriver: boolean
}

type Step = "phone" | "otp" | "profile" | "vehicle" | "documents"

interface UserData {
  name: string
  email: string
  vehicleDetails: VehicleData | null
  documents: Record<string, string> | null
  address: string
}

const getSteps = (isNewUser: boolean) => {
  if (isNewUser) {
    return [
      { id: 1, name: "Phone" },
      { id: 2, name: "Verification" },
      { id: 3, name: "Profile" },
      { id: 4, name: "Vehicle" },
      { id: 5, name: "Documents" },
    ]
  }
  return [
    { id: 1, name: "Phone" },
    { id: 2, name: "Verification" },
  ]
}

export default function AuthPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<Step>("phone")
  const [isNewUser, setIsNewUser] = useState(false)
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [userData, setUserData] = useState<UserData>({
    name: "",
    email: "",
    vehicleDetails: null,
    documents: null,
    address: "",
  })
  const { fetchUser, setAccessToken } = useAuthContext()

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(e.target.value)
    setError("")
  }

  const handleOtpChange = (value: string, index: number) => {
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
      const response = await verifyOtp(fullPhone, otpString, true)

      // Set the access token in the auth context
      if (response.access_token) {
        setAccessToken(response.access_token)
      }

      if (response.isNewUser) {
        setIsNewUser(true)
        setCurrentStep("profile")
      } else {
        router.push("/driver/profile")
      }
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

  const handleResendOtp = async () => {
    try {
      setIsSubmitting(true)
      const fullPhone = `+91${phone}`
      await sendOtp(fullPhone)
      showSuccess("OTP resent successfully!")
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(
          error.response?.data?.message ||
            "Failed to resend OTP. Please try again."
        )
      } else {
        showError("Failed to resend OTP. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSignup = async (formData: SignupFormData) => {
    try {
      setIsSubmitting(true)
      const fullPhone = formData.phone.startsWith("+91")
        ? formData.phone
        : `+91${formData.phone}`
      await createAccount({ ...formData, phone: fullPhone })
      setUserData({
        ...userData,
        name: formData.name,
        email: formData.email,
        address: formData.address,
      })
      setCurrentStep("vehicle")
      showSuccess("Profile created successfully!")
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(
          error.response?.data?.message ||
            "Failed to create account. Please try again."
        )
      } else {
        showError("Failed to create account. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)

    try {
      setIsSubmitting(true)
      const vehicleData: VehicleData = {
        vehicleType: formData.get("vehicleType") as VehicleData["vehicleType"],
        registrationNumber: formData.get("registrationNumber") as string,
        make: formData.get("make") as string,
        model: formData.get("model") as string,
        year: parseInt(formData.get("year") as string),
      }
      await createVehicle(vehicleData)
      setUserData({ ...userData, vehicleDetails: vehicleData })
      setCurrentStep("documents")
      showSuccess("Vehicle details saved successfully!")
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(
          error.response?.data?.message ||
            "Failed to save vehicle details. Please try again."
        )
      } else {
        showError("Failed to save vehicle details. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDocumentsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)

    try {
      setIsSubmitting(true)

      // Validate expiry dates
      const licenseExpiryDate = formData.get("licenseExpiryDate") as string
      const insuranceExpiryDate = formData.get("insuranceExpiryDate") as string
      const rcExpiryDate = formData.get("rcExpiryDate") as string

      const today = new Date()
      const dates = [
        { date: licenseExpiryDate, label: "License" },
        { date: insuranceExpiryDate, label: "Insurance" },
        { date: rcExpiryDate, label: "RC" },
      ]

      for (const { date, label } of dates) {
        if (new Date(date) <= today) {
          throw new Error(`${label} expiry date must be in the future`)
        }
      }

      // Validate file uploads
      const requiredFiles = ["licenseFile", "insuranceFile", "rcFile"]
      for (const fileField of requiredFiles) {
        const file = formData.get(fileField) as File
        if (!file || file.size === 0) {
          throw new Error(
            `Please upload ${fileField.replace("File", "")} document`
          )
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(
            `${fileField.replace("File", "")} file size must be less than 5MB`
          )
        }
      }

      await api.post(AUTH.UPLOAD_DRIVER_DOCUMENT, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      await fetchUser()
      router.push("/driver/profile")
      showSuccess(
        "Documents uploaded successfully! They will be verified within 24-48 hours."
      )
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(
          error.response?.data?.message ||
            "Failed to upload documents. Please try again."
        )
      } else if (error instanceof Error) {
        showError(error.message)
      } else {
        showError("Failed to upload documents. Please try again.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const getCurrentStepNumber = () => {
    const stepMap: Record<Step, number> = {
      phone: 1,
      otp: 2,
      profile: 3,
      vehicle: 4,
      documents: 5,
    }
    return stepMap[currentStep]
  }

  const steps = getSteps(isNewUser)

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <NavBar />

      {/* Step indicator (sticky, below navbar) */}
      <div className="pt-16">
        <StepIndicator steps={steps} currentStep={getCurrentStepNumber()} />
      </div>

      {/* Main content (centered vertically) */}
      <main className="flex-1 flex items-center justify-center bg-gradient-to-b from-white to-gray-50">
        <div className="w-full max-w-4xl px-4 md:px-8 py-16">
          {currentStep === "phone" && (
            <PhoneInput
              value={phone}
              onChange={handlePhoneChange}
              error={error}
              isSubmitting={isSubmitting}
              onSubmit={handleSendOtp}
            />
          )}

          {currentStep === "otp" && (
            <OtpInput
              phone={phone}
              otp={otp}
              error={error}
              isSubmitting={isSubmitting}
              onOtpChange={handleOtpChange}
              onSubmit={handleVerifyOtp}
              onResendOtp={handleResendOtp}
              onBack={() => setCurrentStep("phone")}
            />
          )}

          {currentStep === "profile" && (
            <SignupForm
              phone={phone}
              isSubmitting={isSubmitting}
              onSubmit={handleSignup}
              onBack={() => setCurrentStep("otp")}
            />
          )}

          {currentStep === "vehicle" && (
            <VehicleDetailsForm
              error={error}
              isSubmitting={isSubmitting}
              onSubmit={handleVehicleSubmit}
              onBack={() => setCurrentStep("profile")}
            />
          )}

          {currentStep === "documents" && (
            <DocumentsUploadForm
              error={error}
              isSubmitting={isSubmitting}
              onSubmit={handleDocumentsSubmit}
              onBack={() => setCurrentStep("vehicle")}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-8 text-center text-gray-500 text-sm border-t border-gray-100">
        <p>© 2023 RideShare. All rights reserved.</p>
      </footer>
    </div>
  )
}
