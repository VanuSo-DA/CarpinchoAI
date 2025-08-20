import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createSupabaseServerClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        
        if (session.mode === 'subscription') {
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          )
          
          await updateUserSubscription(supabase, session, subscription)
        }
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        
        if (invoice.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            invoice.subscription as string
          )
          
          // Reset monthly video count on successful payment
          await resetMonthlyVideoCount(supabase, subscription)
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await updateSubscriptionStatus(supabase, subscription)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await cancelSubscription(supabase, subscription)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function updateUserSubscription(
  supabase: any,
  session: Stripe.Checkout.Session,
  subscription: Stripe.Subscription
) {
  const userId = session.metadata?.user_id
  const plan = session.metadata?.plan

  if (!userId || !plan) {
    throw new Error('Missing user_id or plan in session metadata')
  }

  await supabase
    .from('users')
    .update({
      subscription_tier: plan,
      videos_used_this_month: 0, // Reset count on new subscription
      stripe_customer_id: session.customer,
    })
    .eq('id', userId)
}

async function resetMonthlyVideoCount(
  supabase: any,
  subscription: Stripe.Subscription
) {
  const userId = subscription.metadata?.user_id

  if (!userId) {
    throw new Error('Missing user_id in subscription metadata')
  }

  await supabase
    .from('users')
    .update({ videos_used_this_month: 0 })
    .eq('id', userId)
}

async function updateSubscriptionStatus(
  supabase: any,
  subscription: Stripe.Subscription
) {
  const userId = subscription.metadata?.user_id
  const plan = subscription.metadata?.plan

  if (!userId) {
    throw new Error('Missing user_id in subscription metadata')
  }

  // Update subscription status based on Stripe subscription status
  if (subscription.status === 'active') {
    await supabase
      .from('users')
      .update({
        subscription_tier: plan || 'pro',
      })
      .eq('id', userId)
  } else if (['canceled', 'unpaid', 'past_due'].includes(subscription.status)) {
    await supabase
      .from('users')
      .update({
        subscription_tier: 'free',
      })
      .eq('id', userId)
  }
}

async function cancelSubscription(
  supabase: any,
  subscription: Stripe.Subscription
) {
  const userId = subscription.metadata?.user_id

  if (!userId) {
    throw new Error('Missing user_id in subscription metadata')
  }

  await supabase
    .from('users')
    .update({
      subscription_tier: 'free',
      videos_used_this_month: 0,
    })
    .eq('id', userId)
}