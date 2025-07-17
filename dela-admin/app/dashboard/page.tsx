import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardStats } from "@/components/dashboard-stats";
import { TripsChart } from "@/components/trips-chart";
import { QuickActionCard } from "@/components/quick-action-card";
import { Users, Car, Route, Clock, Shield } from "lucide-react";

export default async function DashboardPage() {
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
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Cards - Top */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Overview</h2>
        <DashboardStats />
      </div>

      {/* Main Content - Graph on Left, Quick Actions on Right */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Trips Chart - Takes 2/3 of the space */}
        <div className="lg:col-span-2">
          <TripsChart />
        </div>

        {/* Quick Actions - Takes 1/3 of the space */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-4">
            <QuickActionCard
              title="Pending Verifications"
              description="Review driver applications and document verifications"
              icon={Clock}
              href="/pending-drivers"
              variant="default"
            />
            <QuickActionCard
              title="View Trips"
              description="View all trips, track performance, and analyze ride data"
              icon={Route}
              href="/trips"
              variant="outline"
            />
            <QuickActionCard
              title="View Drivers"
              description="Manage driver accounts, status, and performance"
              icon={Car}
              href="/drivers"
              variant="outline"
            />
            <QuickActionCard
              title="View Users"
              description="View and manage user accounts, profiles, and settings"
              icon={Users}
              href="/users"
              variant="outline"
            />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        <div className="bg-muted/20 rounded-lg p-6">
          <p className="text-muted-foreground text-center">
            Recent activity will appear here. This feature is coming soon.
          </p>
        </div>
      </div>
    </div>
  );
} 