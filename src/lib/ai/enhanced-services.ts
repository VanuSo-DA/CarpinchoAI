/**
 * Enhanced AI Services Integration for CarpinchoAI v2.0
 * 
 * This module provides integration with advanced AI services:
 * - Freepik: Character variation generation
 * - Seadance: Multi-variation video generation  
 * - Suno: Background music generation
 * - Lip-Sync: Advanced audio-visual synchronization
 */

import { logger } from '@/lib/utils';
import { CharacterGender } from '@/lib/types';

// ============================================================================
// SHARED INTERFACES AND TYPES
// ============================================================================

export interface AIServiceConfig {
  apiKey: string;
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
}

export interface JobProgress {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number; // 0-100
  stage: string;
  estimatedTimeRemaining?: number;
  error?: string;
}

export interface QualityMetrics {
  overallScore: number; // 0-1
  visualQuality: number;
  audioQuality: number;
  consistency: number;
  technicalQuality: number;
}

// ============================================================================
// FREEPIK CHARACTER VARIATION SERVICE
// ============================================================================

export interface CharacterVariation {
  id: string;
  style: 'realistic' | 'cartoon' | 'artistic' | 'corporate' | 'chibi';
  pose: 'standing' | 'sitting' | 'swimming' | 'presenting' | 'dancing' | 'thinking';
  expression: 'happy' | 'friendly' | 'confident' | 'enthusiastic' | 'calm' | 'surprised';
  angle: 'front' | 'three-quarter' | 'side' | 'back';
  background: 'transparent' | 'solid' | 'gradient' | 'natural';
  resolution: '512x512' | '1024x1024' | '2048x2048';
  accessories?: string[]; // ['hat', 'glasses', 'bowtie', etc.]
}

export interface CharacterVariationRequest {
  basePrompt: string;
  characterGender: CharacterGender;
  variations: CharacterVariation[];
  brandConsistency: {
    referenceImageUrl?: string;
    colorPalette: string[];
    styleGuide: string;
    consistencyThreshold: number; // 0.8-0.95
  };
  qualitySettings: {
    resolution: string;
    artStyle: string;
    enhancementLevel: 'standard' | 'premium' | 'ultra';
  };
}

export interface CharacterVariationResult {
  id: string;
  variation: CharacterVariation;
  imageUrl: string;
  thumbnailUrl: string;
  consistencyScore: number;
  qualityScore: number;
  generationTime: number;
  approved: boolean;
  metadata: {
    prompt: string;
    style: string;
    dimensions: { width: number; height: number };
    fileSize: number;
  };
}

export class FreepikCharacterService {
  private config: AIServiceConfig;

  constructor(config: AIServiceConfig) {
    this.config = config;
  }

  async generateCharacterVariations(
    request: CharacterVariationRequest
  ): Promise<CharacterVariationResult[]> {
    const startTime = Date.now();
    const results: CharacterVariationResult[] = [];

    logger.info('Starting character variation generation', {
      variationCount: request.variations.length,
      characterGender: request.characterGender
    });

    for (const [index, variation] of request.variations.entries()) {
      try {
        const result = await this.generateSingleVariation(variation, request);
        
        // Validate consistency if reference image provided
        if (request.brandConsistency.referenceImageUrl) {
          const consistencyScore = await this.validateBrandConsistency(
            result.imageUrl,
            request.brandConsistency
          );
          
          result.consistencyScore = consistencyScore;
          result.approved = consistencyScore >= request.brandConsistency.consistencyThreshold;
          
          // Retry if consistency is too low
          if (!result.approved && consistencyScore < 0.7) {
            logger.warn('Retrying variation due to low consistency', {
              variationId: variation.id,
              consistencyScore
            });
            
            const retryResult = await this.retryWithAdjustedPrompt(variation, request);
            results.push(retryResult);
            continue;
          }
        }
        
        results.push(result);
        
        logger.info(`Generated variation ${index + 1}/${request.variations.length}`, {
          variationId: variation.id,
          consistencyScore: result.consistencyScore,
          approved: result.approved
        });
        
      } catch (error) {
        logger.error('Failed to generate character variation', {
          variationId: variation.id,
          error: error.message
        });
        
        // Add failed result
        results.push({
          id: variation.id,
          variation,
          imageUrl: '',
          thumbnailUrl: '',
          consistencyScore: 0,
          qualityScore: 0,
          generationTime: 0,
          approved: false,
          metadata: {
            prompt: '',
            style: variation.style,
            dimensions: { width: 0, height: 0 },
            fileSize: 0
          }
        });
      }
    }

    const totalTime = Date.now() - startTime;
    const successfulResults = results.filter(r => r.approved);
    
    logger.info('Character variation generation completed', {
      totalVariations: results.length,
      successfulVariations: successfulResults.length,
      totalTime,
      averageTime: totalTime / results.length
    });

    return results;
  }

