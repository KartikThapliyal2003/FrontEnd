import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PricingManagement } from "@/components/pricing-management";

export default async function ConfigurePage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  // Check if user is admin
  const { data: adminCheck, error: adminError } = await supabase
    .from('users')
    .select('is_admin')
    .eq('phone', "+" + data.claims.phone)
    .single();

  if (adminError || !adminCheck?.is_admin) {
    await supabase.auth.signOut();
    redirect("/auth/login");
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Platform Configuration</h1>
        <p className="text-muted-foreground">Manage pricing and platform settings</p>
      </div>

      {/* Pricing Management - Top */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Pricing Management</h2>
        <PricingManagement />
      </div>

      {/* Platform Settings - Below */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Platform Settings</h2>
        <div className="bg-muted/20 rounded-lg p-6">
          <p className="text-muted-foreground text-center">
            Platform settings interface is coming soon. This will include system configuration, security settings, and integration management.
          </p>
        </div>
      </div>
    </div>
  );
} 