import React from "react"
import { ChevronRight, RefreshCw } from "lucide-react"

interface PhoneInputProps {
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string
  isSubmitting: boolean
  onSubmit: (e: React.FormEvent) => void
}

export default function PhoneInput({
  value,
  onChange,
  error,
  isSubmitting,
  onSubmit,
}: PhoneInputProps) {
  // Only allow 10 digits
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10)
    // Create a synthetic event to pass up
    const syntheticEvent = {
      ...e,
      target: { ...e.target, value },
    }
    onChange(syntheticEvent as React.ChangeEvent<HTMLInputElement>)
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">Welcome to RideShare</h1>
        <p className="text-xl text-gray-600">
          Enter your phone number to continue
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-8">
        <div className="space-y-3">
          <label
            htmlFor="phone"
            className="block text-lg font-medium text-gray-700"
          >
            Phone Number
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-lg text-gray-700 font-medium">+91</span>
            </div>
            <input
              id="phone"
              type="tel"
              value={value}
              onChange={handleInput}
              placeholder="1234567890"
              className="border-2 border-gray-300 block w-full pl-16 pr-4 py-5 rounded-xl text-lg focus:ring-2 focus:ring-black focus:border-black transition duration-200"
              maxLength={10}
              pattern="[0-9]{10}"
              inputMode="numeric"
              autoComplete="tel"
            />
          </div>
          {error && <p className="text-red-600 text-md mt-1">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-5 px-6 rounded-xl bg-black hover:bg-gray-900 text-white font-medium transition-colors text-lg shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? (
            <>
              <RefreshCw size={24} className="animate-spin" />
              Sending...
            </>
          ) : (
            <>
              Continue
              <ChevronRight size={24} />
            </>
          )}
        </button>
      </form>
    </div>
  )
}
