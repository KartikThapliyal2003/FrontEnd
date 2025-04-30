import toast from "react-hot-toast"

interface CustomToastOptions {
  duration?: number
  position?:
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right"
}

export const showSuccess = (message: string, options?: CustomToastOptions) => {
  return toast.success(message, options)
}

export const showError = (message: string, options?: CustomToastOptions) => {
  return toast.error(message, options)
}

export const showInfo = (message: string, options?: CustomToastOptions) => {
  return toast(message, {
    icon: "🔔",
    style: {
      border: "1px solid #eecf9c",
      padding: "16px",
      color: "#111",
    },
    ...options,
  })
}

export const showWarning = (message: string, options?: CustomToastOptions) => {
  return toast(message, {
    icon: "⚠️",
    style: {
      border: "1px solid #e69a4d",
      padding: "16px",
      color: "#111",
    },
    ...options,
  })
}

export const showLoading = (message: string, options?: CustomToastOptions) => {
  return toast.loading(message, {
    style: {
      border: "1px solid #eecf9c",
      padding: "16px",
      color: "#111",
    },
    ...options,
  })
}

export const dismiss = (toastId: string) => {
  toast.dismiss(toastId)
}

export const dismissAll = () => {
  toast.dismiss()
}
