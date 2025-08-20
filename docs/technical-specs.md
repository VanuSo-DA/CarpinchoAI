# 🔧 Technical Specifications - CarpinchoAI

## Arquitectura del Sistema

### 1. Overview de la Arquitectura

CarpinchoAI utiliza una arquitectura moderna de microservicios basada en Next.js Full-Stack con integración de APIs de IA externas. El sistema está diseñado para escalabilidad, confiabilidad y performance óptima.

```mermaid
graph TB
    A[User Browser] --> B[Next.js Frontend]
    B --> C[Next.js API Routes]
    C --> D[Supabase Database]
    C --> E[Stripe Payments]
    C --> F[AI Services]
    C --> G[Cloudinary Storage]
    
    F --> F1[Veo API]
    F --> F2[ElevenLabs]
    F --> F3[RunwayML]
    
    G --> H[Global CDN]
    H --> A
```

---

## 2. Frontend Architecture

### 2.1 Technology Stack

```typescript
// Framework & Language
Next.js 15.0+ (App Router)
TypeScript 5.0+
React 18+

// Styling & UI
Tailwind CSS 3.4+
shadcn/ui components
Lucide icons
Framer Motion (animations)

// State Management
React Hooks
Context API
Zustand (complex state)

// Forms & Validation
React Hook Form
Zod validation
```

### 2.2 Folder Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth layout group
│   │   ├── login/               
│   │   └── signup/              
│   ├── (dashboard)/             # Protected layout group
│   │   ├── dashboard/           
│   │   ├── create/              # Video creation flow
│   │   └── settings/            
│   ├── api/                     # API routes
│   │   ├── auth/                # Authentication endpoints
│   │   ├── videos/              # Video management
│   │   ├── stripe/              # Payment webhooks
│   │   └── ai/                  # AI service integration
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
├── components/                   # Reusable components
│   ├── ui/                      # shadcn/ui components
│   ├── forms/                   # Form components
│   ├── carpincho/               # Carpincho-specific components
│   └── layouts/                 # Layout components
├── lib/                         # Utility libraries
│   ├── types/                   # TypeScript definitions
│   ├── hooks/                   # Custom React hooks
│   ├── utils.ts                 # Utility functions
│   ├── constants.ts             # App constants
│   ├── supabase.ts              # Supabase client
│   ├── stripe.ts                # Stripe configuration
│   └── ai/                      # AI service clients
└── middleware.ts                # Auth middleware
```

### 2.3 Component Architecture

```typescript
// Base Component Pattern
interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Form Component Pattern
interface FormProps<T> {
  initialData?: T;
  onSubmit: (data: T) => Promise<void>;
  isLoading?: boolean;
  validation?: ZodSchema<T>;
}

// Page Component Pattern
interface PageProps {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
}
```

### 2.4 State Management

```typescript
// Zustand Store Example
interface VideoCreationStore {
  // State
  currentStep: number;
  carpinchoConfig: CarpinchoConfig;
  scenarioConfig: ScenarioConfig;
  activityConfig: ActivityConfig;
  isGenerating: boolean;
  
  // Actions
  setStep: (step: number) => void;
  updateCarpincho: (config: Partial<CarpinchoConfig>) => void;
  updateScenario: (config: Partial<ScenarioConfig>) => void;
  updateActivity: (config: Partial<ActivityConfig>) => void;
  generateVideo: () => Promise<void>;
  reset: () => void;
}
```

---

## 3. Backend Architecture

### 3.1 API Routes Structure

```typescript
// API Route Pattern
interface APIRoute {
  GET?: (request: NextRequest) => Promise<NextResponse>;
  POST?: (request: NextRequest) => Promise<NextResponse>;
  PUT?: (request: NextRequest) => Promise<NextResponse>;
  DELETE?: (request: NextRequest) => Promise<NextResponse>;
}

// Error Handling
interface APIError {
  error: string;
  code: string;
  details?: any;
  timestamp: string;
}

