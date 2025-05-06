"use client"

import React, { ReactNode } from "react"

interface InfoSectionProps {
  title: string
  children: ReactNode
}

export default function InfoSection({ title, children }: InfoSectionProps) {
  return (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm h-full">
      <h3 className="text-lg font-semibold text-secondary border-b pb-2 mb-4">
        {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </div>
  )
}
