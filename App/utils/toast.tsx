import { Colours } from "@/constants/colours"
import { Ionicons } from "@expo/vector-icons"
import React, { useEffect, useRef, useState } from "react"
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

type ToastType = "success" | "error" | "info" | "warning"

interface ToastProps {
  message: string
  description?: string
  type: ToastType
  duration?: number
}

interface ToastState extends ToastProps {
  visible: boolean
}

// Create a single instance for the toast
let toastInstance: {
  show: (props: ToastProps) => void
  hide: () => void
} | null = null

const ToastComponent = () => {
  const [toast, setToast] = useState<ToastState>({
    message: "",
    description: "",
    type: "info",
    visible: false,
    duration: 3000,
  })
  
  const slideAnim = useRef(new Animated.Value(-100)).current
  const opacity = useRef(new Animated.Value(0)).current
  const insets = useSafeAreaInsets()
  const { width } = Dimensions.get("window")
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  
  useEffect(() => {
    toastInstance = {
      show: (props: ToastProps) => {
        if (timeout.current) {
          clearTimeout(timeout.current)
          timeout.current = null
        }
        
        setToast({
          ...props,
          visible: true,
        })
        
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start()
        
        timeout.current = setTimeout(() => {
          hideToast()
        }, props.duration || 3000)
      },
      
      hide: () => {
        hideToast()
      }
    }
    
    return () => {
      if (timeout.current) {
        clearTimeout(timeout.current)
      }
      toastInstance = null
    }
  }, [])
  
  const hideToast = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setToast(prev => ({ ...prev, visible: false }))
    })
  }
  
  const getIconName = () => {
    switch (toast.type) {
      case "success":
        return "checkmark-circle" as const
      case "error":
        return "alert-circle" as const
      case "warning":
        return "warning" as const
      default:
        return "information-circle" as const
    }
  }
  
  const getBackgroundColor = (): string => {
    switch (toast.type) {
      case "success":
        return Colours.toastSuccess
      case "error":
        return Colours.toastError
      case "warning":
        return Colours.accent
      default:
        return Colours.primary
    }
  }
  
  if (!toast.visible) return null
  
  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          transform: [{ translateY: slideAnim }],
          opacity,
          width,
          paddingTop: insets.top,
          backgroundColor: getBackgroundColor(),
        }
      ]}
    >
      <View style={styles.content}>
        <Ionicons name={getIconName()} size={24} color="#fff" />
        <View style={styles.textContainer}>
          <Text style={styles.title}>{toast.message}</Text>
          {toast.description && (
            <Text style={styles.description}>{toast.description}</Text>
          )}
        </View>
        <TouchableOpacity onPress={hideToast}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  textContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    color: "#fff",
    fontFamily: "Poppins-SemiBold",
    fontSize: 15,
  },
  description: {
    color: "rgba(255, 255, 255, 0.9)",
    fontFamily: "Poppins-Regular",
    fontSize: 13,
    marginTop: 2,
  },
})

// Toast wrapper functions
export const showToast = (props: ToastProps) => {
  if (toastInstance) {
    toastInstance.show(props)
  }
}

export const showSuccessToast = (message: string, description?: string) => {
  showToast({
    message,
    description,
    type: "success",
  })
}

export const showErrorToast = (message: string, description?: string) => {
  showToast({
    message,
    description,
    type: "error",
  })
}

export const showInfoToast = (message: string, description?: string) => {
  showToast({
    message,
    description,
    type: "info",
  })
}

export const showWarningToast = (message: string, description?: string) => {
  showToast({
    message,
    description,
    type: "warning",
  })
}

export const Toast = ToastComponent
