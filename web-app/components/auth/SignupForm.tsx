import React, { useState } from "react"
import { ChevronRight, RefreshCw, X, User, Crop } from "lucide-react"
import Image from "next/image"
import Croppie from "croppie"
import "croppie/croppie.css"
import api from "@/utils/api"
import { AUTH } from "@/constants/endpoints"
import { showError } from "@/utils/toast"
import { AxiosError } from "axios"

interface SignupFormProps {
  phone: string
  isSubmitting: boolean
  onSubmit: (formData: SignupFormData) => Promise<void>
  onBack: () => void
}

interface SignupFormData {
  phone: string
  name: string
  email: string
  address: string
  profilePicture?: string
  isDriver: boolean
}

export default function SignupForm({
  phone,
  isSubmitting,
  onSubmit,
  onBack,
}: SignupFormProps) {
  const [isCropping, setIsCropping] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string>("")
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null)

  const croppieRef = React.useRef<HTMLDivElement>(null)
  const croppieInstance = React.useRef<Croppie | null>(null)

  React.useEffect(() => {
    return () => {
      if (croppieInstance.current) {
        croppieInstance.current.destroy()
        croppieInstance.current = null
      }
    }
  }, [])

  const initCroppie = (imageUrl: string) => {
    if (croppieRef.current && !croppieInstance.current) {
      croppieInstance.current = new Croppie(croppieRef.current, {
        viewport: { width: 200, height: 200, type: "circle" },
        boundary: { width: 300, height: 300 },
        showZoomer: true,
        enableOrientation: true,
      })
      croppieInstance.current.bind({ url: imageUrl })
    }
  }

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        showError("Image size should be less than 5MB")
        return
      }

      // Validate file type
      if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
        showError("Only JPG, JPEG and PNG files are allowed")
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        setPhotoPreview(imageUrl)
        setIsCropping(true)
        setTimeout(() => initCroppie(imageUrl), 100)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCrop = async () => {
    if (croppieInstance.current) {
      try {
        const blob = await croppieInstance.current.result({
          type: "blob",
          size: "viewport",
          format: "jpeg",
          quality: 0.9,
        })

        setCroppedBlob(blob)
        setPhotoPreview(URL.createObjectURL(blob))
        setIsCropping(false)
        croppieInstance.current.destroy()
        croppieInstance.current = null
      } catch (error) {
        if (error instanceof Error) {
          showError(error.message)
        } else {
          showError("Failed to crop image")
        }
      }
    }
  }

  const removePhoto = () => {
    setPhotoPreview("")
    setCroppedBlob(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const form = e.target as HTMLFormElement
      const formElements = form.elements as HTMLFormControlsCollection & {
        name: HTMLInputElement
        email: HTMLInputElement
        address: HTMLTextAreaElement
      }

      let profilePictureUrl = ""
      if (croppedBlob) {
        const pictureFormData = new FormData()
        const file = new File([croppedBlob], "profile_picture.jpg", {
          type: "image/jpeg",
        })
        pictureFormData.append("file", file)

        const response = await api.post(
          AUTH.UPLOAD_PROFILE_PICTURE,
          pictureFormData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        )
        profilePictureUrl = response.data.url
      }

      const formData: SignupFormData = {
        phone,
        name: formElements.name.value,
        email: formElements.email.value,
        address: formElements.address.value,
        profilePicture: profilePictureUrl || undefined,
        isDriver: true,
      }

      await onSubmit(formData)
    } catch (error) {
      if (error instanceof AxiosError) {
        showError(error.response?.data?.message || "Failed to create profile")
      } else {
        showError("Failed to create profile")
      }
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">Create Your Profile</h1>
        <p className="text-xl text-gray-600">Tell us about yourself</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Profile Photo Upload */}
        <div className="space-y-2">
          <label className="block text-lg font-medium text-gray-700">
            Profile Photo
          </label>

          {isCropping ? (
            <div className="space-y-4">
              <div ref={croppieRef} className="mx-auto" />
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsCropping(false)
                    if (croppieInstance.current) {
                      croppieInstance.current.destroy()
                      croppieInstance.current = null
                    }
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCrop}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 flex items-center gap-2"
                >
                  <Crop size={18} />
                  Crop Image
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <div className="relative">
                {photoPreview ? (
                  <div className="relative w-32 h-32">
                    <Image
                      src={photoPreview}
                      alt="Profile preview"
                      fill
                      className="rounded-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="absolute -top-2 -right-2 p-1 bg-white rounded-full shadow-md hover:bg-gray-100"
                    >
                      <X size={16} className="text-gray-500" />
                    </button>
                  </div>
                ) : (
                  <div className="relative w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                    <input
                      type="file"
                      name="profilePhoto"
                      accept="image/jpeg,image/jpg,image/png"
                      onChange={handlePhotoChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="text-center">
                      <User size={40} className="mx-auto text-gray-400" />
                      <span className="mt-1 text-sm text-gray-500">Upload</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <p className="text-sm text-center text-gray-500 mt-2">
            Upload a profile photo (JPG, JPEG, PNG, max 5MB)
          </p>
        </div>

        {/* Rest of the form fields */}
        <div>
          <label
            htmlFor="name"
            className="block text-lg font-medium text-gray-700"
          >
            Full Name
          </label>
          <input
            id="name"
            type="text"
            name="name"
            required
            placeholder="Enter your full name"
            className="mt-2 block w-full px-4 py-5 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition duration-200"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-lg font-medium text-gray-700"
          >
            Email Address
          </label>
          <input
            id="email"
            type="email"
            name="email"
            required
            placeholder="Enter your email address"
            className="mt-2 block w-full px-4 py-5 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition duration-200"
          />
        </div>

        <div>
          <label
            htmlFor="address"
            className="block text-lg font-medium text-gray-700"
          >
            Address
          </label>
          <textarea
            id="address"
            name="address"
            required
            rows={3}
            placeholder="Enter your complete address"
            className="mt-2 block w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-black transition duration-200 resize-none"
          />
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
                Creating Profile...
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
