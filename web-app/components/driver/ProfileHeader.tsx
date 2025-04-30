"use client"

import React from "react"
import Image from "next/image"

interface ProfileHeaderProps {
  name: string
  email: string
  isEmailVerified: boolean
  avatarUrl: string | null
}

export default function ProfileHeader({
  name,
  email,
  isEmailVerified,
  avatarUrl,
}: ProfileHeaderProps) {
  const getInitials = (name: string): string => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  return (
    <div className="p-8 flex flex-col sm:flex-row items-center gap-6 border-b">
      {avatarUrl ? (
        <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-gray-100 shadow-sm">
          <Image src={avatarUrl} alt={name} fill className="object-cover" />
        </div>
      ) : (
        <div className="w-32 h-32 rounded-full bg-gray-200 border-4 border-gray-100 shadow-sm flex items-center justify-center">
          <span className="text-3xl font-bold text-gray-600">
            {getInitials(name)}
          </span>
        </div>
      )}
      <div className="text-center sm:text-left">
        <h1 className="text-2xl font-bold text-secondary">{name}</h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-1 text-gray-600">
          <span>{email}</span>
          {isEmailVerified ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
              Verified
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
              Not Verified
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
