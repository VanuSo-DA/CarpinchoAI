export const CARPINCHO_BRAND_COLORS = {
  primary: '#8B4513', // Carpincho brown
  secondary: '#DEB887', // Light brown
  accent: '#4A90E2', // Water blue
  background: '#F5F5DC', // Beige
  text: '#2C1810', // Dark brown
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
} as const

export const PREDEFINED_SCENARIOS = [
  {
    id: 'river',
    name: 'Río Tranquilo',
    description: 'El carpincho en su hábitat natural',
    category: 'natural',
    thumbnail: '/scenarios/river.jpg',
    is_premium: false,
  },
  {
    id: 'forest',
    name: 'Bosque Mágico',
    description: 'Entre árboles y naturaleza',
    category: 'natural',
    thumbnail: '/scenarios/forest.jpg',
    is_premium: false,
  },
  {
    id: 'office',
    name: 'Oficina Moderna',
    description: 'Carpincho ejecutivo',
    category: 'urban',
    thumbnail: '/scenarios/office.jpg',
    is_premium: true,
  },
  {
    id: 'space',
    name: 'Espacio Exterior',
    description: 'Carpincho astronauta',
    category: 'fantasy',
    thumbnail: '/scenarios/space.jpg',
    is_premium: true,
  },
] as const

export const PREDEFINED_ACTIVITIES = [
  {
    id: 'swimming',
    name: 'Nadando',
    description: 'Disfrutando del agua',
    category: 'recreation',
    is_premium: false,
  },
  {
    id: 'eating',
    name: 'Comiendo',
    description: 'Disfrutando una deliciosa comida',
    category: 'daily',
    is_premium: false,
  },
  {
    id: 'dancing',
    name: 'Bailando',
    description: 'Mostrando sus mejores pasos',
    category: 'entertainment',
    is_premium: true,
  },
  {
    id: 'presenting',
    name: 'Presentando',
    description: 'Hablando como un profesional',
    category: 'professional',
    is_premium: true,
  },
] as const

export const CHARACTER_VOICES = {
  masculine: {
    name: 'Carpincho Aventurero',
    description: 'Voz grave y carismática',
    voice_id: 'carpincho_male',
  },
  feminine: {
    name: 'Carpincha Elegante',
    description: 'Voz dulce y expresiva',
    voice_id: 'carpincha_female',
  },
  neutral: {
    name: 'Carpinche Libre',
    description: 'Voz neutra y amigable',
    voice_id: 'carpinche_neutral',
  },
} as const

export const PRICING_PLANS = {
  free: {
    name: 'Gratuito',
    price: 0,
    features: [
      '3 videos por mes',
      'Duración: 15 segundos',
      'Calidad HD',
      'Escenarios básicos',
      'Marca de agua incluida',
    ],
  },
  pro: {
    name: 'Pro',
    price: 9.99,
    features: [
      '50 videos por mes',
      'Duración: 15 segundos',
      'Calidad Full HD',
      'Todos los escenarios',
      'Sin marca de agua',
      'Descarga en alta calidad',
    ],
  },
  business: {
    name: 'Business',
    price: 29.99,
    features: [
      '200 videos por mes',
      'Duración: hasta 30 segundos',
      'Calidad 4K disponible',
      'Acceso a API',
      'Soporte prioritario',
      'Analíticas avanzadas',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    price: 99.99,
    features: [
      'Videos ilimitados',
      'White-label disponible',
      'Modelos custom',
      'Soporte dedicado',
      'SLA garantizado',
    ],
  },
} as const