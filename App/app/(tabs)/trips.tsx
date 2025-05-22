import React from "react"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function TripsScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        <Text style={styles.title}>Your Trips</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No trips yet</Text>
          <Text style={styles.subText}>
            Your ride history will appear here once you take your first trip
          </Text>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fefaf6",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    fontFamily: "Poppins-Bold",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    fontFamily: "Poppins-SemiBold",
  },
  subText: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    paddingHorizontal: 20,
    fontFamily: "Poppins-Regular",
  },
})
