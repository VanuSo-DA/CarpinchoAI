# 📋 Best Practices - CarpinchoAI

## Desarrollo y Arquitectura

### 1. Principios de Desarrollo

#### Clean Code
```typescript
// ✅ Bueno: Función clara y específica
async function generateCarpinchoVideo(config: VideoConfig): Promise<VideoResult> {
  validateConfig(config);
  const prompt = buildVideoPrompt(config);
  const result = await aiService.generateVideo(prompt);
  return processVideoResult(result);
}

// ❌ Malo: Función ambigua y genérica
async function doStuff(data: any): Promise<any> {
  // lógica confusa...
}
```

#### TypeScript First
```typescript
// ✅ Bueno: Tipos explícitos y interfaces claras
interface CarpinchoConfig {
  gender: 'masculine' | 'feminine' | 'neutral';
  voiceId: string;
  personality: PersonalityTraits;
}

interface VideoGenerationRequest {
  carpincho: CarpinchoConfig;
  scenario: ScenarioConfig;
  activity: ActivityConfig;
  message: string;
}

// ❌ Malo: Tipos any en todas partes
function createVideo(data: any): any {
  return data.something;
}
```

#### Error Handling
```typescript
// ✅ Bueno: Error handling granular
class VideoGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'VideoGenerationError';
  }
}

async function generateVideo(config: VideoConfig): Promise<VideoResult> {
  try {
    return await aiService.generate(config);
  } catch (error) {
    if (error.code === 'RATE_LIMIT') {
      throw new VideoGenerationError(
        'Rate limit exceeded. Please wait before trying again.',
        'RATE_LIMIT',
        true
      );
    }
    throw new VideoGenerationError(
      'Video generation failed. Please try again.',
      'GENERATION_FAILED',
      true
    );
  }
}

// ❌ Malo: Error handling genérico
async function generateVideo(config: any) {
  try {
    return await aiService.generate(config);
  } catch (error) {
    console.log('Error:', error);
    throw error;
  }
}
```

---

### 2. Arquitectura de Componentes

#### Composición sobre Herencia
```typescript
// ✅ Bueno: Componentes composables
interface VideoPlayerProps {
  src: string;
  poster?: string;
  controls?: boolean;
  autoPlay?: boolean;
  onPlay?: () => void;
  onEnded?: () => void;
}

function VideoPlayer({ src, poster, controls = true, ...props }: VideoPlayerProps) {
  return (
    <video
      src={src}
      poster={poster}
      controls={controls}
      className="w-full h-auto rounded-lg"
      {...props}
    />
  );
}

// Uso flexible
<VideoPlayer 
  src={video.url}
  poster={video.thumbnail}
  onPlay={() => trackEvent('video_play')}
/>

// ❌ Malo: Componente monolítico
function VideoPlayerWithEverything() {
  // 200 líneas de lógica mezclada...
}
```

#### Hooks Personalizados
```typescript
// ✅ Bueno: Lógica reutilizable en hooks
function useVideoGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const generateVideo = useCallback(async (config: VideoConfig) => {
    setIsGenerating(true);
    setError(null);
    setProgress(0);

    try {
      const jobId = await videoService.startGeneration(config);
      
      // Poll for progress
      const interval = setInterval(async () => {
        const status = await videoService.getStatus(jobId);
        setProgress(status.progress);
        
        if (status.completed) {
          clearInterval(interval);
          setIsGenerating(false);
          return status.result;
        }
      }, 1000);
      
    } catch (err) {
      setError(err.message);
      setIsGenerating(false);
    }
  }, []);

  return { isGenerating, progress, error, generateVideo };
}

// Uso en componentes
function VideoCreationForm() {
  const { isGenerating, progress, error, generateVideo } = useVideoGeneration();
  
  // Render logic...
}
```

