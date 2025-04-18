"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import PhoneInput from "@/components/driver/PhoneInput"
import FileUpload from "@/components/driver/FileUpload"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import DriverNavBar from "@/components/driver/DriverNavBar"
import AnimatedBackground from "@/components/ui/AnimatedBackground"

interface FormData {
  name: string
  phone: string
  email: string
  address: string
  vehicleNumber: string
  vehicleModel: string
  vehicleYear: string
  adharCard: File | undefined
  rcBook: File | undefined
  drivingLicense: File | undefined
}

interface FormErrors {
  name?: string
  phone?: string
  email?: string
  address?: string
  vehicleNumber?: string
  vehicleModel?: string
  vehicleYear?: string
  adharCard?: string
  rcBook?: string
  drivingLicense?: string
}

export default function DriverRegister() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    name: "",
    phone: "",
    email: "",
    address: "",
    vehicleNumber: "",
    vehicleModel: "",
    vehicleYear: "",
    adharCard: undefined,
    rcBook: undefined,
    drivingLicense: undefined,
  })
  const [errors, setErrors] = useState<FormErrors>({})

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handlePhoneChange = (value: string) => {
    setFormData((prev) => ({ ...prev, phone: value }))
    setErrors((prev) => ({ ...prev, phone: undefined }))
  }

  const handleFileChange = (name: keyof FormData, file: File) => {
    setFormData((prev) => ({ ...prev, [name]: file }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validateForm = () => {
    const newErrors: FormErrors = {}
    if (!formData.name) newErrors.name = "Name is required"
    if (!formData.phone) newErrors.phone = "Phone number is required"
    if (!formData.email) newErrors.email = "Email is required"
    if (!formData.address) newErrors.address = "Address is required"
    if (!formData.vehicleNumber)
      newErrors.vehicleNumber = "Vehicle number is required"
    if (!formData.vehicleModel)
      newErrors.vehicleModel = "Vehicle model is required"
    if (!formData.vehicleYear)
      newErrors.vehicleYear = "Vehicle year is required"
    if (!formData.adharCard) newErrors.adharCard = "Aadhar card is required"
    if (!formData.rcBook) newErrors.rcBook = "RC book is required"
    if (!formData.drivingLicense)
      newErrors.drivingLicense = "Driving license is required"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      // TODO: Implement registration logic
      router.push("/driver/login")
    }
  }

  return (
    <AnimatedBackground>
      <DriverNavBar />
      <div className="min-h-screen flex items-center justify-center px-4 py-8 pt-24">
        <div className="w-full max-w-5xl mx-auto">
          <div className="bg-white p-6 md:p-10 rounded-xl shadow-sm">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-secondary">
                Driver Registration
              </h2>
              <p className="mt-2 text-secondary-hover">
                Fill in your details to become a driver
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left column - Regular input fields */}
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      label="Full Name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      error={errors.name}
                    />

                    <PhoneInput
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      error={errors.phone}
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
                      label="Vehicle Number"
                      name="vehicleNumber"
                      value={formData.vehicleNumber}
                      onChange={handleInputChange}
                      error={errors.vehicleNumber}
                    />

                    <Input
                      label="Vehicle Model"
                      name="vehicleModel"
                      value={formData.vehicleModel}
                      onChange={handleInputChange}
                      error={errors.vehicleModel}
                    />

                    <Input
                      label="Vehicle Year"
                      name="vehicleYear"
                      value={formData.vehicleYear}
                      onChange={handleInputChange}
                      error={errors.vehicleYear}
                    />
                  </div>

                  <Input
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    error={errors.address}
                    multiline
                    rows={6}
                  />
                </div>

                {/* Right column - File upload fields */}
                <div className="space-y-6">
                  <h3 className="text-xl font-medium text-secondary">
                    Required Documents
                  </h3>
                  <p className="text-secondary-hover mb-4">
                    Please upload clear images or PDFs of the following
                    documents
                  </p>
                  <FileUpload
                    label="Aadhar Card"
                    value={formData.adharCard}
                    onChange={(file) => handleFileChange("adharCard", file)}
                    error={errors.adharCard}
                  />
                  <FileUpload
                    label="RC Book"
                    value={formData.rcBook}
                    onChange={(file) => handleFileChange("rcBook", file)}
                    error={errors.rcBook}
                  />
                  <FileUpload
                    label="Driving License"
                    value={formData.drivingLicense}
                    onChange={(file) =>
                      handleFileChange("drivingLicense", file)
                    }
                    error={errors.drivingLicense}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t mt-6">
                <Link
                  href="/driver/login"
                  className="text-secondary-hover hover:text-secondary text-sm"
                >
                  Already have an account? <b>Login</b>
                </Link>
                <CustomButton variant="secondary">Register</CustomButton>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AnimatedBackground>
  )
}
