"use client"

import React, { useState, useEffect, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { showError, showSuccess } from "@/utils/toast"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ContentCard from "@/components/driver/ContentCard"
import { ArrowLeft } from "lucide-react"
import { useAuthContext } from "@/context/AuthProvider"
import {
  updateVehicle,
  Vehicle,
  getVehicles,
  VehicleData,
} from "@/lib/authFunctions"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

interface VehicleFormData {
  vehicleType:
    | "bike_lite"
    | "bike"
    | "auto"
    | "cab_economy"
    | "cab_premium"
    | "cab_xl"
  model: string
  make: string
  year: string
}

interface VehicleFormErrors {
  vehicleType?: string
  model?: string
  make?: string
  year?: string
}

const vehicleTypes = [
  { value: "bike_lite", label: "Bike Lite" },
  { value: "bike", label: "Bike" },
  { value: "auto", label: "Auto" },
  { value: "cab_economy", label: "Economy Cab" },
  { value: "cab_premium", label: "Premium Cab" },
  { value: "cab_xl", label: "XL Cab" },
]

function EditVehicleContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const vehicleId = searchParams?.get("id")

  // Redirect to profile if no vehicle ID is provided
  useEffect(() => {
    if (!vehicleId) {
      router.push("/driver/profile")
    }
  }, [vehicleId, router])

  const { fetchUser } = useAuthContext()
  const [formData, setFormData] = useState<VehicleFormData>({
    vehicleType: "cab_economy",
    model: "",
    make: "",
    year: new Date().getFullYear().toString(),
  })
  const [errors, setErrors] = useState<VehicleFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)

  const loadVehicle = useCallback(async () => {
    try {
      const vehicles = await getVehicles()
      if (vehicles) {
        const vehicle = vehicles.find((v: Vehicle) => v.vehicle_id === vehicleId)
        if (vehicle) {
          setVehicle(vehicle)
          setFormData({
            vehicleType: vehicle.vehicle_type as VehicleFormData['vehicleType'],
            model: vehicle.model,
            make: vehicle.make,
            year: vehicle.year.toString(),
          })
        } else {
          showError("Vehicle not found")
          router.push("/driver/profile")
        }
      }
    } catch (error) {
      showError("Failed to load vehicle details")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [vehicleId, router])

  useEffect(() => {
    if (vehicleId) {
      loadVehicle()
    }
  }, [vehicleId, loadVehicle])

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const validateForm = () => {
    const newErrors: VehicleFormErrors = {}

    if (!formData.vehicleType) {
      newErrors.vehicleType = "Vehicle type is required"
    }

    if (!formData.model) {
      newErrors.model = "Vehicle model is required"
    }

    if (!formData.make) {
      newErrors.make = "Vehicle make is required"
    }

    if (!formData.year) {
      newErrors.year = "Vehicle year is required"
    } else if (
      isNaN(Number(formData.year)) ||
      Number(formData.year) < 1900 ||
      Number(formData.year) > new Date().getFullYear()
    ) {
      newErrors.year = "Please enter a valid year"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm() || !vehicle) return

    try {
      setIsSubmitting(true)

      const updateData: Partial<VehicleData> = {}

      if (formData.vehicleType !== vehicle.vehicle_type) {
        updateData.vehicleType = formData.vehicleType
      }
      if (formData.model !== vehicle.model) {
        updateData.model = formData.model
      }
      if (formData.make !== vehicle.make) {
        updateData.make = formData.make
      }
      const formYearNum = parseInt(formData.year, 10)
      if (!isNaN(formYearNum) && formYearNum !== vehicle.year) {
        updateData.year = formYearNum
      }

      if (Object.keys(updateData).length > 0) {
        await updateVehicle(vehicleId!, updateData)
        await fetchUser()
        showSuccess("Vehicle updated successfully")
        router.push("/driver/profile")
      } else {
        showSuccess("No changes to update")
        router.push("/driver/profile")
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update vehicle details. Please try again."
      showError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const backButton = (
    <Link href="/driver/profile">
      <CustomButton
        variant="primary"
        className="flex items-center gap-2 border border-secondary"
      >
        <ArrowLeft size={20} className="text-secondary" />
        Back to Profile
      </CustomButton>
    </Link>
  )

  if (isLoading) {
    return (
      <DriverPageLayout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size={40} />
        </div>
      </DriverPageLayout>
    )
  }

  if (!vehicle) {
    return null
  }

  return (
    <DriverPageLayout>
      <ContentCard
        title="Edit Vehicle Details"
        subtitle="Update your vehicle information"
        headerRight={backButton}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="form-control">
              <label className="label">
                <span className="text-sm font-medium">Vehicle Type</span>
              </label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleInputChange}
                className={`select select-bordered w-full ${
                  errors.vehicleType ? "border-red-500" : ""
                }`}
              >
                {vehicleTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              {errors.vehicleType && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.vehicleType}
                </p>
              )}
            </div>

            <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
              <p>
                Registration Number:{" "}
                <span className="text-secondary font-medium">
                  {vehicle.license_plate}
                </span>
              </p>
            </div>

            <Input
              label="Vehicle Make"
              name="make"
              value={formData.make}
              onChange={handleInputChange}
              error={errors.make}
              placeholder="e.g., Maruti Suzuki, Honda, Hyundai"
            />

            <Input
              label="Vehicle Model"
              name="model"
              value={formData.model}
              onChange={handleInputChange}
              error={errors.model}
              placeholder="e.g., Swift Dzire, City, Creta"
            />

            <Input
              label="Vehicle Year"
              name="year"
              type="number"
              value={formData.year}
              onChange={handleInputChange}
              error={errors.year}
              placeholder="e.g., 2020"
              min="1900"
              max={new Date().getFullYear()}
            />
          </div>

          <div className="flex justify-end mt-8">
            <CustomButton className="min-w-[150px]" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Changes"}
            </CustomButton>
          </div>
        </form>
      </ContentCard>
    </DriverPageLayout>
  )
}

export default function EditVehiclePage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <EditVehicleContent />
    </Suspense>
  )
}