#### Estado Inmutable
```typescript
// ✅ Bueno: Estado inmutable con Immer
import { produce } from 'immer';

interface VideoCreationState {
  currentStep: number;
  config: VideoConfig;
  isValid: boolean;
}

const videoCreationReducer = (state: VideoCreationState, action: Action) => {
  return produce(state, draft => {
    switch (action.type) {
      case 'SET_CARPINCHO_CONFIG':
        draft.config.carpincho = action.payload;
        draft.isValid = validateConfig(draft.config);
        break;
      case 'NEXT_STEP':
        draft.currentStep = Math.min(draft.currentStep + 1, 4);
        break;
    }
  });
};

// ❌ Malo: Mutación directa
const badReducer = (state: any, action: any) => {
  state.config.carpincho = action.payload; // Mutación!
  return state;
};
```

---

### 3. Performance y Optimización

#### Lazy Loading y Code Splitting
```typescript
// ✅ Bueno: Lazy loading por rutas
const VideoCreationPage = lazy(() => import('@/app/create/page'));
const DashboardPage = lazy(() => import('@/app/dashboard/page'));

// ✅ Bueno: Componentes pesados lazy
const VideoEditor = lazy(() => import('@/components/VideoEditor'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/create" element={<VideoCreationPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </Suspense>
  );
}
```

#### Optimización de Imágenes
```typescript
// ✅ Bueno: Next.js Image con optimización
import Image from 'next/image';

function ScenarioOption({ scenario }: { scenario: Scenario }) {
  return (
    <div className="relative aspect-video">
      <Image
        src={scenario.thumbnailUrl}
        alt={scenario.name}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover rounded-lg"
        priority={scenario.isPopular}
      />
    </div>
  );
}

// ❌ Malo: img tag sin optimización
function BadScenarioOption({ scenario }) {
  return <img src={scenario.fullSizeUrl} alt={scenario.name} />;
}
```

#### Memoización Estratégica
```typescript
// ✅ Bueno: Memoización donde importa
const ExpensiveVideoPreview = memo(function VideoPreview({ 
  config, 
  onUpdate 
}: VideoPreviewProps) {
  const previewData = useMemo(() => {
    return computeExpensivePreview(config);
  }, [config.carpincho, config.scenario, config.activity]);

  return <div>{/* Render preview */}</div>;
});

// ❌ Malo: Memoización innecesaria
const SimpleButton = memo(function Button({ onClick, children }) {
  return <button onClick={onClick}>{children}</button>;
});
```

---

### 4. Gestión de Estado

#### Zustand para Estado Global
```typescript
// ✅ Bueno: Store bien estructurado
interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  
  // Video Creation
  creationState: VideoCreationState;
  
  // UI
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
}

interface AppActions {
  // Auth actions
  setUser: (user: User | null) => void;
  logout: () => void;
  
  // Creation actions
  updateCreationConfig: (config: Partial<VideoConfig>) => void;
  resetCreation: () => void;
  
  // UI actions
  toggleTheme: () => void;
  toggleSidebar: () => void;
}

const useAppStore = create<AppState & AppActions>((set, get) => ({
  // State
  user: null,
  isAuthenticated: false,
  creationState: initialCreationState,
  theme: 'light',
  sidebarOpen: false,
  
  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => set({ user: null, isAuthenticated: false }),
  
  updateCreationConfig: (config) => set((state) => ({
    creationState: {
      ...state.creationState,
      config: { ...state.creationState.config, ...config }
    }
  })),
  
  resetCreation: () => set({ creationState: initialCreationState }),
  toggleTheme: () => set((state) => ({ 
    theme: state.theme === 'light' ? 'dark' : 'light' 
  })),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen }))
}));
```

