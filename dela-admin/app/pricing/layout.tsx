import { AdminLayout } from "@/components/admin-layout";

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
} 