import { PendingDriversTable } from "@/components/pending-drivers-table";

export default function PendingDriversPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pending Drivers</h1>
        <p className="text-muted-foreground">
          Review and verify driver applications and documents
        </p>
      </div>
      <PendingDriversTable />
    </div>
  );
} 