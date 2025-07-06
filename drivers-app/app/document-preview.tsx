import React from "react";
import { View, Image, TouchableOpacity, Text, StyleSheet, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, FileText } from "lucide-react-native";
import { Colours } from "@/constants/colours";

const { width, height } = Dimensions.get("window");

const DocumentPreviewScreen = () => {
  const router = useRouter();
  const { documentUrl, documentName } = useLocalSearchParams<{
    documentUrl: string;
    documentName: string;
  }>();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colours.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{documentName || "Document Preview"}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Document Preview */}
      <View style={styles.previewContainer}>
        {documentUrl ? (
          <Image
            source={{ uri: documentUrl }}
            style={styles.documentImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.noPreviewContainer}>
            <FileText size={64} color={Colours.textSecondary} />
            <Text style={styles.noPreviewText}>No preview available</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Poppins-SemiBold",
    color: Colours.textPrimary,
  },
  previewContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  documentImage: {
    width: width,
    height: height * 0.8,
  },
  noPreviewContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  noPreviewText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    color: "#fff",
  },
});

export default DocumentPreviewScreen; 