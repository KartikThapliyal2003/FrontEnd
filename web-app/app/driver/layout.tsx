import ProtectedRoute from "@/components/driver/ProtectedRoute"

export default function DriverLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>
} 