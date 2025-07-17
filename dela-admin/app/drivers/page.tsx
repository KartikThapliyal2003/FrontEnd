import { DriversTable } from "@/components/drivers-table";

export default function DriversPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Drivers</h1>
        <p className="text-muted-foreground">
          Manage and monitor all registered drivers
        </p>
      </div>
      <DriversTable />
    </div>
  );
} 