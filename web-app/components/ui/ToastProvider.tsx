"use client"

import { Toaster, ToasterProps } from "react-hot-toast"

export default function ToastProvider(props: ToasterProps) {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          background: "#FFFFFF",
          color: "#111",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          borderRadius: "8px",
          padding: "16px",
          fontSize: "14px",
        },
        success: {
          iconTheme: {
            primary: "#3d9f8e",
            secondary: "#FFFFFF",
          },
          style: {
            border: "1px solid #3d9f8e",
          },
        },
        error: {
          iconTheme: {
            primary: "#e69a4d",
            secondary: "#FFFFFF",
          },
          style: {
            border: "1px solid #e69a4d",
          },
        },
      }}
      {...props}
    />
  )
}