// Success Response
interface APIResponse<T> {
  data: T;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
```

### 3.2 Database Schema (Supabase)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  avatar_url TEXT,
  subscription_tier VARCHAR(20) DEFAULT 'free',
  videos_generated_month INTEGER DEFAULT 0,
  total_videos_generated INTEGER DEFAULT 0,
  last_video_generated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Videos table
CREATE TABLE videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200),
  description TEXT,
  
  -- Carpincho Configuration
  carpincho_gender VARCHAR(10) NOT NULL, -- 'masculine', 'feminine', 'neutral'
  carpincho_voice VARCHAR(50) NOT NULL,
  carpincho_personality JSONB,
  
  -- Scenario Configuration
  scenario_category VARCHAR(50) NOT NULL, -- 'natural', 'urban', 'fantasy'
  scenario_name VARCHAR(100) NOT NULL,
  custom_background_url TEXT,
  
  -- Activity Configuration
  activity_type VARCHAR(50) NOT NULL,
  activity_props JSONB,
  message TEXT NOT NULL,
  message_duration INTEGER, -- in seconds
  
  -- Video Output
  video_url TEXT,
  thumbnail_url TEXT,
  duration INTEGER DEFAULT 15, -- in seconds
  resolution VARCHAR(10) DEFAULT '1080p', -- '720p', '1080p', '4K'
  aspect_ratio VARCHAR(10) DEFAULT '16:9', -- '16:9', '9:16', '1:1'
  file_size INTEGER, -- in bytes
  
  -- Generation Metadata
  generation_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  generation_started_at TIMESTAMP,
  generation_completed_at TIMESTAMP,
  generation_error TEXT,
  ai_provider VARCHAR(50), -- 'veo', 'runway', 'pika'
  generation_cost DECIMAL(10,4), -- in USD
  
  -- Engagement Metrics
  view_count INTEGER DEFAULT 0,
  download_count INTEGER DEFAULT 0,
  share_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  stripe_customer_id VARCHAR(100) UNIQUE,
  stripe_subscription_id VARCHAR(100) UNIQUE,
  status VARCHAR(20) NOT NULL, -- 'active', 'canceled', 'past_due', 'unpaid'
  plan_name VARCHAR(20) NOT NULL, -- 'free', 'pro', 'business', 'enterprise'
  plan_price_id VARCHAR(100),
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  canceled_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Usage tracking table
CREATE TABLE usage_tracking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL, -- 'video_generated', 'api_call', 'storage_used'
  resource_type VARCHAR(50), -- 'video', 'api', 'storage'
  quantity INTEGER DEFAULT 1,
  cost DECIMAL(10,4), -- in USD
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Analytics events table
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id VARCHAR(100),
  event_name VARCHAR(100) NOT NULL,
  event_properties JSONB,
  user_properties JSONB,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

### 3.3 Database Indexes

```sql
-- Performance indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX idx_videos_user_id ON videos(user_id);
CREATE INDEX idx_videos_status ON videos(generation_status);
CREATE INDEX idx_videos_created_at ON videos(created_at DESC);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_customer ON subscriptions(stripe_customer_id);
CREATE INDEX idx_usage_tracking_user_id_created_at ON usage_tracking(user_id, created_at DESC);
CREATE INDEX idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_timestamp ON analytics_events(timestamp DESC);
```

### 3.4 Row Level Security (RLS)

```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own videos" ON videos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own videos" ON videos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own videos" ON videos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own videos" ON videos
  FOR DELETE USING (auth.uid() = user_id);
```

---

## 4. AI Integration Architecture

### 4.1 AI Service Abstraction

```typescript
// Base AI Service Interface
interface AIService {
  name: string;
  generateVideo: (config: VideoGenerationConfig) => Promise<VideoResult>;
  generateVoice: (config: VoiceGenerationConfig) => Promise<VoiceResult>;
  checkStatus: (jobId: string) => Promise<GenerationStatus>;
  estimateCost: (config: VideoGenerationConfig) => Promise<number>;
}

// Video Generation Configuration
interface VideoGenerationConfig {
  prompt: string;
  duration: number; // seconds
  resolution: '720p' | '1080p' | '4K';
  aspectRatio: '16:9' | '9:16' | '1:1';
  style?: string;
  seed?: number;
  backgroundImage?: string;
}

// Voice Generation Configuration
interface VoiceGenerationConfig {
  text: string;
  voiceId: string;
  stability?: number;
  similarityBoost?: number;
  style?: number;
}

// Generation Results
interface VideoResult {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  thumbnailUrl?: string;
  cost: number;
  metadata?: any;
}

interface VoiceResult {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  audioUrl?: string;
  cost: number;
  metadata?: any;
}
```

### 4.2 Veo API Integration

```typescript
class VeoService implements AIService {
  name = 'veo';
  private apiKey: string;
  private baseUrl = 'https://api.veo.google.com/v1';