#### Context para Estado Local
```typescript
// ✅ Bueno: Context para componentes relacionados
interface VideoCreationContextValue {
  config: VideoConfig;
  currentStep: number;
  isValid: boolean;
  updateConfig: (updates: Partial<VideoConfig>) => void;
  nextStep: () => void;
  prevStep: () => void;
}

const VideoCreationContext = createContext<VideoCreationContextValue | null>(null);

export function VideoCreationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(videoCreationReducer, initialState);
  
  const value = useMemo(() => ({
    ...state,
    updateConfig: (updates: Partial<VideoConfig>) => 
      dispatch({ type: 'UPDATE_CONFIG', payload: updates }),
    nextStep: () => dispatch({ type: 'NEXT_STEP' }),
    prevStep: () => dispatch({ type: 'PREV_STEP' })
  }), [state]);
  
  return (
    <VideoCreationContext.Provider value={value}>
      {children}
    </VideoCreationContext.Provider>
  );
}

export function useVideoCreation() {
  const context = useContext(VideoCreationContext);
  if (!context) {
    throw new Error('useVideoCreation must be used within VideoCreationProvider');
  }
  return context;
}
```

---

### 5. API y Backend

#### Diseño de APIs REST
```typescript
// ✅ Bueno: APIs consistentes y predecibles
// GET /api/videos - Listar videos del usuario
// GET /api/videos/:id - Obtener video específico
// POST /api/videos - Crear nuevo video
// PUT /api/videos/:id - Actualizar video
// DELETE /api/videos/:id - Eliminar video

// Respuestas consistentes
interface APIResponse<T> {
  data: T;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

interface APIError {
  error: string;
  code: string;
  details?: any;
  timestamp: string;
}

// ❌ Malo: APIs inconsistentes
// GET /videos/list
// GET /getVideo?id=123
// POST /createVideo
// POST /update-video
```

#### Validación con Zod
```typescript
// ✅ Bueno: Validación robusta
import { z } from 'zod';

const VideoConfigSchema = z.object({
  carpincho: z.object({
    gender: z.enum(['masculine', 'feminine', 'neutral']),
    voiceId: z.string().min(1),
    personality: z.object({
      energy: z.number().min(0).max(1),
      friendliness: z.number().min(0).max(1)
    })
  }),
  scenario: z.object({
    category: z.enum(['natural', 'urban', 'fantasy']),
    name: z.string().min(1),
    customBackgroundUrl: z.string().url().optional()
  }),
  message: z.string().min(1).max(200)
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const config = VideoConfigSchema.parse(body);
    
    // Process valid config...
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }
    throw error;
  }
}
```

#### Rate Limiting
```typescript
// ✅ Bueno: Rate limiting granular
interface RateLimitRule {
  windowMs: number;
  maxRequests: number;
  keyGenerator: (req: NextRequest) => string;
  skipIf?: (req: NextRequest) => boolean;
}

const rateLimitRules = {
  videoGeneration: {
    windowMs: 60 * 60 * 1000, // 1 hora
    maxRequests: 10,
    keyGenerator: (req) => getUserId(req),
    skipIf: (req) => getUserPlan(req) === 'enterprise'
  },
  
  apiCalls: {
    windowMs: 60 * 1000, // 1 minuto
    maxRequests: 100,
    keyGenerator: (req) => req.ip
  }
};

function withRateLimit(rule: RateLimitRule) {
  return function(handler: Function) {
    return async (req: NextRequest) => {
      if (rule.skipIf?.(req)) {
        return handler(req);
      }
      
      const key = rule.keyGenerator(req);
      const isAllowed = await checkRateLimit(key, rule);
      
      if (!isAllowed) {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { status: 429 }
        );
      }
      
      return handler(req);
    };
  };
}
```

---

### 6. Seguridad

#### Autenticación y Autorización
```typescript
// ✅ Bueno: Middleware de auth robusto
export async function authMiddleware(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return new Response('Invalid token', { status: 401 });
    }
    
    // Add user to request context
    request.headers.set('x-user-id', user.id);
    request.headers.set('x-user-email', user.email);
    
  } catch (error) {
    return new Response('Authentication failed', { status: 401 });
  }
}

// Row Level Security
function withUserAccess(handler: Function) {
  return async (request: NextRequest) => {
    const userId = request.headers.get('x-user-id');
    const resourceUserId = request.url.includes('user_id');
    
    if (userId !== resourceUserId) {
      return new Response('Forbidden', { status: 403 });
    }
    
    return handler(request);
  };
}
```

