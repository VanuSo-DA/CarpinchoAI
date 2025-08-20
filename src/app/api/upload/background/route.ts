import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import CloudinaryService from '@/lib/cloudinary'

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

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó archivo' },
        { status: 400 }
      )
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Solo se permiten imágenes' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'El archivo es demasiado grande (máximo 10MB)' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload to Cloudinary
    const uploadResult = await CloudinaryService.uploadBackground(
      buffer,
      user.id,
      file.name
    )

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error || 'Error subiendo imagen' },
        { status: 500 }
      )
    }

    // Save background info to database
    const { data: background, error: dbError } = await supabase
      .from('user_backgrounds')
      .insert({
        user_id: user.id,
        name: file.name,
        cloudinary_public_id: uploadResult.public_id,
        url: uploadResult.secure_url,
      })
      .select()
      .single()

    if (dbError) {
      // Clean up Cloudinary upload if database save fails
      await CloudinaryService.deleteVideo(uploadResult.public_id!)
      
      return NextResponse.json(
        { error: 'Error guardando fondo personalizado' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      background: {
        id: background.id,
        name: background.name,
        url: background.url,
      }
    })

  } catch (error) {
    console.error('Background upload error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}