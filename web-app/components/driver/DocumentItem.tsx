"use client"

import React from "react"
import { FileText } from "lucide-react"

interface DocumentItemProps {
  title: string
  url: string | null
}

export default function DocumentItem({ title, url }: DocumentItemProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
      <div className="flex items-center">
        <FileText size={20} className="mr-3 text-secondary" />
        <span className="font-medium">{title}</span>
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
  )
}
