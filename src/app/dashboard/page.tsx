'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { User, Video } from '@/lib/types'
import { formatRelativeTime } from '@/lib/utils'

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserData()
    loadVideos()
  }, [])

  const loadUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()
        
        setUser(userData)
      }
    } catch (error) {
      console.error('Error loading user:', error)
    }
  }

  const loadVideos = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: videosData } = await supabase
          .from('videos')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
        
        setVideos(videosData || [])
      }
    } catch (error) {
      console.error('Error loading videos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'generating': return 'bg-yellow-100 text-yellow-800'
      case 'failed': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Completado'
      case 'generating': return 'Generando...'
      case 'failed': return 'Error'
      default: return 'Desconocido'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <span className="text-2xl">🦫</span>
          </div>
          <p className="text-amber-700">Cargando tu dashboard...</p>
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
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">🦫</span>
              </div>
              <span className="text-xl font-bold text-amber-900">CarpinchoAI</span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link
                href="/create"
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all"
              >
                🎬 Crear Video
              </Link>
              <button
                onClick={handleLogout}
                className="text-amber-700 hover:text-amber-900 transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-amber-200 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-amber-900 mb-2">
                ¡Hola! Bienvenido a tu dashboard
              </h1>
              <p className="text-amber-700">
                Aquí puedes ver todos tus videos del carpincho y crear nuevos
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-amber-600">Plan actual</div>
              <div className="text-lg font-bold text-amber-900 capitalize">
                {user?.subscription_tier || 'Free'}
              </div>
              <div className="text-sm text-amber-600">
                {user?.videos_used_this_month || 0} videos este mes
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            href="/create"
            className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-2xl hover:from-amber-700 hover:to-orange-700 transition-all transform hover:scale-105"
          >
            <div className="text-3xl mb-2">🎬</div>
            <h3 className="font-bold mb-1">Crear Nuevo Video</h3>
            <p className="text-amber-100 text-sm">Genera un video del carpincho en segundos</p>
          </Link>

          <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-amber-200">
            <div className="text-3xl mb-2">📊</div>
            <h3 className="font-bold text-amber-900 mb-1">Mis Estadísticas</h3>
            <p className="text-amber-700 text-sm">{videos.length} videos creados</p>
          </div>

          <div className="bg-white/60 backdrop-blur-sm p-6 rounded-2xl border border-amber-200">
            <div className="text-3xl mb-2">⭐</div>
            <h3 className="font-bold text-amber-900 mb-1">Mejorar Plan</h3>
            <p className="text-amber-700 text-sm">Desbloquea más funciones</p>
          </div>
        </div>

        {/* Videos Section */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl border border-amber-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-amber-900">Mis Videos</h2>
            <div className="text-sm text-amber-600">
              {videos.length} video{videos.length !== 1 ? 's' : ''} total{videos.length !== 1 ? 'es' : ''}
            </div>
          </div>

          {videos.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🦫</span>
              </div>
              <h3 className="text-lg font-semibold text-amber-900 mb-2">
                Aún no has creado videos
              </h3>
              <p className="text-amber-700 mb-6">
                ¡Crea tu primer video del carpincho y comienza a conquistar las redes sociales!
              </p>
              <Link
                href="/create"
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-6 py-3 rounded-lg hover:from-amber-700 hover:to-orange-700 transition-all inline-block"
              >
                Crear Mi Primer Video
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <div key={video.id} className="bg-white rounded-xl border border-amber-200 overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                    {video.status === 'completed' && video.video_url ? (
                      <video
                        src={video.video_url}
                        className="w-full h-full object-cover"
                        controls
                      />
                    ) : (
                      <div className="text-center">
                        <div className="text-4xl mb-2">🦫</div>
                        <div className="text-amber-700 text-sm">
                          {video.status === 'generating' ? 'Generando...' : 'Video no disponible'}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-amber-900 mb-2 truncate">
                      {video.title}
                    </h3>
                    <div className="flex items-center justify-between text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(video.status)}`}>
                        {getStatusText(video.status)}
                      </span>
                      <span className="text-amber-600">
                        {formatRelativeTime(video.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}