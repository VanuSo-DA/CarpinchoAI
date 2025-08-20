'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { PREDEFINED_SCENARIOS, PREDEFINED_ACTIVITIES, CHARACTER_VOICES } from '@/lib/constants'
import { CharacterGender, VideoGenerationRequest } from '@/lib/types'
import { generateVideoTitle, validateVideoGenerationRequest } from '@/lib/utils'

export default function CreatePage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState<VideoGenerationRequest>({
    title: '',
    character_gender: 'masculine',
    activity_id: '',
    scenario_id: '',
  })

  useEffect(() => {
    if (formData.activity_id && formData.scenario_id) {
      const activity = PREDEFINED_ACTIVITIES.find(a => a.id === formData.activity_id)
      const scenario = PREDEFINED_SCENARIOS.find(s => s.id === formData.scenario_id)
      
      if (activity && scenario) {
        const title = generateVideoTitle(activity.name, scenario.name, formData.character_gender)
        setFormData(prev => ({ ...prev, title }))
      }
    }
  }, [formData.character_gender, formData.activity_id, formData.scenario_id])

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    const validation = validateVideoGenerationRequest(formData)
    if (!validation.isValid) {
      setError(validation.errors.join(', '))
      setLoading(false)
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setError('Debes estar logueado para crear videos')
        setLoading(false)
        return
      }

      // Create video record
      const { data: video, error: videoError } = await supabase
        .from('videos')
        .insert({
          user_id: user.id,
          title: formData.title,
          character_gender: formData.character_gender,
          activity: formData.activity_id,
          scenario: formData.scenario_id,
          status: 'generating'
        })
        .select()
        .single()

      if (videoError) {
        setError('Error al crear el video: ' + videoError.message)
        setLoading(false)
        return
      }

      // TODO: Call AI generation API here
      // For now, we'll just redirect to dashboard
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 2000)

    } catch (error) {
      setError('Error inesperado. Intenta de nuevo.')
      setLoading(false)
    }
  }

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-amber-900 mb-2">
          Paso 1: Elige la Personalidad del Carpincho
        </h2>
        <p className="text-amber-700">
          Cada personalidad tiene su propia voz y estilo único
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(CHARACTER_VOICES).map(([gender, voice]) => (
          <div
            key={gender}
            onClick={() => setFormData(prev => ({ ...prev, character_gender: gender as CharacterGender }))}
            className={`p-6 rounded-2xl border-2 cursor-pointer transition-all hover:scale-105 ${
              formData.character_gender === gender
                ? 'border-amber-600 bg-amber-50'
                : 'border-amber-200 bg-white hover:border-amber-400'
            }`}
          >
            <div className="text-center">
              <div className="text-4xl mb-4">
                {gender === 'masculine' ? '🦫' : gender === 'feminine' ? '🦫' : '🦫'}
              </div>
              <h3 className="font-bold text-amber-900 mb-2">{voice.name}</h3>
              <p className="text-amber-700 text-sm mb-4">{voice.description}</p>
              <button className="text-amber-600 hover:text-amber-800 text-sm">
                🔊 Escuchar voz
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button
          onClick={() => setStep(2)}
          disabled={!formData.character_gender}
          className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continuar →
        </button>
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-amber-900 mb-2">
          Paso 2: ¿Qué quieres que haga tu carpincho?
        </h2>
        <p className="text-amber-700">
          Elige la actividad que realizará en el video
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PREDEFINED_ACTIVITIES.map((activity) => (
          <div
            key={activity.id}
            onClick={() => setFormData(prev => ({ ...prev, activity_id: activity.id }))}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all hover:scale-102 ${
              formData.activity_id === activity.id
                ? 'border-amber-600 bg-amber-50'
                : 'border-amber-200 bg-white hover:border-amber-400'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="text-2xl">
                {activity.id === 'swimming' ? '🏊' : 
                 activity.id === 'eating' ? '🍽️' :
                 activity.id === 'dancing' ? '💃' :
                 activity.id === 'presenting' ? '🎤' : '🦫'}
              </div>
              <div>
                <h3 className="font-semibold text-amber-900">{activity.name}</h3>
                <p className="text-amber-700 text-sm">{activity.description}</p>
                {activity.is_premium && (
                  <span className="inline-block bg-amber-200 text-amber-800 text-xs px-2 py-1 rounded-full mt-1">
                    Premium
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setStep(1)}
          className="text-amber-700 hover:text-amber-900 transition-colors"
        >
          ← Volver
        </button>
        <button
          onClick={() => setStep(3)}
          disabled={!formData.activity_id}
          className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continuar →
        </button>
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-amber-900 mb-2">
          Paso 3: Elige el Escenario
        </h2>
        <p className="text-amber-700">
          El lugar donde se desarrollará la acción
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PREDEFINED_SCENARIOS.map((scenario) => (
          <div
            key={scenario.id}
            onClick={() => setFormData(prev => ({ ...prev, scenario_id: scenario.id }))}
            className={`rounded-2xl border-2 cursor-pointer transition-all hover:scale-102 overflow-hidden ${
              formData.scenario_id === scenario.id
                ? 'border-amber-600 ring-2 ring-amber-300'
                : 'border-amber-200 hover:border-amber-400'
            }`}
          >
            <div className="aspect-video bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
              <div className="text-6xl">
                {scenario.id === 'river' ? '🏞️' :
                 scenario.id === 'forest' ? '🌲' :
                 scenario.id === 'office' ? '🏢' :
                 scenario.id === 'space' ? '🚀' : '📍'}
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-amber-900 mb-1">{scenario.name}</h3>
              <p className="text-amber-700 text-sm mb-2">{scenario.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-600 capitalize">{scenario.category}</span>
                {scenario.is_premium && (
                  <span className="bg-amber-200 text-amber-800 text-xs px-2 py-1 rounded-full">
                    Premium
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setStep(2)}
          className="text-amber-700 hover:text-amber-900 transition-colors"
        >
          ← Volver
        </button>
        <button
          onClick={() => setStep(4)}
          disabled={!formData.scenario_id}
          className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continuar →
        </button>
      </div>
    </div>
  )

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-amber-900 mb-2">
          Paso 4: Confirmación
        </h2>
        <p className="text-amber-700">
          Revisa los detalles antes de generar tu video
        </p>
      </div>

      <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-amber-200">
        <h3 className="font-bold text-amber-900 mb-4">Resumen de tu video:</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between">
            <span className="text-amber-700">Título:</span>
            <span className="font-semibold text-amber-900">{formData.title}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-amber-700">Personaje:</span>
            <span className="font-semibold text-amber-900">
              {CHARACTER_VOICES[formData.character_gender].name}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-amber-700">Actividad:</span>
            <span className="font-semibold text-amber-900">
              {PREDEFINED_ACTIVITIES.find(a => a.id === formData.activity_id)?.name}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-amber-700">Escenario:</span>
            <span className="font-semibold text-amber-900">
              {PREDEFINED_SCENARIOS.find(s => s.id === formData.scenario_id)?.name}
            </span>
          </div>
        </div>

        <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
          <div className="flex items-center space-x-2 text-amber-700">
            <span>⏱️</span>
            <span className="text-sm">Tiempo estimado de generación: 2 minutos</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => setStep(3)}
          className="text-amber-700 hover:text-amber-900 transition-colors"
        >
          ← Volver
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '🎬 Generando...' : '🚀 Generar Video'}
        </button>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <span className="text-3xl">🦫</span>
          </div>
          <h2 className="text-2xl font-bold text-amber-900 mb-2">¡Creando tu video!</h2>
          <p className="text-amber-700 mb-4">El carpincho está preparando algo increíble...</p>
          <div className="w-64 bg-amber-200 rounded-full h-2 mx-auto">
            <div className="bg-gradient-to-r from-amber-600 to-orange-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">🦫</span>
              </div>
              <span className="text-xl font-bold text-amber-900">CarpinchoAI</span>
            </Link>

            <Link
              href="/dashboard"
              className="text-amber-700 hover:text-amber-900 transition-colors"
            >
              ← Volver al Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-amber-200 p-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-amber-600 mb-2">
              <span>Paso {step} de 4</span>
              <span>{Math.round((step / 4) * 100)}% completado</span>
            </div>
            <div className="w-full bg-amber-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-amber-600 to-orange-600 h-2 rounded-full transition-all duration-300"
                style={{width: `${(step / 4) * 100}%`}}
              ></div>
            </div>
          </div>

          {/* Step Content */}
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </div>
      </div>
    </div>
  )
}