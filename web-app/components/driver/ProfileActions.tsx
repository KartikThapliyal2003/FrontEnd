"use client"

import React from "react"
import Link from "next/link"
import { Pencil, LogOut } from "lucide-react"
import CustomButton from "../ui/Button"

interface ProfileActionsProps {
  onLogout: () => void
}

export default function ProfileActions({ onLogout }: ProfileActionsProps) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
      <h2 className="text-xl font-semibold text-secondary">
        Profile Information
      </h2>

      <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
        <Link href="/driver/profile/edit">
          <CustomButton className="flex gap-2 items-center">
            <Pencil size={18} />
            Edit Profile
          </CustomButton>
        </Link>
        <CustomButton
          className="flex gap-2 items-center border border-secondary"
          variant="primary"
          clickFunction={onLogout}
        >
          <LogOut size={18} className="text-secondary" />
          Logout
        </CustomButton>
      </div>
    </div>
  )
}
