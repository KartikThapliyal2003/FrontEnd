"use client"

import React, { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Croppie from "croppie"
import "croppie/croppie.css"
import { showError } from "@/utils/toast"
import { Edit, Trash2, Camera } from "lucide-react"

interface AvatarUploadProps {
  name: string
  avatarUrl: string | null
  onChange: (file: File | null) => void
  error?: string
}

export default function AvatarUpload({
  name,
  avatarUrl,
  onChange,
  error,
}: AvatarUploadProps) {
  const [avatarPreview, setAvatarPreview] = useState<string | null>(avatarUrl)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showCropper, setShowCropper] = useState(false)
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const cropperRef = useRef<HTMLDivElement>(null)
  const croppieInstance = useRef<Croppie | null>(null)

  useEffect(() => {
    setAvatarPreview(avatarUrl)
  }, [avatarUrl])

  const handleAvatarClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.match(/image\/(jpeg|jpg|png|gif)/)) {
        showError("Please upload an image file (JPEG, PNG, or GIF)")
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        showError("Image size should be less than 5MB")
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        setOriginalImage(reader.result as string)
        setShowCropper(true)
      }
      reader.readAsDataURL(file)
    }
  }

  useEffect(() => {
    const initializeCroppie = () => {
      if (cropperRef.current && originalImage && !croppieInstance.current) {
        croppieInstance.current = new Croppie(cropperRef.current, {
          viewport: { width: 200, height: 200, type: "circle" },
          boundary: { width: 300, height: 300 },
          enableOrientation: true,
        })
        croppieInstance.current.bind({ url: originalImage })
      }
    }
    if (showCropper) {
      setTimeout(() => {
        initializeCroppie()
      }, 100)
    } else if (croppieInstance.current) {
      croppieInstance.current.destroy()
      croppieInstance.current = null
    }
  }, [showCropper, originalImage])

  const handleCropCancel = () => {
    setShowCropper(false)
    setOriginalImage(null)
  }

  const handleCropComplete = async () => {
    if (croppieInstance.current) {
      try {
        const croppedImage = await croppieInstance.current.result({
          type: "base64",
          size: "viewport",
          format: "jpeg",
          quality: 0.9,
        })

        const byteString = atob(croppedImage.split(",")[1])
        const ab = new ArrayBuffer(byteString.length)
        const ia = new Uint8Array(ab)

        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i)
        }

        const blob = new Blob([ab], { type: "image/jpeg" })
        const file = new File([blob], "avatar.jpg", { type: "image/jpeg" })

        onChange(file)
        setAvatarPreview(croppedImage)
        setShowCropper(false)
        setOriginalImage(null)
      } catch (error) {
        console.error("Error cropping image:", error)
        showError("Failed to crop image. Please try again.")
      }
    }
  }

  const removeAvatar = () => {
    onChange(null)
    setAvatarPreview(avatarUrl)
  }

  const getInitials = (name: string): string => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  return (
    <>
      <div className="flex flex-col items-center mb-8">
        <div className="relative group">
          {avatarPreview ? (
            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-gray-200 hover:border-secondary transition-colors">
              <Image
                src={avatarPreview}
                alt={name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    className="bg-secondary text-white p-2 rounded-full"
                    onClick={handleAvatarClick}
                  >
                    <Edit size={20} />
                  </button>
                  <button
                    type="button"
                    className="bg-red-500 text-white p-2 rounded-full"
                    onClick={removeAvatar}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="w-32 h-32 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors flex items-center justify-center border-4 border-gray-100 cursor-pointer"
              onClick={handleAvatarClick}
            >
              <span className="text-3xl font-bold text-gray-600">
                {getInitials(name)}
              </span>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-secondary text-white p-2 rounded-full">
                  <Camera size={20} />
                </div>
              </div>
            </div>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleAvatarChange}
        />
        <div className="mt-2 text-center">
          <p className="text-sm text-gray-500">
            Click to update your profile picture
          </p>
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
      </div>

      {/* Image Cropper Modal */}
      {showCropper && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">Crop Your Image</h3>
            <div ref={cropperRef} className="mb-4"></div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCropCancel}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCropComplete}
                className="px-4 py-2 text-white bg-secondary rounded hover:bg-secondary-hover"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