#### Sanitización de Datos
```typescript
// ✅ Bueno: Sanitización rigurosa
import DOMPurify from 'isomorphic-dompurify';

function sanitizeUserInput(input: string): string {
  // Remove HTML tags
  const cleaned = DOMPurify.sanitize(input, { ALLOWED_TAGS: [] });
  
  // Limit length
  const truncated = cleaned.slice(0, 200);
  
  // Remove potentially dangerous characters
  const safe = truncated.replace(/[<>\"']/g, '');
  
  return safe.trim();
}

// Validar URLs de imagen
function isValidImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['https:', 'http:'].includes(parsed.protocol) &&
           /\.(jpg|jpeg|png|gif|webp)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}
```

#### Secrets Management
```typescript
// ✅ Bueno: Configuración segura
interface AppConfig {
  supabase: {
    url: string;
    anonKey: string;
    serviceRoleKey: string;
  };
  stripe: {
    publicKey: string;
    secretKey: string;
    webhookSecret: string;
  };
  ai: {
    veoApiKey: string;
    elevenLabsKey: string;
  };
}

function loadConfig(): AppConfig {
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'STRIPE_SECRET_KEY',
    'VEO_API_KEY'
  ];
  
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Missing required environment variable: ${envVar}`);
    }
  }
  
  return {
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!
    },
    // ... rest of config
  };
}

// ❌ Malo: Hardcoded secrets
const config = {
  apiKey: 'sk-1234567890abcdef', // ¡Nunca!
  secret: process.env.SECRET || 'default-secret' // ¡Tampoco!
};
```

---

### 7. Testing

#### Testing Strategy
```typescript
// ✅ Bueno: Tests unitarios focalizados
describe('VideoConfigValidator', () => {
  it('should validate correct config', () => {
    const validConfig = {
      carpincho: {
        gender: 'feminine' as const,
        voiceId: 'voice_123',
        personality: { energy: 0.8, friendliness: 0.9 }
      },
      scenario: {
        category: 'natural' as const,
        name: 'Forest River'
      },
      message: 'Hello world!'
    };
    
    expect(validateVideoConfig(validConfig)).toBe(true);
  });
  
  it('should reject invalid gender', () => {
    const invalidConfig = {
      // ... valid fields
      carpincho: { gender: 'invalid' }
    };
    
    expect(() => validateVideoConfig(invalidConfig)).toThrow('Invalid gender');
  });
});

// Tests de integración
describe('Video Generation API', () => {
  it('should create video generation job', async () => {
    const response = await request(app)
      .post('/api/videos')
      .set('Authorization', `Bearer ${testToken}`)
      .send(validVideoConfig)
      .expect(200);
      
    expect(response.body).toHaveProperty('jobId');
    expect(response.body.estimatedTime).toBeGreaterThan(0);
  });
});
```

#### E2E Testing con Playwright
```typescript
// ✅ Bueno: E2E críticos
import { test, expect } from '@playwright/test';

test('complete video creation flow', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  // Create video
  await page.goto('/create');
  
  // Step 1: Configure carpincho
  await page.click('[data-testid="gender-feminine"]');
  await page.click('[data-testid="voice-friendly"]');
  await page.click('[data-testid="next-step"]');
  
  // Step 2: Select scenario
  await page.click('[data-testid="scenario-natural"]');
  await page.click('[data-testid="scenario-forest"]');
  await page.click('[data-testid="next-step"]');
  
  // Step 3: Activity and message
  await page.click('[data-testid="activity-presenting"]');
  await page.fill('textarea[name="message"]', 'Welcome to my channel!');
  await page.click('[data-testid="next-step"]');
  
  // Step 4: Generate
  await page.click('[data-testid="generate-video"]');
  
  // Wait for generation (with timeout)
  await expect(page.locator('[data-testid="video-player"]')).toBeVisible({ 
    timeout: 120000 
  });
  
  // Verify video can be downloaded
  const downloadPromise = page.waitForEvent('download');
  await page.click('[data-testid="download-video"]');
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.mp4$/);
});
```

---

### 8. Monitoreo y Analytics

#### Error Tracking
```typescript
// ✅ Bueno: Error tracking estructurado
interface ErrorContext {
  userId?: string;
  action: string;
  metadata?: Record<string, any>;
  userAgent?: string;
  url?: string;
}

