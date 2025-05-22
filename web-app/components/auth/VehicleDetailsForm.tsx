import React from "react"
import { ChevronRight, RefreshCw, Car, Calendar } from "lucide-react"

interface VehicleDetailsFormProps {
  error?: string
  isSubmitting: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
  onBack: () => void
}

export default function VehicleDetailsForm({
  error,
  isSubmitting,
  onSubmit,
  onBack,
}: VehicleDetailsFormProps) {
  const vehicleTypes = [
    { value: "bike_lite", label: "Bike Lite" },
    { value: "bike", label: "Bike" },
    { value: "auto", label: "Auto" },
    { value: "cab_economy", label: "Economy Cab" },
    { value: "cab_premium", label: "Premium Cab" },
    { value: "cab_xl", label: "XL Cab" },
  ]

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">Vehicle Details</h1>
        <p className="text-xl text-gray-600">Tell us about your vehicle</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-8">
        <div className="space-y-6">
          <div>
            <label
              htmlFor="vehicleType"
              className="block text-lg font-medium text-gray-700"
            >
              Vehicle Type
            </label>
            <select
              id="vehicleType"
              name="vehicleType"
              required
              className="mt-2 block w-full pl-4 pr-10 py-5 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-black"
            >
              <option value="">Select a vehicle type</option>
              {vehicleTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="registrationNumber"
              className="block text-lg font-medium text-gray-700"
            >
              Registration Number
            </label>
            <div className="relative mt-2">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Car size={24} className="text-gray-500" />
              </div>
              <input
                id="registrationNumber"
                type="text"
                name="registrationNumber"
                required
                placeholder="e.g., KA01AB1234"
                className="border-2 border-gray-300 block w-full pl-14 pr-4 py-5 rounded-xl text-lg focus:ring-2 focus:ring-black focus:border-black transition duration-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="make"
                className="block text-lg font-medium text-gray-700"
              >
                Make
              </label>
              <input
                id="make"
                type="text"
                name="make"
                required
                placeholder="e.g., Toyota"
                className="mt-2 border-2 border-gray-300 block w-full px-4 py-5 rounded-xl text-lg focus:ring-2 focus:ring-black focus:border-black transition duration-200"
              />
            </div>

            <div>
              <label
                htmlFor="model"
                className="block text-lg font-medium text-gray-700"
              >
                Model
              </label>
              <input
                id="model"
                type="text"
                name="model"
                required
                placeholder="e.g., Camry"
                className="mt-2 border-2 border-gray-300 block w-full px-4 py-5 rounded-xl text-lg focus:ring-2 focus:ring-black focus:border-black transition duration-200"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="year"
              className="block text-lg font-medium text-gray-700"
            >
              Year
            </label>
            <div className="relative mt-2">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Calendar size={24} className="text-gray-500" />
              </div>
              <input
                id="year"
                type="number"
                name="year"
                required
                min="2000"
                max={new Date().getFullYear()}
                placeholder={new Date().getFullYear().toString()}
                className="border-2 border-gray-300 block w-full pl-14 pr-4 py-5 rounded-xl text-lg focus:ring-2 focus:ring-black focus:border-black transition duration-200"
              />
            </div>
          </div>

          {error && <p className="text-red-600 text-md">{error}</p>}
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-5 px-6 rounded-xl border-2 border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-lg"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 py-5 px-6 rounded-xl bg-black hover:bg-gray-900 text-white font-medium transition-colors text-lg shadow-lg hover:shadow-xl"
          >
            {isSubmitting ? (
              <>
                <RefreshCw size={24} className="animate-spin" />
                Saving details...
              </>
            ) : (
              <>
                Continue
                <ChevronRight size={24} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
