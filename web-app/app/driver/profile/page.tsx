"use client"

import React from "react"
import { useAuth } from "@/contexts/AuthContext"
import withAuth from "@/utils/withAuth"
import DriverPageLayout from "@/components/driver/DriverPageLayout"
import ProfileHeader from "@/components/driver/ProfileHeader"
import ProfileActions from "@/components/driver/ProfileActions"
import InfoSection from "@/components/driver/InfoSection"
import InfoItem from "@/components/driver/InfoItem"
import DocumentItem from "@/components/driver/DocumentItem"
import { Phone, MapPin, Calendar, CreditCard, Car, Clock } from "lucide-react"

function Profile() {
  const { user, isLoading, logout } = useAuth()

  return (
    <DriverPageLayout loading={isLoading}>
      {user && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <ProfileHeader
            name={user.name}
            email={user.email}
            isEmailVerified={user.isEmailVerified}
            avatarUrl={user.avatarUrl}
          />

          <div className="p-8">
            <ProfileActions onLogout={logout} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <InfoSection title="Personal Information">
                  <InfoItem label="Phone" value={user.phone} icon={Phone} />
                  <InfoItem
                    label="Address"
                    value={user.address}
                    icon={MapPin}
                  />
                  <InfoItem
                    label="Member Since"
                    value={new Date(user.createdAt).toLocaleDateString()}
                    icon={Calendar}
                    fallback="Unknown"
                  />
                </InfoSection>
              </div>

              <div className="space-y-6">
                <InfoSection title="Vehicle Information">
                  <InfoItem
                    label="Vehicle Number"
                    value={user.vehicleNumber}
                    icon={CreditCard}
                  />
                  <InfoItem
                    label="Vehicle Model"
                    value={user.vehicleModel}
                    icon={Car}
                  />
                  <InfoItem
                    label="Vehicle Year"
                    value={user.vehicleYear}
                    icon={Clock}
                  />
                </InfoSection>
              </div>
            </div>

            <div className="mt-8">
              <InfoSection title="Documents">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DocumentItem title="Aadhar Card" url={user.adharCardUrl} />
                  <DocumentItem title="RC Book" url={user.rcBookUrl} />
                  <DocumentItem
                    title="Driving License"
                    url={user.drivingLicenseUrl}
                  />
                </div>
              </InfoSection>
            </div>
          </div>
        </div>
      )}
    </DriverPageLayout>
  )
}

const protectedProfile = withAuth(Profile, {
  requiredVerification: true,
  requiredCompletion: true,
  requiredDocuments: true,
})
export default protectedProfile
