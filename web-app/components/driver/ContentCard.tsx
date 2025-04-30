"use client"

import React, { ReactNode } from "react"

interface ContentCardProps {
  children: ReactNode
  title?: string
  subtitle?: string
  headerRight?: ReactNode
  className?: string
}

export default function ContentCard({
  children,
  title,
  subtitle,
  headerRight,
  className = "",
}: ContentCardProps) {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-8 ${className}`}>
      {(title || headerRight) && (
        <div className="flex justify-between items-center mb-8">
          {title && (
            <div>
              <h1 className="text-3xl font-bold text-secondary">{title}</h1>
              {subtitle && (
                <p className="text-secondary-hover mt-2">{subtitle}</p>
              )}
            </div>
          )}
          {headerRight && <div>{headerRight}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
