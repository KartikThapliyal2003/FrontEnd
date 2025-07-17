import { AdminLayout } from "@/components/admin-layout";

export default function TripsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
} 