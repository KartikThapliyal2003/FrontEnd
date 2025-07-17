import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DriversPage() {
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
    <div className="flex-1 w-full flex flex-col gap-8">
      <div className="w-full">
        <h1 className="text-3xl font-bold">Driver Management</h1>
        <p className="text-muted-foreground">Review driver applications and manage driver status</p>
      </div>
      
      <div className="bg-muted/20 rounded-lg p-6">
        <p className="text-muted-foreground text-center">
          Driver management interface is coming soon. This will include driver applications, document verification, and status management.
        </p>
      </div>
    </div>
  );
} 