  async generateVideo(config: VideoGenerationConfig): Promise<VideoResult> {
    const prompt = this.buildPrompt(config);
    
    const response = await fetch(`${this.baseUrl}/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        duration: config.duration,
        resolution: config.resolution,
        aspect_ratio: config.aspectRatio,
        webhook_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/ai/webhook/veo`,
      }),
    });

    const data = await response.json();
    
    return {
      jobId: data.job_id,
      status: 'pending',
      cost: this.calculateCost(config),
    };
  }

  private buildPrompt(config: VideoGenerationConfig): string {
    // Build detailed prompt for video generation
    // Include carpincho character description, scenario, activity
    return `${config.prompt}. Photorealistic, high quality, cinematic lighting.`;
  }

  private calculateCost(config: VideoGenerationConfig): number {
    // Cost calculation based on resolution and duration
    const baseCost = 0.10; // $0.10 per second base
    const resolutionMultiplier = {
      '720p': 1.0,
      '1080p': 2.0,
      '4K': 4.0,
    };
    
    return baseCost * config.duration * resolutionMultiplier[config.resolution];
  }
}
```

### 4.3 ElevenLabs Integration

```typescript
class ElevenLabsService {
  private apiKey: string;
  private baseUrl = 'https://api.elevenlabs.io/v1';

