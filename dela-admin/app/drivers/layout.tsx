import { AdminLayout } from "@/components/admin-layout";

export default function DriversLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
} 