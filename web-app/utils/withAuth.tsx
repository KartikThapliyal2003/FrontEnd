"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

export default function withAuth<P extends object>(
  Component: React.ComponentType<P>
) {
  const ProtectedRoute = (props: P) => {
    const [mounted, setMounted] = useState(false)
    const router = useRouter()
    const { isAuthenticated, isLoading } = useAuth()

    useEffect(() => {
      setMounted(true)
    }, [])

    useEffect(() => {
      if (!mounted || isLoading) return

      if (!isAuthenticated) {
        router.push("/driver/login")
      }
    }, [mounted, isLoading, isAuthenticated, router])

    if (!mounted || isLoading) {
      return <LoadingSpinner fullScreen size={32} />
    }

    if (!isAuthenticated) {
      return <LoadingSpinner fullScreen size={32} />
    }

    return <Component {...props} />
  }

  const componentName = Component.displayName || Component.name || "Component"
  ProtectedRoute.displayName = `withAuth(${componentName})`

  return ProtectedRoute
}