  async generateVoice(config: VoiceGenerationConfig): Promise<VoiceResult> {
    const response = await fetch(`${this.baseUrl}/text-to-speech/${config.voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: config.text,
        voice_settings: {
          stability: config.stability || 0.75,
          similarity_boost: config.similarityBoost || 0.75,
          style: config.style || 0.5,
        },
        model_id: 'eleven_multilingual_v2',
      }),
    });

    if (response.ok) {
      const audioBuffer = await response.arrayBuffer();
      const audioUrl = await this.uploadToCloudinary(audioBuffer);
      
      return {
        jobId: `elevenlabs_${Date.now()}`,
        status: 'completed',
        audioUrl,
        cost: this.calculateCost(config.text),
      };
    }

    throw new Error('Voice generation failed');
  }

  private calculateCost(text: string): number {
    // ElevenLabs charges per character
    const pricePerCharacter = 0.0001; // $0.0001 per character
    return text.length * pricePerCharacter;
  }
}
```

### 4.4 Generation Queue System

```typescript
interface GenerationJob {
  id: string;
  userId: string;
  videoId: string;
  type: 'video' | 'voice';
  config: VideoGenerationConfig | VoiceGenerationConfig;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  attempts: number;
  maxAttempts: number;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
}

class GenerationQueue {
  private jobs: Map<string, GenerationJob> = new Map();
  private processing = false;

  async addJob(job: Omit<GenerationJob, 'id' | 'status' | 'attempts' | 'createdAt'>): Promise<string> {
    const id = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const generationJob: GenerationJob = {
      ...job,
      id,
      status: 'queued',
      attempts: 0,
      createdAt: new Date(),
    };

    this.jobs.set(id, generationJob);
    
    // Start processing if not already running
    if (!this.processing) {
      this.processQueue();
    }

    return id;
  }

  private async processQueue(): Promise<void> {
    this.processing = true;

    while (this.jobs.size > 0) {
      const queuedJobs = Array.from(this.jobs.values())
        .filter(job => job.status === 'queued')
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

      if (queuedJobs.length === 0) {
        break;
      }

      const job = queuedJobs[0];
      await this.processJob(job);
    }

    this.processing = false;
  }

  private async processJob(job: GenerationJob): Promise<void> {
    try {
      job.status = 'processing';
      job.startedAt = new Date();
      job.attempts++;

      // Process based on job type
      if (job.type === 'video') {
        await this.processVideoJob(job);
      } else if (job.type === 'voice') {
        await this.processVoiceJob(job);
      }

      job.status = 'completed';
      job.completedAt = new Date();
      
      // Remove from queue
      this.jobs.delete(job.id);
      
    } catch (error) {
      job.error = error.message;
      
      if (job.attempts >= job.maxAttempts) {
        job.status = 'failed';
        // Notify user of failure
        await this.notifyJobFailure(job);
        this.jobs.delete(job.id);
      } else {
        job.status = 'queued';
        // Retry after delay
        setTimeout(() => this.processQueue(), 5000);
      }
    }
  }
}
```

---

## 5. Storage & CDN Architecture

### 5.1 Cloudinary Configuration

```typescript
interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  secure: boolean;
}

class CloudinaryService {
  private cloudinary: any;

  constructor(config: CloudinaryConfig) {
    this.cloudinary = require('cloudinary').v2;
    this.cloudinary.config(config);
  }

  async uploadVideo(
    buffer: Buffer,
    options: {
      folder?: string;
      public_id?: string;
      quality?: string;
      format?: string;
      transformation?: any[];
    } = {}
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      this.cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: options.folder || 'carpincho-videos',
          public_id: options.public_id,
          quality: options.quality || 'auto',
          format: options.format || 'mp4',
          transformation: options.transformation,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result.secure_url);
        }
      ).end(buffer);
    });
  }

  async generateThumbnail(videoUrl: string): Promise<string> {
    const publicId = this.extractPublicId(videoUrl);
    
    return this.cloudinary.url(publicId, {
      resource_type: 'video',
      format: 'jpg',
      transformation: [
        { width: 1280, height: 720, crop: 'fill' },
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    });
  }

  async applyWatermark(videoUrl: string, plan: string): Promise<string> {
    if (plan === 'free') {
      const publicId = this.extractPublicId(videoUrl);
      
      return this.cloudinary.url(publicId, {
        resource_type: 'video',
        transformation: [
          {
            overlay: 'carpincho-watermark',
            gravity: 'south_east',
            x: 20,
            y: 20,
            opacity: 80
          }
        ]
      });
    }
    
    return videoUrl; // No watermark for paid plans
  }
}
```

### 5.2 File Organization

```
Cloudinary Structure:
/carpincho-videos/
├── user-{userId}/
│   ├── videos/
│   │   ├── {videoId}.mp4
│   │   └── {videoId}_thumbnail.jpg
│   └── custom-backgrounds/
│       └── {backgroundId}.jpg
├── system/
│   ├── watermarks/
│   │   └── carpincho-watermark.png
│   └── default-backgrounds/
│       ├── natural/
│       ├── urban/
│       └── fantasy/
└── temp/
    ├── processing/
    └── uploads/
```

---

## 6. Authentication & Security

### 6.1 Supabase Auth Configuration

```typescript
// Supabase Auth Configuration
interface AuthConfig {
  jwt: {
    expiryLimit: 3600; // 1 hour
    secret: string;
  };
  external: {
    google: {
      enabled: true;
      clientId: string;
      secret: string;
    };
    facebook: {
      enabled: true;
      clientId: string;
      secret: string;
    };
  };
  email: {
    enableSignups: true;
    enableConfirmations: true;
    template: {
      confirmSignup: string;
      resetPassword: string;
    };
  };
}

// Auth Middleware
export async function middleware(request: NextRequest) {
  const { supabase, response } = createMiddlewareClient({
    req: request,
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Protected routes
  const protectedRoutes = ['/dashboard', '/create', '/settings'];
  const isProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  );

  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect authenticated users away from auth pages
  const authRoutes = ['/login', '/signup'];
  const isAuthRoute = authRoutes.includes(request.nextUrl.pathname);

  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}
```

### 6.2 API Security

```typescript
// API Route Protection
export function withAuth<T extends any[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    const request = args[0] as NextRequest;
    
    try {
      const token = request.headers.get('authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        );
      }

      const { data: { user }, error } = await supabase.auth.getUser(token);
      
      if (error || !user) {
        return NextResponse.json(
          { error: 'Invalid token' },
          { status: 401 }
        );
      }

      // Add user to request context
      (request as any).user = user;
      
      return handler(...args);
      
    } catch (error) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }
  };
}

// Rate Limiting
interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  keyGenerator: (request: NextRequest) => string;
}

export function withRateLimit(config: RateLimitConfig) {
  const requests = new Map<string, number[]>();

  return function<T extends any[]>(
    handler: (...args: T) => Promise<NextResponse>
  ) {
    return async (...args: T): Promise<NextResponse> => {
      const request = args[0] as NextRequest;
      const key = config.keyGenerator(request);
      const now = Date.now();
      
      const userRequests = requests.get(key) || [];
      const validRequests = userRequests.filter(
        time => now - time < config.windowMs
      );

      if (validRequests.length >= config.maxRequests) {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { status: 429 }
        );
      }

      validRequests.push(now);
      requests.set(key, validRequests);

      return handler(...args);
    };
  };
}
```

---

## 7. Performance & Monitoring

### 7.1 Performance Metrics

```typescript
// Performance Monitoring
interface PerformanceMetrics {
  // Frontend Metrics
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
  
  // Backend Metrics
  apiResponseTime: number;
  databaseQueryTime: number;
  aiGenerationTime: number;
  
  // Business Metrics
  conversionRate: number;
  userRetention: number;
  videoGenerationSuccessRate: number;
}

class PerformanceMonitor {
  async trackWebVitals(metrics: WebVitalsMetrics): Promise<void> {
    await fetch('/api/analytics/web-vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...metrics,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      }),
    });
  }

  async trackAPIPerformance(
    endpoint: string,
    duration: number,
    status: number
  ): Promise<void> {
    await fetch('/api/analytics/api-performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint,
        duration,
        status,
        timestamp: Date.now(),
      }),
    });
  }
}
```

### 7.2 Error Tracking

```typescript
// Error Boundary for React Components
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('React Error Boundary:', error, errorInfo);
    
    // Send error to monitoring service
    this.logError(error, errorInfo);
  }

  private async logError(error: Error, errorInfo: React.ErrorInfo) {
    await fetch('/api/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      }),
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-xl font-semibold mb-4">Algo salió mal</h1>
            <p className="text-gray-600 mb-4">
              Por favor recarga la página o contacta soporte.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## 8. Deployment & DevOps

### 8.1 Vercel Configuration

```javascript
// vercel.json
{
  "version": 2,
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1", "lhr1", "hnd1"],
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 300
    }
  },
  "rewrites": [
    {
      "source": "/api/ai/webhook/:path*",
      "destination": "/api/ai/webhook/:path*"
    }
  ],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        },
        {
          "key": "Access-Control-Allow-Methods",
          "value": "GET, POST, PUT, DELETE, OPTIONS"
        },
        {
          "key": "Access-Control-Allow-Headers",
          "value": "Content-Type, Authorization"
        }
      ]
    }
  ]
}

// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['cloudinary']
  },
  images: {
    domains: ['res.cloudinary.com'],
    formats: ['image/webp', 'image/avif']
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false
      };
    }
    return config;
  }
};

module.exports = nextConfig;
```

### 8.2 Environment Variables

```bash
# Production Environment Variables
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI APIs
VEO_API_KEY=your_veo_api_key
ELEVENLABS_API_KEY=your_elevenlabs_key
RUNWAY_API_KEY=your_runway_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# App Configuration
NEXT_PUBLIC_APP_URL=https://carpincho.ai
NODE_ENV=production
```

### 8.3 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test

  deploy:
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 9. Security Specifications

### 9.1 Data Protection

```typescript
// Data Encryption
interface EncryptionService {
  encrypt(data: string): string;
  decrypt(encryptedData: string): string;
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

// PII Data Handling
interface PIIHandler {
  anonymize(data: any): any;
  mask(email: string): string; // user@domain.com -> u***@d*****.com
  redact(text: string): string; // Remove sensitive information
}

// GDPR Compliance
interface GDPRService {
  exportUserData(userId: string): Promise<any>;
  deleteUserData(userId: string): Promise<void>;
  requestDataProcessing(userId: string, purpose: string): Promise<boolean>;
}
```

### 9.2 Content Security Policy

```typescript
// CSP Configuration
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: https://res.cloudinary.com;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self' https://api.supabase.co https://api.stripe.com;
  media-src 'self' https://res.cloudinary.com;
  frame-src https://js.stripe.com;
`;
```

---

## 10. API Documentation

### 10.1 REST API Endpoints

```typescript
// Video Management API
interface VideoAPI {
  // Create new video generation job
  'POST /api/videos': {
    body: VideoCreationRequest;
    response: { jobId: string; estimatedTime: number };
  };
  
  // Get video generation status
  'GET /api/videos/:id/status': {
    response: VideoGenerationStatus;
  };
  
  // Get user's videos
  'GET /api/videos': {
    query: { page?: number; limit?: number; status?: string };
    response: PaginatedResponse<Video>;
  };
  
  // Update video metadata
  'PUT /api/videos/:id': {
    body: Partial<VideoMetadata>;
    response: Video;
  };
  
  // Delete video
  'DELETE /api/videos/:id': {
    response: { success: boolean };
  };
}

// User Management API
interface UserAPI {
  // Get user profile
  'GET /api/user/profile': {
    response: UserProfile;
  };
  
  // Update user profile
  'PUT /api/user/profile': {
    body: Partial<UserProfile>;
    response: UserProfile;
  };
  
  // Get user usage statistics
  'GET /api/user/usage': {
    query: { period?: 'month' | 'year' };
    response: UsageStatistics;
  };
}
```

### 10.2 Webhook Endpoints

```typescript
// Stripe Webhooks
interface StripeWebhooks {
  'POST /api/stripe/webhook': {
    body: StripeEvent;
    response: { received: boolean };
  };
}

// AI Service Webhooks
interface AIWebhooks {
  'POST /api/ai/webhook/veo': {
    body: VeoWebhookPayload;
    response: { processed: boolean };
  };
  
  'POST /api/ai/webhook/runway': {
    body: RunwayWebhookPayload;
    response: { processed: boolean };
  };
}
```

---

**Última Actualización**: Agosto 2024  
**Versión**: 1.0  
**Mantenido por**: Development Team CarpinchoAI