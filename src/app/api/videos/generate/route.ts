import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { validateVideoGenerationRequest } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validation = validateVideoGenerationRequest(body)

    if (!validation.isValid) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: validation.errors },
        { status: 400 }
      )
    }

    // Check user's subscription limits
    const { data: userData } = await supabase
      .from('users')
      .select('subscription_tier, videos_used_this_month')
      .eq('id', user.id)
      .single()

    if (!userData) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      )
    }

    // Check if user has reached their monthly limit
    const limits = {
      free: 3,
      pro: 50,
      business: 200,
      enterprise: -1 // unlimited
    }

    const monthlyLimit = limits[userData.subscription_tier as keyof typeof limits] || 3

    if (monthlyLimit !== -1 && userData.videos_used_this_month >= monthlyLimit) {
      return NextResponse.json(
        { error: 'Has alcanzado tu límite mensual de videos' },
        { status: 403 }
      )
    }

    // Create video record
    const { data: video, error: videoError } = await supabase
      .from('videos')
      .insert({
        user_id: user.id,
        title: body.title,
        character_gender: body.character_gender,
        activity: body.activity_id,
        scenario: body.scenario_id,
        status: 'generating',
        processing_started_at: new Date().toISOString()
      })
      .select()
      .single()

    if (videoError) {
      return NextResponse.json(
        { error: 'Error al crear el video', details: videoError.message },
        { status: 500 }
      )
    }

    // Update user's video count
    await supabase
      .from('users')
      .update({ videos_used_this_month: userData.videos_used_this_month + 1 })
      .eq('id', user.id)

    // Add video to AI generation queue
    const { VideoGeneratorService } = await import('@/lib/ai/video-generator')
    const videoGenerator = VideoGeneratorService.getInstance()
    
    // Start video generation asynchronously
    videoGenerator.generateVideo(video.id, {
      character_gender: body.character_gender,
      activity: body.activity_id,
      scenario: body.scenario_id,
      title: body.title
    }).then(async (result) => {
      try {
        if (result.success && result.video_url) {
          await supabase
            .from('videos')
            .update({
              status: 'completed',
              video_url: result.video_url,
              processing_completed_at: new Date().toISOString()
            })
            .eq('id', video.id)
        } else {
          await supabase
            .from('videos')
            .update({ 
              status: 'failed',
              processing_completed_at: new Date().toISOString()
            })
            .eq('id', video.id)
        }
      } catch (error) {
        console.error('Error updating video:', error)
        await supabase
          .from('videos')
          .update({ status: 'failed' })
          .eq('id', video.id)
      }
    })

    return NextResponse.json({
      success: true,
      video: {
        id: video.id,
        status: video.status,
        estimated_completion: new Date(Date.now() + 2 * 60 * 1000).toISOString()
      }
    })

  } catch (error) {
    console.error('Video generation error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}