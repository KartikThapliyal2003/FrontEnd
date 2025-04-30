import React from "react"
import { Loader2 } from "lucide-react"

interface LoadingSpinnerProps {
  size?: number
  className?: string
  fullScreen?: boolean
}

export default function LoadingSpinner({
  size = 24,
  className = "",
  fullScreen = false,
}: LoadingSpinnerProps) {
  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2
          size={size}
          className={`animate-spin text-secondary ${className}`}
        />
      </div>
    )
  }

  return (
    <Loader2
      size={size}
      className={`animate-spin text-secondary ${className}`}
    />
  )
}
