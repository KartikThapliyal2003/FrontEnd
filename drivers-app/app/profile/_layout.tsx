import { Stack } from "expo-router";
import { Colours } from "@/constants/colours";
import { useUserContext } from "@/context/userContextProvider";
import { router } from "expo-router";
import { useEffect } from "react";

export default function ProfileLayout() {
  const { isLoading, isAuthenticated, isProfileComplete, user } = useUserContext();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/");
      } else if (!isProfileComplete) {
        // Redirect to appropriate onboarding step
        if (!user?.users.name || !user?.address || !user?.license_number) {
          router.replace("/(auth)/complete-profile");
        } else {
          router.replace("/(auth)/vehicle-details");
        }
      }
    }
  }, [isLoading, isAuthenticated, isProfileComplete, user]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F8F9FA" },
      }}
    />
  );
}