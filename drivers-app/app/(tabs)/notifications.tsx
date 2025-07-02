import EmptyState from "@/components/ui/EmptyState"
import { Bell } from "lucide-react-native"
import React from "react"

export default function NotificationsScreen() {
  return (
    <EmptyState
      icon={Bell}
      title="No Notifications Yet"
      description="We'll notify you when something important happens"
    />
  )
}
