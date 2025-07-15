"use client"

import { useAuthContext } from "@/context/AuthProvider"
import { useRouter, usePathname } from "next/navigation"
import { useEffect } from "react"

interface ProtectedRouteProps {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { accessToken, isLoadingContextUser } = useAuthContext()
  const router = useRouter()
  const pathname = usePathname()

  // Don't protect the login page
  const isLoginPage = pathname === "/driver/login"

  useEffect(() => {
    // Wait for auth context to load
    if (!isLoadingContextUser) {
      // If on login page and already authenticated, redirect to profile
      if (isLoginPage && accessToken) {
        router.push("/driver/profile")
        return
      }
      
      // If not on login page and not authenticated, redirect to login
      if (!isLoginPage && !accessToken) {
        router.push("/driver/login")
      }
    }
  }, [accessToken, isLoadingContextUser, router, isLoginPage])

  // Show loading while checking authentication
  if (isLoadingContextUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  // If on login page, always render children
  if (isLoginPage) {
    return <>{children}</>
  }

  // If not authenticated and not on login page, don't render children (will redirect)
  if (!accessToken) {
    return null
  }

  // If authenticated, render children
  return <>{children}</>
} 