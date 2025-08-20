# 🦫 CarpinchoAI - Claude Code Documentation

**Last Updated**: December 2024  
**Claude Version**: Sonnet 4+  
**Project Status**: MVP Complete, Production Ready

## 📋 Project Overview

CarpinchoAI is a SaaS platform that generates personalized 15-second videos featuring a charismatic capybara character powered by AI. Users can customize the capybara's gender, voice, activities, and scenarios to create engaging content for social media, marketing, and entertainment.

### Business Context
- **Target Market**: Content creators, small businesses, marketing agencies
- **Revenue Model**: Freemium SaaS with subscription tiers (Free/Pro/Business/Enterprise)
- **Core Value**: Rapid, high-quality video generation with unique character consistency
- **Competitive Edge**: Specialized capybara character with personality preservation across videos

### Technical Stack
- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Next.js API Routes + Serverless Functions
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Authentication**: Supabase Auth with OAuth (Google, Facebook)
- **Payments**: Stripe Subscriptions with webhook handling
- **AI Services**: Veo API (Google), ElevenLabs (voice), RunwayML (fallback)
- **Storage**: Cloudinary (videos, images, thumbnails)
- **Deployment**: Vercel (frontend), Supabase (database), Cloudinary (CDN)

---

## 🏗️ Architecture Overview

### Application Structure
```
src/
├── app/                          # Next.js 15 App Router
│   ├── (auth)/                   # Auth layout group
│   │   ├── login/               # Sign in page
│   │   ├── signup/              # Registration page
│   │   └── layout.tsx           # Auth layout wrapper
│   ├── (dashboard)/             # Protected routes group
│   │   ├── dashboard/           # User dashboard
│   │   ├── create/              # Video creation workflow
│   │   ├── gallery/             # Video gallery
│   │   └── settings/            # User settings
│   ├── api/                     # API routes
│   │   ├── auth/                # Authentication endpoints
│   │   ├── videos/              # Video CRUD operations
│   │   ├── stripe/              # Payment webhooks
│   │   ├── ai/                  # AI service integration
│   │   └── upload/              # File upload handling
│   ├── pricing/                 # Public pricing page
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Landing page
├── components/                   # Reusable components
│   ├── ui/                      # shadcn/ui base components
│   ├── forms/                   # Form components
│   ├── carpincho/               # Capybara-specific components
│   ├── layouts/                 # Layout components
│   └── providers/               # Context providers
├── lib/                         # Core utilities and services
│   ├── types/                   # TypeScript type definitions
│   ├── hooks/                   # Custom React hooks
│   ├── services/                # External service clients
│   ├── utils.ts                 # Utility functions
│   ├── constants.ts             # Application constants
│   ├── supabase.ts              # Supabase client
│   ├── stripe.ts                # Stripe configuration
│   ├── validations.ts           # Zod schemas
│   └── ai/                      # AI service abstractions
└── middleware.ts                # Auth and route protection
```

### Database Schema (Supabase)
```sql
-- Core user management
users (
  id uuid primary key default uuid_generate_v4(),
  email varchar(255) unique not null,
  first_name varchar(100),
  last_name varchar(100),
  avatar_url text,
  subscription_tier varchar(20) default 'free',
  videos_generated_month integer default 0,
  total_videos_generated integer default 0,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Video generation and storage
videos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  title varchar(200),
  description text,
  
  -- Capybara configuration
  carpincho_gender varchar(10) not null, -- 'masculine', 'feminine', 'neutral'
  carpincho_voice varchar(50) not null,
  carpincho_personality jsonb,
  
  -- Scenario and activity
  scenario_category varchar(50) not null,
  scenario_name varchar(100) not null,
  custom_background_url text,
  activity_type varchar(50) not null,
  activity_props jsonb,
  message text not null,
  
  -- Generated content
  video_url text,
  thumbnail_url text,
  duration integer default 15,
  resolution varchar(10) default '1080p',
  aspect_ratio varchar(10) default '16:9',
  file_size integer,
  
  -- Generation metadata
  generation_status varchar(20) default 'pending',
  generation_started_at timestamp,
  generation_completed_at timestamp,
  generation_error text,
  ai_provider varchar(50),
  generation_cost decimal(10,4),
  
  -- Engagement metrics
  view_count integer default 0,
  download_count integer default 0,
  share_count integer default 0,
  
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Subscription management
subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  stripe_customer_id varchar(100) unique,
  stripe_subscription_id varchar(100) unique,
  status varchar(20) not null,
  plan_name varchar(20) not null,
  plan_price_id varchar(100),
  current_period_start timestamp,
  current_period_end timestamp,
  canceled_at timestamp,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Usage tracking and analytics
usage_tracking (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  action varchar(50) not null,
  resource_type varchar(50),
  quantity integer default 1,
  cost decimal(10,4),
  metadata jsonb,
  created_at timestamp default now()
);
```

