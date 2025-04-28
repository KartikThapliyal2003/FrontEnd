import React from "react"

interface PhoneInputProps {
  value: string
  onChange: (value: string) => void
  error?: string
}

export default function PhoneInput({
  value,
  onChange,
  error,
}: PhoneInputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-secondary">
        Phone Number
      </label>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-secondary-hover">
          +91
        </span>
        <input
          type="tel"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full pl-12 pr-4 py-3 rounded-lg border ${
            error ? "border-red-500" : "border-gray-300"
          } focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent`}
          placeholder="Enter your phone number"
          maxLength={10}
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  )
}
