export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          operationName?: string
          query?: string
          variables?: Json
          extensions?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      driver_documents: {
        Row: {
          created_at: string | null
          document_id: string
          document_type: string
          document_url: string
          driver_id: string | null
          updated_at: string | null
          verification_status: string | null
        }
        Insert: {
          created_at?: string | null
          document_id?: string
          document_type: string
          document_url: string
          driver_id?: string | null
          updated_at?: string | null
          verification_status?: string | null
        }
        Update: {
          created_at?: string | null
          document_id?: string
          document_type?: string
          document_url?: string
          driver_id?: string | null
          updated_at?: string | null
          verification_status?: string | null
        }
        Relationships: []
      }
      drivers: {
        Row: {
          address: string | null
          average_rating: number | null
          created_at: string | null
          current_location: unknown | null
          documents_rejection_reason: string | null
          documents_verification_date: string | null
          documents_verification_status: string | null
          documents_verified_by: string | null
          driver_id: string
          insurance_document_number: string | null
          insurance_expiry_date: string | null
          insurance_file_path: string | null
          is_available: boolean | null
          is_online: boolean | null
          license_document_number: string | null
          license_expiry_date: string | null
          license_file_path: string | null
          license_number: string | null
          rc_expiry_date: string | null
          rc_file_path: string | null
          rc_number: string | null
          total_rides: number | null
          updated_at: string | null
          user_id: string | null
          verification_status: string | null
        }
        Insert: {
          address?: string | null
          average_rating?: number | null
          created_at?: string | null
          current_location?: unknown | null
          documents_rejection_reason?: string | null
          documents_verification_date?: string | null
          documents_verification_status?: string | null
          documents_verified_by?: string | null
          driver_id?: string
          insurance_document_number?: string | null
          insurance_expiry_date?: string | null
          insurance_file_path?: string | null
          is_available?: boolean | null
          is_online?: boolean | null
          license_document_number?: string | null
          license_expiry_date?: string | null
          license_file_path?: string | null
          license_number?: string | null
          rc_expiry_date?: string | null
          rc_file_path?: string | null
          rc_number?: string | null
          total_rides?: number | null
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
        }
        Update: {
          address?: string | null
          average_rating?: number | null
          created_at?: string | null
          current_location?: unknown | null
          documents_rejection_reason?: string | null
          documents_verification_date?: string | null
          documents_verification_status?: string | null
          documents_verified_by?: string | null
          driver_id?: string
          insurance_document_number?: string | null
          insurance_expiry_date?: string | null
          insurance_file_path?: string | null
          is_available?: boolean | null
          is_online?: boolean | null
          license_document_number?: string | null
          license_expiry_date?: string | null
          license_file_path?: string | null
          license_number?: string | null
          rc_expiry_date?: string | null
          rc_file_path?: string | null
          rc_number?: string | null
          total_rides?: number | null
          updated_at?: string | null
          user_id?: string | null
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drivers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          payment_id: string
          payment_method: string
          ride_id: string | null
          status: string
          transaction_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          payment_id?: string
          payment_method: string
          ride_id?: string | null
          status: string
          transaction_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          payment_id?: string
          payment_method?: string
          ride_id?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["ride_id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      promotional_offers: {
        Row: {
          code: string
          created_at: string | null
          current_uses: number | null
          description: string | null
          discount_amount: number
          discount_type: string
          expiry_date: string
          is_active: boolean | null
          max_discount_amount: number | null
          max_uses: number | null
          min_fare_amount: number | null
          promo_id: string
          start_date: string
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          current_uses?: number | null
          description?: string | null
          discount_amount: number
          discount_type: string
          expiry_date: string
          is_active?: boolean | null
          max_discount_amount?: number | null
          max_uses?: number | null
          min_fare_amount?: number | null
          promo_id?: string
          start_date: string
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          current_uses?: number | null
          description?: string | null
          discount_amount?: number
          discount_type?: string
          expiry_date?: string
          is_active?: boolean | null
          max_discount_amount?: number | null
          max_uses?: number | null
          min_fare_amount?: number | null
          promo_id?: string
          start_date?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      ratings: {
        Row: {
          created_at: string | null
          from_user_id: string | null
          rating: number
          rating_id: string
          review: string | null
          ride_id: string | null
          to_user_id: string | null
        }
        Insert: {
          created_at?: string | null
          from_user_id?: string | null
          rating: number
          rating_id?: string
          review?: string | null
          ride_id?: string | null
          to_user_id?: string | null
        }
        Update: {
          created_at?: string | null
          from_user_id?: string | null
          rating?: number
          rating_id?: string
          review?: string | null
          ride_id?: string | null
          to_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ratings_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ratings_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["ride_id"]
          },
          {
            foreignKeyName: "ratings_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      refresh_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          is_revoked: boolean | null
          token: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          is_revoked?: boolean | null
          token: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          is_revoked?: boolean | null
          token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refresh_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      rides: {
        Row: {
          base_fare: number | null
          cancellation_reason: string | null
          created_at: string | null
          distance: number
          distance_fare: number | null
          driver_id: string | null
          dropoff_address: string | null
          dropoff_location: unknown
          dropoff_time: string | null
          duration: string | null
          early_end_otp: string | null
          early_end_otp_expires_at: string | null
          pickup_address: string | null
          pickup_location: unknown
          pickup_time: string | null
          promo_code_id: string | null
          request_time: string
          ride_id: string
          ride_otp: number | null
          ride_otp_expires_at: string | null
          status: string
          total_fare: number | null
          updated_at: string | null
          user_id: string | null
          vehicle_id: string | null
        }
        Insert: {
          base_fare?: number | null
          cancellation_reason?: string | null
          created_at?: string | null
          distance: number
          distance_fare?: number | null
          driver_id?: string | null
          dropoff_address?: string | null
          dropoff_location: unknown
          dropoff_time?: string | null
          duration?: string | null
          early_end_otp?: string | null
          early_end_otp_expires_at?: string | null
          pickup_address?: string | null
          pickup_location: unknown
          pickup_time?: string | null
          promo_code_id?: string | null
          request_time: string
          ride_id?: string
          ride_otp?: number | null
          ride_otp_expires_at?: string | null
          status: string
          total_fare?: number | null
          updated_at?: string | null
          user_id?: string | null
          vehicle_id?: string | null
        }
        Update: {
          base_fare?: number | null
          cancellation_reason?: string | null
          created_at?: string | null
          distance?: number
          distance_fare?: number | null
          driver_id?: string | null
          dropoff_address?: string | null
          dropoff_location?: unknown
          dropoff_time?: string | null
          duration?: string | null
          early_end_otp?: string | null
          early_end_otp_expires_at?: string | null
          pickup_address?: string | null
          pickup_location?: unknown
          pickup_time?: string | null
          promo_code_id?: string | null
          request_time?: string
          ride_id?: string
          ride_otp?: number | null
          ride_otp_expires_at?: string | null
          status?: string
          total_fare?: number | null
          updated_at?: string | null
          user_id?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rides_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["driver_id"]
          },
          {
            foreignKeyName: "rides_promo_code_id_fkey"
            columns: ["promo_code_id"]
            isOneToOne: false
            referencedRelation: "promotional_offers"
            referencedColumns: ["promo_id"]
          },
          {
            foreignKeyName: "rides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "rides_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["vehicle_id"]
          },
        ]
      }
      service_areas: {
        Row: {
          area_id: string
          base_fare: number
          boundary_points: unknown
          city: string
          country: string
          created_at: string | null
          minimum_fare: number
          name: string
          per_mile_rate: number
          state: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          area_id?: string
          base_fare: number
          boundary_points: unknown
          city: string
          country: string
          created_at?: string | null
          minimum_fare: number
          name: string
          per_mile_rate: number
          state: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          area_id?: string
          base_fare?: number
          boundary_points?: unknown
          city?: string
          country?: string
          created_at?: string | null
          minimum_fare?: number
          name?: string
          per_mile_rate?: number
          state?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          created_at: string | null
          description: string
          driver_id: string | null
          priority: string | null
          ride_id: string | null
          status: string | null
          subject: string
          ticket_id: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          category: string
          created_at?: string | null
          description: string
          driver_id?: string | null
          priority?: string | null
          ride_id?: string | null
          status?: string | null
          subject: string
          ticket_id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string
          created_at?: string | null
          description?: string
          driver_id?: string | null
          priority?: string | null
          ride_id?: string | null
          status?: string | null
          subject?: string
          ticket_id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["driver_id"]
          },
          {
            foreignKeyName: "support_tickets_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["ride_id"]
          },
          {
            foreignKeyName: "support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ticket_messages: {
        Row: {
          attachments: string[] | null
          created_at: string | null
          message: string
          message_id: string
          sender_id: string
          sender_type: string
          ticket_id: string | null
        }
        Insert: {
          attachments?: string[] | null
          created_at?: string | null
          message: string
          message_id?: string
          sender_id: string
          sender_type: string
          ticket_id?: string | null
        }
        Update: {
          attachments?: string[] | null
          created_at?: string | null
          message?: string
          message_id?: string
          sender_id?: string
          sender_type?: string
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string | null
          email: string | null
          name: string | null
          phone: string
          profile_picture: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          name?: string | null
          phone: string
          profile_picture?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string | null
          email?: string | null
          name?: string | null
          phone?: string
          profile_picture?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      vehicle_type_fares: {
        Row: {
          base_fare: number
          created_at: string | null
          fare_id: string
          minimum_fare: number
          per_km_rate: number
          updated_at: string | null
          vehicle_type: string
        }
        Insert: {
          base_fare: number
          created_at?: string | null
          fare_id?: string
          minimum_fare: number
          per_km_rate: number
          updated_at?: string | null
          vehicle_type: string
        }
        Update: {
          base_fare?: number
          created_at?: string | null
          fare_id?: string
          minimum_fare?: number
          per_km_rate?: number
          updated_at?: string | null
          vehicle_type?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          created_at: string | null
          driver_id: string | null
          license_plate: string
          make: string
          model: string
          updated_at: string | null
          vehicle_id: string
          vehicle_type: string | null
          year: number
        }
        Insert: {
          created_at?: string | null
          driver_id?: string | null
          license_plate: string
          make: string
          model: string
          updated_at?: string | null
          vehicle_id?: string
          vehicle_type?: string | null
          year: number
        }
        Update: {
          created_at?: string | null
          driver_id?: string | null
          license_plate?: string
          make?: string
          model?: string
          updated_at?: string | null
          vehicle_id?: string
          vehicle_type?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["driver_id"]
          },
        ]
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
