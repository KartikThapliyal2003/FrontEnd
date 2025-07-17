"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Car, 
  IndianRupee, 
  Save, 
  RefreshCw,
  Bike,
  Truck,
  Plus
} from "lucide-react";
import { toast } from "sonner";

interface VehicleTypeFare {
  fare_id: string;
  vehicle_type: 'bike_lite' | 'bike' | 'auto' | 'cab_economy' | 'cab_premium' | 'cab_xl';
  base_fare: number;
  per_km_rate: number;
  minimum_fare: number;
  created_at: string;
  updated_at: string;
}

export function PricingManagement() {
  const [vehicleTypeFares, setVehicleTypeFares] = useState<VehicleTypeFare[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchVehicleTypeFares();
  }, []);

  const fetchVehicleTypeFares = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('vehicle_type_fares')
        .select('*')
        .order('vehicle_type');

      if (error) {
        console.error('Error fetching vehicle type fares:', error);
        toast.error('Failed to load pricing configurations');
      } else {
        setVehicleTypeFares(data || []);
      }
    } catch (error) {
      console.error('Error fetching vehicle type fares:', error);
      toast.error('Failed to load pricing configurations');
    } finally {
      setLoading(false);
    }
  };

  const updateVehicleTypeFare = async (fareId: string, updates: Partial<VehicleTypeFare>) => {
    try {
      setSaving(true);
      const { error } = await supabase
        .from('vehicle_type_fares')
        .update(updates)
        .eq('fare_id', fareId);

      if (error) {
        console.error('Error updating vehicle type fare:', error);
        toast.error('Failed to update pricing configuration');
      } else {
        toast.success('Pricing configuration updated successfully');
        fetchVehicleTypeFares();
      }
    } catch (error) {
      console.error('Error updating vehicle type fare:', error);
      toast.error('Failed to update pricing configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (fareId: string, field: keyof VehicleTypeFare, value: string | number) => {
    setVehicleTypeFares(prev => 
      prev.map(fare => 
        fare.fare_id === fareId ? { ...fare, [field]: value } : fare
      )
    );
  };

  const getVehicleIcon = (vehicleType: string) => {
    switch (vehicleType.toLowerCase()) {
      case 'bike_lite':
      case 'bike':
        return <Bike className="h-4 w-4" />;
      case 'auto':
        return <Car className="h-4 w-4" />;
      case 'cab_economy':
      case 'cab_premium':
      case 'cab_xl':
        return <Car className="h-4 w-4" />;
      default:
        return <Car className="h-4 w-4" />;
    }
  };

  const getVehicleTypeDisplayName = (vehicleType: string) => {
    switch (vehicleType) {
      case 'bike_lite':
        return 'Bike Lite';
      case 'bike':
        return 'Bike';
      case 'auto':
        return 'Auto';
      case 'cab_economy':
        return 'Cab Economy';
      case 'cab_premium':
        return 'Cab Premium';
      case 'cab_xl':
        return 'Cab XL';
      default:
        return vehicleType;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <IndianRupee className="h-5 w-5" />
            <span>Pricing Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Loading pricing configurations...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center space-x-2">
            <IndianRupee className="h-5 w-5" />
            <span>Pricing Management</span>
          </span>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchVehicleTypeFares}
              disabled={loading}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {vehicleTypeFares.length === 0 ? (
            <div className="text-center py-8">
              <IndianRupee className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No pricing configurations found</p>
              <p className="text-sm text-muted-foreground">Pricing configurations will appear here once added to the database</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {vehicleTypeFares.map((fare) => (
                <Card key={fare.fare_id} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getVehicleIcon(fare.vehicle_type)}
                      <div>
                        <h3 className="font-semibold">{getVehicleTypeDisplayName(fare.vehicle_type)}</h3>
                        <p className="text-sm text-muted-foreground">Vehicle Type: {fare.vehicle_type}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Last updated: {new Date(fare.updated_at).toLocaleDateString()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`base_fare_${fare.fare_id}`}>Base Fare (₹)</Label>
                      <Input
                        id={`base_fare_${fare.fare_id}`}
                        type="number"
                        step="0.01"
                        value={fare.base_fare}
                        onChange={(e) => handleInputChange(fare.fare_id, 'base_fare', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`per_km_rate_${fare.fare_id}`}>Per KM Rate (₹)</Label>
                      <Input
                        id={`per_km_rate_${fare.fare_id}`}
                        type="number"
                        step="0.01"
                        value={fare.per_km_rate}
                        onChange={(e) => handleInputChange(fare.fare_id, 'per_km_rate', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`minimum_fare_${fare.fare_id}`}>Minimum Fare (₹)</Label>
                      <Input
                        id={`minimum_fare_${fare.fare_id}`}
                        type="number"
                        step="0.01"
                        value={fare.minimum_fare}
                        onChange={(e) => handleInputChange(fare.fare_id, 'minimum_fare', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button
                      onClick={() => updateVehicleTypeFare(fare.fare_id, {
                        base_fare: fare.base_fare,
                        per_km_rate: fare.per_km_rate,
                        minimum_fare: fare.minimum_fare
                      })}
                      disabled={saving}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 