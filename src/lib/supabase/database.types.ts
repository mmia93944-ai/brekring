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
      matches: {
        Row: {
          id: string
          event_id: string
          match_order: number
          red_full_name: string
          red_club: string
          red_age: number | null
          red_weight_kg: number | null
          red_fights_total: number | null
          red_wins_total: number | null
          red_application_id: string | null
          blue_full_name: string
          blue_club: string
          blue_age: number | null
          blue_weight_kg: number | null
          blue_fights_total: number | null
          blue_wins_total: number | null
          blue_application_id: string | null
          result: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          event_id: string
          match_order?: number
          red_full_name: string
          red_club: string
          red_age?: number | null
          red_weight_kg?: number | null
          red_fights_total?: number | null
          red_wins_total?: number | null
          red_application_id?: string | null
          blue_full_name: string
          blue_club: string
          blue_age?: number | null
          blue_weight_kg?: number | null
          blue_fights_total?: number | null
          blue_wins_total?: number | null
          blue_application_id?: string | null
          result?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          event_id?: string
          match_order?: number
          red_full_name?: string
          red_club?: string
          red_age?: number | null
          red_weight_kg?: number | null
          red_fights_total?: number | null
          red_wins_total?: number | null
          red_application_id?: string | null
          blue_full_name?: string
          blue_club?: string
          blue_age?: number | null
          blue_weight_kg?: number | null
          blue_fights_total?: number | null
          blue_wins_total?: number | null
          blue_application_id?: string | null
          result?: string | null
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