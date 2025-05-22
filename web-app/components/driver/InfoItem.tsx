"use client"

import React from "react"
import { LucideIcon } from "lucide-react"

export interface InfoItemProps {
  label: string
  value: string
  icon: LucideIcon
  fallback?: string
  className?: string
}

export default function InfoItem({
  label,
  value,
  icon: Icon,
  fallback = "",
  className = "",
}: InfoItemProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="p-2 bg-gray-50 rounded-lg">
        <Icon className="w-5 h-5 text-gray-400" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className={`font-medium ${className}`}>{value || fallback}</p>
      </div>
    </div>
  )
}
