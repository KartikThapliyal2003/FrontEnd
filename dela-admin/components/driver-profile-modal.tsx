"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Car, 
  Phone, 
  Mail, 
  Calendar, 
  MapPin,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Star,
  Wifi,
  WifiOff,
  Shield,
  ShieldCheck,
  ShieldX,
  UserCheck,
  UserX,
  ExternalLink
} from "lucide-react";
import { toast } from "sonner";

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

interface DriverProfileModalProps {
  driver: Driver | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDriverUpdate: () => void;
}

export function DriverProfileModal({ 
  driver, 
  open, 
  onOpenChange, 
  onDriverUpdate 
}: DriverProfileModalProps) {
  const [loading, setLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [rejectionType, setRejectionType] = useState<'documents' | 'driver'>('documents');
  const supabase = createClient();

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

  const handleVerificationChange = async (newStatus: 'pending' | 'verified' | 'rejected') => {
    if (!driver) return;

    if (newStatus === 'rejected') {
      setRejectionType('driver');
      setShowRejectionDialog(true);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('drivers')
        .update({ verification_status: newStatus })
        .eq('driver_id', driver.driver_id);

      if (error) {
        toast.error('Failed to update verification status');
        console.error('Error updating verification status:', error);
      } else {
        toast.success(`Verification status updated to ${newStatus}`);
        onDriverUpdate();
        onOpenChange(false);
      }
    } catch (error) {
      toast.error('Failed to update verification status');
      console.error('Error updating verification status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentsVerificationChange = async (newStatus: 'pending' | 'verified' | 'rejected') => {
    if (!driver) return;

    if (newStatus === 'rejected') {
      setRejectionType('documents');
      setShowRejectionDialog(true);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('drivers')
        .update({ 
          documents_verification_status: newStatus,
          documents_rejection_reason: null
        })
        .eq('driver_id', driver.driver_id);

      if (error) {
        toast.error('Failed to update documents verification status');
        console.error('Error updating documents verification status:', error);
      } else {
        toast.success(`Documents verification status updated to ${newStatus}`);
        onDriverUpdate();
        onOpenChange(false);
      }
    } catch (error) {
      toast.error('Failed to update documents verification status');
      console.error('Error updating documents verification status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOnlineToggle = async () => {
    if (!driver) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('drivers')
        .update({ is_online: !driver.is_online })
        .eq('driver_id', driver.driver_id);

      if (error) {
        toast.error('Failed to update online status');
        console.error('Error updating online status:', error);
      } else {
        toast.success(`Online status ${driver.is_online ? 'disabled' : 'enabled'}`);
        onDriverUpdate();
        onOpenChange(false);
      }
    } catch (error) {
      toast.error('Failed to update online status');
      console.error('Error updating online status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectionConfirm = async () => {
    if (!driver || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setLoading(true);
    try {
      const updateData = rejectionType === 'documents' 
        ? { 
            documents_verification_status: 'rejected',
            documents_rejection_reason: rejectionReason.trim()
          }
        : { 
            verification_status: 'rejected'
          };

      const { error } = await supabase
        .from('drivers')
        .update(updateData)
        .eq('driver_id', driver.driver_id);

      if (error) {
        toast.error(`Failed to reject ${rejectionType}`);
        console.error(`Error rejecting ${rejectionType}:`, error);
      } else {
        toast.success(`${rejectionType === 'documents' ? 'Documents' : 'Driver'} rejected successfully`);
        onDriverUpdate();
        setShowRejectionDialog(false);
        setRejectionReason("");
        onOpenChange(false);
      }
    } catch (error) {
      toast.error(`Failed to reject ${rejectionType}`);
      console.error(`Error rejecting ${rejectionType}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectionCancel = () => {
    setShowRejectionDialog(false);
    setRejectionReason("");
  };

  if (!driver) return null;

  console.log('Driver data in modal:', driver);
  console.log('Vehicle data in modal:', driver.vehicle);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[60vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Car className="h-5 w-5" />
            <span>Driver Profile</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Driver Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Basic Information</span>
                <div className="flex items-center space-x-2">
                  {getOnlineStatus(driver.is_online, driver.is_available)}
                  {getVerificationBadge(driver.verification_status)}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Car className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Name</p>
                    <p className="text-sm text-muted-foreground">{driver.user?.name || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">{driver.user?.phone || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{driver.user?.email || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Address</p>
                    <p className="text-sm text-muted-foreground">{driver.address || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">License Number</p>
                    <p className="text-sm text-muted-foreground">{driver.license_number || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Joined</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(driver.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Car className="h-5 w-5" />
                  <span>Vehicle Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Car className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Vehicle Type</p>
                    <p className="text-sm text-muted-foreground">{driver.vehicle?.vehicle_type || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Car className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Model</p>
                    <p className="text-sm text-muted-foreground">{driver.vehicle?.model || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Year</p>
                    <p className="text-sm text-muted-foreground">{driver.vehicle?.year || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">License Plate</p>
                    <p className="text-sm text-muted-foreground">{driver.vehicle?.license_plate || 'N/A'}</p>
                  </div>
                  </div>
                </div>
              </CardContent>
            </Card>

          {/* Performance Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="h-5 w-5" />
                <span>Performance Statistics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Car className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium">Total Rides</p>
                    <p className="text-2xl font-bold">{driver.total_rides}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Star className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium">Average Rating</p>
                    <p className="text-2xl font-bold">
                      {driver.average_rating > 0 ? `${driver.average_rating.toFixed(1)} ⭐` : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Documents Verification</span>
                </span>
                {getVerificationBadge(driver.documents_verification_status)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">License Document</p>
                    {driver.license_file_path ? (
                      <div className="space-y-2">
                        <div className="bg-gray-100 rounded p-3">
                          <p className="text-xs text-muted-foreground mb-1">Document Number</p>
                          <p className="text-sm font-medium">{driver.license_document_number || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground mt-1">Expires: {driver.license_expiry_date ? new Date(driver.license_expiry_date).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(driver.license_file_path, '_blank')}
                          className="w-full"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View Document
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No license document uploaded</p>
                    )}
                  </div>

                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">Insurance Document</p>
                    {driver.insurance_file_path ? (
                      <div className="space-y-2">
                        <div className="bg-gray-100 rounded p-3">
                          <p className="text-xs text-muted-foreground mb-1">Document Number</p>
                          <p className="text-sm font-medium">{driver.insurance_document_number || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground mt-1">Expires: {driver.insurance_expiry_date ? new Date(driver.insurance_expiry_date).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(driver.insurance_file_path, '_blank')}
                          className="w-full"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View Document
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No insurance document uploaded</p>
                    )}
                  </div>

                  <div className="border rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">Registration Document</p>
                    {driver.rc_file_path ? (
                      <div className="space-y-2">
                        <div className="bg-gray-100 rounded p-3">
                          <p className="text-xs text-muted-foreground mb-1">RC Number</p>
                          <p className="text-sm font-medium">{driver.rc_number || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground mt-1">Expires: {driver.rc_expiry_date ? new Date(driver.rc_expiry_date).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(driver.rc_file_path, '_blank')}
                          className="w-full"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View Document
                        </Button>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No registration document uploaded</p>
                    )}
                  </div>
                </div>

                {/* Common Document Approval Actions */}
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium">Documents Verification</p>
                      <p className="text-sm text-muted-foreground">
                        {driver.documents_verification_status === 'pending' 
                          ? 'Review all documents and approve or reject'
                          : driver.documents_verification_status === 'verified'
                          ? 'Documents have been verified'
                          : 'Documents have been rejected'}
                      </p>
                      {driver.documents_verification_status === 'rejected' && driver.documents_rejection_reason && (
                        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                          <p className="text-sm font-medium text-red-800">Rejection Reason:</p>
                          <p className="text-sm text-red-700">{driver.documents_rejection_reason}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleDocumentsVerificationChange('verified')}
                      disabled={loading || driver.documents_verification_status === 'verified'}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Approve All
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDocumentsVerificationChange('rejected')}
                      disabled={loading || driver.documents_verification_status === 'rejected'}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Reject All
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Admin Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>Admin Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {driver.is_online ? (
                      <Wifi className="h-4 w-4 text-green-600" />
                    ) : (
                      <WifiOff className="h-4 w-4 text-muted-foreground" />
                    )}
                    <div>
                      <p className="text-sm font-medium">Online Status</p>
                      <p className="text-sm text-muted-foreground">
                        {driver.is_online ? 'Driver is currently online' : 'Driver is currently offline'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleOnlineToggle}
                    disabled={loading}
                  >
                    {driver.is_online ? 'Force Offline' : 'Force Online'}
                  </Button>
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-sm font-medium">Verify Driver</p>
                      <p className="text-sm text-muted-foreground">Approve driver verification</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleVerificationChange('verified')}
                    disabled={loading || driver.verification_status === 'verified'}
                  >
                    Verify
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <div>
                      <p className="text-sm font-medium">Reject Driver</p>
                      <p className="text-sm text-muted-foreground">Reject driver verification</p>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleVerificationChange('rejected')}
                    disabled={loading || driver.verification_status === 'rejected'}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>

      {/* Rejection Reason Dialog */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rejection Reason</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejection-reason">
                Please provide a reason for rejecting {rejectionType === 'documents' ? 'the documents' : 'the driver'}:
              </Label>
              <Input
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleRejectionCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectionConfirm}
              disabled={loading || !rejectionReason.trim()}
            >
              {loading ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
} 