"use client"

import React from "react"
import { LucideIcon } from "lucide-react"

interface InfoItemProps {
  label: string
  value: string | null
  icon: LucideIcon
  fallback?: string
}

export default function InfoItem({
  label,
  value,
  icon: Icon,
  fallback = "Not provided",
}: InfoItemProps) {
  return (
    <div>
      <h4 className="text-sm font-medium text-gray-500">{label}</h4>
      <p className="mt-1 text-secondary flex items-start">
        <Icon size={16} className="mr-2 mt-1 text-secondary flex-shrink-0" />
        <span className={value ? "break-words" : "text-gray-400"}>
          {value || fallback}
        </span>
      </p>
    </div>
  )
}
