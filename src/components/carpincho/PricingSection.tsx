import { PRICING_PLANS } from '@/lib/constants'

export function PricingSection() {
  const plans = [
    {
      ...PRICING_PLANS.free,
      popular: false,
      color: "border-amber-200 bg-white"
    },
    {
      ...PRICING_PLANS.pro,
      popular: true,
      color: "border-orange-300 bg-gradient-to-br from-amber-50 to-orange-50 ring-2 ring-orange-300"
    },
    {
      ...PRICING_PLANS.business,
      popular: false,
      color: "border-amber-200 bg-white"
    }
  ]

  return (
    <section id="pricing" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-amber-900 mb-4">
            Planes para Cada Creador
          </h2>
          <p className="text-xl text-amber-700 max-w-2xl mx-auto">
            Desde hobbyistas hasta empresas, tenemos el plan perfecto para ti
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div 
              key={index}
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
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 hover:scale-105' 
                    : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                }`}
              >
                {plan.price === 0 ? 'Comenzar Gratis' : 'Elegir Plan'}
              </button>

              {plan.price > 0 && (
                <p className="text-center text-xs text-amber-600 mt-4">
                  Cancela en cualquier momento
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-amber-100 to-orange-100 p-8 rounded-2xl max-w-4xl mx-auto border border-amber-200">
            <h3 className="text-2xl font-bold text-amber-900 mb-4">¿Necesitas algo más grande?</h3>
            <p className="text-amber-700 mb-6">
              Nuestro plan Enterprise incluye white-label, modelos custom del carpincho, 
              soporte dedicado y mucho más.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all">
                Contactar Ventas
              </button>
              <button className="border-2 border-amber-300 text-amber-700 px-8 py-3 rounded-lg hover:bg-amber-50 transition-all">
                Ver Demo Enterprise
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-amber-600 text-sm">
            🔒 Pagos seguros procesados por Stripe • 💳 Todas las tarjetas aceptadas • 🌍 Facturación global
          </p>
        </div>
      </div>
    </section>
  )
}