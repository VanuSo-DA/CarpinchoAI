import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const { data: video, error: videoError } = await supabase
      .from('videos')
      .select('*')
      .eq('id', params.id)
      .eq('user_id', user.id) // Ensure user can only access their own videos
      .single()

    if (videoError || !video) {
      return NextResponse.json(
        { error: 'Video no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: video.id,
      status: video.status,
      video_url: video.video_url,
      title: video.title,
      created_at: video.created_at,
      processing_started_at: video.processing_started_at,
      processing_completed_at: video.processing_completed_at
    })

  } catch (error) {
    console.error('Video status error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}