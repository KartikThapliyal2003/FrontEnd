import { ChevronRight, RefreshCw, ChevronLeft } from "lucide-react"

interface OtpInputProps {
  phone: string
  otp: string[]
  error?: string
  isSubmitting: boolean
  onOtpChange: (value: string, index: number) => void
  onSubmit: (e: React.FormEvent) => void
  onResendOtp: () => void
  onBack: () => void
}

export default function OtpInput({
  phone,
  otp,
  error,
  isSubmitting,
  onOtpChange,
  onSubmit,
  onResendOtp,
  onBack,
}: OtpInputProps) {
  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">Verify Your Number</h1>
        <p className="text-xl text-gray-600">
          Enter the 6-digit code sent to {phone}
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-8">
        <div className="space-y-4">
          <label className="block text-lg font-medium text-gray-700">
            Verification Code
          </label>
          <div className="flex justify-center gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-input-${index}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => onOtpChange(e.target.value, index)}
                className="w-14 h-16 text-center border-2 border-gray-300 rounded-xl text-xl font-semibold focus:ring-2 focus:ring-black focus:border-black transition duration-200"
              />
            ))}
          </div>
          {error && <p className="text-red-600 text-md">{error}</p>}

          <div className="flex justify-between pt-2 text-base">
            <button
              type="button"
              onClick={onResendOtp}
              disabled={isSubmitting}
              className="text-black hover:text-gray-800 underline"
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={onBack}
              className="text-gray-600 hover:text-black"
            >
              Change number
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-5 px-6 rounded-xl bg-black hover:bg-gray-900 text-white font-medium transition-colors text-lg shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? (
            <>
              <RefreshCw size={24} className="animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              Verify
              <ChevronRight size={24} />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 text-gray-600 hover:text-black"
        >
          <ChevronLeft size={18} />
          Back to phone number
        </button>
      </div>
    </div>
  )
}
