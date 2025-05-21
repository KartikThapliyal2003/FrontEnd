import {
  ChevronRight,
  RefreshCw,
  Upload,
  AlertCircle,
  X,
  FileText,
  Calendar,
} from "lucide-react"
import { useState } from "react"
import Image from "next/image"

interface DocumentsUploadFormProps {
  error?: string
  isSubmitting: boolean
  onSubmit: (e: React.FormEvent) => void
  onBack: () => void
}

interface DocumentField {
  id: string
  label: string
  description: string
  numberField: string
  numberLabel: string
  expiryField: string
  expiryLabel: string
  fileField: string
  acceptedTypes: string
}

export default function DocumentsUploadForm({
  error,
  isSubmitting,
  onSubmit,
  onBack,
}: DocumentsUploadFormProps) {
  const [selectedFiles, setSelectedFiles] = useState<{
    [key: string]: File | null
  }>({
    licenseFile: null,
    insuranceFile: null,
    rcFile: null,
  })

  const [previewUrls, setPreviewUrls] = useState<{ [key: string]: string }>({})

  const requiredDocuments: DocumentField[] = [
    {
      id: "license",
      label: "Driver's License",
      description: "Upload a clear photo of your valid driver's license",
      numberField: "licenseNumber",
      numberLabel: "License Number",
      expiryField: "licenseExpiryDate",
      expiryLabel: "License Expiry Date",
      fileField: "licenseFile",
      acceptedTypes: "image/*,.pdf",
    },
    {
      id: "insurance",
      label: "Vehicle Insurance",
      description: "Valid vehicle insurance document",
      numberField: "insuranceNumber",
      numberLabel: "Insurance Number",
      expiryField: "insuranceExpiryDate",
      expiryLabel: "Insurance Expiry Date",
      fileField: "insuranceFile",
      acceptedTypes: "image/*,.pdf",
    },
    {
      id: "rc",
      label: "Vehicle Registration (RC)",
      description: "Vehicle registration certificate",
      numberField: "rcNumber",
      numberLabel: "RC Number",
      expiryField: "rcExpiryDate",
      expiryLabel: "RC Expiry Date",
      fileField: "rcFile",
      acceptedTypes: "image/*,.pdf",
    },
  ]

  const handleFileChange = (fileField: string, file: File | null) => {
    setSelectedFiles((prev) => ({
      ...prev,
      [fileField]: file,
    }))

    if (file) {
      // Create preview URL for images
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file)
        setPreviewUrls((prev) => ({
          ...prev,
          [fileField]: url,
        }))
      } else {
        // For PDFs, just store the filename
        setPreviewUrls((prev) => ({
          ...prev,
          [fileField]: "pdf",
        }))
      }
    } else {
      // Remove preview URL when file is removed
      setPreviewUrls((prev) => {
        const newUrls = { ...prev }
        delete newUrls[fileField]
        return newUrls
      })
    }
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)

    // Add files to formData
    Object.entries(selectedFiles).forEach(([key, file]) => {
      if (file) {
        formData.append(key, file)
      }
    })

    onSubmit(e)
  }

  const removeFile = (fileField: string) => {
    handleFileChange(fileField, null)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">Upload Documents</h1>
        <p className="text-xl text-gray-600">
          Please provide the required documents
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-8">
        {requiredDocuments.map((doc) => (
          <div
            key={doc.id}
            className="p-6 bg-white rounded-xl border-2 border-gray-100 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {doc.label}
                </h3>
                <p className="text-sm text-gray-500">{doc.description}</p>
              </div>
              <FileText className="text-gray-400" size={24} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={doc.numberField}
                  className="block text-sm font-medium text-gray-700"
                >
                  {doc.numberLabel}
                </label>
                <input
                  type="text"
                  id={doc.numberField}
                  name={doc.numberField}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-black focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor={doc.expiryField}
                  className="block text-sm font-medium text-gray-700"
                >
                  {doc.expiryLabel}
                </label>
                <div className="relative mt-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="date"
                    id={doc.expiryField}
                    name={doc.expiryField}
                    required
                    min={new Date().toISOString().split("T")[0]}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-black focus:border-black"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="relative">
                <input
                  id={doc.fileField}
                  type="file"
                  name={doc.fileField}
                  required
                  accept={doc.acceptedTypes}
                  onChange={(e) =>
                    handleFileChange(doc.fileField, e.target.files?.[0] || null)
                  }
                  className="hidden"
                />

                {!selectedFiles[doc.fileField] ? (
                  <label
                    htmlFor={doc.fileField}
                    className="flex items-center justify-center gap-3 py-8 px-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-black transition duration-200"
                  >
                    <Upload size={24} className="text-gray-500" />
                    <span className="text-gray-600">
                      Click to upload or drag and drop
                    </span>
                  </label>
                ) : (
                  <div className="relative p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {previewUrls[doc.fileField] === "pdf" ? (
                          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                            <FileText size={24} className="text-gray-500" />
                          </div>
                        ) : (
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden">
                            <Image
                              src={previewUrls[doc.fileField]}
                              alt="Preview"
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {selectedFiles[doc.fileField]?.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {(selectedFiles[doc.fileField]?.size || 0) / 1024 <
                          1024
                            ? `${Math.round(
                                (selectedFiles[doc.fileField]?.size || 0) / 1024
                              )} KB`
                            : `${Math.round(
                                (selectedFiles[doc.fileField]?.size || 0) /
                                  1024 /
                                  1024
                              )} MB`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(doc.fileField)}
                        className="p-1 rounded-full hover:bg-gray-200"
                      >
                        <X size={20} className="text-gray-500" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {error && <p className="text-red-600 text-md">{error}</p>}

        <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
          <AlertCircle size={24} className="text-blue-500 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Important Note:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>All documents should be clear and readable</li>
              <li>File size should not exceed 5MB each</li>
              <li>Accepted formats: JPG, PNG, PDF</li>
              <li>
                Make sure all document numbers and expiry dates are correct
              </li>
              <li>Documents will be verified within 24-48 hours</li>
            </ul>
          </div>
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
            className="flex-1 flex items-center justify-center gap-2 py-5 px-6 rounded-xl bg-black hover:bg-gray-900 text-white font-medium transition-colors text-lg shadow-lg hover:shadow-xl disabled:bg-gray-400"
          >
            {isSubmitting ? (
              <>
                <RefreshCw size={24} className="animate-spin" />
                Uploading documents...
              </>
            ) : (
              <>
                Submit Documents
                <ChevronRight size={24} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
