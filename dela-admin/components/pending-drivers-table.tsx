"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { DriverProfileModal } from "@/components/driver-profile-modal";

interface Driver {
  driver_id: string;
  user_id: string;
  address: string;
  license_number: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  is_online: boolean;
  is_available: boolean;
  total_rides: number;
  average_rating: number;
  license_document_number: string;
  license_file_path: string;
  license_expiry_date: string;
  insurance_document_number: string;
  insurance_file_path: string;
  insurance_expiry_date: string;
  rc_number: string;
  rc_file_path: string;
  rc_expiry_date: string;
  documents_verification_status: 'pending' | 'verified' | 'rejected';
  documents_verified_by: string;
  documents_verification_date: string;
  documents_rejection_reason: string;
  created_at: string;
  user?: {
    name: string;
    phone: string;
    email: string;
  };
  vehicle?: {
    vehicle_type: string;
    model: string;
    year: number;
    license_plate: string;
  };
}

export function PendingDriversTable() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchPendingDrivers();

    // Set up real-time subscription
    const channel = supabase
      .channel('pending_drivers_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'drivers' }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          // Check if new driver is pending
          if (payload.new.verification_status === 'pending' || payload.new.documents_verification_status === 'pending') {
            setDrivers(prev => [payload.new, ...prev]);
          }
        } else if (payload.eventType === 'UPDATE') {
          // Update driver if still pending, remove if no longer pending
          setDrivers(prev => {
            const updated = prev.map(driver => 
              driver.driver_id === payload.new.driver_id ? payload.new : driver
            );
            return updated.filter(driver => 
              driver.verification_status === 'pending' || driver.documents_verification_status === 'pending'
            );
          });
        } else if (payload.eventType === 'DELETE') {
          setDrivers(prev => 
            prev.filter(driver => driver.driver_id !== payload.old.driver_id)
          );
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const fetchPendingDrivers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('drivers')
        .select(`
          *,
          user:users(name, phone, email),
          vehicle:vehicles(vehicle_type, model, year, license_plate)
        `)
        .or('verification_status.eq.pending,documents_verification_status.eq.pending')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching pending drivers:', error);
      } else {
        setDrivers(data || []);
      }
    } catch (error) {
      console.error('Error fetching pending drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDriverClick = (driver: Driver) => {
    setSelectedDriver(driver);
    setProfileModalOpen(true);
  };

  const handleDriverUpdate = async () => {
    // Refresh pending drivers data
    await fetchPendingDrivers();
  };

  const getVerificationBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Verified</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPendingReason = (driver: Driver) => {
    if (driver.verification_status === 'pending' && driver.documents_verification_status === 'pending') {
      return 'Both verification and documents pending';
    } else if (driver.verification_status === 'pending') {
      return 'Driver verification pending';
    } else if (driver.documents_verification_status === 'pending') {
      return 'Documents verification pending';
    }
    return 'Unknown';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Pending Drivers</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading pending drivers...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Pending Drivers ({drivers.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {drivers.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <p className="text-muted-foreground">No pending drivers</p>
              <p className="text-sm text-muted-foreground">All drivers have been verified</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Driver</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>License</TableHead>
                    <TableHead>Verification Status</TableHead>
                    <TableHead>Documents Status</TableHead>
                    <TableHead>Pending Reason</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drivers.map((driver) => (
                    <TableRow 
                      key={driver.driver_id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleDriverClick(driver)}
                    >
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Car className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{driver.user?.name || 'N/A'}</p>
                            <p className="text-sm text-muted-foreground">{driver.user?.email || 'N/A'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{driver.user?.phone || 'N/A'}</TableCell>
                      <TableCell className="font-mono text-sm">{driver.license_number || 'N/A'}</TableCell>
                      <TableCell>{getVerificationBadge(driver.verification_status)}</TableCell>
                      <TableCell>{getVerificationBadge(driver.documents_verification_status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3 text-yellow-600" />
                          <span className="text-sm text-muted-foreground">{getPendingReason(driver)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(driver.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDriverClick(driver);
                          }}
                        >
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Driver Profile Modal */}
      <DriverProfileModal
        driver={selectedDriver}
        open={profileModalOpen}
        onOpenChange={setProfileModalOpen}
        onDriverUpdate={handleDriverUpdate}
      />
    </>
  );
} 