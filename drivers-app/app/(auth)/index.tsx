import { router } from "expo-router"
import { useEffect } from "react"

export default function AuthIndex() {
  useEffect(() => {
    // Redirect to login screen
    router.replace("/(auth)/login")
  }, [])

  return null
}
