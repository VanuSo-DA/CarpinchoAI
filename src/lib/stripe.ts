import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
})

export const STRIPE_PRICE_IDS = {
  pro: process.env.STRIPE_PRO_PRICE_ID || 'price_pro_monthly',
  business: process.env.STRIPE_BUSINESS_PRICE_ID || 'price_business_monthly',
  enterprise: process.env.STRIPE_ENTERPRISE_PRICE_ID || 'price_enterprise_monthly',
} as const

export const STRIPE_PRODUCT_IDS = {
  pro: process.env.STRIPE_PRO_PRODUCT_ID || 'prod_pro',
  business: process.env.STRIPE_BUSINESS_PRODUCT_ID || 'prod_business', 
  enterprise: process.env.STRIPE_ENTERPRISE_PRODUCT_ID || 'prod_enterprise',
} as const