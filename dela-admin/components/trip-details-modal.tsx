"use client";

import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Car, 
  User, 
  MapPin, 
  Clock, 
  DollarSign, 
  Navigation,
  Calendar,
  Phone,
  Mail,
  FileText,
  Star,
  ExternalLink,
  IndianRupee
} from "lucide-react";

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
    current_location?: any; // POINT type
  };
  vehicle?: {
    make: string;
    model: string;
    year: number;
    license_plate: string;
    vehicle_type: string;
  };
}

interface TripDetailsModalProps {
  trip: Trip | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TripDetailsModal({ 
  trip, 
  open, 
  onOpenChange 
}: TripDetailsModalProps) {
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

  const openGoogleMaps = () => {
    if (!trip) return;
    
    // Handle POINT type - extract coordinates from the point
    let pickupCoords = "0,0";
    let dropoffCoords = "0,0";
    
    // Expecting coordinates in the form "(longitude,latitude)" as a string
    if (trip.pickup_location && typeof trip.pickup_location === 'string') {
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

  const openDriverLocation = () => {
    if (!trip?.driver?.current_location) return;
    
    // Handle POINT type - extract coordinates from the point
    let driverCoords = "0,0";
    
    if (typeof trip.driver.current_location === 'string') {
      // Remove parentheses and whitespace, then split by comma
      const coords = trip.driver.current_location.replace(/[()]/g, '').split(',');
      if (coords.length === 2) {
        driverCoords = `${coords[0].trim()},${coords[1].trim()}`;
      }
    }
    
    const url = `https://www.google.com/maps?q=${driverCoords}`;
    window.open(url, '_blank');
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDistance = (meters: number) => {
    const km = meters / 1000;
    return `${km.toFixed(1)} km`;
  };

  if (!trip) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[60vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <Car className="h-5 w-5" />
              <span>Trip Details</span>
            </span>
            {getStatusBadge(trip.status)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Trip Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Navigation className="h-5 w-5" />
                <span>Trip Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Duration</p>
                    <p className="text-sm text-muted-foreground">N/A</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Distance</p>
                    <p className="text-sm text-muted-foreground">{formatDistance(trip.distance)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <IndianRupee className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Fare</p>
                    <p className="text-sm text-muted-foreground">₹{trip.total_fare || trip.base_fare || 0}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Route Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Route Information</span>
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={openGoogleMaps}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Route
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-2">Pickup Location</p>
                  <p className="text-sm text-muted-foreground">{trip.pickup_address}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {trip.pickup_location && typeof trip.pickup_location === 'string'
                      ? trip.pickup_location.replace(/[()]/g, '')
                      : 'Coordinates not available'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Dropoff Location</p>
                  <p className="text-sm text-muted-foreground">{trip.dropoff_address}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {trip.dropoff_location && typeof trip.dropoff_location === 'string'
                      ? trip.dropoff_location.replace(/[()]/g, '')
                      : 'Coordinates not available'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Passenger Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Passenger Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Name</p>
                    <p className="text-sm text-muted-foreground">{trip.passenger?.name || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">{trip.passenger?.phone || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{trip.passenger?.email || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Driver Information */}
          {trip.driver && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Car className="h-5 w-5" />
                  <span>Driver Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Name</p>
                      <p className="text-sm text-muted-foreground">{trip.driver.user?.name || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">{trip.driver.user?.phone || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">{trip.driver.user?.email || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">License Number</p>
                      <p className="text-sm text-muted-foreground">{trip.driver.license_number || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                
                {/* Driver Current Location for Ongoing Rides */}
                {['requested', 'accepted', 'in_progress'].includes(trip.status) && trip.driver.current_location && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Current Location</p>
                          <p className="text-sm text-muted-foreground">
                            {typeof trip.driver.current_location === 'string'
                              ? trip.driver.current_location.replace(/[()]/g, '')
                              : 'Location not available'}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={openDriverLocation}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View on Map
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Vehicle Information */}
          {trip.vehicle && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Car className="h-5 w-5" />
                  <span>Vehicle Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Vehicle Type</p>
                    <p className="text-sm text-muted-foreground">{trip.vehicle.vehicle_type}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Make & Model</p>
                    <p className="text-sm text-muted-foreground">{trip.vehicle.make} {trip.vehicle.model}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Year</p>
                    <p className="text-sm text-muted-foreground">{trip.vehicle.year}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">License Plate</p>
                    <p className="text-sm text-muted-foreground">{trip.vehicle.license_plate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Trip Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Trip Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Trip ID</p>
                  <p className="text-sm text-muted-foreground font-mono">{trip.ride_id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Request Time</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(trip.request_time).toLocaleString()}
                  </p>
                </div>
                {trip.pickup_time && (
                  <div>
                    <p className="text-sm font-medium">Pickup Time</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(trip.pickup_time).toLocaleString()}
                    </p>
                  </div>
                )}
                {trip.dropoff_time && (
                  <div>
                    <p className="text-sm font-medium">Dropoff Time</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(trip.dropoff_time).toLocaleString()}
                    </p>
                  </div>
                )}
                {trip.cancellation_reason && (
                  <div className="md:col-span-2">
                    <p className="text-sm font-medium">Cancellation Reason</p>
                    <p className="text-sm text-muted-foreground">{trip.cancellation_reason}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Fare Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Fare Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Base Fare</span>
                  <span className="text-sm">₹{trip.base_fare || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Distance Fare</span>
                  <span className="text-sm">₹{trip.distance_fare || 0}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Total Fare</span>
                  <span>₹{trip.total_fare || trip.base_fare || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
} 