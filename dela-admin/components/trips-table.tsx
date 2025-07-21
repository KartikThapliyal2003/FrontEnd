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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { 
  Car, 
  Calendar as CalendarIcon,
  MapPin,
  User,
  Clock,
  DollarSign,
  Star,
  Eye,
  ExternalLink,
  IndianRupee
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/search-input";
import { TripDetailsModal } from "@/components/trip-details-modal";
import type { DateRange } from "react-day-picker";

interface Trip {
  ride_id: string;
  user_id: string;
  driver_id: string;
  vehicle_id: string;
  pickup_location: any; // POINT type
  dropoff_location: any; // POINT type
  request_time: string;
  pickup_time?: string;
  dropoff_time?: string;
  status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  cancellation_reason?: string;
  base_fare?: number;
  distance_fare?: number;
  total_fare?: number;
  distance: number;
  pickup_address: string;
  dropoff_address: string;
  promo_code_id?: string;
  ride_otp?: string;
  ride_otp_expires_at?: string;
  early_end_otp?: string;
  early_end_otp_expires_at?: string;
  created_at: string;
  updated_at: string;
  passenger?: {
    name: string;
    phone: string;
    email: string;
  };
  driver?: {
    user: {
      name: string;
      phone: string;
      email: string;
    };
    license_number: string;
  };
  vehicle?: {
    make: string;
    model: string;
    year: number;
    license_plate: string;
    vehicle_type: string;
  };
}

interface Driver {
  driver_id: string;
  user: {
    name: string;
    phone: string;
  };
}

interface User {
  user_id: string;
  name: string;
  phone: string;
}

export function TripsTable({ selectedDriverId }: { selectedDriverId?: string }) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [tripModalOpen, setTripModalOpen] = useState(false);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [driverFilter, setDriverFilter] = useState<string>("all");
  const [passengerFilter, setPassengerFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
  });
  const [tripTypeFilter, setTripTypeFilter] = useState<string>("all");
  
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        
        // Fetch trips with related data
        const { data: tripsData, error: tripsError } = await supabase
          .from('rides')
          .select(`
            *,
            passenger:users!rides_user_id_fkey(name, phone, email),
            driver:drivers!rides_driver_id_fkey(
              user:users(name, phone, email),
              license_number,
              current_location
            ),
            vehicle:vehicles(make, model, year, license_plate, vehicle_type)
          `)
          .order('created_at', { ascending: false });

        if (tripsError) {
          console.error('Error fetching trips:', tripsError);
        } else {
          setTrips(tripsData || []);
          setFilteredTrips(tripsData || []);
        }

        // Fetch drivers for filter
        const { data: driversData, error: driversError } = await supabase
          .from('drivers')
          .select(`
            driver_id,
            user:users(name, phone)
          `)
          .not('user', 'is', null);

        if (driversError) {
          console.error('Error fetching drivers:', driversError);
        } else {
          // Transform the data to match the interface
          const transformedDrivers = (driversData || []).map(driver => ({
            driver_id: driver.driver_id,
            user: Array.isArray(driver.user) ? driver.user[0] : driver.user
          }));
          setDrivers(transformedDrivers);
        }

        // Fetch users for filter
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('user_id, name, phone');

        if (usersError) {
          console.error('Error fetching users:', usersError);
        } else {
          setUsers(usersData || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();

    // Set up real-time subscription
    const channel = supabase
      .channel('rides_changes')
      .on('postgres_changes' as any, { event: '*', schema: 'public', table: 'rides' }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          setTrips(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setTrips(prev => 
            prev.map(trip => 
              trip.ride_id === payload.new.ride_id ? payload.new : trip
            )
          );
        } else if (payload.eventType === 'DELETE') {
          setTrips(prev => 
            prev.filter(trip => trip.ride_id !== payload.old.ride_id)
          );
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Apply filters
  useEffect(() => {
    let filtered = trips;

    // Apply driver filter
    if (selectedDriverId) {
      filtered = filtered.filter(trip => trip.driver_id === selectedDriverId);
    } else if (driverFilter !== "all") {
      filtered = filtered.filter(trip => trip.driver_id === driverFilter);
    }

    // Apply passenger filter
    if (passengerFilter !== "all") {
      filtered = filtered.filter(trip => trip.user_id === passengerFilter);
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(trip => trip.status === statusFilter);
    }

    // Apply trip type filter
    if (tripTypeFilter === "active") {
      filtered = filtered.filter(trip => 
        trip.status === 'requested' || trip.status === 'accepted' || trip.status === 'in_progress'
      );
    } else if (tripTypeFilter === "completed") {
      filtered = filtered.filter(trip => trip.status === 'completed');
    } else if (tripTypeFilter === "cancelled") {
      filtered = filtered.filter(trip => trip.status === 'cancelled');
    }

    // Apply date range filter
    if (dateRange.from || dateRange.to) {
      filtered = filtered.filter(trip => {
        const tripDate = new Date(trip.created_at);
        tripDate.setHours(0, 0, 0, 0);
        
        if (dateRange.from && dateRange.to) {
          const fromDate = new Date(dateRange.from);
          fromDate.setHours(0, 0, 0, 0);
          const toDate = new Date(dateRange.to);
          toDate.setHours(23, 59, 59, 999);
          return tripDate >= fromDate && tripDate <= toDate;
        } else if (dateRange.from) {
          const fromDate = new Date(dateRange.from);
          fromDate.setHours(0, 0, 0, 0);
          return tripDate >= fromDate;
        } else if (dateRange.to) {
          const toDate = new Date(dateRange.to);
          toDate.setHours(23, 59, 59, 999);
          return tripDate <= toDate;
        }
        return true;
      });
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(trip => 
        trip.passenger?.name?.toLowerCase().includes(query) ||
        trip.passenger?.phone?.includes(query) ||
        trip.driver?.user?.name?.toLowerCase().includes(query) ||
        trip.driver?.user?.phone?.includes(query) ||
        trip.pickup_address?.toLowerCase().includes(query) ||
        trip.dropoff_address?.toLowerCase().includes(query) ||
        trip.ride_id?.toLowerCase().includes(query)
      );
    }

    setFilteredTrips(filtered);
  }, [trips, selectedDriverId, driverFilter, passengerFilter, statusFilter, tripTypeFilter, dateRange, searchQuery]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'requested':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Requested</Badge>;
      case 'accepted':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Accepted</Badge>;
      case 'in_progress':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleTripClick = (trip: Trip) => {
    setSelectedTrip(trip);
    setTripModalOpen(true);
  };

  const openGoogleMaps = (trip: Trip) => {
    // Handle POINT type - extract coordinates from the point
    let pickupCoords = "0,0";
    let dropoffCoords = "0,0";
    
    // Expecting coordinates in the form "(longitude,latitude)" as a string
    if (trip.pickup_location && typeof trip.pickup_location === 'string') {
      // Remove parentheses and whitespace, then split by comma
      const coords = trip.pickup_location.replace(/[()]/g, '').split(',');
      if (coords.length === 2) {
        // Format for Google Maps: latitude,longitude
        pickupCoords = `${coords[1].trim()},${coords[0].trim()}`;
      }
    }
    if (trip.dropoff_location && typeof trip.dropoff_location === 'string') {
      const coords = trip.dropoff_location.replace(/[()]/g, '').split(',');
      if (coords.length === 2) {
        // Format for Google Maps: latitude,longitude
        dropoffCoords = `${coords[1].trim()},${coords[0].trim()}`;
      }
    }
    
    const url = `https://www.google.com/maps/dir/${pickupCoords}/${dropoffCoords}`;
    window.open(url, '_blank');
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setDriverFilter("all");
    setPassengerFilter("all");
    setDateRange({ from: undefined, to: undefined });
    setTripTypeFilter("all");
    setSearchQuery("");
  };

  const formatDistance = (meters: number) => {
    const km = meters / 1000;
    return `${km.toFixed(1)} km`;
  };

  const handleDateRangeSelect = (range: DateRange | undefined) => {
    setDateRange(range || { from: undefined, to: undefined });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Car className="h-5 w-5" />
            <span>All Trips</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading trips...</p>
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
              <span>All Trips ({filteredTrips.length})</span>
            </CardTitle>
            
            {/* Search and Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
            <SearchInput
                placeholder="Search by passenger, driver, or address..."
              value={searchQuery}
              onChange={setSearchQuery}
                className="lg:max-w-md"
            />

              <div className="flex flex-wrap gap-2">
                {/* Status Filter */}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="requested">Requested</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                {/* Trip Type Filter */}
                <Select value={tripTypeFilter} onValueChange={setTripTypeFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Trip Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                {/* Driver Filter */}
                  <Select value={driverFilter} onValueChange={setDriverFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Driver" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Drivers</SelectItem>
                      {drivers.map((driver) => (
                        <SelectItem key={driver.driver_id} value={driver.driver_id}>
                        {driver.user?.name || 'Unknown'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                {/* Passenger Filter */}
                <Select value={passengerFilter} onValueChange={setPassengerFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Passenger" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Passengers</SelectItem>
                    {users.map((user) => (
                      <SelectItem key={user.user_id} value={user.user_id}>
                        {user.name || 'Unknown'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Date Range Filter */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-[200px] justify-start text-left font-normal",
                        !dateRange.from && !dateRange.to && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} -{" "}
                            {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        "Pick date range"
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                        mode="range"
                        defaultMonth={dateRange.from}
                        selected={dateRange}
                        onSelect={handleDateRangeSelect}
                        numberOfMonths={2}
                        className="rounded-lg border shadow-sm"
                    />
                  </PopoverContent>
                </Popover>

                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTrips.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Trip ID</TableHead>
                    <TableHead>Passenger</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Pickup</TableHead>
                    <TableHead>Dropoff</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Fare</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTrips.map((trip) => (
                    <TableRow 
                      key={trip.ride_id}
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleTripClick(trip)}
                    >
                      <TableCell className="font-mono text-sm">
                        {trip.ride_id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{trip.passenger?.name || 'N/A'}</p>
                          <p className="text-sm text-muted-foreground">{trip.passenger?.phone || 'N/A'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{trip.driver?.user?.name || 'N/A'}</p>
                          <p className="text-sm text-muted-foreground">{trip.driver?.user?.phone || 'N/A'}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate">
                          <p className="text-sm">{trip.pickup_address}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate">
                          <p className="text-sm">{trip.dropoff_address}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(trip.status)}</TableCell>
                      <TableCell>{formatDistance(trip.distance)}</TableCell>
                                          <TableCell>
                        <span className="text-sm">₹{trip.total_fare || trip.base_fare || 0}</span>
                    </TableCell>
                      <TableCell>
                        {new Date(trip.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTripClick(trip);
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              openGoogleMaps(trip);
                            }}
                          >
                            <ExternalLink className="h-4 w-4" />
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
                <p className="text-muted-foreground">No trips found</p>
                <p className="text-sm text-muted-foreground">Trips will appear here when they are created</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trip Details Modal */}
      <TripDetailsModal
        trip={selectedTrip}
        open={tripModalOpen}
        onOpenChange={setTripModalOpen}
      />
    </>
  );
} 