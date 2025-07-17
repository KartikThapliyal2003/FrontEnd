import { AdminLayout } from "@/components/admin-layout";

export default function ConfigureLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
} 