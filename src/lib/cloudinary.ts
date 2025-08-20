import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export interface VideoUploadResult {
  success: boolean
  public_id?: string
  secure_url?: string
  error?: string
}

export class CloudinaryService {
  static async uploadVideo(
    buffer: Buffer,
    videoId: string,
    options: {
      quality?: 'auto' | 'hd' | 'full_hd' | '4k'
      watermark?: boolean
    } = {}
  ): Promise<VideoUploadResult> {
    try {
      const { quality = 'auto', watermark = false } = options

      // Configure upload parameters
      const uploadParams: any = {
        resource_type: 'video',
        public_id: `carpincho-videos/${videoId}`,
        folder: 'carpincho-ai',
        format: 'mp4',
        quality: quality,
        transformation: [
          {
            duration: '15', // Limit to 15 seconds
            format: 'mp4',
          },
        ],
      }

      // Add watermark if specified
      if (watermark) {
        uploadParams.transformation.push({
          overlay: 'carpincho_watermark', // Pre-uploaded watermark in Cloudinary
          gravity: 'south_east',
          x: 20,
          y: 20,
          opacity: 80,
        })
      }

      // Quality settings based on subscription tier
      const qualitySettings = {
        auto: { quality: 'auto', width: 1280, height: 720 },
        hd: { quality: '70', width: 1280, height: 720 },
        full_hd: { quality: '80', width: 1920, height: 1080 },
        '4k': { quality: '90', width: 3840, height: 2160 },
      }

      const settings = qualitySettings[quality] || qualitySettings.auto
      uploadParams.transformation[0] = { ...uploadParams.transformation[0], ...settings }

      return new Promise((resolve) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          uploadParams,
          (error, result) => {
            if (error) {
              console.error('Cloudinary upload error:', error)
              resolve({
                success: false,
                error: error.message || 'Error subiendo video'
              })
            } else if (result) {
              resolve({
                success: true,
                public_id: result.public_id,
                secure_url: result.secure_url
              })
            } else {
              resolve({
                success: false,
                error: 'No se recibió respuesta de Cloudinary'
              })
            }
          }
        )

        uploadStream.end(buffer)
      })
    } catch (error) {
      console.error('Cloudinary service error:', error)
      return {
        success: false,
        error: 'Error interno del servicio'
      }
    }
  }

  static async deleteVideo(publicId: string): Promise<boolean> {
    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'video'
      })
      return result.result === 'ok'
    } catch (error) {
      console.error('Error deleting video from Cloudinary:', error)
      return false
    }
  }

  static generateVideoUrl(
    publicId: string,
    options: {
      quality?: string
      format?: string
      watermark?: boolean
    } = {}
  ): string {
    const { quality = 'auto', format = 'mp4', watermark = false } = options

    const transformations: any[] = [
      { quality, format }
    ]

    if (watermark) {
      transformations.push({
        overlay: 'carpincho_watermark',
        gravity: 'south_east',
        x: 20,
        y: 20,
        opacity: 80,
      })
    }

    return cloudinary.url(publicId, {
      resource_type: 'video',
      transformation: transformations,
      secure: true,
    })
  }

  static async generateVideoThumbnail(
    publicId: string,
    timeOffset: number = 5
  ): Promise<string> {
    return cloudinary.url(publicId, {
      resource_type: 'video',
      transformation: [
        {
          start_offset: `${timeOffset}s`,
          format: 'jpg',
          quality: 'auto',
          width: 480,
          height: 270,
          crop: 'fill',
        }
      ],
      secure: true,
    })
  }

  // Upload user-provided background images
  static async uploadBackground(
    buffer: Buffer,
    userId: string,
    filename: string
  ): Promise<VideoUploadResult> {
    try {
      return new Promise((resolve) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            public_id: `user-backgrounds/${userId}/${filename}`,
            folder: 'carpincho-ai/backgrounds',
            format: 'jpg',
            quality: 'auto',
            width: 1920,
            height: 1080,
            crop: 'fill',
            moderation: 'aws_rek', // AI moderation for inappropriate content
          },
          (error, result) => {
            if (error) {
              resolve({
                success: false,
                error: error.message || 'Error subiendo imagen'
              })
            } else if (result) {
              resolve({
                success: true,
                public_id: result.public_id,
                secure_url: result.secure_url
              })
            } else {
              resolve({
                success: false,
                error: 'No se recibió respuesta de Cloudinary'
              })
            }
          }
        )

        uploadStream.end(buffer)
      })
    } catch (error) {
      return {
        success: false,
        error: 'Error interno del servicio'
      }
    }
  }
}

export default CloudinaryService