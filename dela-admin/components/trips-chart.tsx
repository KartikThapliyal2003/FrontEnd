"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart3 } from "lucide-react";

interface TripData {
  date: string;
  count: number;
}

export function TripsChart() {
  const [period, setPeriod] = useState("week");
  const [tripData, setTripData] = useState<TripData[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchTripData() {
      try {
        setLoading(true);
        
        const now = new Date();
        let startDate: Date;
        
        switch (period) {
          case "week":
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case "month":
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          case "year":
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
          default:
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }

        const { data: trips } = await supabase
          .from('rides')
          .select('created_at')
          .gte('created_at', startDate.toISOString())
          .lte('created_at', now.toISOString())
          .order('created_at');

        if (trips) {
          // Group trips by date
          const groupedTrips = trips.reduce((acc, trip) => {
            const date = new Date(trip.created_at).toLocaleDateString();
            acc[date] = (acc[date] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);

          // Convert to array format
          const chartData = Object.entries(groupedTrips).map(([date, count]) => ({
            date,
            count,
          }));

          setTripData(chartData);
        }
      } catch (error) {
        console.error('Error fetching trip data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchTripData();

    // Set up real-time subscription
    const channel = supabase
      .channel('trips_chart_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'rides' }, () => {
        fetchTripData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [period, supabase]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Trips Overview</CardTitle>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[300px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading chart data...</p>
            </div>
          </div>
        ) : tripData.length > 0 ? (
          <div className="h-[300px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="w-full h-full p-4">
              <div className="flex items-end justify-between h-full space-x-2">
                {tripData.map((item, index) => (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <div 
                      className="bg-primary rounded-t w-full transition-all duration-300"
                      style={{ 
                        height: `${Math.max((item.count / Math.max(...tripData.map(d => d.count))) * 200, 20)}px` 
                      }}
                    />
                    <div className="text-xs text-muted-foreground mt-2 text-center">
                      {item.date}
                    </div>
                    <div className="text-xs font-medium mt-1">
                      {item.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[300px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No trip data available</p>
              <p className="text-sm text-muted-foreground">Trips will appear here when they occur</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 