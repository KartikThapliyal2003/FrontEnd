"use client"

import React from "react"
import { FileText, Calendar, Hash } from "lucide-react"

interface DocumentItemProps {
  title: string
  url: string | null
  documentNumber?: string | null
  expiryDate?: string | null
}

export default function DocumentItem({ 
  title, 
  url, 
  documentNumber, 
  expiryDate 
}: DocumentItemProps) {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return null
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isExpired = (dateString: string | null) => {
    if (!dateString) return false
    return new Date(dateString) < new Date()
  }

  const isExpiringSoon = (dateString: string | null) => {
    if (!dateString) return false
    const expiryDate = new Date(dateString)
    const today = new Date()
    const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000))
    return expiryDate <= thirtyDaysFromNow && expiryDate > today
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <FileText size={20} className="mr-3 text-secondary" />
          <span className="font-medium text-gray-900">{title}</span>
        </div>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 bg-blue-50 text-blue-600 rounded-md text-sm hover:bg-blue-100 transition-colors"
          >
            View
          </a>
        ) : (
          <span className="px-3 py-1 bg-red-50 text-red-600 rounded-md text-sm">
            Missing
          </span>
        )}
      </div>

      {documentNumber && (
        <div className="flex items-center text-sm text-gray-600">
          <Hash size={16} className="mr-2 text-gray-400" />
          <span className="font-medium">Number:</span>
          <span className="ml-1">{documentNumber}</span>
        </div>
      )}

      {expiryDate && (
        <div className="flex items-center text-sm">
          <Calendar size={16} className="mr-2 text-gray-400" />
          <span className="font-medium text-gray-600">Expires:</span>
          <span className={`ml-1 ${
            isExpired(expiryDate) 
              ? 'text-red-600 font-medium' 
              : isExpiringSoon(expiryDate) 
                ? 'text-yellow-600 font-medium' 
                : 'text-gray-600'
          }`}>
            {formatDate(expiryDate)}
            {isExpired(expiryDate) && <span className="ml-1 text-xs">(Expired)</span>}
            {isExpiringSoon(expiryDate) && !isExpired(expiryDate) && <span className="ml-1 text-xs">(Expiring Soon)</span>}
          </span>
        </div>
      )}
    </div>
  )
}