class ErrorTracker {
  static async captureError(
    error: Error, 
    context: ErrorContext
  ): Promise<void> {
    const errorData = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      ...context
    };
    
    // Log to database
    await supabase.from('error_logs').insert(errorData);
    
    // Send to external service (Sentry, LogRocket, etc.)
    if (process.env.NODE_ENV === 'production') {
      await this.sendToExternalService(errorData);
    }
    
    // Alert for critical errors
    if (this.isCriticalError(error)) {
      await this.sendAlert(errorData);
    }
  }
  
  private static isCriticalError(error: Error): boolean {
    return error.message.includes('payment') ||
           error.message.includes('generation failed') ||
           error.name === 'DatabaseError';
  }
}

// Usage in components
function VideoCreationForm() {
  const handleSubmit = async (data: VideoConfig) => {
    try {
      await generateVideo(data);
    } catch (error) {
      await ErrorTracker.captureError(error, {
        action: 'video_generation',
        userId: user.id,
        metadata: { config: data }
      });
      
      // Show user-friendly error
      toast.error('Failed to generate video. Please try again.');
    }
  };
}
```

#### Performance Monitoring
```typescript
// ✅ Bueno: Performance tracking
class PerformanceMonitor {
  static startTimer(operation: string): string {
    const timerId = `${operation}_${Date.now()}`;
    performance.mark(`${timerId}_start`);
    return timerId;
  }
  
  static endTimer(timerId: string, metadata?: Record<string, any>): void {
    const endMark = `${timerId}_end`;
    performance.mark(endMark);
    
    const startMark = `${timerId}_start`;
    performance.measure(timerId, startMark, endMark);
    
    const measure = performance.getEntriesByName(timerId)[0];
    
    this.recordMetric({
      operation: timerId.split('_')[0],
      duration: measure.duration,
      timestamp: Date.now(),
      ...metadata
    });
    
    // Cleanup
    performance.clearMarks(startMark);
    performance.clearMarks(endMark);
    performance.clearMeasures(timerId);
  }
  
