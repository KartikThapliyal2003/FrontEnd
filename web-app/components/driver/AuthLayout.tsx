"use client"

import React, { ReactNode } from "react"
import Image from "next/image"
import DriverPageLayout from "./DriverPageLayout"

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle?: string
  loading?: boolean
}

export default function AuthLayout({
  children,
  title,
  subtitle,
  loading = false,
}: AuthLayoutProps) {
  return (
    <DriverPageLayout loading={loading} className="items-center justify-center">
      <div className="max-w-6xl w-full mx-auto grid md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:block rounded-3xl relative h-[430px]">
          <Image
            src="/login-image.png"
            alt={title}
            fill
            className="object-fill rounded-3xl"
            priority
          />
        </div>
        <div className="w-full max-w-md mx-auto">
          <div className="bg-white p-8 rounded-xl shadow-sm">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-secondary">{title}</h2>
              {subtitle && (
                <p className="mt-2 text-secondary-hover">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </DriverPageLayout>
  )
}
