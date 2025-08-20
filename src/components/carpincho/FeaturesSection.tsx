export function FeaturesSection() {
  const features = [
    {
      icon: "🎭",
      title: "Personalización del Personaje",
      description: "Elige entre Carpincho Aventurero, Carpincha Elegante o Carpinche Libre. Cada uno con su propia personalidad y tono de voz único.",
      details: ["Voces características", "Gestos únicos", "Expresiones auténticas"]
    },
    {
      icon: "🏞️",
      title: "Escenarios Ilimitados", 
      description: "Desde ríos naturales hasta oficinas modernas, el espacio exterior o tu propio fondo personalizado.",
      details: ["Biblioteca predefinida", "Subida de fondos custom", "Escenarios comunitarios"]
    },
    {
      icon: "🎬",
      title: "Actividades Diversas",
      description: "Nadando, bailando, presentando, comiendo... Tu carpincho puede hacer cualquier cosa que imagines.",
      details: ["10+ actividades incluidas", "Nuevas cada semana", "Sugerencias de la comunidad"]
    },
    {
      icon: "⚡",
      title: "Generación Ultra-Rápida",
      description: "Videos de calidad profesional listos en menos de 2 minutos. No más esperas eternas.",
      details: ["IA de última generación", "Procesamiento optimizado", "Cola inteligente"]
    },
    {
      icon: "🎨",
      title: "Calidad Profesional",
      description: "Desde HD hasta 4K, con opciones sin marca de agua para planes premium.",
      details: ["Múltiples resoluciones", "Sin marca de agua (Pro+)", "Optimizado para redes sociales"]
    },
    {
      icon: "📱",
      title: "Experiencia Mobile",
      description: "Interfaz optimizada para crear y compartir desde tu móvil con gestos intuitivos.",
      details: ["Responsive design", "Gestos touch", "Compartir directo"]
    }
  ]

  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-amber-900 mb-4">
            Todo lo que Necesitas para Crear
          </h2>
          <p className="text-xl text-amber-700 max-w-2xl mx-auto">
            Herramientas poderosas diseñadas para que cualquier persona pueda crear videos virales del carpincho
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-2xl border border-amber-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-amber-700 mb-4 leading-relaxed">
                {feature.description}
              </p>
              <ul className="space-y-2">
                {feature.details.map((detail, detailIndex) => (
                  <li key={detailIndex} className="flex items-center text-sm text-amber-600">
                    <div className="w-2 h-2 bg-amber-600 rounded-full mr-3"></div>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-8 rounded-2xl">
            <h3 className="text-2xl font-bold mb-4">¿Listo para empezar?</h3>
            <p className="text-amber-100 mb-6">
              Crea tu primer video gratis en menos de 30 segundos
            </p>
            <button className="bg-white text-amber-600 px-8 py-3 rounded-full font-semibold hover:bg-amber-50 transition-colors">
              Comenzar Ahora →
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}