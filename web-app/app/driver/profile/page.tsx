"use client"

import React, { useEffect, useState } from "react"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ProfileHeader from "@/components/driver/ProfileHeader"
import ProfileActions from "@/components/driver/ProfileActions"
import InfoSection from "@/components/driver/InfoSection"
import InfoItem from "@/components/driver/InfoItem"
import DocumentItem from "@/components/driver/DocumentItem"
import {
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Car,
  Clock,
  Edit,
} from "lucide-react"
import { useAuthContext } from "@/context/AuthProvider"
import Link from "next/link"
import CustomButton from "@/components/ui/Button"
import { getVehicles, Vehicle } from "@/lib/authFunctions"

function Profile() {
  const { user, isLoadingContextUser, fetchUser } = useAuthContext()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(false)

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

  return (
    <DriverPageLayout loading={isLoadingContextUser}>
      {user && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <ProfileHeader
            name={user.user.name}
            email={user.user.email}
            isEmailVerified={true}
            avatarUrl={user.user.profile_picture}
          />

          <div className="p-8">
            <ProfileActions onLogout={() => {}} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <InfoSection title="Personal Information">
                  <InfoItem
                    label="Phone"
                    value={user.user.phone}
                    icon={Phone}
                  />
                  <InfoItem
                    label="Address"
                    value={user.address}
                    icon={MapPin}
                  />
                  <InfoItem
                    label="Member Since"
                    value={new Date(user.created_at).toLocaleDateString()}
                    icon={Calendar}
                    fallback="Unknown"
                  />
                </InfoSection>
              </div>

              <div className="space-y-6">
                <InfoSection title="Vehicle Information">
                  {isLoadingVehicles && (
                    <p className="text-sm text-gray-500">
                      Loading vehicle information...
                    </p>
                  )}

                  {!isLoadingVehicles && vehicles.length === 0 && (
                    <p className="text-gray-500">
                      No vehicle information available
                    </p>
                  )}

                  {!isLoadingVehicles && vehicles.length > 0 && (
                    <div className="space-y-4">
                      {vehicles.map((vehicle) => (
                        <div
                          key={vehicle.id}
                          className="bg-white border rounded-lg p-4"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-2">
                              <Car size={20} className="text-secondary" />
                              <h4 className="font-medium">
                                {vehicle.make} {vehicle.model} ({vehicle.year})
                              </h4>
                            </div>
                            <Link
                              href={`/driver/profile/edit-vehicle?id=${vehicle.id}`}
                            >
                              <button className="p-1 text-gray-600 hover:text-secondary">
                                <Edit size={16} />
                              </button>
                            </Link>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <p className="text-gray-500">Type</p>
                              <p>{getVehicleTypeLabel(vehicle.vehicleType)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Registration</p>
                              <p>{vehicle.registrationNumber}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Status</p>
                              <p
                                className={`capitalize ${
                                  vehicle.verificationStatus === "verified"
                                    ? "text-green-600"
                                    : "text-amber-600"
                                }`}
                              >
                                {vehicle.verificationStatus}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500">Active</p>
                              <p>{vehicle.isActive ? "Yes" : "No"}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </InfoSection>
              </div>
            </div>

            <div className="mt-8">
              <InfoSection title="Documents">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* <DocumentItem title="Aadhar Card" url={user.adharCardUrl} /> */}
                  {/* <DocumentItem title="RC Book" url={user.rcBookUrl} /> */}
                  {/* <DocumentItem
                    title="Driving License"
                    url={user.drivingLicenseUrl}
                  /> */}
                </div>
              </InfoSection>
            </div>
          </div>
        </div>
      )}
    </DriverPageLayout>
  )
}

export default Profile
