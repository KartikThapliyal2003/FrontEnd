"use client"

import React, { ReactNode } from "react"

interface InfoSectionProps {
  title: string
  children: ReactNode
  rightContent?: ReactNode
}

export default function InfoSection({
  title,
  children,
  rightContent,
}: InfoSectionProps) {
  return (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm h-full">
      <div className="flex justify-between items-center border-b pb-2 mb-4">
        <h3 className="text-lg font-semibold text-secondary">{title}</h3>
        {rightContent && <div>{rightContent}</div>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}
