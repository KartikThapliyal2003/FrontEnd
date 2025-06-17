import EmptyState from "@/components/ui/EmptyState"
import ScreenLayout from "@/components/ui/ScreenLayout"
import React from "react"

export default function NotificationsScreen() {
  return (
    <ScreenLayout title="Notifications">
      <EmptyState
        icon="notifications-outline"
        title="No Notifications Yet"
        description="We'll notify you when something important happens"
      />
    </ScreenLayout>
  )
}