### AI Service Integration
```typescript
// AI service abstraction pattern
interface AIService {
  name: string;
  generateVideo: (config: VideoGenerationConfig) => Promise<VideoResult>;
  generateVoice: (config: VoiceGenerationConfig) => Promise<VoiceResult>;
  checkStatus: (jobId: string) => Promise<GenerationStatus>;
  estimateCost: (config: VideoGenerationConfig) => Promise<number>;
}

// Service implementations
class VeoService implements AIService { /* Google Veo integration */ }
class RunwayService implements AIService { /* RunwayML fallback */ }
class ElevenLabsService { /* Voice synthesis */ }
```

---

## 🎯 Business Logic & Domain Knowledge

### Video Generation Workflow
1. **Configuration Phase** (4 steps)
   - Step 1: Capybara character selection (gender, voice, personality)
   - Step 2: Scenario and background selection
   - Step 3: Activity type and message definition
   - Step 4: Generation and quality settings

2. **Processing Phase**
   - Input validation and sanitization
   - User quota and permission checks
   - AI service selection and load balancing
   - Queue management for high demand

3. **Generation Phase**
   - Prompt engineering for AI services
   - Video generation with progress tracking
   - Voice synthesis and audio integration
   - Post-processing and quality assurance

4. **Delivery Phase**
   - Cloudinary upload and optimization
   - Thumbnail generation
   - Watermark application (free tier)
   - User notification and analytics

### Subscription Tiers and Limits
```typescript
export const SUBSCRIPTION_LIMITS = {
  free: {
    monthlyVideos: 3,
    resolution: '720p',
    watermark: true,
    customBackgrounds: false,
    apiAccess: false,
    priority: 'low'
  },
  pro: {
    monthlyVideos: 50,
    resolution: '1080p',
    watermark: false,
    customBackgrounds: true,
    apiAccess: false,
    priority: 'normal'
  },
  business: {
    monthlyVideos: 200,
    resolution: '4K',
    watermark: false,
    customBackgrounds: true,
    apiAccess: true,
    priority: 'high',
    batchGeneration: true
  },
  enterprise: {
    monthlyVideos: -1, // unlimited
    resolution: '4K',
    watermark: false,
    customBackgrounds: true,
    apiAccess: true,
    priority: 'highest',
    batchGeneration: true,
    whiteLabel: true,
    customVoices: true
  }
} as const;
```

### Capybara Character System
The capybara character maintains personality consistency across videos through:
- **Gender Variants**: Masculine, Feminine, Neutral with distinct visual characteristics
- **Voice Profiles**: 3 unique voices per gender (9 total) with ElevenLabs
- **Personality Traits**: Energy level (0-1), Friendliness (0-1), affecting animations
- **Activity Templates**: Pre-defined animation sets (presenting, swimming, dancing, etc.)

### Content Categories
- **Natural Scenarios**: Rivers, forests, meadows, mountains
- **Urban Scenarios**: Cities, offices, cafes, parks  
- **Fantasy Scenarios**: Space, underwater, medieval, magical
- **Custom Backgrounds**: User-uploaded images (Pro+ only)

---

## 💻 Code Conventions & Standards

