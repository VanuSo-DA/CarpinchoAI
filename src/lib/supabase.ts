import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          updated_at: string
          subscription_tier: 'free' | 'pro' | 'business' | 'enterprise'
          videos_used_this_month: number
          stripe_customer_id?: string
        }
        Insert: {
          id: string
          email: string
          subscription_tier?: 'free' | 'pro' | 'business' | 'enterprise'
          videos_used_this_month?: number
          stripe_customer_id?: string
        }
        Update: {
          subscription_tier?: 'free' | 'pro' | 'business' | 'enterprise'
          videos_used_this_month?: number
          stripe_customer_id?: string
        }
      }
      videos: {
        Row: {
          id: string
          user_id: string
          title: string
          status: 'generating' | 'completed' | 'failed'
          video_url?: string
          character_gender: 'masculine' | 'feminine' | 'neutral'
          activity: string
          scenario: string
          created_at: string
          processing_started_at?: string
          processing_completed_at?: string
        }
        Insert: {
          user_id: string
          title: string
          character_gender: 'masculine' | 'feminine' | 'neutral'
          activity: string
          scenario: string
          status?: 'generating' | 'completed' | 'failed'
        }
        Update: {
          status?: 'generating' | 'completed' | 'failed'
          video_url?: string
          processing_started_at?: string
          processing_completed_at?: string
        }
      }
      scenarios: {
        Row: {
          id: string
          name: string
          description: string
          thumbnail_url: string
          category: string
          is_premium: boolean
          created_by?: string
          created_at: string
        }
      }
      activities: {
        Row: {
          id: string
          name: string
          description: string
          category: string
          is_premium: boolean
          created_at: string
        }
      }
    }
  }
}