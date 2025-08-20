import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-amber-900 text-amber-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">🦫</span>
              </div>
              <span className="text-xl font-bold text-white">CarpinchoAI</span>
            </div>
            <p className="text-amber-200 mb-6 max-w-md">
              La plataforma líder para crear videos personalizados del carpincho más carismático. 
              Únete a la revolución del contenido viral con IA.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-amber-300 hover:text-white transition-colors">
                <span className="sr-only">Facebook</span>
                📘
              </a>
              <a href="#" className="text-amber-300 hover:text-white transition-colors">
                <span className="sr-only">Twitter</span>
                🐦
              </a>
              <a href="#" className="text-amber-300 hover:text-white transition-colors">
                <span className="sr-only">Instagram</span>
                📷
              </a>
              <a href="#" className="text-amber-300 hover:text-white transition-colors">
                <span className="sr-only">TikTok</span>
                🎵
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Producto</h3>
            <ul className="space-y-2">
              <li><Link href="/features" className="text-amber-200 hover:text-white transition-colors">Características</Link></li>
              <li><Link href="/pricing" className="text-amber-200 hover:text-white transition-colors">Precios</Link></li>
              <li><Link href="/api" className="text-amber-200 hover:text-white transition-colors">API</Link></li>
              <li><Link href="/integrations" className="text-amber-200 hover:text-white transition-colors">Integraciones</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Soporte</h3>
            <ul className="space-y-2">
              <li><Link href="/help" className="text-amber-200 hover:text-white transition-colors">Centro de Ayuda</Link></li>
              <li><Link href="/docs" className="text-amber-200 hover:text-white transition-colors">Documentación</Link></li>
              <li><Link href="/contact" className="text-amber-200 hover:text-white transition-colors">Contacto</Link></li>
              <li><Link href="/status" className="text-amber-200 hover:text-white transition-colors">Estado del Servicio</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-amber-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-amber-300 text-sm">
              © 2024 CarpinchoAI. Todos los derechos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link href="/privacy" className="text-amber-300 hover:text-white text-sm transition-colors">
                Privacidad
              </Link>
              <Link href="/terms" className="text-amber-300 hover:text-white text-sm transition-colors">
                Términos
              </Link>
              <Link href="/cookies" className="text-amber-300 hover:text-white text-sm transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}