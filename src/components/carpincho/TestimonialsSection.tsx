export function TestimonialsSection() {
  const testimonials = [
    {
      name: "María González",
      role: "Content Creator",
      avatar: "👩‍💼",
      content: "CarpinchoAI revolucionó mi contenido de Instagram. Mis videos del carpincho bailando salsa se volvieron virales en 24 horas. ¡Increíble!",
      likes: "2.3M",
      platform: "Instagram"
    },
    {
      name: "Carlos Mendez", 
      role: "Marketing Digital",
      avatar: "👨‍💻",
      content: "Uso CarpinchoAI para todas mis campañas. El carpincho presentando productos genera 3x más engagement que cualquier otro contenido.",
      likes: "847K",
      platform: "TikTok"
    },
    {
      name: "Ana Rodríguez",
      role: "Estudiante",
      avatar: "👩‍🎓",
      content: "Me encanta crear videos del carpincho en diferentes situaciones. Es adictivo y súper fácil de usar. ¡La calidad es profesional!",
      likes: "156K", 
      platform: "YouTube Shorts"
    },
    {
      name: "Diego Fernández",
      role: "Emprendedor",
      avatar: "👨‍💼",
      content: "Perfecto para promocionar mi startup. El carpincho empresario conecta con mi audiencia de una manera única. ROI increíble.",
      likes: "523K",
      platform: "LinkedIn"
    },
    {
      name: "Laura Silva",
      role: "Educadora",
      avatar: "👩‍🏫",
      content: "Uso el carpincho para explicar conceptos a mis estudiantes. Hace que el aprendizaje sea divertido y memorable.",
      likes: "234K",
      platform: "YouTube"
    },
    {
      name: "Roberto Castro",
      role: "Streamer",
      avatar: "🎮",
      content: "Mis viewers aman cuando el carpincho aparece en mi stream. CarpinchoAI me ayuda a crear contenido único cada día.",
      likes: "1.1M",
      platform: "Twitch"
    }
  ]

  return (
    <section id="testimonials" className="py-20 bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-amber-900 mb-4">
            Lo que Dicen Nuestros Creadores
          </h2>
          <p className="text-xl text-amber-700 max-w-2xl mx-auto">
            Miles de creadores ya están usando CarpinchoAI para crear contenido viral
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-amber-200"
            >
              <div className="flex items-center mb-4">
                <div className="text-3xl mr-3">{testimonial.avatar}</div>
                <div>
                  <h4 className="font-bold text-amber-900">{testimonial.name}</h4>
                  <p className="text-sm text-amber-600">{testimonial.role}</p>
                </div>
              </div>

              <p className="text-amber-700 mb-4 leading-relaxed">
                "{testimonial.content}"
              </p>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-red-500">❤️</span>
                  <span className="text-amber-600 font-semibold">{testimonial.likes} likes</span>
                </div>
                <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-medium">
                  {testimonial.platform}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center space-x-8 bg-white/80 backdrop-blur-sm px-8 py-4 rounded-2xl border border-amber-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-900">10K+</div>
              <div className="text-sm text-amber-600">Creadores Activos</div>
            </div>
            <div className="w-px h-12 bg-amber-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-900">500M+</div>
              <div className="text-sm text-amber-600">Visualizaciones</div>
            </div>
            <div className="w-px h-12 bg-amber-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-900">4.9⭐</div>
              <div className="text-sm text-amber-600">Calificación</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}