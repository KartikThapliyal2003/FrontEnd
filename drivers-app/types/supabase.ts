export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type VehicleType = 'bike_lite' | 'bike' | 'auto' | 'cab_economy' | 'cab_premium' | 'cab_xl'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          user_id: string
          name: string | null
          email: string | null
          phone: string
          profile_picture: string | null
          status: 'active' | 'inactive' | 'suspended'
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id?: string
          name?: string | null
          email?: string | null
          phone: string
          profile_picture?: string | null
          status?: 'active' | 'inactive' | 'suspended'
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          name?: string | null
          email?: string | null
          phone?: string
          profile_picture?: string | null
          status?: 'active' | 'inactive' | 'suspended'
          created_at?: string
          updated_at?: string
        }
      }
      drivers: {
        Row: {
          driver_id: string
          user_id: string | null
          address: string | null
          license_number: string | null
          verification_status: 'pending' | 'verified' | 'rejected'
          current_location: string | null
          is_online: boolean
          is_available: boolean
          total_rides: number
          average_rating: number
          license_document_number: string | null
          license_file_path: string | null
          license_expiry_date: string | null
          insurance_document_number: string | null
          insurance_file_path: string | null
          insurance_expiry_date: string | null
          rc_number: string | null
          rc_file_path: string | null
          rc_expiry_date: string | null
          documents_verification_status: 'pending' | 'verified' | 'rejected'
          documents_verified_by: string | null
          documents_verification_date: string | null
          documents_rejection_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          driver_id?: string
          user_id?: string | null
          address?: string | null
          license_number?: string | null
          verification_status?: 'pending' | 'verified' | 'rejected'
          current_location?: string | null
          is_online?: boolean
          is_available?: boolean
          total_rides?: number
          average_rating?: number
          license_document_number?: string | null
          license_file_path?: string | null
          license_expiry_date?: string | null
          insurance_document_number?: string | null
          insurance_file_path?: string | null
          insurance_expiry_date?: string | null
          rc_number?: string | null
          rc_file_path?: string | null
          rc_expiry_date?: string | null
          documents_verification_status?: 'pending' | 'verified' | 'rejected'
          documents_verified_by?: string | null
          documents_verification_date?: string | null
          documents_rejection_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          driver_id?: string
          user_id?: string | null
          address?: string | null
          license_number?: string | null
          verification_status?: 'pending' | 'verified' | 'rejected'
          current_location?: string | null
          is_online?: boolean
          is_available?: boolean
          total_rides?: number
          average_rating?: number
          license_document_number?: string | null
          license_file_path?: string | null
          license_expiry_date?: string | null
          insurance_document_number?: string | null
          insurance_file_path?: string | null
          insurance_expiry_date?: string | null
          rc_number?: string | null
          rc_file_path?: string | null
          rc_expiry_date?: string | null
          documents_verification_status?: 'pending' | 'verified' | 'rejected'
          documents_verified_by?: string | null
          documents_verification_date?: string | null
          documents_rejection_reason?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      vehicles: {
        Row: {
          vehicle_id: string
          driver_id: string | null
          make: string
          model: string
          year: number
          license_plate: string
          vehicle_type: VehicleType | null
          created_at: string
          updated_at: string
        }
        Insert: {
          vehicle_id?: string
          driver_id?: string | null
          make: string
          model: string
          year: number
          license_plate: string
          vehicle_type?: VehicleType | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          vehicle_id?: string
          driver_id?: string | null
          make?: string
          model?: string
          year?: number
          license_plate?: string
          vehicle_type?: VehicleType | null
          created_at?: string
          updated_at?: string
        }
      }
      promotional_offers: {
        Row: {
          promo_id: string
          code: string
          description: string | null
          discount_type: 'percentage' | 'fixed'
          discount_amount: number
          min_fare_amount: number | null
          max_discount_amount: number | null
          start_date: string
          expiry_date: string
          is_active: boolean
          max_uses: number | null
          current_uses: number
          created_at: string
          updated_at: string
        }
        Insert: {
          promo_id?: string
          code: string
          description?: string | null
          discount_type: 'percentage' | 'fixed'
          discount_amount: number
          min_fare_amount?: number | null
          max_discount_amount?: number | null
          start_date: string
          expiry_date: string
          is_active?: boolean
          max_uses?: number | null
          current_uses?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          promo_id?: string
          code?: string
          description?: string | null
          discount_type?: 'percentage' | 'fixed'
          discount_amount?: number
          min_fare_amount?: number | null
          max_discount_amount?: number | null
          start_date?: string
          expiry_date?: string
          is_active?: boolean
          max_uses?: number | null
          current_uses?: number
          created_at?: string
          updated_at?: string
        }
        }
      vehicle_type_fares: {
        Row: {
          fare_id: string
          vehicle_type: VehicleType
          base_fare: number
          per_km_rate: number
          minimum_fare: number
          created_at: string
          updated_at: string
        }
        Insert: {
          fare_id?: string
          vehicle_type: VehicleType
          base_fare: number
          per_km_rate: number
          minimum_fare: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          fare_id?: string
          vehicle_type?: VehicleType
          base_fare?: number
          per_km_rate?: number
          minimum_fare?: number
          created_at?: string
          updated_at?: string
        }
      }
      service_areas: {
        Row: {
          area_id: string
          name: string
          city: string
          state: string
          country: string
          boundary_points: string
          base_fare: number
          per_mile_rate: number
          minimum_fare: number
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: {
          area_id?: string
          name: string
          city: string
          state: string
          country: string
          boundary_points: string
          base_fare: number
          per_mile_rate: number
          minimum_fare: number
          status?: 'active' | 'inactive'
          created_at?: string
          updated_at?: string
        }
        Update: {
          area_id?: string
          name?: string
          city?: string
          state?: string
          country?: string
          boundary_points?: string
          base_fare?: number
          per_mile_rate?: number
          minimum_fare?: number
          status?: 'active' | 'inactive'
          created_at?: string
          updated_at?: string
        }
      }
      rides: {
        Row: {
          ride_id: string
          user_id: string | null
          driver_id: string | null
          vehicle_id: string | null
          pickup_location: string
          dropoff_location: string
          request_time: string
          pickup_time: string | null
          dropoff_time: string | null
          status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
          cancellation_reason: string | null
          base_fare: number | null
          distance_fare: number | null
          total_fare: number | null
          distance: number
          pickup_address: string
          dropoff_address: string
          promo_code_id: string | null
          ride_otp: string | null
          ride_otp_expires_at: string | null
          early_end_otp: string | null
          early_end_otp_expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          ride_id?: string
          user_id?: string | null
          driver_id?: string | null
          vehicle_id?: string | null
          pickup_location: string
          dropoff_location: string
          request_time: string
          pickup_time?: string | null
          dropoff_time?: string | null
          status: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
          cancellation_reason?: string | null
          base_fare?: number | null
          distance_fare?: number | null
          total_fare?: number | null
          distance: number
          pickup_address: string
          dropoff_address: string
          promo_code_id?: string | null
          ride_otp?: string | null
          ride_otp_expires_at?: string | null
          early_end_otp?: string | null
          early_end_otp_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          ride_id?: string
          user_id?: string | null
          driver_id?: string | null
          vehicle_id?: string | null
          pickup_location?: string
          dropoff_location?: string
          request_time?: string
          pickup_time?: string | null
          dropoff_time?: string | null
          status?: 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
          cancellation_reason?: string | null
          base_fare?: number | null
          distance_fare?: number | null
          total_fare?: number | null
          distance?: number
          pickup_address?: string
          dropoff_address?: string
          promo_code_id?: string | null
          ride_otp?: string | null
          ride_otp_expires_at?: string | null
          early_end_otp?: string | null
          early_end_otp_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          payment_id: string
          ride_id: string | null
          user_id: string | null
          amount: number
          payment_method: string
          transaction_id: string | null
          status: 'pending' | 'completed' | 'failed' | 'refunded'
          created_at: string
          updated_at: string
        }
        Insert: {
          payment_id?: string
          ride_id?: string | null
          user_id?: string | null
          amount: number
          payment_method: string
          transaction_id?: string | null
          status: 'pending' | 'completed' | 'failed' | 'refunded'
          created_at?: string
          updated_at?: string
        }
        Update: {
          payment_id?: string
          ride_id?: string | null
          user_id?: string | null
          amount?: number
          payment_method?: string
          transaction_id?: string | null
          status?: 'pending' | 'completed' | 'failed' | 'refunded'
          created_at?: string
          updated_at?: string
        }
      }
      ratings: {
        Row: {
          rating_id: string
          ride_id: string | null
          from_user_id: string | null
          to_user_id: string | null
          rating: number
          review: string | null
          created_at: string
        }
        Insert: {
          rating_id?: string
          ride_id?: string | null
          from_user_id?: string | null
          to_user_id?: string | null
          rating: number
          review?: string | null
          created_at?: string
        }
        Update: {
          rating_id?: string
          ride_id?: string | null
          from_user_id?: string | null
          to_user_id?: string | null
          rating?: number
          review?: string | null
          created_at?: string
        }
      }
      support_tickets: {
        Row: {
          ticket_id: string
          user_id: string | null
          driver_id: string | null
          ride_id: string | null
          subject: string
          description: string
          category: string
          priority: 'low' | 'medium' | 'high'
          status: 'new' | 'in_progress' | 'resolved' | 'closed'
          assigned_to: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          ticket_id?: string
          user_id?: string | null
          driver_id?: string | null
          ride_id?: string | null
          subject: string
          description: string
          category: string
          priority?: 'low' | 'medium' | 'high'
          status?: 'new' | 'in_progress' | 'resolved' | 'closed'
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          ticket_id?: string
          user_id?: string | null
          driver_id?: string | null
          ride_id?: string | null
          subject?: string
          description?: string
          category?: string
          priority?: 'low' | 'medium' | 'high'
          status?: 'new' | 'in_progress' | 'resolved' | 'closed'
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      ticket_messages: {
        Row: {
          message_id: string
          ticket_id: string | null
          sender_type: 'user' | 'driver' | 'support_agent'
          sender_id: string
          message: string
          attachments: string[] | null
          created_at: string
        }
        Insert: {
          message_id?: string
          ticket_id?: string | null
          sender_type: 'user' | 'driver' | 'support_agent'
          sender_id: string
          message: string
          attachments?: string[] | null
          created_at?: string
        }
        Update: {
          message_id?: string
          ticket_id?: string | null
          sender_type?: 'user' | 'driver' | 'support_agent'
          sender_id?: string
          message?: string
          attachments?: string[] | null
          created_at?: string
        }
      }
      refresh_tokens: {
        Row: {
          id: string
          user_id: string | null
          token: string
          expires_at: string
          created_at: string
          updated_at: string
          is_revoked: boolean
        }
        Insert: {
          id?: string
          user_id?: string | null
          token: string
          expires_at: string
          created_at?: string
          updated_at?: string
          is_revoked?: boolean
        }
        Update: {
          id?: string
          user_id?: string | null
          token?: string
          expires_at?: string
          created_at?: string
          updated_at?: string
          is_revoked?: boolean
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
