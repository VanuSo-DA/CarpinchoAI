'use client'

import Link from 'next/link'
import { useState } from 'react'

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">🦫</span>
              </div>
              <span className="text-xl font-bold text-amber-900">CarpinchoAI</span>
            </Link>
          </div>

          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link href="#features" className="text-amber-700 hover:text-amber-900 transition-colors">
                Características
              </Link>
              <Link href="#pricing" className="text-amber-700 hover:text-amber-900 transition-colors">
                Precios
              </Link>
              <Link href="#testimonials" className="text-amber-700 hover:text-amber-900 transition-colors">
                Testimonios
              </Link>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="ml-4 flex items-center space-x-4">
              <Link
                href="/auth/login"
                className="text-amber-700 hover:text-amber-900 transition-colors"
              >
                Iniciar Sesión
              </Link>
              <Link
                href="/auth/signup"
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all duration-200 transform hover:scale-105"
              >
                Comenzar Gratis
              </Link>
            </div>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-amber-700 hover:text-amber-900"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-amber-200">
            <Link href="#features" className="block px-3 py-2 text-amber-700 hover:text-amber-900">
              Características
            </Link>
            <Link href="#pricing" className="block px-3 py-2 text-amber-700 hover:text-amber-900">
              Precios
            </Link>
            <Link href="#testimonials" className="block px-3 py-2 text-amber-700 hover:text-amber-900">
              Testimonios
            </Link>
            <Link href="/auth/login" className="block px-3 py-2 text-amber-700 hover:text-amber-900">
              Iniciar Sesión
            </Link>
            <Link
              href="/auth/signup"
              className="block px-3 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg"
            >
              Comenzar Gratis
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}