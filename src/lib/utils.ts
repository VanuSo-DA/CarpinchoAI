import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const targetDate = new Date(date)
  const diffInMs = now.getTime() - targetDate.getTime()
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
  const diffInHours = Math.floor(diffInMinutes / 60)
  const diffInDays = Math.floor(diffInHours / 24)

  if (diffInMinutes < 1) {
    return 'Hace un momento'
  } else if (diffInMinutes < 60) {
    return `Hace ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`
  } else if (diffInHours < 24) {
    return `Hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`
  } else if (diffInDays < 30) {
    return `Hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`
  } else {
    return formatDate(date)
  }
}

export function generateVideoTitle(
  activity: string,
  scenario: string,
  gender: string
): string {
  const genderPrefix = {
    masculine: 'El carpincho',
    feminine: 'La carpincha',
    neutral: 'El carpinche',
  }[gender as keyof typeof genderPrefix] || 'El carpincho'

  return `${genderPrefix} ${activity} en ${scenario}`
}

export function getProcessingEstimate(queuePosition: number = 0): string {
  const baseTimeInMinutes = 2
  const additionalTime = queuePosition * 0.5
  const totalMinutes = Math.ceil(baseTimeInMinutes + additionalTime)

  if (totalMinutes < 1) {
    return 'Menos de 1 minuto'
  } else if (totalMinutes === 1) {
    return '1 minuto'
  } else {
    return `${totalMinutes} minutos`
  }
}

export function validateVideoGenerationRequest(data: any): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (!data.title || data.title.length < 3) {
    errors.push('El título debe tener al menos 3 caracteres')
  }

  if (!data.character_gender || !['masculine', 'feminine', 'neutral'].includes(data.character_gender)) {
    errors.push('Debe seleccionar un género válido')
  }

  if (!data.activity_id) {
    errors.push('Debe seleccionar una actividad')
  }

  if (!data.scenario_id) {
    errors.push('Debe seleccionar un escenario')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}