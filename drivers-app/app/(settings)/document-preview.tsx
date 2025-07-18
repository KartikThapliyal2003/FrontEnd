import React, { useState, useEffect } from "react";
import { View, Image, TouchableOpacity, Text, RefreshControl, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, FileText, RefreshCw } from "lucide-react-native";
import { Colours } from "@/constants/colours";

const DocumentPreviewScreen = () => {
  const router = useRouter();
  const { documentUrl, documentName } = useLocalSearchParams<{
    documentUrl: string;
    documentName: string;
  }>();
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // Force refresh when documentUrl changes
  useEffect(() => {
    setRefreshKey(prev => prev + 1);
  }, [documentUrl]);

  const onRefresh = () => {
    setRefreshing(true);
    setRefreshKey(prev => prev + 1);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <ArrowLeft size={24} color={Colours.textPrimary} />
        </TouchableOpacity>
        <Text className="text-lg font-psemibold text-textPrimary">
          {documentName || "Document Preview"}
        </Text>
        <TouchableOpacity onPress={onRefresh} className="p-2">
          <RefreshCw size={20} color={Colours.primary} />
        </TouchableOpacity>
      </View>

      {/* Document Preview */}
      <ScrollView 
        className="flex-1 bg-black"
        contentContainerStyle={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {documentUrl ? (
          <Image
            key={`${documentUrl}-${refreshKey}`}
            source={{ 
              uri: `${documentUrl}?t=${Date.now()}`,
              cache: 'reload'
            }}
            className="w-full h-4/5"
            resizeMode="contain"
          />
        ) : (
          <View className="justify-center items-center">
            <FileText size={64} color={Colours.textSecondary} />
            <Text className="mt-4 text-base font-pmedium text-white">No preview available</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default DocumentPreviewScreen; 