  private static async recordMetric(data: any): Promise<void> {
    // Send to analytics service
    await fetch('/api/analytics/performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  }
}

// Usage
async function generateVideo(config: VideoConfig) {
  const timerId = PerformanceMonitor.startTimer('video_generation');
  
  try {
    const result = await aiService.generateVideo(config);
    
    PerformanceMonitor.endTimer(timerId, {
      success: true,
      duration: result.duration,
      resolution: config.resolution
    });
    
    return result;
    
  } catch (error) {
    PerformanceMonitor.endTimer(timerId, {
      success: false,
      error: error.message
    });
    throw error;
  }
}
```

#### Business Metrics
```typescript
// ✅ Bueno: Event tracking para business metrics
interface AnalyticsEvent {
  event: string;
  userId?: string;
  properties?: Record<string, any>;
  timestamp?: number;
}

class AnalyticsTracker {
  static track(event: AnalyticsEvent): void {
    const eventData = {
      ...event,
      timestamp: event.timestamp || Date.now(),
      sessionId: this.getSessionId(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    // Send to analytics service
    this.sendEvent(eventData);
    
    // Store locally for offline scenarios
    this.storeLocally(eventData);
  }
  
  // Conversion funnel tracking
  static trackFunnelStep(step: string, metadata?: Record<string, any>): void {
    this.track({
      event: 'funnel_step',
      properties: {
        step,
        ...metadata
      }
    });
  }
  
  // Revenue tracking
  static trackRevenue(amount: number, currency: string, plan: string): void {
    this.track({
      event: 'revenue',
      properties: {
        amount,
        currency,
        plan,
        value: amount // For LTV calculations
      }
    });
  }
}

// Usage throughout the app
function VideoCreationStep1() {
  useEffect(() => {
    AnalyticsTracker.trackFunnelStep('carpincho_config_viewed');
  }, []);
  
  const handleNext = () => {
    AnalyticsTracker.trackFunnelStep('carpincho_config_completed', {
      gender: selectedGender,
      voice: selectedVoice
    });
  };
}

function PaymentSuccess() {
  useEffect(() => {
    AnalyticsTracker.trackRevenue(29, 'USD', 'pro');
    AnalyticsTracker.trackFunnelStep('payment_completed');
  }, []);
}
```

---

### 9. Deployment y DevOps

#### CI/CD Pipeline
```yaml
# ✅ Bueno: Pipeline completo
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run linting
        run: npm run lint
        
      - name: Type checking
        run: npm run type-check
        
      - name: Unit tests
        run: npm run test:unit
        
      - name: Integration tests
        run: npm run test:integration
        env:
          TEST_DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
          
      - name: Build application
        run: npm run build
        
      - name: E2E tests
        run: npm run test:e2e
        env:
          PLAYWRIGHT_BROWSERS_PATH: 0
          
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Security audit
        run: npm audit --audit-level=high
        
      - name: Dependency check
        uses: securecodewarrior/github-action-add-sarif@v1
        with:
          sarif-file: 'security-scan-results.sarif'
          
  deploy-staging:
    needs: [test, security]
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel Staging
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          scope: ${{ secrets.TEAM_ID }}
          
  deploy-production:
    needs: [test, security]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel Production
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
          scope: ${{ secrets.TEAM_ID }}
          
      - name: Run smoke tests
        run: npm run test:smoke
        env:
          PRODUCTION_URL: https://carpincho.ai
```

#### Environment Management
```typescript
// ✅ Bueno: Configuración por ambiente
interface EnvironmentConfig {
  app: {
    url: string;
    environment: 'development' | 'staging' | 'production';
  };
  database: {
    url: string;
    poolSize: number;
  };
  ai: {
    veoApiKey: string;
    rateLimitPerMinute: number;
  };
  monitoring: {
    enabled: boolean;
    sampleRate: number;
  };
}

const configs: Record<string, EnvironmentConfig> = {
  development: {
    app: {
      url: 'http://localhost:3000',
      environment: 'development'
    },
    database: {
      url: process.env.DEV_DATABASE_URL!,
      poolSize: 5
    },
    ai: {
      veoApiKey: process.env.DEV_VEO_API_KEY!,
      rateLimitPerMinute: 10
    },
    monitoring: {
      enabled: false,
      sampleRate: 1.0
    }
  },
  
  production: {
    app: {
      url: 'https://carpincho.ai',
      environment: 'production'
    },
    database: {
      url: process.env.DATABASE_URL!,
      poolSize: 20
    },
    ai: {
      veoApiKey: process.env.VEO_API_KEY!,
      rateLimitPerMinute: 100
    },
    monitoring: {
      enabled: true,
      sampleRate: 0.1
    }
  }
};

export const config = configs[process.env.NODE_ENV || 'development'];
```

---

### 10. Documentación

#### API Documentation
```typescript
// ✅ Bueno: OpenAPI/Swagger documentation
/**
 * @swagger
 * /api/videos:
 *   post:
 *     summary: Generate a new video
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VideoGenerationRequest'
 *     responses:
 *       200:
 *         description: Video generation started successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 jobId:
 *                   type: string
 *                   example: "job_123456789"
 *                 estimatedTime:
 *                   type: number
 *                   example: 90
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Authentication required
 *       429:
 *         description: Rate limit exceeded
 */
export async function POST(request: NextRequest) {
  // Implementation...
}
```

#### Code Documentation
```typescript
// ✅ Bueno: JSDoc documentation
/**
 * Generates a video using AI based on the provided configuration.
 * 
 * @param config - The video generation configuration
 * @param config.carpincho - Carpincho character settings
 * @param config.scenario - Background and environment settings
 * @param config.activity - Activity type and parameters
 * @param config.message - Text message to be spoken
 * @returns Promise that resolves to video generation result
 * 
 * @throws {ValidationError} When configuration is invalid
 * @throws {RateLimitError} When rate limit is exceeded
 * @throws {GenerationError} When AI service fails
 * 
 * @example
 * ```typescript
 * const result = await generateVideo({
 *   carpincho: { gender: 'feminine', voiceId: 'voice_123' },
 *   scenario: { category: 'natural', name: 'Forest River' },
 *   activity: { type: 'presenting' },
 *   message: 'Welcome to my channel!'
 * });
 * 
 * console.log(result.videoUrl); // "https://res.cloudinary.com/..."
 * ```
 */
async function generateVideo(config: VideoGenerationConfig): Promise<VideoResult> {
  // Implementation...
}
```

#### README Structure
```markdown
# ✅ Bueno: README completo
# 🦫 CarpinchoAI

## Quick Start
\`\`\`bash
npm install
npm run dev
\`\`\`

## Environment Setup
1. Copy `.env.example` to `.env.local`
2. Fill in required environment variables
3. Run database migrations: `npm run db:migrate`

## Project Structure
- `/src/app` - Next.js pages and API routes
- `/src/components` - Reusable React components
- `/src/lib` - Utility functions and configurations
- `/docs` - Project documentation

## Development Workflow
1. Create feature branch: `git checkout -b feature/name`
2. Make changes and add tests
3. Run quality checks: `npm run check`
4. Create pull request

## Testing
- Unit tests: `npm run test:unit`
- Integration tests: `npm run test:integration`
- E2E tests: `npm run test:e2e`

## Deployment
- Staging: Auto-deploy on push to `develop`
- Production: Auto-deploy on push to `main`

## Contributing
See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.
```

---

## 📊 Métricas de Calidad

### Code Quality KPIs
- **Test Coverage**: >80% para funciones críticas
- **TypeScript Coverage**: >95% de código tipado
- **ESLint Errors**: 0 errores en CI/CD
- **Bundle Size**: <500KB initial load
- **Performance Score**: >90 en Lighthouse

### Development KPIs
- **Build Time**: <3 minutos en CI
- **Hot Reload**: <2 segundos en development
- **Type Check**: <30 segundos
- **Test Suite**: <2 minutos para unit tests

### Security KPIs
- **Vulnerability Score**: 0 high/critical vulnerabilities
- **Dependency Updates**: <30 días de delay
- **Security Headers**: A+ rating en securityheaders.com
- **Authentication**: MFA enabled para todos los admin

---

## 🔄 Proceso de Revisión

### Pull Request Checklist
- [ ] Código sigue las convenciones del proyecto
- [ ] Tests añadidos para nueva funcionalidad
- [ ] Documentación actualizada
- [ ] No hay console.logs en producción
- [ ] Performance impact analizado
- [ ] Security implications consideradas
- [ ] Mobile responsiveness verificada

### Code Review Guidelines
1. **Funcionalidad**: ¿El código hace lo que debe hacer?
2. **Legibilidad**: ¿Es fácil de entender y mantener?
3. **Performance**: ¿Hay optimizaciones obvias?
4. **Seguridad**: ¿Hay vulnerabilidades potenciales?
5. **Testing**: ¿Está adecuadamente cubierto por tests?

---

**Última Actualización**: Agosto 2024  
**Versión**: 1.0  
**Mantenido por**: Development Team CarpinchoAI