"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { showError } from "@/utils/toast"
import LoadingSpinner from "@/components/ui/LoadingSpinner"

interface WithAuthProps {
  requiredVerification?: boolean
  requiredCompletion?: boolean
  requiredDocuments?: boolean
}

export default function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  {
    requiredVerification = true,
    requiredCompletion = true,
    requiredDocuments = true,
  }: WithAuthProps = {}
) {
  const ProtectedRoute = (props: P) => {
    const [mounted, setMounted] = useState(false)
    const [redirecting, setRedirecting] = useState(false)

    useEffect(() => setMounted(true), [])

    const router = useRouter()
    const {
      user,
      isLoading,
      isAuthenticated,
      hasAdharCard,
      hasRcBook,
      hasDrivingLicense,
      isProfileComplete,
    } = useAuth()

    useEffect(() => {
      if (!mounted || redirecting || isLoading) return

      const currentPath = window.location.pathname
      let shouldRedirect = false
      let redirectPath = ""
      let errorMessage = ""

      if (!isAuthenticated) {
        redirectPath = "/driver/login"
        shouldRedirect = true
      } else if (requiredVerification && user && !user.isEmailVerified) {
        redirectPath = `/driver/verify-email?email=${user.email}`
        errorMessage = "Please verify your email first"
        shouldRedirect = true
      } else if (
        requiredCompletion &&
        !isProfileComplete &&
        !currentPath.includes("/profile/edit")
      ) {
        redirectPath = "/driver/profile/edit"
        errorMessage = "Please complete your profile information"
        shouldRedirect = true
      } else if (requiredDocuments && isProfileComplete) {
        const areDocumentsMissing =
          !hasAdharCard || !hasRcBook || !hasDrivingLicense
        if (areDocumentsMissing && !currentPath.includes("/documents")) {
          redirectPath = "/driver/documents"
          errorMessage = "Please upload your required documents"
          shouldRedirect = true
        }
      }

      if (shouldRedirect && redirectPath !== currentPath) {
        setRedirecting(true)
        if (errorMessage) {
          showError(errorMessage)
        }
        router.push(redirectPath)
      }
    }, [
      mounted,
      redirecting,
      isLoading,
      isAuthenticated,
      user,
      isProfileComplete,
      hasAdharCard,
      hasRcBook,
      hasDrivingLicense,
      router,
      requiredVerification,
      requiredCompletion,
      requiredDocuments,
    ])

    if (!mounted || isLoading) {
      return <LoadingSpinner fullScreen size={32} />
    }

    if (!isAuthenticated || redirecting) {
      return <LoadingSpinner fullScreen size={32} />
    }

    return <Component {...props} />
  }

  const componentName = Component.displayName || Component.name || "Component"
  ProtectedRoute.displayName = `withAuth(${componentName})`

  return ProtectedRoute
}
