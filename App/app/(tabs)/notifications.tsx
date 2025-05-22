import { Ionicons } from "@expo/vector-icons"
import React from "react"
import { FlatList, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

// Define notification type
type NotificationType = {
  id: string
  title: string
  message: string
  time: string
  read: boolean
}

// Sample notification data
const notifications: NotificationType[] = [
  {
    id: "1",
    title: "Ride Completed",
    message:
      "Your ride has been completed successfully. Thank you for riding with us!",
    time: "2 hours ago",
    read: false,
  },
  {
    id: "2",
    title: "Promotional Offer",
    message:
      "Get 20% off on your next 3 rides. Use code RIDE20 to avail the offer.",
    time: "1 day ago",
    read: true,
  },
  {
    id: "3",
    title: "Payment Successful",
    message: "Your payment of $15.75 has been processed successfully.",
    time: "2 days ago",
    read: true,
  },
]

// Notification item component
const NotificationItem = ({ item }: { item: NotificationType }) => {
  // Determine the icon based on the notification title
  const getIconName = () => {
    if (item.title.includes("Ride")) return "car-outline" as const
    if (item.title.includes("Payment")) return "wallet-outline" as const
    return "gift-outline" as const
  }

  return (
    <View style={[styles.notificationItem, !item.read && styles.unreadItem]}>
      {!item.read && <View style={styles.unreadDot} />}
      <View style={styles.iconContainer}>
        <Ionicons name={getIconName()} size={24} color="#333" />
      </View>
      <View style={styles.contentContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </View>
  )
}

export default function NotificationsScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Text style={styles.screenTitle}>Notifications</Text>

        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <NotificationItem item={item} />}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No notifications yet</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fefaf6",
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: "bold",
    padding: 20,
    fontFamily: "Poppins-Bold",
  },
  listContainer: {
    padding: 15,
  },
  notificationItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    position: "relative",
    elevation: 1,
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  unreadItem: {
    backgroundColor: "#f8f0e8",
  },
  unreadDot: {
    position: "absolute",
    top: 15,
    right: 15,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#111",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
    fontFamily: "Poppins-SemiBold",
  },
  message: {
    fontSize: 14,
    color: "#555",
    marginBottom: 10,
    fontFamily: "Poppins-Regular",
  },
  time: {
    fontSize: 12,
    color: "#888",
    fontFamily: "Poppins-Regular",
  },
  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#888",
    fontFamily: "Poppins-Regular",
  },
})
