import { AdminLayout } from "@/components/admin-layout";

export default function PendingDriversLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
} 