### TypeScript Standards
```typescript
// ✅ Preferred: Strict typing with interfaces
interface VideoGenerationConfig {
  carpincho: {
    gender: 'masculine' | 'feminine' | 'neutral';
    voiceId: string;
    personality: {
      energy: number; // 0-1
      friendliness: number; // 0-1
    };
  };
  scenario: {
    category: 'natural' | 'urban' | 'fantasy';
    name: string;
    customBackgroundUrl?: string;
  };
  activity: {
    type: ActivityType;
    props?: Record<string, unknown>;
  };
  message: string;
}

// ❌ Avoid: Any types or loose interfaces
interface VideoConfig {
  data: any;
  options?: any;
}
```

### React Component Patterns
```typescript
// ✅ Preferred: Memo + TypeScript + Composition
interface VideoPlayerProps {
  src: string;
  poster?: string;
  onPlay?: () => void;
  onEnded?: () => void;
  className?: string;
}

export const VideoPlayer = memo(function VideoPlayer({
  src,
  poster,
  onPlay,
  onEnded,
  className
}: VideoPlayerProps) {
  const handlePlay = useCallback(() => {
    onPlay?.();
    analytics.track('video_played', { src });
  }, [onPlay, src]);

  return (
    <video
      src={src}
      poster={poster}
      onPlay={handlePlay}
      onEnded={onEnded}
      className={cn("w-full h-auto rounded-lg", className)}
      controls
      preload="metadata"
    />
  );
});
```

### API Route Structure
```typescript
// ✅ Standard API route pattern
export async function POST(request: NextRequest) {
  try {
    // 1. Authentication
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Rate limiting
    const isAllowed = await checkRateLimit(session.user.id);
    if (!isAllowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // 3. Input validation
    const body = await request.json();
    const validatedData = RequestSchema.parse(body);

    // 4. Business logic
    const result = await businessLogic(session.user.id, validatedData);

    // 5. Response
    return NextResponse.json({ data: result });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    logger.error('API error', { error, userId: session?.user?.id });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### Error Handling Patterns
```typescript
// Custom error classes for domain-specific errors
export class VideoGenerationError extends Error {
  constructor(
    message: string,
    public code: string,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'VideoGenerationError';
  }
}

export class SubscriptionError extends Error {
  constructor(
    message: string,
    public code: string,
    public currentTier: string
  ) {
    super(message);
    this.name = 'SubscriptionError';
  }
}
```

### State Management with Zustand
```typescript
// ✅ Preferred: Clean store structure
interface AppState {
  // Auth state
  user: User | null;
  isAuthenticated: boolean;
  
  // Video creation state
  creationConfig: VideoConfig | null;
  currentStep: number;
  
  // UI state
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
}

interface AppActions {
  setUser: (user: User | null) => void;
  updateCreationConfig: (config: Partial<VideoConfig>) => void;
  setCurrentStep: (step: number) => void;
  toggleSidebar: () => void;
  resetCreation: () => void;
}

