import React from "react"

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label: string
  error?: string
  multiline?: boolean
  rows?: number
}

export default function Input({
  label,
  error,
  multiline = false,
  className = "",
  rows = 3,
  ...props
}: InputProps) {
  const Component = multiline ? "textarea" : "input"

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-secondary">
        {label}
      </label>
      <Component
        {...props}
        rows={multiline ? rows : undefined}
        className={`mt-1 w-full px-4 py-3 rounded-lg border ${
          error ? "border-red-500" : "border-gray-300"
        } focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent ${className}`}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  )
}
