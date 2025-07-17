import { TripsTable } from "@/components/trips-table";

export default function TripsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Trips</h1>
        <p className="text-muted-foreground">
          View and manage all ride trips
        </p>
      </div>
      <TripsTable />
    </div>
  );
} 