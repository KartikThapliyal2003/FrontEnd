import EmptyState from "@/components/ui/EmptyState"
import React from "react"

export default function NotificationsScreen() {
  return (
    <EmptyState
      icon="notifications-outline"
      title="No Notifications Yet"
      description="We'll notify you when something important happens"
    />
  )
}
