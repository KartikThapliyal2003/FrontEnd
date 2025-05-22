"use client"

import React, { ReactNode } from "react"
import NavBar from "@/components/NavBar"
import AnimatedBackground from "@/components/ui/AnimatedBackground"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

interface DriverPageLayoutProps {
  children: ReactNode
  loading?: boolean
  fullWidth?: boolean
  className?: string
}

export default function DriverPageLayout({
  children,
  loading = false,
  fullWidth = false,
  className = "",
}: DriverPageLayoutProps) {
  if (loading) {
    return (
      <AnimatedBackground>
        <NavBar />
        <LoadingSpinner fullScreen size={32} />
      </AnimatedBackground>
    )
  }

  return (
    <AnimatedBackground>
      <NavBar />
      <div
        className={`min-h-screen py-24 px-4 flex flex-col items-center ${className}`}
      >
        <div
          className={`w-full ${fullWidth ? "max-w-6xl" : "max-w-4xl"} mx-auto`}
        >
          {children}
        </div>
      </div>
    </AnimatedBackground>
  )
}
