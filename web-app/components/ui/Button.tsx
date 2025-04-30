import React from "react"

export default function CustomButton({
  children,
  className,
  variant = "secondary",
  clickFunction,
  disabled,
}: {
  children: React.ReactNode
  className?: string
  variant?: "primary" | "secondary"
  clickFunction?: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={clickFunction}
      disabled={disabled}
      className={`${
        variant === "primary"
          ? "bg-transparent text-secondary hover:bg-primary-hover"
          : "bg-secondary text-primary hover:bg-secondary-hover"
      } px-4 py-3 rounded-lg flex gap-2 items-center justify-center hover:scale-102 transition-all duration-200 hover:cursor-pointer ${
        disabled ? "opacity-50 pointer-events-none" : ""
      } ${className}`}
    >
      {children}
    </button>
  )
}
