export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      registration_applications: {
        Row: {
          id: string
          event_id: string
          contact_channel: string
          contact: string
          full_name: string
          age: number
          club: string
          trainer_name: string | null
          experience_years: number
          experience_months: number
          fights_total: number
          wins_total: number
          weight_kg: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          event_id: string
          contact_channel: string
          contact: string
          full_name: string
          age: number
          club: string
          trainer_name?: string | null
          experience_years?: number
          experience_months?: number
          fights_total?: number
          wins_total?: number
          weight_kg: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          contact_channel?: string
          contact?: string
          full_name?: string
          age?: number
          club?: string
          trainer_name?: string | null
          experience_years?: number
          experience_months?: number
          fights_total?: number
          wins_total?: number
          weight_kg?: number
          created_at?: string
          updated_at?: string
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
  }
}