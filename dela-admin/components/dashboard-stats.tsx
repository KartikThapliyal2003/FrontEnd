"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { StatsCard } from "./stats-card";
import { Route, TrendingUp, Car, DollarSign } from "lucide-react";

interface DashboardStats {
  activeTrips: number;
  todayTrips: number;
  driversOnline: number;
  todayRevenue: number;
}

export function DashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    activeTrips: 0,
    todayTrips: 0,
    driversOnline: 0,
    todayRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        
        // Get today's date range
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

        // Active trips (in_progress status)
        const { count: activeTrips } = await supabase
          .from('rides')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'in_progress');

        // Today's completed trips
        const { count: todayTrips } = await supabase
          .from('rides')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'completed')
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        // Drivers online
        const { count: driversOnline } = await supabase
          .from('drivers')
          .select('*', { count: 'exact', head: true })
          .eq('is_online', true);

        // Today's revenue
        const { data: todayPayments } = await supabase
          .from('payments')
          .select('amount')
          .eq('status', 'completed')
          .gte('created_at', startOfDay.toISOString())
          .lte('created_at', endOfDay.toISOString());

        const todayRevenue = todayPayments?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0;

        setStats({
          activeTrips: activeTrips || 0,
          todayTrips: todayTrips || 0,
          driversOnline: driversOnline || 0,
          todayRevenue,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();

    // Set up real-time subscriptions
    const ridesChannel = supabase
      .channel('rides_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'rides' }, () => {
        fetchStats();
      })
      .subscribe();

    const driversChannel = supabase
      .channel('drivers_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'drivers' }, () => {
        fetchStats();
      })
      .subscribe();

    const paymentsChannel = supabase
      .channel('payments_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'payments' }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(ridesChannel);
      supabase.removeChannel(driversChannel);
      supabase.removeChannel(paymentsChannel);
    };
  }, [supabase]);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard
        title="Active Trips"
        value={stats.activeTrips.toString()}
        description="Currently in progress"
        icon={Route}
        trend={{ value: 12, isPositive: true }}
      />
      <StatsCard
        title="Today's Trips"
        value={stats.todayTrips.toString()}
        description="Completed today"
        icon={TrendingUp}
        trend={{ value: 8, isPositive: true }}
      />
      <StatsCard
        title="Drivers Online"
        value={stats.driversOnline.toString()}
        description="Available drivers"
        icon={Car}
        trend={{ value: 5, isPositive: false }}
      />
      <StatsCard
        title="Today's Revenue"
        value={`₹${stats.todayRevenue.toLocaleString()}`}
        description="Total earnings today"
        icon={DollarSign}
        trend={{ value: 15, isPositive: true }}
      />
    </div>
  );
} 