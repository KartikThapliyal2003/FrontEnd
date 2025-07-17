import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function TripsPage() {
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
        <h1 className="text-3xl font-bold">Trip History</h1>
        <p className="text-muted-foreground">View all trips and analyze ride data</p>
      </div>
      
      <div className="bg-muted/20 rounded-lg p-6">
        <p className="text-muted-foreground text-center">
          Trip history interface is coming soon. This will include trip listing, performance analytics, and ride data management.
        </p>
      </div>
    </div>
  );
} 