import { Stack } from "expo-router";
import { Colours } from "@/constants/colours";

export default function ProfileLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F8F9FA" },
      }}
    />
  );
}