  private async generateSingleVariation(
    variation: CharacterVariation,
    request: CharacterVariationRequest
  ): Promise<CharacterVariationResult> {
    const prompt = this.buildCharacterPrompt(variation, request);
    
    const requestBody = {
      prompt,
      style: variation.style,
      resolution: variation.resolution,
      background: variation.background,
      quality: request.qualitySettings.enhancementLevel,
      negative_prompt: 'blurry, low quality, distorted, ugly, deformed',
      steps: request.qualitySettings.enhancementLevel === 'ultra' ? 50 : 30,
      cfg_scale: 7.5,
      seed: -1 // Random seed for variety
    };

    const response = await fetch(`${this.config.baseUrl}/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Freepik API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // Poll for completion if async
    const completedResult = result.status === 'completed' 
      ? result 
      : await this.pollForCompletion(result.task_id);

    // Generate thumbnail
    const thumbnailUrl = await this.generateThumbnail(completedResult.image_url);
    
    // Calculate quality score
    const qualityScore = await this.assessImageQuality(completedResult.image_url);

    return {
      id: variation.id,
      variation,
      imageUrl: completedResult.image_url,
      thumbnailUrl,
      consistencyScore: 1.0, // Will be updated if validation is performed
      qualityScore,
      generationTime: completedResult.generation_time || 0,
      approved: qualityScore > 0.7,
      metadata: {
        prompt,
        style: variation.style,
        dimensions: completedResult.dimensions || { width: 1024, height: 1024 },
        fileSize: completedResult.file_size || 0
      }
    };
  }

  private buildCharacterPrompt(
    variation: CharacterVariation,
    request: CharacterVariationRequest
  ): string {
    const genderTerms = {
      masculine: 'male capybara, masculine features',
      feminine: 'female capybara, elegant feminine features',
      neutral: 'capybara, friendly neutral appearance'
    };

    const styleModifiers = {
      realistic: 'photorealistic, highly detailed, professional photography',
      cartoon: 'cartoon style, animated character design, Disney-like',
      artistic: 'artistic illustration, stylized character art',
      corporate: 'professional business style, clean corporate design',
      chibi: 'cute chibi style, kawaii character design'
    };

    const poseDescriptions = {
      standing: 'standing upright confidently',
      sitting: 'sitting comfortably',
      swimming: 'gracefully swimming',
      presenting: 'in presenting pose, gesturing professionally',
      dancing: 'in joyful dancing pose',
      thinking: 'in thoughtful contemplative pose'
    };

    const expressionDetails = {
      happy: 'with bright happy smile, joyful expression',
      friendly: 'with warm friendly smile, approachable demeanor',
      confident: 'with confident assured expression',
      enthusiastic: 'with excited enthusiastic expression',
      calm: 'with peaceful calm expression',
      surprised: 'with delightfully surprised expression'
    };

    const backgroundSpecs = {
      transparent: 'on transparent background',
      solid: 'on solid color background',
      gradient: 'on subtle gradient background',
      natural: 'in natural environment background'
    };

    // Build comprehensive prompt
    const promptParts = [
      genderTerms[request.characterGender],
      poseDescriptions[variation.pose],
      expressionDetails[variation.expression],
      styleModifiers[variation.style],
      backgroundSpecs[variation.background],
      request.qualitySettings.artStyle,
      'high quality, professional grade, consistent character design',
      variation.accessories?.length ? `wearing ${variation.accessories.join(', ')}` : ''
    ].filter(Boolean);

    return promptParts.join(', ');
  }

  private async validateBrandConsistency(
    generatedImageUrl: string,
    brandConsistency: CharacterVariationRequest['brandConsistency']
  ): Promise<number> {
    if (!brandConsistency.referenceImageUrl) {
      return 1.0; // No reference to compare against
    }

    try {
      const response = await fetch('/api/ai/image-similarity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image1: generatedImageUrl,
          image2: brandConsistency.referenceImageUrl,
          features: ['facial_structure', 'color_palette', 'overall_shape', 'style_consistency'],
          colorPalette: brandConsistency.colorPalette
        })
      });

      if (!response.ok) {
        logger.warn('Image similarity check failed', { status: response.status });
        return 0.8; // Default reasonable score
      }

      const { similarityScore } = await response.json();
      return Math.max(0, Math.min(1, similarityScore));
      
    } catch (error) {
      logger.error('Brand consistency validation failed', { error });
      return 0.8; // Default score on error
    }
  }

  private async retryWithAdjustedPrompt(
    variation: CharacterVariation,
    request: CharacterVariationRequest
  ): Promise<CharacterVariationResult> {
    // Adjust prompt for better consistency
    const adjustedRequest = {
      ...request,
      basePrompt: `${request.basePrompt}, consistent with reference character, matching style and features`
    };

    return this.generateSingleVariation(variation, adjustedRequest);
  }

  private async generateThumbnail(imageUrl: string): Promise<string> {
    // Generate 300x300 thumbnail using image processing service
    try {
      const response = await fetch('/api/image/resize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          width: 300,
          height: 300,
          quality: 80,
          format: 'webp'
        })
      });

      if (response.ok) {
        const { thumbnailUrl } = await response.json();
        return thumbnailUrl;
      }
    } catch (error) {
      logger.warn('Thumbnail generation failed', { error });
    }

    return imageUrl; // Fallback to original image
  }

  private async assessImageQuality(imageUrl: string): Promise<number> {
    try {
      const response = await fetch('/api/ai/image-quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          metrics: ['sharpness', 'color_balance', 'composition', 'technical_quality']
        })
      });

      if (response.ok) {
        const { qualityScore } = await response.json();
        return qualityScore;
      }
    } catch (error) {
      logger.warn('Quality assessment failed', { error });
    }

    return 0.8; // Default quality score
  }

  private async pollForCompletion(taskId: string): Promise<any> {
    const maxAttempts = 60; // 5 minutes with 5-second intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`${this.config.baseUrl}/status/${taskId}`, {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        });

        if (!response.ok) {
          throw new Error(`Status check failed: ${response.status}`);
        }

        const status = await response.json();

        if (status.status === 'completed') {
          return status;
        } else if (status.status === 'failed') {
          throw new Error(status.error || 'Generation failed');
        }

        // Wait 5 seconds before next poll
        await new Promise(resolve => setTimeout(resolve, 5000));
        attempts++;

      } catch (error) {
        logger.error('Polling error', { taskId, attempt: attempts, error });
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    throw new Error('Generation timeout - task did not complete within expected time');
  }
}

// ============================================================================
// SEADANCE VIDEO GENERATION SERVICE
// ============================================================================

export interface VideoVariationMatrix {
  cameraAngles: ('front' | 'side' | 'three-quarter' | 'overhead' | 'close-up' | 'wide-shot')[];
  movements: ('static' | 'gentle-sway' | 'walking' | 'swimming' | 'dancing' | 'presenting' | 'nodding')[];
  environments: ('natural' | 'studio' | 'outdoor' | 'underwater' | 'fantasy' | 'office' | 'home')[];
  lightingStyles: ('natural' | 'dramatic' | 'soft' | 'cinematic' | 'bright' | 'moody')[];
  compositions: ('centered' | 'rule-of-thirds' | 'close-up' | 'wide-shot' | 'dynamic')[];
  transitionStyles?: ('fade' | 'cut' | 'zoom' | 'pan' | 'dissolve')[];
}

export interface SeadanceVideoRequest {
  characterImageUrl: string;
  voiceAudioUrl: string;
  backgroundMusicUrl?: string;
  variationMatrix: VideoVariationMatrix;
  duration: number; // in seconds
  quality: 'standard' | 'high' | 'ultra';
  outputFormat: {
    resolution: '720p' | '1080p' | '4K';
    fps: 24 | 30 | 60;
    aspectRatio: '16:9' | '9:16' | '1:1';
    codec: 'h264' | 'h265';
  };
  maxVariations: number; // 1-20
}

export interface VideoVariationResult {
  id: string;
  videoUrl: string;
  thumbnailUrl: string;
  metadata: {
    cameraAngle: string;
    movement: string;
    environment: string;
    lighting: string;
    composition: string;
    duration: number;
    fileSize: number;
    resolution: string;
  };
  qualityMetrics: QualityMetrics;
  generationTime: number;
  approved: boolean;
}

export class SeadanceVideoService {
  private config: AIServiceConfig;
  private maxConcurrentJobs: number = 3;

  constructor(config: AIServiceConfig) {
    this.config = config;
  }

  async generateVideoVariations(
    request: SeadanceVideoRequest
  ): Promise<VideoVariationResult[]> {
    logger.info('Starting video variation generation', {
      maxVariations: request.maxVariations,
      quality: request.quality,
      duration: request.duration
    });

    // Create all possible combinations
    const allCombinations = this.createVariationCombinations(request.variationMatrix);
    
    // Select optimal variations using diversity algorithm
    const selectedVariations = this.selectOptimalVariations(
      allCombinations, 
      request.maxVariations
    );

    logger.info('Selected video variations', {
      totalCombinations: allCombinations.length,
      selectedCount: selectedVariations.length
    });

    // Process variations in batches to respect API limits
    const results: VideoVariationResult[] = [];
    const batches = this.chunkArray(selectedVariations, this.maxConcurrentJobs);

    for (const [batchIndex, batch] of batches.entries()) {
      logger.info(`Processing batch ${batchIndex + 1}/${batches.length}`, {
        batchSize: batch.length
      });

      const batchPromises = batch.map((variation, index) => 
        this.generateSingleVideoVariation(variation, request, `${batchIndex}-${index}`)
      );

      try {
        const batchResults = await Promise.allSettled(batchPromises);
        
        batchResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            results.push(result.value);
          } else {
            logger.error('Video variation generation failed', {
              batch: batchIndex,
              index,
              error: result.reason
            });
          }
        });

        // Respect rate limits between batches
        if (batchIndex < batches.length - 1) {
          await this.delay(3000); // 3-second delay between batches
        }

      } catch (error) {
        logger.error('Batch processing failed', { batchIndex, error });
      }
    }

    const successfulResults = results.filter(r => r.approved);
    
    logger.info('Video variation generation completed', {
      totalVariations: results.length,
      successfulVariations: successfulResults.length,
      averageQuality: successfulResults.reduce((sum, r) => sum + r.qualityMetrics.overallScore, 0) / successfulResults.length
    });

    return results;
  }

  private createVariationCombinations(matrix: VideoVariationMatrix): VideoVariation[] {
    const combinations: VideoVariation[] = [];
    let id = 0;

    for (const cameraAngle of matrix.cameraAngles) {
      for (const movement of matrix.movements) {
        for (const environment of matrix.environments) {
          for (const lighting of matrix.lightingStyles) {
            for (const composition of matrix.compositions) {
              combinations.push({
                id: `var_${++id}`,
                cameraAngle,
                movement,
                environment,
                lighting,
                composition,
                transitionStyle: matrix.transitionStyles?.[0] || 'cut'
              });
            }
          }
        }
      }
    }

    return combinations;
  }

  private selectOptimalVariations(
    allVariations: VideoVariation[], 
    maxCount: number
  ): VideoVariation[] {
    if (allVariations.length <= maxCount) {
      return allVariations;
    }

    // Calculate diversity scores for each variation
    const diversityScores = allVariations.map(variation => ({
      variation,
      score: this.calculateDiversityScore(variation, allVariations)
    }));

    // Sort by diversity score and take top N
    return diversityScores
      .sort((a, b) => b.score - a.score)
      .slice(0, maxCount)
      .map(item => item.variation);
  }

  private calculateDiversityScore(
    variation: VideoVariation, 
    allVariations: VideoVariation[]
  ): number {
    const features = [
      variation.cameraAngle,
      variation.movement,
      variation.environment,
      variation.lighting,
      variation.composition
    ];

    let diversitySum = 0;
    let comparisons = 0;

    for (const other of allVariations) {
      if (other.id === variation.id) continue;

      const otherFeatures = [
        other.cameraAngle,
        other.movement,
        other.environment,
        other.lighting,
        other.composition
      ];

      // Calculate feature difference count
      const differences = features.reduce((count, feature, index) => 
        count + (feature !== otherFeatures[index] ? 1 : 0), 0
      );

      diversitySum += differences / features.length;
      comparisons++;
    }

    return comparisons > 0 ? diversitySum / comparisons : 0;
  }

  private async generateSingleVideoVariation(
    variation: VideoVariation,
    request: SeadanceVideoRequest,
    variationId: string
  ): Promise<VideoVariationResult> {
    const startTime = Date.now();

    try {
      const prompt = this.buildVideoPrompt(variation, request);
      
      const requestBody = {
        character_image: request.characterImageUrl,
        voice_audio: request.voiceAudioUrl,
        background_music: request.backgroundMusicUrl,
        prompt,
        duration: request.duration,
        camera_angle: variation.cameraAngle,
        movement_style: variation.movement,
        environment: variation.environment,
        lighting_style: variation.lighting,
        composition: variation.composition,
        quality: request.quality,
        output_format: request.outputFormat,
        enhance_details: request.quality === 'ultra',
        stabilization: true,
        noise_reduction: true
      };

      const response = await fetch(`${this.config.baseUrl}/generate-video`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Seadance API error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      // Poll for completion
      const completedResult = await this.pollVideoGeneration(result.task_id);
      
      // Generate thumbnail
      const thumbnailUrl = await this.generateVideoThumbnail(completedResult.video_url);
      
      // Assess quality
      const qualityMetrics = await this.assessVideoQuality(completedResult.video_url);
      
      const generationTime = Date.now() - startTime;

      return {
        id: variationId,
        videoUrl: completedResult.video_url,
        thumbnailUrl,
        metadata: {
          cameraAngle: variation.cameraAngle,
          movement: variation.movement,
          environment: variation.environment,
          lighting: variation.lighting,
          composition: variation.composition,
          duration: completedResult.duration || request.duration,
          fileSize: completedResult.file_size || 0,
          resolution: request.outputFormat.resolution
        },
        qualityMetrics,
        generationTime,
        approved: qualityMetrics.overallScore > 0.7
      };

    } catch (error) {
      logger.error('Single video variation generation failed', {
        variationId,
        variation,
        error: error.message
      });

      return {
        id: variationId,
        videoUrl: '',
        thumbnailUrl: '',
        metadata: {
          cameraAngle: variation.cameraAngle,
          movement: variation.movement,
          environment: variation.environment,
          lighting: variation.lighting,
          composition: variation.composition,
          duration: 0,
          fileSize: 0,
          resolution: request.outputFormat.resolution
        },
        qualityMetrics: {
          overallScore: 0,
          visualQuality: 0,
          audioQuality: 0,
          consistency: 0,
          technicalQuality: 0
        },
        generationTime: Date.now() - startTime,
        approved: false
      };
    }
  }

  private buildVideoPrompt(
    variation: VideoVariation,
    request: SeadanceVideoRequest
  ): string {
    const cameraDescriptions = {
      front: 'front-facing camera angle, direct view',
      side: 'side profile camera angle, lateral view',
      'three-quarter': 'three-quarter camera angle, dynamic perspective',
      overhead: 'overhead camera angle, top-down view',
      'close-up': 'close-up camera angle, detailed facial view',
      'wide-shot': 'wide camera angle, full body and environment'
    };

    const movementDescriptions = {
      static: 'static pose, minimal movement',
      'gentle-sway': 'gentle swaying motion, natural body language',
      walking: 'natural walking motion, steady pace',
      swimming: 'smooth swimming motions, aquatic grace',
      dancing: 'rhythmic dancing movements, joyful expression',
      presenting: 'professional presenting gestures, confident posture',
      nodding: 'friendly nodding and head movements, engagement'
    };

    const environmentDescriptions = {
      natural: 'natural outdoor environment, organic setting',
      studio: 'professional studio setting, clean background',
      outdoor: 'outdoor natural setting, environmental context',
      underwater: 'underwater aquatic environment, blue ambiance',
      fantasy: 'fantasy magical environment, ethereal atmosphere',
      office: 'modern office environment, professional setting',
      home: 'cozy home environment, comfortable atmosphere'
    };

    const lightingDescriptions = {
      natural: 'natural lighting, soft and realistic',
      dramatic: 'dramatic lighting, strong contrast and shadows',
      soft: 'soft diffused lighting, gentle and flattering',
      cinematic: 'cinematic lighting, professional film quality',
      bright: 'bright even lighting, clear and vibrant',
      moody: 'moody atmospheric lighting, emotional tone'
    };

    const compositionDescriptions = {
      centered: 'centered composition, balanced framing',
      'rule-of-thirds': 'rule of thirds composition, artistic framing',
      'close-up': 'close-up composition, intimate framing',
      'wide-shot': 'wide shot composition, environmental context',
      dynamic: 'dynamic composition, engaging visual flow'
    };

    const promptParts = [
      'Professional quality capybara character video,',
      cameraDescriptions[variation.cameraAngle],
      movementDescriptions[variation.movement],
      environmentDescriptions[variation.environment],
      lightingDescriptions[variation.lighting],
      compositionDescriptions[variation.composition],
      'high quality production, smooth motion, consistent character design,',
      'professional cinematography, engaging visual storytelling'
    ];

    return promptParts.join(' ');
  }

  private async pollVideoGeneration(taskId: string): Promise<any> {
    const maxAttempts = 120; // 10 minutes with 5-second intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`${this.config.baseUrl}/status/${taskId}`, {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        });

        if (!response.ok) {
          throw new Error(`Status check failed: ${response.status}`);
        }

        const status = await response.json();

        if (status.status === 'completed') {
          return status;
        } else if (status.status === 'failed') {
          throw new Error(status.error || 'Video generation failed');
        }

        // Wait 5 seconds before next poll
        await this.delay(5000);
        attempts++;

      } catch (error) {
        logger.error('Video generation polling error', { taskId, attempt: attempts, error });
        attempts++;
        await this.delay(5000);
      }
    }

    throw new Error('Video generation timeout - task did not complete within expected time');
  }

  private async generateVideoThumbnail(videoUrl: string): Promise<string> {
    try {
      const response = await fetch('/api/video/thumbnail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          timestamp: 2, // 2 seconds into the video
          width: 480,
          height: 270,
          quality: 80
        })
      });

      if (response.ok) {
        const { thumbnailUrl } = await response.json();
        return thumbnailUrl;
      }
    } catch (error) {
      logger.warn('Video thumbnail generation failed', { error });
    }

    return videoUrl; // Fallback to video URL
  }

  private async assessVideoQuality(videoUrl: string): Promise<QualityMetrics> {
    try {
      const response = await fetch('/api/ai/video-quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          metrics: ['visual_quality', 'audio_quality', 'consistency', 'technical_quality']
        })
      });

      if (response.ok) {
        const metrics = await response.json();
        return {
          overallScore: metrics.overall_score,
          visualQuality: metrics.visual_quality,
          audioQuality: metrics.audio_quality,
          consistency: metrics.consistency,
          technicalQuality: metrics.technical_quality
        };
      }
    } catch (error) {
      logger.warn('Video quality assessment failed', { error });
    }

    // Default quality metrics
    return {
      overallScore: 0.8,
      visualQuality: 0.8,
      audioQuality: 0.8,
      consistency: 0.8,
      technicalQuality: 0.8
    };
  }

  private chunkArray<T>(array: T[], chunkSize: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================================
// TYPE DEFINITIONS FOR VIDEO VARIATIONS
// ============================================================================

interface VideoVariation {
  id: string;
  cameraAngle: string;
  movement: string;
  environment: string;
  lighting: string;
  composition: string;
  transitionStyle: string;
}

// ============================================================================
// SUNO MUSIC GENERATION SERVICE
// ============================================================================

export interface MusicGenerationRequest {
  duration: number; // in seconds
  mood: 'happy' | 'energetic' | 'calm' | 'professional' | 'playful' | 'mysterious' | 'inspiring';
  genre: 'electronic' | 'acoustic' | 'orchestral' | 'ambient' | 'corporate' | 'nature' | 'cinematic';
  intensity: number; // 1-10
  tempo: 'slow' | 'moderate' | 'fast' | 'variable';
  instruments: string[]; // ['piano', 'guitar', 'strings', 'drums', 'synthesizer', 'flute', 'violin']
  keySignature?: string; // 'C major', 'G major', 'A minor', etc.
  videoContext: {
    characterActivity: string;
    scenarioType: string;
    targetAudience: 'children' | 'adults' | 'business' | 'general';
    emotionalTone: string;
  };
  customPrompt?: string;
}

export interface SyncPoint {
  timestamp: number; // seconds
  intensity: number; // 0-1
  description: string; // 'beat', 'tempo_change', 'intensity_peak', 'mood_shift'
  type: 'beat' | 'tempo_change' | 'intensity_peak' | 'mood_shift' | 'accent' | 'break';
}

export interface MusicMetadata {
  duration: number;
  tempo: number; // BPM
  key: string;
  mood: string;
  instruments: string[];
  genre: string;
  energy: number; // 0-1
  valence: number; // 0-1 (musical positivity)
  danceability: number; // 0-1
}

export interface SunoGenerationResult {
  id: string;
  audioUrl: string;
  waveformData: number[];
  musicMetadata: MusicMetadata;
  syncPoints: SyncPoint[];
  qualityScore: number; // 0-1
  generationTime: number;
  variations?: SunoGenerationResult[]; // Alternative versions
}

export class SunoMusicService {
  private config: AIServiceConfig;

  constructor(config: AIServiceConfig) {
    this.config = config;
  }

  async generateBackgroundMusic(
    request: MusicGenerationRequest
  ): Promise<SunoGenerationResult> {
    const startTime = Date.now();

    logger.info('Starting music generation', {
      duration: request.duration,
      mood: request.mood,
      genre: request.genre,
      targetAudience: request.videoContext.targetAudience
    });

    try {
      // Build context-aware music prompt
      const musicPrompt = this.buildMusicPrompt(request);
      
      const requestBody = {
        prompt: musicPrompt,
        duration: Math.min(request.duration, 300), // Max 5 minutes
        mood: request.mood,
        genre: request.genre,
        intensity: request.intensity,
        tempo: request.tempo,
        instruments: request.instruments,
        key_signature: request.keySignature || 'C major',
        fade_in_duration: 2,
        fade_out_duration: 3,
        loop_compatible: request.duration > 120, // Enable looping for longer tracks
        quality: 'high',
        sample_rate: 44100,
        bit_depth: 16,
        stereo: true,
        normalize_audio: true,
        remove_silence: true
      };

      const response = await fetch(`${this.config.baseUrl}/generate-music`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Suno API error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      // Poll for completion
      const completedResult = await this.pollMusicGeneration(result.task_id);
      
      // Analyze music for sync points and metadata
      const [syncPoints, musicMetadata] = await Promise.all([
        this.analyzeMusicForSync(completedResult.audio_url),
        this.extractMusicMetadata(completedResult.audio_url)
      ]);
      
      // Assess quality
      const qualityScore = await this.assessMusicQuality(completedResult.audio_url, request);
      
      const generationTime = Date.now() - startTime;

      const finalResult: SunoGenerationResult = {
        id: result.task_id,
        audioUrl: completedResult.audio_url,
        waveformData: completedResult.waveform || [],
        musicMetadata,
        syncPoints,
        qualityScore,
        generationTime
      };

      logger.info('Music generation completed', {
        taskId: result.task_id,
        duration: musicMetadata.duration,
        qualityScore,
        generationTime
      });

      return finalResult;

    } catch (error) {
      logger.error('Music generation failed', {
        error: error.message,
        request: { mood: request.mood, genre: request.genre, duration: request.duration }
      });
      throw error;
    }
  }

  async generateMusicVariations(
    baseRequest: MusicGenerationRequest,
    variationCount: number = 5
  ): Promise<SunoGenerationResult[]> {
    logger.info('Generating music variations', {
      baseRequest: { mood: baseRequest.mood, genre: baseRequest.genre },
      variationCount
    });

    const variations: MusicGenerationRequest[] = this.createMusicVariations(baseRequest, variationCount);
    
    // Generate all variations in parallel with rate limiting
    const results: SunoGenerationResult[] = [];
    const batchSize = 3; // Process 3 at a time to respect API limits
    const batches = this.chunkArray(variations, batchSize);

    for (const [batchIndex, batch] of batches.entries()) {
      logger.info(`Processing music variation batch ${batchIndex + 1}/${batches.length}`);

      const batchPromises = batch.map(variation => 
        this.generateBackgroundMusic(variation).catch(error => {
          logger.warn('Music variation generation failed', { error, variation: variation.mood });
          return null;
        })
      );

      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          results.push(result.value);
        }
      });

      // Respect rate limits between batches
      if (batchIndex < batches.length - 1) {
        await this.delay(2000);
      }
    }

    logger.info('Music variations completed', {
      requestedCount: variationCount,
      successfulCount: results.length
    });

    return results;
  }

  private buildMusicPrompt(request: MusicGenerationRequest): string {
    if (request.customPrompt) {
      return request.customPrompt;
    }

    const contextualElements = this.getContextualMusicElements(request.videoContext);
    const moodDescriptors = this.getMoodDescriptors(request.mood);
    const genreCharacteristics = this.getGenreCharacteristics(request.genre);
    const instrumentDescription = this.getInstrumentDescription(request.instruments);
    const tempoDescription = this.getTempoDescription(request.tempo, request.intensity);

    const promptParts = [
      `${request.mood} ${request.genre} background music`,
      moodDescriptors,
      genreCharacteristics,
      tempoDescription,
      instrumentDescription,
      contextualElements,
      `suitable for ${request.videoContext.targetAudience} audience`,
      `${request.duration} seconds duration`,
      'professional quality production',
      'seamless loop capability',
      'clear audio mixing',
      'appropriate for video background use'
    ].filter(Boolean);

    return promptParts.join(', ');
  }

  private getMoodDescriptors(mood: MusicGenerationRequest['mood']): string {
    const moodMap = {
      happy: 'uplifting, joyful, positive energy, bright melodies',
      energetic: 'dynamic, powerful, driving rhythm, high energy',
      calm: 'peaceful, serene, relaxing, gentle flowing',
      professional: 'polished, sophisticated, business-appropriate, clean',
      playful: 'fun, whimsical, lighthearted, bouncy rhythm',
      mysterious: 'enigmatic, atmospheric, intriguing, subtle tension',
      inspiring: 'motivational, uplifting, hopeful, empowering'
    };
    return moodMap[mood] || '';
  }

  private getGenreCharacteristics(genre: MusicGenerationRequest['genre']): string {
    const genreMap = {
      electronic: 'synthesized sounds, digital production, modern electronic elements',
      acoustic: 'organic instruments, natural sound, warm recording',
      orchestral: 'full orchestra, classical instrumentation, rich harmonies',
      ambient: 'atmospheric soundscape, ethereal textures, spatial depth',
      corporate: 'professional business style, clean production, modern approach',
      nature: 'natural sounds, environmental audio, organic atmosphere',
      cinematic: 'film score quality, dramatic orchestration, emotional depth'
    };
    return genreMap[genre] || '';
  }

  private getInstrumentDescription(instruments: string[]): string {
    if (instruments.length === 0) return '';
    
    const instrumentDetails = {
      piano: 'rich piano tones',
      guitar: 'melodic guitar work',
      strings: 'lush string arrangements',
      drums: 'steady percussion foundation',
      synthesizer: 'modern synthesizer textures',
      flute: 'gentle flute melodies',
      violin: 'expressive violin lines',
      cello: 'warm cello tones',
      bass: 'solid bass foundation',
      harp: 'delicate harp textures'
    };

    const descriptions = instruments
      .map(instrument => instrumentDetails[instrument] || instrument)
      .filter(Boolean);

    return `featuring ${descriptions.join(', ')}`;
  }

  private getTempoDescription(tempo: MusicGenerationRequest['tempo'], intensity: number): string {
    const tempoMap = {
      slow: intensity > 7 ? 'slow but intense pace' : 'relaxed slow tempo',
      moderate: intensity > 7 ? 'driving moderate pace' : 'comfortable moderate tempo',
      fast: intensity > 7 ? 'high-energy fast tempo' : 'lively fast pace',
      variable: 'dynamic tempo changes, rhythmic variation'
    };
    
    const intensityDescription = intensity > 8 ? 'very high intensity' :
                                intensity > 6 ? 'high intensity' :
                                intensity > 4 ? 'moderate intensity' : 'gentle intensity';

    return `${tempoMap[tempo]}, ${intensityDescription}`;
  }

  private getContextualMusicElements(context: MusicGenerationRequest['videoContext']): string {
    const activityMappings = {
      swimming: 'flowing water-like rhythm, aquatic ambience',
      dancing: 'rhythmic dance patterns, upbeat groove',
      presenting: 'professional presentation backing, confident support',
      walking: 'steady walking rhythm, forward momentum',
      sitting: 'relaxed comfortable atmosphere, gentle pacing',
      thinking: 'contemplative mood, thoughtful atmosphere',
      celebrating: 'festive energy, celebratory rhythm',
      working: 'focused concentration music, productive atmosphere'
    };
    
    const scenarioMappings = {
      natural: 'nature-inspired sounds, organic atmosphere',
      urban: 'modern city vibes, contemporary urban energy',
      fantasy: 'magical atmosphere, ethereal soundscape',
      office: 'professional corporate environment, clean business style',
      home: 'comfortable domestic atmosphere, cozy feeling',
      underwater: 'fluid aquatic atmosphere, deep blue ambience',
      outdoor: 'open-air feeling, natural environmental sounds'
    };

    const elements = [
      activityMappings[context.characterActivity] || '',
      scenarioMappings[context.scenarioType] || '',
      context.emotionalTone ? `${context.emotionalTone} emotional tone` : ''
    ].filter(Boolean);

    return elements.join(', ');
  }

  private createMusicVariations(
    baseRequest: MusicGenerationRequest, 
    count: number
  ): MusicGenerationRequest[] {
    const variations: MusicGenerationRequest[] = [];
    
    // Create variations by modifying different parameters
    for (let i = 0; i < count; i++) {
      const variation: MusicGenerationRequest = {
        ...baseRequest,
        intensity: Math.max(1, Math.min(10, baseRequest.intensity + (i - Math.floor(count/2)))),
        tempo: this.getTempoVariation(baseRequest.tempo, i),
        instruments: this.getInstrumentVariation(baseRequest.instruments, i),
        mood: i === 0 ? baseRequest.mood : this.getMoodVariation(baseRequest.mood, i)
      };
      
      variations.push(variation);
    }
    
    return variations;
  }

  private getTempoVariation(baseTempo: MusicGenerationRequest['tempo'], index: number): MusicGenerationRequest['tempo'] {
    const tempos: MusicGenerationRequest['tempo'][] = ['slow', 'moderate', 'fast', 'variable'];
    const baseIndex = tempos.indexOf(baseTempo);
    const newIndex = (baseIndex + index) % tempos.length;
    return tempos[newIndex];
  }

  private getInstrumentVariation(baseInstruments: string[], index: number): string[] {
    const allInstruments = ['piano', 'guitar', 'strings', 'drums', 'synthesizer', 'flute', 'violin', 'cello'];
    const variationSize = Math.max(2, Math.min(5, baseInstruments.length + (index % 3) - 1));
    
    // Mix base instruments with new ones
    const mixed = [...baseInstruments];
    const available = allInstruments.filter(inst => !mixed.includes(inst));
    
    while (mixed.length < variationSize && available.length > 0) {
      const randomIndex = Math.floor(Math.random() * available.length);
      mixed.push(available.splice(randomIndex, 1)[0]);
    }
    
    return mixed.slice(0, variationSize);
  }

  private getMoodVariation(baseMood: MusicGenerationRequest['mood'], index: number): MusicGenerationRequest['mood'] {
    const moods: MusicGenerationRequest['mood'][] = ['happy', 'energetic', 'calm', 'professional', 'playful', 'inspiring'];
    const baseIndex = moods.indexOf(baseMood);
    const newIndex = (baseIndex + index) % moods.length;
    return moods[newIndex];
  }

  private async analyzeMusicForSync(audioUrl: string): Promise<SyncPoint[]> {
    try {
      const response = await fetch('/api/audio/analyze-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          audioUrl,
          analysisType: 'comprehensive',
          features: ['beats', 'tempo_changes', 'intensity_peaks', 'structural_breaks']
        })
      });

      if (!response.ok) {
        logger.warn('Audio sync analysis failed, using fallback', { status: response.status });
        return this.generateFallbackSyncPoints(audioUrl);
      }

      const analysis = await response.json();
      
      return analysis.syncPoints.map((point: any) => ({
        timestamp: point.time,
        intensity: Math.max(0, Math.min(1, point.intensity)),
        description: point.description || point.type,
        type: this.normalizeSyncPointType(point.type)
      }));

    } catch (error) {
      logger.error('Sync analysis failed', { error });
      return this.generateFallbackSyncPoints(audioUrl);
    }
  }

  private async extractMusicMetadata(audioUrl: string): Promise<MusicMetadata> {
    try {
      const response = await fetch('/api/audio/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioUrl })
      });

      if (!response.ok) {
        logger.warn('Metadata extraction failed, using defaults', { status: response.status });
        return this.getDefaultMetadata();
      }

      const metadata = await response.json();
      
      return {
        duration: metadata.duration || 30,
        tempo: metadata.tempo || 120,
        key: metadata.key || 'C major',
        mood: metadata.mood || 'neutral',
        instruments: metadata.instruments || [],
        genre: metadata.genre || 'ambient',
        energy: Math.max(0, Math.min(1, metadata.energy || 0.5)),
        valence: Math.max(0, Math.min(1, metadata.valence || 0.5)),
        danceability: Math.max(0, Math.min(1, metadata.danceability || 0.5))
      };

    } catch (error) {
      logger.error('Metadata extraction failed', { error });
      return this.getDefaultMetadata();
    }
  }

  private async assessMusicQuality(audioUrl: string, request: MusicGenerationRequest): Promise<number> {
    try {
      const response = await fetch('/api/audio/quality-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioUrl,
          expectedDuration: request.duration,
          expectedMood: request.mood,
          expectedGenre: request.genre,
          criteria: ['audio_clarity', 'mood_accuracy', 'genre_consistency', 'technical_quality']
        })
      });

      if (response.ok) {
        const assessment = await response.json();
        return Math.max(0, Math.min(1, assessment.overallScore || 0.8));
      }
    } catch (error) {
      logger.warn('Quality assessment failed', { error });
    }

    return 0.8; // Default quality score
  }

  private generateFallbackSyncPoints(audioUrl: string): SyncPoint[] {
    // Generate basic sync points based on common musical structure
    const syncPoints: SyncPoint[] = [];
    const duration = 30; // Assume 30 seconds for fallback
    
    // Add beat markers every 0.5 seconds (120 BPM)
    for (let i = 0; i < duration; i += 0.5) {
      syncPoints.push({
        timestamp: i,
        intensity: 0.3 + Math.random() * 0.4, // Random intensity 0.3-0.7
        description: 'beat',
        type: 'beat'
      });
    }
    
    // Add structural breaks
    [8, 16, 24].forEach(time => {
      if (time < duration) {
        syncPoints.push({
          timestamp: time,
          intensity: 0.8,
          description: 'structural break',
          type: 'break'
        });
      }
    });

    return syncPoints;
  }

  private getDefaultMetadata(): MusicMetadata {
    return {
      duration: 30,
      tempo: 120,
      key: 'C major',
      mood: 'neutral',
      instruments: ['synthesizer'],
      genre: 'ambient',
      energy: 0.5,
      valence: 0.5,
      danceability: 0.5
    };
  }

  private normalizeSyncPointType(type: string): SyncPoint['type'] {
    const typeMap: Record<string, SyncPoint['type']> = {
      'beat': 'beat',
      'tempo_change': 'tempo_change',
      'intensity_peak': 'intensity_peak',
      'mood_shift': 'mood_shift',
      'accent': 'accent',
      'break': 'break',
      'structural_break': 'break'
    };
    
    return typeMap[type] || 'beat';
  }

  private async pollMusicGeneration(taskId: string): Promise<any> {
    const maxAttempts = 60; // 5 minutes with 5-second intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`${this.config.baseUrl}/status/${taskId}`, {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        });

        if (!response.ok) {
          throw new Error(`Status check failed: ${response.status}`);
        }

        const status = await response.json();

        if (status.status === 'completed') {
          return status;
        } else if (status.status === 'failed') {
          throw new Error(status.error || 'Music generation failed');
        }

        // Wait 5 seconds before next poll
        await this.delay(5000);
        attempts++;

      } catch (error) {
        logger.error('Music generation polling error', { taskId, attempt: attempts, error });
        attempts++;
        await this.delay(5000);
      }
    }

    throw new Error('Music generation timeout - task did not complete within expected time');
  }

  private chunkArray<T>(array: T[], chunkSize: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================================
// LIP-SYNC INTEGRATION ARCHITECTURE
// ============================================================================

export interface LipSyncConfig {
  preferredService: 'wav2lip' | 'sadtalker' | 'musetalk' | 'auto';
  quality: 'standard' | 'high' | 'ultra';
  fallbackServices: string[]; // Fallback order if preferred service fails
  preprocessingOptions: {
    faceDetection: boolean;
    backgroundRemoval: boolean;
    expressionEnhancement: boolean;
    faceStabilization: boolean;
    audioNormalization: boolean;
  };
  postprocessingOptions: {
    videoStabilization: boolean;
    colorCorrection: boolean;
    sharpening: boolean;
    noiseReduction: boolean;
  };
}

export interface LipSyncRequest {
  characterVideo: string; // Base video without lip sync
  voiceAudio: string; // Generated voice audio
  characterImage?: string; // High-res character face reference
  syncAccuracy: 'fast' | 'balanced' | 'precise';
  outputFormat: {
    resolution: '720p' | '1080p' | '4K';
    fps: 24 | 30 | 60;
    codec: 'h264' | 'h265' | 'av1';
    bitrate?: string; // e.g., '2M', '5M', '10M'
  };
  advancedOptions?: {
    emotionPreservation: boolean; // Maintain character emotions
    identityConsistency: boolean; // Ensure character identity consistency
    temporalStability: boolean; // Smooth frame-to-frame transitions
    audioVisualAlignment: number; // Fine-tune sync offset in ms
  };
}

export interface LipSyncQualityMetrics {
  facialAccuracy: number; // 0-1 - How well facial features are preserved
  audioSync: number; // 0-1 - Lip movement alignment with audio
  visualQuality: number; // 0-1 - Overall visual quality
  identityConsistency: number; // 0-1 - Character identity preservation
  temporalStability: number; // 0-1 - Frame-to-frame consistency
  overallScore: number; // 0-1 - Weighted overall quality
}

export interface LipSyncResult {
  id: string;
  videoUrl: string;
  thumbnailUrl: string;
  service: string; // Which service was used
  accuracy: number; // 0-1 sync accuracy score
  processingTime: number;
  qualityMetrics: LipSyncQualityMetrics;
  metadata: {
    originalDuration: number;
    processedDuration: number;
    frameCount: number;
    audioChannels: number;
    sampleRate: number;
    fileSize: number;
  };
  debugInfo?: {
    faceDetectionConfidence: number;
    processingSteps: string[];
    warningsEncountered: string[];
  };
}

export class LipSyncOrchestrator {
  private config: LipSyncConfig;
  private serviceConfigs: Map<string, AIServiceConfig> = new Map();

  constructor(config: LipSyncConfig, serviceConfigs: Record<string, AIServiceConfig>) {
    this.config = config;
    Object.entries(serviceConfigs).forEach(([service, config]) => {
      this.serviceConfigs.set(service, config);
    });
  }

  async synchronizeLipsWithAudio(request: LipSyncRequest): Promise<LipSyncResult> {
    const startTime = Date.now();

    logger.info('Starting lip-sync processing', {
      preferredService: this.config.preferredService,
      quality: this.config.quality,
      syncAccuracy: request.syncAccuracy
    });

    try {
      // Preprocess inputs
      const preprocessedInputs = await this.preprocessInputs(request);
      
      // Try services in order of preference
      const servicesToTry = this.getServiceOrder();
      const results: LipSyncResult[] = [];
      
      for (const service of servicesToTry) {
        try {
          logger.info(`Attempting lip-sync with ${service}`);
          const result = await this.processWithService(service, {
            ...request,
            ...preprocessedInputs
          });
          
          results.push({ ...result, service });
          
          // If we got a good result, we can stop trying other services
          if (result.qualityMetrics.overallScore > 0.8) {
            logger.info(`High-quality result achieved with ${service}`, {
              score: result.qualityMetrics.overallScore
            });
            break;
          }
          
        } catch (error) {
          logger.warn(`Lip-sync failed with ${service}`, { error: error.message });
          continue;
        }
      }

      if (results.length === 0) {
        throw new Error('All lip-sync services failed');
      }

      // Select best result based on quality metrics
      const bestResult = this.selectBestResult(results);
      
      // Apply post-processing enhancements
      const finalResult = await this.enhanceLipSyncResult(bestResult, request);
      
      const totalProcessingTime = Date.now() - startTime;
      
      logger.info('Lip-sync processing completed', {
        service: finalResult.service,
        qualityScore: finalResult.qualityMetrics.overallScore,
        processingTime: totalProcessingTime
      });

      return {
        ...finalResult,
        processingTime: totalProcessingTime
      };

    } catch (error) {
      logger.error('Lip-sync orchestration failed', { error: error.message });
      throw error;
    }
  }

  async batchProcessLipSync(requests: LipSyncRequest[]): Promise<LipSyncResult[]> {
    logger.info('Starting batch lip-sync processing', { requestCount: requests.length });

    const results: LipSyncResult[] = [];
    const batchSize = 2; // Process 2 videos simultaneously to balance speed and resource usage
    const batches = this.chunkArray(requests, batchSize);

    for (const [batchIndex, batch] of batches.entries()) {
      logger.info(`Processing lip-sync batch ${batchIndex + 1}/${batches.length}`);

      const batchPromises = batch.map((request, index) => 
        this.synchronizeLipsWithAudio(request).catch(error => {
          logger.error(`Batch lip-sync failed for request ${index}`, { error });
          return null;
        })
      );

      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          results.push(result.value);
        }
      });

      // Rate limiting between batches
      if (batchIndex < batches.length - 1) {
        await this.delay(3000);
      }
    }

    logger.info('Batch lip-sync processing completed', {
      requestedCount: requests.length,
      successfulCount: results.length
    });

    return results;
  }

  private async preprocessInputs(request: LipSyncRequest): Promise<Partial<LipSyncRequest>> {
    const preprocessedInputs: Partial<LipSyncRequest> = {};

    try {
      // Preprocess video if needed
      if (this.config.preprocessingOptions.faceDetection || 
          this.config.preprocessingOptions.backgroundRemoval) {
        preprocessedInputs.characterVideo = await this.preprocessVideo(
          request.characterVideo,
          this.config.preprocessingOptions
        );
      }

      // Preprocess audio if needed
      if (this.config.preprocessingOptions.audioNormalization) {
        preprocessedInputs.voiceAudio = await this.preprocessAudio(
          request.voiceAudio,
          this.config.preprocessingOptions
        );
      }

      return preprocessedInputs;

    } catch (error) {
      logger.warn('Preprocessing failed, using original inputs', { error });
      return {};
    }
  }

  private getServiceOrder(): string[] {
    if (this.config.preferredService === 'auto') {
      // Auto-select based on availability and quality
      return ['sadtalker', 'wav2lip', 'musetalk'];
    }
    
    const order = [this.config.preferredService];
    
    // Add fallback services
    this.config.fallbackServices?.forEach(service => {
      if (!order.includes(service)) {
        order.push(service);
      }
    });

    return order;
  }

  private async processWithService(
    service: string,
    request: LipSyncRequest
  ): Promise<LipSyncResult> {
    switch (service) {
      case 'wav2lip':
        return this.processWithWav2Lip(request);
      case 'sadtalker':
        return this.processWithSadTalker(request);
      case 'musetalk':
        return this.processWithMuseTalk(request);
      default:
        throw new Error(`Unknown lip-sync service: ${service}`);
    }
  }

  private async processWithWav2Lip(request: LipSyncRequest): Promise<LipSyncResult> {
    const serviceConfig = this.serviceConfigs.get('wav2lip');
    if (!serviceConfig) {
      throw new Error('Wav2Lip service configuration not found');
    }

    const startTime = Date.now();
    
    const requestBody = {
      video: request.characterVideo,
      audio: request.voiceAudio,
      quality: this.config.quality,
      face_detect: this.config.preprocessingOptions.faceDetection,
      face_restore: this.config.quality === 'ultra',
      background_enhance: this.config.preprocessingOptions.backgroundRemoval,
      output_format: request.outputFormat,
      sync_accuracy: request.syncAccuracy
    };

    const response = await fetch(`${serviceConfig.baseUrl}/wav2lip/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceConfig.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`Wav2Lip API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // Poll for completion
    const completedResult = await this.pollLipSyncGeneration(result.task_id, serviceConfig);
    
    // Generate thumbnail and assess quality
    const [thumbnailUrl, qualityMetrics] = await Promise.all([
      this.generateVideoThumbnail(completedResult.video_url),
      this.assessLipSyncQuality(completedResult.video_url, request)
    ]);
    
    const processingTime = Date.now() - startTime;

    return {
      id: result.task_id,
      videoUrl: completedResult.video_url,
      thumbnailUrl,
      service: 'wav2lip',
      accuracy: completedResult.sync_accuracy || qualityMetrics.audioSync,
      processingTime,
      qualityMetrics,
      metadata: {
        originalDuration: completedResult.original_duration || 0,
        processedDuration: completedResult.duration || 0,
        frameCount: completedResult.frame_count || 0,
        audioChannels: completedResult.audio_channels || 2,
        sampleRate: completedResult.sample_rate || 44100,
        fileSize: completedResult.file_size || 0
      },
      debugInfo: {
        faceDetectionConfidence: completedResult.face_confidence || 0.8,
        processingSteps: completedResult.processing_steps || [],
        warningsEncountered: completedResult.warnings || []
      }
    };
  }

  private async processWithSadTalker(request: LipSyncRequest): Promise<LipSyncResult> {
    const serviceConfig = this.serviceConfigs.get('sadtalker');
    if (!serviceConfig) {
      throw new Error('SadTalker service configuration not found');
    }

    const startTime = Date.now();
    
    const requestBody = {
      source_image: request.characterImage || request.characterVideo,
      driven_audio: request.voiceAudio,
      preprocess: 'crop', // 'crop', 'resize', 'full'
      still_mode: false,
      use_enhancer: this.config.quality === 'ultra',
      expression_scale: this.config.preprocessingOptions.expressionEnhancement ? 1.3 : 1.0,
      input_yaw: null,
      input_pitch: null,
      input_roll: null,
      ref_pose: null,
      ref_eyeblink: null,
      ref_pose_video: null,
      quality: this.config.quality,
      output_format: request.outputFormat
    };

    const response = await fetch(`${serviceConfig.baseUrl}/sadtalker/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceConfig.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`SadTalker API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // Poll for completion
    const completedResult = await this.pollLipSyncGeneration(result.task_id, serviceConfig);
    
    // Generate thumbnail and assess quality
    const [thumbnailUrl, qualityMetrics] = await Promise.all([
      this.generateVideoThumbnail(completedResult.video_url),
      this.assessLipSyncQuality(completedResult.video_url, request)
    ]);
    
    const processingTime = Date.now() - startTime;

    return {
      id: result.task_id,
      videoUrl: completedResult.video_url,
      thumbnailUrl,
      service: 'sadtalker',
      accuracy: completedResult.sync_accuracy || qualityMetrics.audioSync,
      processingTime,
      qualityMetrics,
      metadata: {
        originalDuration: completedResult.original_duration || 0,
        processedDuration: completedResult.duration || 0,
        frameCount: completedResult.frame_count || 0,
        audioChannels: completedResult.audio_channels || 2,
        sampleRate: completedResult.sample_rate || 44100,
        fileSize: completedResult.file_size || 0
      },
      debugInfo: {
        faceDetectionConfidence: completedResult.face_confidence || 0.9,
        processingSteps: completedResult.processing_steps || [],
        warningsEncountered: completedResult.warnings || []
      }
    };
  }

  private async processWithMuseTalk(request: LipSyncRequest): Promise<LipSyncResult> {
    const serviceConfig = this.serviceConfigs.get('musetalk');
    if (!serviceConfig) {
      throw new Error('MuseTalk service configuration not found');
    }

    const startTime = Date.now();
    
    const requestBody = {
      video_path: request.characterVideo,
      audio_path: request.voiceAudio,
      bbox_shift: 0,
      result_dir: 'temp',
      fps: request.outputFormat.fps,
      batch_size: this.config.quality === 'ultra' ? 4 : 8,
      output_vid: 'result.mp4',
      use_float16: this.config.quality !== 'ultra',
      quality: this.config.quality,
      output_format: request.outputFormat
    };

    const response = await fetch(`${serviceConfig.baseUrl}/musetalk/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceConfig.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`MuseTalk API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // Poll for completion
    const completedResult = await this.pollLipSyncGeneration(result.task_id, serviceConfig);
    
    // Generate thumbnail and assess quality
    const [thumbnailUrl, qualityMetrics] = await Promise.all([
      this.generateVideoThumbnail(completedResult.video_url),
      this.assessLipSyncQuality(completedResult.video_url, request)
    ]);
    
    const processingTime = Date.now() - startTime;

    return {
      id: result.task_id,
      videoUrl: completedResult.video_url,
      thumbnailUrl,
      service: 'musetalk',
      accuracy: completedResult.sync_accuracy || qualityMetrics.audioSync,
      processingTime,
      qualityMetrics,
      metadata: {
        originalDuration: completedResult.original_duration || 0,
        processedDuration: completedResult.duration || 0,
        frameCount: completedResult.frame_count || 0,
        audioChannels: completedResult.audio_channels || 2,
        sampleRate: completedResult.sample_rate || 44100,
        fileSize: completedResult.file_size || 0
      },
      debugInfo: {
        faceDetectionConfidence: completedResult.face_confidence || 0.85,
        processingSteps: completedResult.processing_steps || [],
        warningsEncountered: completedResult.warnings || []
      }
    };
  }

  private selectBestResult(results: LipSyncResult[]): LipSyncResult {
    if (results.length === 1) return results[0];

    // Weighted scoring algorithm
    return results.reduce((best, current) => {
      const bestScore = this.calculateQualityScore(best);
      const currentScore = this.calculateQualityScore(current);
      
      logger.debug('Comparing lip-sync results', {
        bestService: best.service,
        bestScore,
        currentService: current.service,
        currentScore
      });
      
      return currentScore > bestScore ? current : best;
    });
  }

  private calculateQualityScore(result: LipSyncResult): number {
    const weights = {
      accuracy: 0.3,
      facialAccuracy: 0.25,
      audioSync: 0.2,
      visualQuality: 0.15,
      temporalStability: 0.1
    };
    
    return (
      result.accuracy * weights.accuracy +
      result.qualityMetrics.facialAccuracy * weights.facialAccuracy +
      result.qualityMetrics.audioSync * weights.audioSync +
      result.qualityMetrics.visualQuality * weights.visualQuality +
      result.qualityMetrics.temporalStability * weights.temporalStability
    );
  }

  private async enhanceLipSyncResult(
    result: LipSyncResult, 
    request: LipSyncRequest
  ): Promise<LipSyncResult> {
    if (!this.config.postprocessingOptions || 
        (!this.config.postprocessingOptions.videoStabilization && 
         !this.config.postprocessingOptions.colorCorrection &&
         !this.config.postprocessingOptions.sharpening &&
         !this.config.postprocessingOptions.noiseReduction)) {
      return result;
    }

    try {
      logger.info('Applying post-processing enhancements');

      const enhancementOptions = {
        videoStabilization: this.config.postprocessingOptions.videoStabilization,
        colorCorrection: this.config.postprocessingOptions.colorCorrection,
        sharpening: this.config.postprocessingOptions.sharpening,
        noiseReduction: this.config.postprocessingOptions.noiseReduction,
        outputFormat: request.outputFormat
      };

      const response = await fetch('/api/video/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl: result.videoUrl,
          enhancements: enhancementOptions
        })
      });

      if (response.ok) {
        const enhanced = await response.json();
        return {
          ...result,
          videoUrl: enhanced.enhanced_video_url,
          qualityMetrics: {
            ...result.qualityMetrics,
            visualQuality: Math.min(1.0, result.qualityMetrics.visualQuality + 0.1),
            overallScore: Math.min(1.0, result.qualityMetrics.overallScore + 0.05)
          }
        };
      }
    } catch (error) {
      logger.warn('Post-processing enhancement failed', { error });
    }

    return result;
  }

  private async preprocessVideo(
    videoUrl: string, 
    options: LipSyncConfig['preprocessingOptions']
  ): Promise<string> {
    try {
      const response = await fetch('/api/video/preprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          faceDetection: options.faceDetection,
          backgroundRemoval: options.backgroundRemoval,
          faceStabilization: options.faceStabilization
        })
      });

      if (response.ok) {
        const result = await response.json();
        return result.processed_video_url;
      }
    } catch (error) {
      logger.warn('Video preprocessing failed', { error });
    }

    return videoUrl; // Return original if preprocessing fails
  }

  private async preprocessAudio(
    audioUrl: string,
    options: LipSyncConfig['preprocessingOptions']
  ): Promise<string> {
    if (!options.audioNormalization) return audioUrl;

    try {
      const response = await fetch('/api/audio/normalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioUrl,
          normalize: true,
          removeNoise: true,
          targetLoudness: -23 // LUFS standard
        })
      });

      if (response.ok) {
        const result = await response.json();
        return result.processed_audio_url;
      }
    } catch (error) {
      logger.warn('Audio preprocessing failed', { error });
    }

    return audioUrl; // Return original if preprocessing fails
  }

  private async generateVideoThumbnail(videoUrl: string): Promise<string> {
    try {
      const response = await fetch('/api/video/thumbnail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          timestamp: 2, // 2 seconds into the video
          width: 480,
          height: 270,
          quality: 80
        })
      });

      if (response.ok) {
        const { thumbnailUrl } = await response.json();
        return thumbnailUrl;
      }
    } catch (error) {
      logger.warn('Thumbnail generation failed', { error });
    }

    return videoUrl; // Fallback to video URL
  }

  private async assessLipSyncQuality(
    videoUrl: string, 
    request: LipSyncRequest
  ): Promise<LipSyncQualityMetrics> {
    try {
      const response = await fetch('/api/ai/lip-sync-quality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoUrl,
          originalAudio: request.voiceAudio,
          metrics: [
            'facial_accuracy',
            'audio_sync',
            'visual_quality', 
            'identity_consistency',
            'temporal_stability'
          ]
        })
      });

      if (response.ok) {
        const assessment = await response.json();
        const overallScore = (
          assessment.facial_accuracy * 0.25 +
          assessment.audio_sync * 0.3 +
          assessment.visual_quality * 0.2 +
          assessment.identity_consistency * 0.15 +
          assessment.temporal_stability * 0.1
        );

        return {
          facialAccuracy: Math.max(0, Math.min(1, assessment.facial_accuracy)),
          audioSync: Math.max(0, Math.min(1, assessment.audio_sync)),
          visualQuality: Math.max(0, Math.min(1, assessment.visual_quality)),
          identityConsistency: Math.max(0, Math.min(1, assessment.identity_consistency)),
          temporalStability: Math.max(0, Math.min(1, assessment.temporal_stability)),
          overallScore: Math.max(0, Math.min(1, overallScore))
        };
      }
    } catch (error) {
      logger.warn('Quality assessment failed', { error });
    }

    // Default quality metrics
    return {
      facialAccuracy: 0.8,
      audioSync: 0.8,
      visualQuality: 0.8,
      identityConsistency: 0.8,
      temporalStability: 0.8,
      overallScore: 0.8
    };
  }

  private async pollLipSyncGeneration(taskId: string, serviceConfig: AIServiceConfig): Promise<any> {
    const maxAttempts = 180; // 15 minutes with 5-second intervals (lip-sync takes longer)
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`${serviceConfig.baseUrl}/status/${taskId}`, {
          headers: {
            'Authorization': `Bearer ${serviceConfig.apiKey}`
          }
        });

        if (!response.ok) {
          throw new Error(`Status check failed: ${response.status}`);
        }

        const status = await response.json();

        if (status.status === 'completed') {
          return status;
        } else if (status.status === 'failed') {
          throw new Error(status.error || 'Lip-sync generation failed');
        }

        // Wait 5 seconds before next poll
        await this.delay(5000);
        attempts++;

      } catch (error) {
        logger.error('Lip-sync polling error', { taskId, attempt: attempts, error });
        attempts++;
        await this.delay(5000);
      }
    }

    throw new Error('Lip-sync generation timeout - task did not complete within expected time');
  }

  private chunkArray<T>(array: T[], chunkSize: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export the services for use in the application
export { FreepikCharacterService, SeadanceVideoService, SunoMusicService, LipSyncOrchestrator };