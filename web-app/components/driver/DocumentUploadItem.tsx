"use client"

import React, { useState } from "react"
import Image from "next/image"

interface DocumentUploadItemProps {
  title: string
  file: File | null
  onChange: (file: File) => void
}

export default function DocumentUploadItem({
  title,
  file,
  onChange,
}: DocumentUploadItemProps) {
  const [preview, setPreview] = useState<string>("")

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      onChange(selectedFile)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(selectedFile)
    }
  }

  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-medium mb-2">{title}</h3>
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="w-full md:w-1/2">
          <label className="block w-full cursor-pointer bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-secondary transition-colors text-center">
            <span className="block text-sm font-medium text-gray-700 mb-1">
              {file ? file.name : `Select ${title}`}
            </span>
            <span className="text-xs text-gray-500">
              JPG, PNG or PDF (Max 5MB)
            </span>
            <input
              type="file"
              className="hidden"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
            />
          </label>
        </div>

        <div className="w-full md:w-1/2 h-40 bg-gray-100 rounded-lg relative">
          {preview ? (
            <div className="relative w-full h-full">
              <Image
                src={preview}
                alt={`${title} Preview`}
                className="rounded-lg object-contain"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <span className="text-gray-400">No file selected</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
