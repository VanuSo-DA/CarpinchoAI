'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

export function HeroSection() {
  const [videoCount, setVideoCount] = useState(1247)

  useEffect(() => {
    const interval = setInterval(() => {
      setVideoCount(prev => prev + Math.floor(Math.random() * 3))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative pt-20 pb-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mb-8 animate-bounce">
            <div className="inline-block w-24 h-24 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center shadow-2xl">
              <span className="text-4xl">🦫</span>
            </div>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-amber-900 mb-6 leading-tight">
            Crea Videos del{' '}
            <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
              Carpincho
            </span>{' '}
            más Carismático
          </h1>

          <p className="text-xl md:text-2xl text-amber-700 mb-8 max-w-3xl mx-auto leading-relaxed">
            Genera videos personalizados de 15 segundos con IA. Tu carpincho favorito protagonizando cualquier 
            aventura que imagines, manteniendo su personalidad única y encantadora.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link
              href="/create"
              className="bg-gradient-to-r from-amber-600 to-orange-600 text-white text-lg px-8 py-4 rounded-full hover:from-amber-700 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              🎬 Crear tu Primer Carpincho
            </Link>
            <button className="text-amber-700 text-lg px-8 py-4 border-2 border-amber-300 rounded-full hover:bg-amber-100 transition-all duration-300">
              ▶️ Ver Demo
            </button>
          </div>

          <div className="inline-flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-6 py-3 rounded-full border border-amber-200">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-amber-700 font-semibold">
              {videoCount.toLocaleString()} videos creados y subiendo
            </span>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200 hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-semibold text-amber-900 mb-2">Super Rápido</h3>
              <p className="text-amber-700 text-sm">Videos listos en menos de 2 minutos</p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200 hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">🎨</div>
              <h3 className="font-semibold text-amber-900 mb-2">Infinitas Posibilidades</h3>
              <p className="text-amber-700 text-sm">Combina actividades y escenarios únicos</p>
            </div>
            <div className="bg-white/60 backdrop-blur-sm p-6 rounded-xl border border-amber-200 hover:shadow-lg transition-shadow">
              <div className="text-3xl mb-3">🎭</div>
              <h3 className="font-semibold text-amber-900 mb-2">Personalidad Única</h3>
              <p className="text-amber-700 text-sm">Mantiene el carisma original del carpincho</p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent"></div>
    </section>
  )
}