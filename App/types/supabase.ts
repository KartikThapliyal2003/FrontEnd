export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      rides: {
        Row: {
          ride_id: string;
          user_id: string | null;
          driver_id: string | null;
          vehicle_id: string | null;
          pickup_location: string;
          dropoff_location: string;
          request_time: string;
          pickup_time: string | null;
          dropoff_time: string | null;
          status:
            | "requested"
            | "accepted"
            | "in_progress"
            | "completed"
            | "cancelled";
          cancellation_reason: string | null;
          base_fare: number | null;
          distance_fare: number | null;
          total_fare: number | null;
          distance: number;
          promo_code_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          ride_id?: string;
          user_id?: string | null;
          driver_id?: string | null;
          vehicle_id?: string | null;
          pickup_location: string;
          dropoff_location: string;
          request_time: string;
          pickup_time?: string | null;
          dropoff_time?: string | null;
          status:
            | "requested"
            | "accepted"
            | "in_progress"
            | "completed"
            | "cancelled";
          cancellation_reason?: string | null;
          base_fare?: number | null;
          distance_fare?: number | null;
          total_fare?: number | null;
          distance: number;
          promo_code_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          ride_id?: string;
          user_id?: string | null;
          driver_id?: string | null;
          vehicle_id?: string | null;
          pickup_location?: string;
          dropoff_location?: string;
          request_time?: string;
          pickup_time?: string | null;
          dropoff_time?: string | null;
          status?:
            | "requested"
            | "accepted"
            | "in_progress"
            | "completed"
            | "cancelled";
          cancellation_reason?: string | null;
          base_fare?: number | null;
          distance_fare?: number | null;
          total_fare?: number | null;
          distance?: number;
          promo_code_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      drivers: {
        Row: {
          driver_id: string;
          user_id: string;
          address: string | null;
          license_number: string | null;
          verification_status: "pending" | "verified" | "rejected";
          current_location: { latitude: number; longitude: number } | null;
          is_available: boolean;
          total_rides: number;
          average_rating: number;
          created_at: string;
          updated_at: string;
          users?: {
            user_id: string;
            name: string | null;
            phone: string;
            profile_picture: string | null;
          };
          vehicles?: {
            vehicle_id: string;
            make: string;
            model: string;
            year: number;
            license_plate: string;
            vehicle_type:
              | "bike_lite"
              | "bike"
              | "auto"
              | "cab_economy"
              | "cab_premium"
              | "cab_xl";
          }[];
        };
        Insert: {
          driver_id?: string;
          user_id: string;
          address?: string | null;
          license_number?: string | null;
          verification_status?: "pending" | "verified" | "rejected";
          current_location?: { latitude: number; longitude: number } | null;
          is_available?: boolean;
          total_rides?: number;
          average_rating?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          driver_id?: string;
          user_id?: string;
          address?: string | null;
          license_number?: string | null;
          verification_status?: "pending" | "verified" | "rejected";
          current_location?: { latitude: number; longitude: number } | null;
          is_available?: boolean;
          total_rides?: number;
          average_rating?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
