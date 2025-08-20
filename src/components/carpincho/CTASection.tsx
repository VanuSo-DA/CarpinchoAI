import Link from 'next/link'

export function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-r from-amber-600 to-orange-600">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-8 animate-bounce">
          <div className="inline-block w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-4xl">🦫</span>
          </div>
        </div>

        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
          Tu Carpincho te Está Esperando
        </h2>
        
        <p className="text-xl text-amber-100 mb-8 max-w-2xl mx-auto">
          Únete a miles de creadores que ya están conquistando las redes sociales 
          con el carisma único del carpincho más viral de internet.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <Link
            href="/auth/signup"
            className="bg-white text-amber-600 text-lg px-10 py-4 rounded-full font-bold hover:bg-amber-50 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            🚀 Crear Cuenta Gratis
          </Link>
          <button className="text-white text-lg px-10 py-4 border-2 border-white/30 rounded-full hover:bg-white/10 transition-all duration-300">
            🎬 Ver Ejemplos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <div className="text-center">
            <div className="text-3xl mb-2">⚡</div>
            <div className="text-white font-semibold">Setup en 30 segundos</div>
            <div className="text-amber-200 text-sm">Sin instalaciones</div>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-2">🎁</div>
            <div className="text-white font-semibold">3 videos gratis</div>
            <div className="text-amber-200 text-sm">Sin tarjeta de crédito</div>
          </div>
          <div className="text-center">
            <div className="text-3xl mb-2">❤️</div>
            <div className="text-white font-semibold">Soporte 24/7</div>
            <div className="text-amber-200 text-sm">Siempre disponible</div>
          </div>
        </div>

        <div className="mt-12 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
          <p className="text-amber-100 text-sm">
            💡 <strong>Tip Pro:</strong> Los videos del carpincho bailando generan 5x más engagement. 
            ¡Pruébalo en tu primer video!
          </p>
        </div>
      </div>
    </section>
  )
}