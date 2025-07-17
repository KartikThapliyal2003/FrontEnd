import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardStats } from "@/components/dashboard-stats";
import { TripsChart } from "@/components/trips-chart";
import { QuickActionCard } from "@/components/quick-action-card";
import { Users, Car, Route, Settings, DollarSign, Shield } from "lucide-react";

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
    <div className="flex-1 w-full flex flex-col gap-8">
      {/* Header */}
      <div className="w-full">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Cards */}
      <div className="w-full">
        <h2 className="text-xl font-semibold mb-4">Overview</h2>
        <DashboardStats />
      </div>

      {/* Charts and Quick Actions */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Trips Chart */}
        <div className="w-full">
          <TripsChart />
        </div>

        {/* Quick Actions */}
        <div className="w-full">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid gap-4">
            <QuickActionCard
              title="Manage Users"
              description="View and manage user accounts, profiles, and settings"
              icon={Users}
              href="/users"
              variant="default"
            />
            <QuickActionCard
              title="Driver Management"
              description="Review driver applications, verify documents, and manage driver status"
              icon={Car}
              href="/drivers"
              variant="outline"
            />
            <QuickActionCard
              title="Trip History"
              description="View all trips, track performance, and analyze ride data"
              icon={Route}
              href="/trips"
              variant="outline"
            />
            <QuickActionCard
              title="Pricing Management"
              description="Configure fare rates, promotional offers, and pricing rules"
              icon={DollarSign}
              href="/pricing"
              variant="outline"
            />
            <QuickActionCard
              title="System Settings"
              description="Configure system preferences, security settings, and integrations"
              icon={Settings}
              href="/settings"
              variant="outline"
            />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="w-full">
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