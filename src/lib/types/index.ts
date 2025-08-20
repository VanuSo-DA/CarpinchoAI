export type CharacterGender = 'masculine' | 'feminine' | 'neutral'

export type VideoStatus = 'generating' | 'completed' | 'failed'

export type SubscriptionTier = 'free' | 'pro' | 'business' | 'enterprise'

export interface User {
  id: string
  email: string
  subscription_tier: SubscriptionTier
  videos_used_this_month: number
  stripe_customer_id?: string
  created_at: string
  updated_at: string
}

export interface Video {
  id: string
  user_id: string
  title: string
  status: VideoStatus
  video_url?: string
  character_gender: CharacterGender
  activity: string
  scenario: string
  created_at: string
  processing_started_at?: string
  processing_completed_at?: string
}

export interface Scenario {
  id: string
  name: string
  description: string
  thumbnail_url: string
  category: string
  is_premium: boolean
  created_by?: string
  created_at: string
}

export interface Activity {
  id: string
  name: string
  description: string
  category: string
  is_premium: boolean
  created_at: string
}

export interface VideoGenerationRequest {
  title: string
  character_gender: CharacterGender
  activity_id: string
  scenario_id: string
  custom_scenario?: string
}

export interface SubscriptionLimits {
  videos_per_month: number
  max_duration: number
  quality: 'HD' | 'FHD' | '4K'
  has_watermark: boolean
  api_access: boolean
}

export const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  free: {
    videos_per_month: 3,
    max_duration: 15,
    quality: 'HD',
    has_watermark: true,
    api_access: false,
  },
  pro: {
    videos_per_month: 50,
    max_duration: 15,
    quality: 'FHD',
    has_watermark: false,
    api_access: false,
  },
  business: {
    videos_per_month: 200,
    max_duration: 30,
    quality: '4K',
    has_watermark: false,
    api_access: true,
  },
  enterprise: {
    videos_per_month: -1, // unlimited
    max_duration: 30,
    quality: '4K',
    has_watermark: false,
    api_access: true,
  },
}