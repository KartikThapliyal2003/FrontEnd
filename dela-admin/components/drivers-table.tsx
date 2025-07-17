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
import { Car, CheckCircle, XCircle, Clock, Wifi, WifiOff, Star, Eye } from "lucide-react";
import { SearchInput } from "@/components/search-input";
import { DriverProfileModal } from "@/components/driver-profile-modal";
import { useRouter } from "next/navigation";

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

export function DriversTable() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [filteredDrivers, setFilteredDrivers] = useState<Driver[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function fetchDrivers() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('drivers')
          .select(`
            *,
            user:users(name, phone, email),
            vehicles(vehicle_type, model, year, license_plate)
          `)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching drivers:', error);
        } else {
          console.log('Fetched drivers data:', data);
          // Map vehicles array to vehicle object for modal compatibility
          const mappedDrivers = (data || []).map((driver: any) => ({
            ...driver,
            vehicle: Array.isArray(driver.vehicles) ? driver.vehicles[0] : undefined,
          }));
          setDrivers(mappedDrivers);
          setFilteredDrivers(mappedDrivers);
        }
      } catch (error) {
        console.error('Error fetching drivers:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDrivers();

    // Set up real-time subscription
    const channel = supabase
      .channel('drivers_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'drivers' }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          setDrivers(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setDrivers(prev => 
            prev.map(driver => 
              driver.driver_id === payload.new.driver_id ? payload.new : driver
            )
          );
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

  // Filter drivers based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredDrivers(drivers);
    } else {
      const filtered = drivers.filter(driver => 
        driver.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        driver.user?.phone?.includes(searchQuery) ||
        driver.license_number?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredDrivers(filtered);
    }
  }, [searchQuery, drivers]);

  const handleDriverClick = (driver: Driver) => {
    setSelectedDriver(driver);
    setProfileModalOpen(true);
  };

  const handleDriverUpdate = async () => {
    // Refresh drivers data
    try {
              const { data, error } = await supabase
          .from('drivers')
          .select(`
            *,
            user:users(name, phone, email),
            vehicles(vehicle_type, model, year, license_plate)
          `)
          .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching drivers:', error);
      } else {
        setDrivers(data || []);
        setFilteredDrivers(data || []);
      }
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const handleViewRides = (driverId: string) => {
    router.push(`/trips?driver=${driverId}`);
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

  const getOnlineStatus = (isOnline: boolean, isAvailable: boolean) => {
    if (isOnline && isAvailable) {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Online</Badge>;
    } else if (isOnline) {
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Busy</Badge>;
    } else {
      return <Badge variant="secondary">Offline</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Car className="h-5 w-5" />
            <span>All Drivers</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading drivers...</p>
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
          <div className="flex flex-col space-y-4">
            <CardTitle className="flex items-center space-x-2">
              <Car className="h-5 w-5" />
              <span>All Drivers ({filteredDrivers.length})</span>
            </CardTitle>
            <SearchInput
              placeholder="Search by name, phone, or license number..."
              value={searchQuery}
              onChange={setSearchQuery}
              className="max-w-md"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredDrivers.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>License</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Rides</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDrivers.map((driver) => (
                    <TableRow 
                      key={driver.driver_id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleDriverClick(driver)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">{driver.user?.name || 'N/A'}</p>
                          <p className="text-sm text-muted-foreground">{driver.user?.email || 'N/A'}</p>
                        </div>
                      </TableCell>
                      <TableCell>{driver.user?.phone || 'N/A'}</TableCell>
                      <TableCell className="font-mono text-sm">{driver.license_number || 'N/A'}</TableCell>
                      <TableCell>{getOnlineStatus(driver.is_online, driver.is_available)}</TableCell>
                      <TableCell>{getVerificationBadge(driver.verification_status)}</TableCell>
                      <TableCell>{driver.total_rides || 0}</TableCell>
                      <TableCell>
                        <span className="text-sm">{driver.average_rating?.toFixed(1) || '0.0'}</span>
                      </TableCell>
                      <TableCell>
                        {new Date(driver.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDriverClick(driver);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewRides(driver.driver_id);
                            }}
                          >
                            <Car className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
              <div className="text-center">
                <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No drivers found</p>
                <p className="text-sm text-muted-foreground">Drivers will appear here when they register</p>
              </div>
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