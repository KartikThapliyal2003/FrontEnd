"use client"

import React, { useEffect, useState } from "react"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ProfileHeader from "@/components/driver/ProfileHeader"
import ProfileActions from "@/components/driver/ProfileActions"
import InfoItem from "@/components/driver/InfoItem"
import DocumentItem from "@/components/driver/DocumentItem"
import Link from "next/link"
import {
  Phone,
  MapPin,
  Calendar,
  Car,
  Edit,
  User,
  FileText,
} from "lucide-react"
import { useAuthContext } from "@/context/AuthProvider"
import CustomButton from "@/components/ui/Button"
import { getVehicles, signOut, Vehicle } from "@/lib/authFunctions"
import { useRouter } from "next/navigation"

function Profile() {
  const { user, isLoadingContextUser, fetchUser } = useAuthContext()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(false)
  const router = useRouter()

  useEffect(() => {
    loadVehicles()
  }, [])

  const loadVehicles = async () => {
    setIsLoadingVehicles(true)
    try {
      const vehiclesList = await getVehicles()
      if (vehiclesList) {
        setVehicles(vehiclesList)
      }
    } catch (error) {
      console.error("Error loading vehicles:", error)
    } finally {
      setIsLoadingVehicles(false)
    }
  }

  const getVehicleTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      bike_lite: "Bike Lite",
      bike: "Bike",
      auto: "Auto",
      cab_economy: "Economy Cab",
      cab_premium: "Premium Cab",
      cab_xl: "XL Cab",
    }
    return types[type] || type
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "verified":
        return "bg-green-50 text-green-700"
      case "pending":
        return "bg-yellow-50 text-yellow-700"
      default:
        return "bg-gray-50 text-gray-700"
    }
  }

  return (
    <DriverPageLayout loading={isLoadingContextUser}>
      {user && (
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
              <ProfileHeader
                name={user.user.name}
                email={user.user.email}
                isEmailVerified={true}
                avatarUrl={user.user.profile_picture}
              />
              <div className="px-8 py-4">
                <ProfileActions
                  onLogout={async () => {
                    await signOut()
                    await fetchUser()
                    router.push("/driver/login")
                  }}
                />
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Personal Information Card */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 hover:border-gray-200 transition-colors">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Personal Information
                    </h2>
                  </div>
                  <div className="space-y-6">
                    <InfoItem
                      label="Phone"
                      value={user.user.phone}
                      icon={Phone}
                      className="text-lg"
                    />
                    <InfoItem
                      label="Address"
                      value={user.address}
                      icon={MapPin}
                      className="text-lg"
                    />
                    <InfoItem
                      label="Member Since"
                      value={new Date(user.created_at).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                      icon={Calendar}
                      fallback="Unknown"
                      className="text-lg"
                    />
                  </div>
                </div>

                {/* Vehicle Information Card */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 hover:border-gray-200 transition-colors">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-50 rounded-lg">
                      <Car className="w-6 h-6 text-purple-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Vehicle Information
                    </h2>
                  </div>

                  {isLoadingVehicles && (
                    <div className="flex items-center justify-center h-48">
                      <div className="animate-pulse text-gray-400">
                        Loading...
                      </div>
                    </div>
                  )}

                  {!isLoadingVehicles && vehicles.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                      <Car className="w-12 h-12 mb-3 text-gray-300" />
                      <p>No vehicle information available</p>
                    </div>
                  )}

                  {!isLoadingVehicles && vehicles.length > 0 && (
                    <div className="space-y-4">
                      {vehicles.map((vehicle) => (
                        <div
                          key={vehicle.id}
                          className="bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {vehicle.make} {vehicle.model}
                              </h3>
                              <p className="text-gray-500">{vehicle.year}</p>
                            </div>
                            <Link
                              href={`/driver/profile/edit-vehicle?id=${vehicle.id}`}
                              className="p-2 hover:bg-white rounded-lg transition-colors"
                            >
                              <Edit className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                            </Link>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <p className="text-sm text-gray-500">
                                Vehicle Type
                              </p>
                              <p className="font-medium">
                                {getVehicleTypeLabel(vehicle.vehicleType)}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm text-gray-500">
                                Registration
                              </p>
                              <p className="font-medium">
                                {vehicle.registrationNumber}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm text-gray-500">Status</p>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${getStatusColor(
                                  vehicle.verificationStatus
                                )}`}
                              >
                                {vehicle.verificationStatus}
                              </span>
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm text-gray-500">Active</p>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                                  vehicle.isActive
                                    ? "bg-green-50 text-green-700"
                                    : "bg-gray-50 text-gray-700"
                                }`}
                              >
                                {vehicle.isActive ? "Yes" : "No"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Documents Information Card */}
                <div className="bg-white rounded-xl border border-gray-100 p-6 hover:border-gray-200 transition-colors">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Documents
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <DocumentItem
                      title="Driver's License"
                      url={user.license_file_path}
                    />
                    <DocumentItem
                      title="Vehicle Insurance"
                      url={user.insurance_file_path}
                    />
                    <DocumentItem
                      title="Vehicle Registration"
                      url={user.registration_file_path}
                    />
                    <DocumentItem
                      title="Aadhar Card"
                      url={user.adhar_card_file_path}
                    />
                  </div>

                  <div className="mt-6">
                    <Link href="/driver/documents">
                      <CustomButton
                        variant="secondary"
                        className="w-full flex items-center justify-center gap-2"
                      >
                        <Edit size={16} />
                        Update Documents
                      </CustomButton>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DriverPageLayout>
  )
}

export default Profile
