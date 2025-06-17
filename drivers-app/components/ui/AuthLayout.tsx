import React, { ReactNode } from "react"
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableWithoutFeedback, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

interface AuthLayoutProps {
  children: ReactNode
  title?: string
  subtitle?: string
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            <View
              className="flex-1 w-full flex gap-3 justify-center items-center bg-backgroundColor py-6"
            >
              {title && (
                <Text className="text-3xl font-pextrabold text-textSecondary mb-2 w-[85vw]">
                  {title}
                </Text>
              )}
              
              {subtitle && (
                <Text className="text-sm font-pregular text-textSecondary mb-6 w-[85vw]">
                  {subtitle}
                </Text>
              )}
              
              {children}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
} 