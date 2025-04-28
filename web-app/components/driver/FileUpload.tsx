import React, { useRef } from "react"
import { Upload } from "lucide-react"

interface FileUploadProps {
  label: string
  value?: File | string
  onChange: (file: File) => void
  error?: string
  accept?: string
}

export default function FileUpload({
  label,
  value,
  onChange,
  error,
  accept = "image/*",
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onChange(file)
    }
  }

  const displayValue = value instanceof File ? value.name : value

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-secondary">
        {label}
      </label>
      <div
        onClick={handleClick}
        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-secondary transition-colors ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />
        <Upload className="h-8 w-8 mx-auto text-secondary-hover mb-2" />
        {displayValue ? (
          <p className="text-sm text-secondary">{displayValue}</p>
        ) : (
          <p className="text-sm text-secondary-hover">
            Click to upload or drag and drop
          </p>
        )}
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  )
}