const useAppStore = create<AppState & AppActions>((set, get) => ({
  // Initial state
  user: null,
  isAuthenticated: false,
  creationConfig: null,
  currentStep: 1,
  sidebarOpen: false,
  theme: 'light',
  
  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  updateCreationConfig: (config) => set((state) => ({
    creationConfig: { ...state.creationConfig, ...config }
  })),
  setCurrentStep: (currentStep) => set({ currentStep }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  resetCreation: () => set({ creationConfig: null, currentStep: 1 })
}));
```

---

## 🔐 Security & Performance Guidelines

### Authentication & Authorization
- **Row Level Security (RLS)**: All database queries filtered by user ID
- **API Protection**: All routes require valid session tokens
- **Input Validation**: Zod schemas for all user inputs
- **Rate Limiting**: Per-user limits based on subscription tier
- **CORS Configuration**: Restricted to allowed origins

### Payment Security
- **Stripe Integration**: PCI-compliant payment processing
- **Webhook Verification**: Cryptographic signature validation
- **Idempotency**: Prevent duplicate payment processing
- **Audit Logging**: All payment events tracked

### AI Service Security
- **Prompt Injection Prevention**: Input sanitization and filtering
- **API Key Management**: Secure environment variable storage
- **Usage Monitoring**: Track AI service costs and usage
- **Fallback Systems**: Multiple AI providers for reliability

### Performance Optimization
- **Image Optimization**: Next.js Image component with Cloudinary
- **Code Splitting**: Dynamic imports for large components
- **Caching**: Browser caching, CDN, and API response caching
- **Database Optimization**: Proper indexing and query optimization

---

## 🧪 Testing Strategy

### Unit Testing (Jest + React Testing Library)
```typescript
// Component testing example
describe('VideoCreationForm', () => {
  it('should validate required fields', async () => {
    render(<VideoCreationForm onSubmit={mockSubmit} />);
    
    fireEvent.click(screen.getByRole('button', { name: /generate/i }));
    
    await waitFor(() => {
      expect(screen.getByText('Please select a gender')).toBeInTheDocument();
      expect(screen.getByText('Please enter a message')).toBeInTheDocument();
    });
  });
});
```

### Integration Testing
```typescript
// API testing example
describe('/api/videos POST', () => {
  it('should create video generation job', async () => {
    const response = await request(app)
      .post('/api/videos')
      .set('Authorization', `Bearer ${testToken}`)
      .send(validVideoConfig)
      .expect(200);
      
    expect(response.body.data).toHaveProperty('jobId');
  });
});
```

### E2E Testing (Playwright)
```typescript
// User workflow testing
test('complete video creation workflow', async ({ page }) => {
  await page.goto('/create');
  
  // Step through creation process
  await page.click('[data-testid="gender-feminine"]');
  await page.click('[data-testid="next-step"]');
  // ... complete workflow
  
  await expect(page.locator('[data-testid="video-player"]')).toBeVisible();
});
```

---

## 🚀 Deployment & Environment Setup

### Environment Variables
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI Services
VEO_API_KEY=your_veo_api_key
ELEVENLABS_API_KEY=your_elevenlabs_key
RUNWAY_API_KEY=your_runway_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Application
NEXT_PUBLIC_APP_URL=https://carpincho.ai
NODE_ENV=production
```

### Development Commands
```bash
# Development
npm run dev              # Start development server
npm run dev:debug       # Start with debugging enabled

# Building
npm run build           # Production build
npm run start           # Start production server

# Testing
npm run test            # Run unit tests
npm run test:watch      # Watch mode for tests
npm run test:coverage   # Coverage report
npm run test:e2e        # End-to-end tests

# Code Quality
npm run lint            # ESLint checking
npm run lint:fix        # Auto-fix linting issues
npm run type-check      # TypeScript checking
npm run format          # Prettier formatting

# Database
npm run db:migrate      # Run database migrations
npm run db:seed         # Seed test data
npm run db:reset        # Reset database
```

---

## 📈 Analytics & Monitoring

### Business Metrics
```typescript
// Track key business events
analytics.track('video_generated', {
  userId: user.id,
  subscriptionTier: user.tier,
  videoConfig: config,
  generationTime: duration,
  cost: estimatedCost
});

analytics.track('subscription_upgraded', {
  userId: user.id,
  fromTier: oldTier,
  toTier: newTier,
  revenue: planPrice
});
```

### Performance Monitoring
- **Web Vitals**: Core performance metrics tracking
- **Error Tracking**: Comprehensive error logging and alerting
- **Usage Analytics**: User behavior and feature adoption
- **Cost Monitoring**: AI service usage and expense tracking

---

## 🔄 Development Workflows

### Structured Development Process
1. **Explore**: Understand requirements, existing code, dependencies
2. **Plan**: Design approach, identify changes needed, estimate effort  
3. **Code**: Implement with tests, following conventions
4. **Commit**: Review, test, and commit with descriptive messages

### Git Workflow
```bash
# Feature development
git checkout -b feature/custom-backgrounds
git add .
git commit -m "feat: add custom background upload functionality

- Implement file upload validation and processing
- Add custom background storage with Cloudinary
- Update video generation to support custom backgrounds
- Add tests for upload workflow

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"

git push origin feature/custom-backgrounds
```

### Code Review Process
1. **Self-review**: Author reviews own changes
2. **Automated checks**: Linting, typing, tests pass
3. **Peer review**: At least one team member reviews
4. **Security review**: For sensitive changes
5. **Deployment**: Merge and deploy to staging, then production

---

## 🤝 Contribution Guidelines

### Before Starting Development
1. **Read Documentation**: Understand project structure and conventions
2. **Set Up Environment**: Install dependencies and configure environment variables
3. **Run Tests**: Ensure all tests pass in your local environment
4. **Understand Business Logic**: Review domain knowledge and user workflows

### Making Changes
1. **Create Feature Branch**: Use descriptive branch names
2. **Follow Conventions**: Adhere to code standards and patterns
3. **Write Tests**: Add appropriate test coverage
4. **Update Documentation**: Keep CLAUDE.md and other docs current
5. **Security Review**: Consider security implications of changes

### Pull Request Process
1. **Descriptive Title**: Clear summary of changes
2. **Detailed Description**: What, why, and how of changes
3. **Test Evidence**: Screenshots, test results, performance impact
4. **Breaking Changes**: Document any breaking changes clearly
5. **Reviewer Assignment**: Tag appropriate reviewers

---

## 🎨 UI/UX Guidelines

### Design System
- **Colors**: Blue primary (#3b82f6), Capybara brown (#8b5a2b), grays for text
- **Typography**: Inter font family, clear hierarchy
- **Spacing**: 4px grid system (4, 8, 12, 16, 24, 32, 48px)
- **Border Radius**: Consistent rounding (4px, 8px, 12px)
- **Shadows**: Subtle elevation for cards and modals

### Responsive Design
- **Mobile First**: Design for 375px and scale up
- **Breakpoints**: sm: 640px, md: 768px, lg: 1024px, xl: 1280px
- **Touch Targets**: Minimum 44px for mobile interactions
- **Performance**: Optimize images, lazy load, minimize bundle size

### Accessibility
- **WCAG 2.1 AA**: Meet accessibility standards
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Readers**: Proper ARIA labels and semantic HTML
- **Color Contrast**: Minimum 4.5:1 ratio for text

---

## 📞 Support & Resources

### Documentation Links
- **Technical Specs**: `/docs/technical-specs.md`
- **User Stories**: `/docs/user-stories.md`
- **Best Practices**: `/docs/best-practices.md`
- **Roadmap**: `/docs/roadmap.md`

### External Resources
- **Next.js Documentation**: https://nextjs.org/docs
- **Supabase Docs**: https://supabase.com/docs
- **Stripe Integration**: https://stripe.com/docs
- **Tailwind CSS**: https://tailwindcss.com/docs

### Team Communication
- **Code Reviews**: Use GitHub pull requests
- **Bug Reports**: GitHub issues with reproduction steps
- **Feature Requests**: GitHub discussions
- **Architecture Decisions**: Document in `/docs/decisions/`

---

## 🎯 Claude Code Best Practices

### Contextual Understanding
- **Read CLAUDE.md**: Start every session by understanding current context
- **Review Recent Changes**: Check git history for recent modifications
- **Understand User Intent**: Clarify requirements before implementing
- **Consider Business Impact**: Evaluate changes against business goals

### Implementation Approach
- **Incremental Changes**: Make small, focused improvements
- **Test-Driven Development**: Write tests alongside implementation
- **Security First**: Consider security implications of all changes
- **Performance Aware**: Monitor impact on application performance

### Communication Style
- **Clear Explanations**: Document reasoning behind decisions
- **Code Comments**: Explain complex business logic
- **Progress Updates**: Keep stakeholders informed of progress
- **Error Context**: Provide helpful context for debugging

---

**Remember**: CarpinchoAI is about creating joy through personalized video content featuring our beloved capybara character. Every code change should enhance the user experience while maintaining the platform's reliability, security, and performance. 🦫✨