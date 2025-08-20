'use client'

import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { PRICING_PLANS } from '@/lib/constants'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleSubscribe = async (plan: string) => {
    setLoading(plan)
    setError('')

    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan }),
      })

      const { sessionId, error: sessionError } = await response.json()

      if (sessionError) {
        setError(sessionError)
        return
      }

      const stripe = await stripePromise
      if (!stripe) {
        setError('Error cargando Stripe')
        return
      }

      const { error: redirectError } = await stripe.redirectToCheckout({
        sessionId,
      })

      if (redirectError) {
        setError(redirectError.message || 'Error en el checkout')
      }
    } catch (error) {
      setError('Error inesperado. Intenta de nuevo.')
    } finally {
      setLoading(null)
    }
  }

  const plans = [
    {
      ...PRICING_PLANS.free,
      id: 'free',
      popular: false,
      color: "border-amber-200 bg-white"
    },
    {
      ...PRICING_PLANS.pro,
      id: 'pro',
      popular: true,
      color: "border-orange-300 bg-gradient-to-br from-amber-50 to-orange-50 ring-2 ring-orange-300"
    },
    {
      ...PRICING_PLANS.business,
      id: 'business',
      popular: false,
      color: "border-amber-200 bg-white"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <a href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">🦫</span>
              </div>
              <span className="text-xl font-bold text-amber-900">CarpinchoAI</span>
            </a>

            <div className="flex items-center space-x-4">
              <a href="/auth/login" className="text-amber-700 hover:text-amber-900 transition-colors">
                Iniciar Sesión
              </a>
              <a
                href="/auth/signup"
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all"
              >
                Comenzar Gratis
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-amber-900 mb-6">
            Elige tu Plan Perfecto
          </h1>
          <p className="text-xl text-amber-700 max-w-2xl mx-auto">
            Desde hobbyistas hasta empresas, tenemos el plan ideal para llevar tu contenido al siguiente nivel
          </p>
        </div>

        {error && (
          <div className="max-w-md mx-auto mb-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              className={`relative p-8 rounded-2xl ${plan.color} hover:shadow-xl transition-all duration-300`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-full text-sm font-bold">
                    🔥 Más Popular
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-amber-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-amber-900">${plan.price}</span>
                  {plan.price > 0 && <span className="text-amber-600 ml-1">/mes</span>}
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-amber-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => plan.id !== 'free' ? handleSubscribe(plan.id) : window.location.href = '/auth/signup'}
                disabled={loading === plan.id}
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 hover:scale-105' 
                    : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                }`}
              >
                {loading === plan.id 
                  ? '⏳ Procesando...' 
                  : plan.price === 0 
                    ? 'Comenzar Gratis' 
                    : 'Elegir Plan'
                }
              </button>

              {plan.price > 0 && (
                <p className="text-center text-xs text-amber-600 mt-4">
                  Cancela en cualquier momento
                </p>
              )}
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-amber-900 text-center mb-12">
            Preguntas Frecuentes
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200">
              <h3 className="font-bold text-amber-900 mb-2">¿Puedo cambiar de plan en cualquier momento?</h3>
              <p className="text-amber-700 text-sm">
                Sí, puedes actualizar o degradar tu plan cuando quieras. Los cambios se aplican inmediatamente.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200">
              <h3 className="font-bold text-amber-900 mb-2">¿Qué métodos de pago aceptan?</h3>
              <p className="text-amber-700 text-sm">
                Aceptamos todas las tarjetas principales (Visa, Mastercard, American Express) procesadas por Stripe.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200">
              <h3 className="font-bold text-amber-900 mb-2">¿Hay periodo de prueba?</h3>
              <p className="text-amber-700 text-sm">
                El plan gratuito te permite probar 3 videos al mes. No necesitas tarjeta de crédito para empezar.
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200">
              <h3 className="font-bold text-amber-900 mb-2">¿Ofrecen reembolsos?</h3>
              <p className="text-amber-700 text-sm">
                Ofrecemos reembolso completo dentro de los primeros 7 días si no estás satisfecho.
              </p>
            </div>
          </div>
        </div>

        {/* Contact for Enterprise */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-amber-100 to-orange-100 p-8 rounded-2xl max-w-4xl mx-auto border border-amber-200">
            <h3 className="text-2xl font-bold text-amber-900 mb-4">¿Necesitas algo más personalizado?</h3>
            <p className="text-amber-700 mb-6">
              Nuestro plan Enterprise incluye white-label, modelos custom del carpincho, 
              soporte dedicado y integración personalizada.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => handleSubscribe('enterprise')}
                disabled={loading === 'enterprise'}
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all disabled:opacity-50"
              >
                {loading === 'enterprise' ? '⏳ Procesando...' : 'Contactar Ventas'}
              </button>
              <a
                href="mailto:sales@carpinchoai.com"
                className="border-2 border-amber-300 text-amber-700 px-8 py-3 rounded-lg hover:bg-amber-50 transition-all"
              >
                Enviar Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}