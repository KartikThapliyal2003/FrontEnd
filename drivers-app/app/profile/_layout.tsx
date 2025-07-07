import { Stack } from "expo-router";
import { Colours } from "@/constants/colours";
import { useUserContext } from "@/context/userContextProvider";
import { router } from "expo-router";
import { useEffect } from "react";

export default function ProfileLayout() {
  const { isLoading, isAuthenticated } = useUserContext();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F8F9FA" },
      }}
    />
  );
}