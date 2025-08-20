# 🦫 Product Requirements Document - CarpinchoAI v1.0

## 1. Resumen Ejecutivo

### Visión del Producto
CarpinchoAI es una plataforma SaaS B2C que revoluciona la creación de contenido digital permitiendo a usuarios generar videos personalizados de 15 segundos protagonizados por un carpincho carismático con IA avanzada.

### Propuesta de Valor
- **Personalización Única**: Carpincho adaptable a diferentes géneros, voces y escenarios
- **Velocidad**: Generación de videos en menos de 2 minutos
- **Calidad**: Videos HD/4K listos para redes sociales
- **Simplicidad**: Proceso de 4 pasos intuitivos

### Objetivos del Negocio
- Alcanzar 10,000 usuarios registrados en los primeros 6 meses
- Generar $50,000 MRR al final del primer año
- Mantener una retención del 70% en el plan Pro
- Posicionarse como líder en generación de videos con mascota IA

## 2. Análisis de Mercado

### Mercado Objetivo
- **Primario**: Content creators, influencers, empresas pequeñas (18-35 años)
- **Secundario**: Agencias de marketing, marcas B2C
- **Tamaño**: 50M+ creadores de contenido globalmente

### Competencia
- **Directa**: Runway, Pika Labs (general)
- **Indirecta**: Canva, Loom, TikTok effects
- **Diferenciador**: Personaje único + personalización extrema

### Tendencias del Mercado
- Crecimiento del 45% anual en video marketing
- Demanda de contenido personalizado aumentando 73%
- Adopción de IA en creatividad: +156% YoY

## 3. Definición del Usuario

### Personas Principales

#### Persona 1: Content Creator (70% del mercado)
- **Demografía**: 22-28 años, redes sociales nativas
- **Dolor**: Falta de ideas originales, tiempo limitado
- **Motivación**: Viral content, engagement, monetización
- **Herramientas**: TikTok, Instagram, YouTube Shorts

#### Persona 2: PYME Marketing Manager (25% del mercado)
- **Demografía**: 28-40 años, marketing digital
- **Dolor**: Presupuesto limitado para video marketing
- **Motivación**: ROI, brand awareness, diferenciación
- **Herramientas**: Canva, Buffer, Facebook Ads Manager

#### Persona 3: Agencia/Freelancer (5% del mercado)
- **Demografía**: 25-45 años, servicios creativos
- **Dolor**: Escalar creatividad manteniendo calidad
- **Motivación**: Eficiencia, margen, satisfacción cliente
- **Herramientas**: Adobe Suite, Figma, Monday.com

## 4. Funcionalidades del Producto

### 4.1 Características Principales (MVP)

#### Video Generation Engine
- **Input**: Texto descriptivo + opciones de personalización
- **Output**: Video MP4 15s, 1080p/4K
- **Tiempo**: < 2 minutos generación

#### Personalización del Carpincho
- **Géneros**: Masculino, Femenino, Neutro
- **Voces**: 3 opciones únicas por género (ElevenLabs)
- **Personalidad**: Consistente pero adaptable al contexto

#### Escenarios y Fondos
- **Naturales**: Río, bosque, pradera, montaña
- **Urbanos**: Ciudad, oficina, café, parque
- **Fantásticos**: Espacio, underwater, medieval
- **Custom**: Upload de imagen de fondo

#### Actividades del Carpincho
- **Presentando**: Para anuncios, explicaciones
- **Nadando**: En diferentes ambientes acuáticos  
- **Bailando**: Múltiples estilos de baile
- **Cocinando**: Preparando diferentes comidas
- **Viajando**: Diferentes medios de transporte
- **Trabajando**: Oficina, construcción, arte

### 4.2 User Journey (4 Pasos)

#### Paso 1: Configuración del Carpincho
- Selección de género
- Elección de voz
- Preview de personalidad

#### Paso 2: Escenario y Ambiente  
- Selección de categoría (Natural/Urbano/Fantástico)
- Elección específica del fondo
- Opción de custom background

#### Paso 3: Actividad y Mensaje
- Selección de actividad del carpincho
- Input de texto/mensaje (max 50 palabras)
- Preview del speech synthesis

#### Paso 4: Generación y Descarga
- Procesamiento con barra de progreso
- Preview del video generado
- Descarga en calidad seleccionada

### 4.3 Funcionalidades Secundarias

#### Dashboard del Usuario
- Galería de videos generados
- Estadísticas de uso y performance
- Gestión de cuenta y suscripción
- Historial de generaciones

#### Sistema de Autenticación
- Sign up/Login con email
- OAuth (Google, Facebook)
- Password recovery
- Profile management

#### Landing Page
- Hero section con demo video
- Features highlighting con screenshots
- Testimonios y casos de uso
- Pricing clear y call-to-actions
- FAQ section

## 5. Especificaciones Técnicas

### 5.1 Arquitectura del Sistema

#### Frontend
- **Framework**: Next.js 15 con App Router
- **Language**: TypeScript para type safety
- **Styling**: Tailwind CSS + shadcn/ui
- **State**: React Hooks + Context API

#### Backend
- **API**: Next.js API Routes + Serverless Functions
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Payments**: Stripe Subscriptions

#### AI Integration
- **Video Generation**: Veo API / RunwayML / Pika Labs
- **Voice Synthesis**: ElevenLabs API
- **Fallback**: Mock generation para desarrollo

#### Storage & CDN
- **Media Storage**: Cloudinary
- **Video Processing**: Cloudinary video transformations
- **CDN**: Cloudinary global CDN

### 5.2 Especificaciones de Performance

#### Tiempo de Respuesta
- Landing page: < 2s load time
- Dashboard: < 3s load time
- Video generation: < 120s end-to-end

#### Escalabilidad
- Soporte para 1000 usuarios concurrentes
- 10,000 videos generados por día
- 99.9% uptime SLA

#### Calidad de Video
- **Resoluciones**: 720p (Free), 1080p (Pro), 4K (Business+)
- **Formato**: MP4, H.264 codec
- **Duración**: Exactamente 15 segundos
- **Aspect Ratios**: 16:9, 9:16, 1:1

## 6. Modelo de Negocio

### 6.1 Estructura de Precios

#### Free Plan (€0/mes)
- 3 videos por mes
- Resolución 720p
- Watermark CarpinchoAI
- Escenarios básicos (5)
- Soporte comunidad

#### Pro Plan (€29/mes)
- 50 videos por mes
- Resolución 1080p
- Sin watermark
- Todos los escenarios + custom
- Email support
- Early access a nuevas features

#### Business Plan (€99/mes)
- 200 videos por mes
- Resolución 4K
- API access (próximamente)
- Bulk generation
- Priority support
- Custom voice training (próximamente)

#### Enterprise Plan (€299/mes)
- Videos ilimitados
- Resolución 4K
- API completo
- White-label option
- Dedicated support
- Custom integrations

### 6.2 Métricas de Negocio

#### KPIs Principales
- **MRR** (Monthly Recurring Revenue)
- **CAC** (Customer Acquisition Cost)
- **LTV** (Lifetime Value)
- **Churn Rate** mensual
- **Conversion Rate** free-to-paid

#### Objetivos Año 1
- 10,000 usuarios registrados
- 1,500 usuarios pagos
- $50,000 MRR
- CAC < $30
- LTV/CAC ratio > 3:1

## 7. Plan de Desarrollo

### 7.1 Fases de Desarrollo

#### Fase 1: MVP (Semanas 1-8) ✅ COMPLETADO
- [x] Setup arquitectura Next.js + TypeScript
- [x] Sistema autenticación Supabase
- [x] UI/UX completa (4 pasos)
- [x] Mock IA integration
- [x] Stripe payments integration
- [x] Dashboard básico
- [x] Landing page optimizada

#### Fase 2: AI Integration (Semanas 9-12)
- [ ] Integración real con Veo/RunwayML API
- [ ] ElevenLabs voice synthesis
- [ ] Optimización calidad de output
- [ ] Testing extensivo de generación

#### Fase 3: Advanced Features (Semanas 13-16)
- [ ] Custom background upload
- [ ] Batch video generation
- [ ] Advanced analytics
- [ ] Social sharing directo

#### Fase 4: Scale & Optimization (Semanas 17-20)
- [ ] Performance optimization
- [ ] SEO optimization
- [ ] Email marketing integration
- [ ] Referral system

### 7.2 Stack Tecnológico Detallado

#### Desarrollo
```javascript
// Frontend
Next.js 15.0+
TypeScript 5.0+
Tailwind CSS 3.4+
React 18+
shadcn/ui components

// Backend
Next.js API Routes
Supabase (PostgreSQL 15+)
Stripe API v2023-10-16

// AI APIs
Veo API (Google DeepMind)
ElevenLabs API v1
Cloudinary API v1.37+

// Deployment
Vercel (Frontend + API)
Supabase (Database + Auth)
Cloudinary (Media CDN)
```

#### Base de Datos Schema
```sql
-- Usuarios
users (
  id uuid primary key,
  email varchar unique,
  subscription_tier varchar,
  videos_generated_month integer,
  created_at timestamp
);

-- Videos generados
videos (
  id uuid primary key,
  user_id uuid references users(id),
  carpincho_gender varchar,
  voice_type varchar,
  scenario varchar,
  activity varchar,
  message text,
  video_url varchar,
  thumbnail_url varchar,
  duration integer,
  resolution varchar,
  created_at timestamp
);

-- Suscripciones
subscriptions (
  id uuid primary key,
  user_id uuid references users(id),
  stripe_subscription_id varchar unique,
  status varchar,
  current_period_end timestamp,
  plan_name varchar
);
```

## 8. Plan de Marketing y Lanzamiento

### 8.1 Estrategia de Go-to-Market

#### Pre-Launch (2 semanas antes)
- Teaser campaign en redes sociales
- Waitlist con early bird discount
- Outreach a micro-influencers
- Product Hunt preparation

#### Launch Week
- Product Hunt launch (martes)
- Press release a medios especializados
- Demo videos virales en TikTok/Instagram
- Webinar "El futuro del video marketing"

#### Post-Launch (primeras 4 semanas)
- Content marketing (3 posts/semana)
- Partnerships con tools complementarias
- User-generated content campaigns
- Optimization basada en feedback

### 8.2 Canales de Adquisición

#### Orgánico (60% esfuerzo)
- **SEO**: "AI video generator", "mascot videos"
- **Content**: Blog posts, tutorials, case studies
- **Social**: TikTok, Instagram, YouTube Shorts
- **Community**: Reddit, Discord, Facebook groups

#### Pagado (30% esfuerzo)
- **Google Ads**: Search + YouTube
- **Facebook/Instagram**: Video ads + retargeting
- **TikTok Ads**: In-feed videos nativos
- **Influencer**: Micro y nano-influencers

#### Referrals (10% esfuerzo)
- Programa de referidos (1 mes gratis)
- Affiliate program para agencies
- Partnership cross-promotion

### 8.3 Métricas de Marketing

#### Awareness
- Website traffic único mensual
- Social media reach y engagement
- Brand mention tracking

#### Acquisition  
- Landing page conversion rate
- Cost per acquisition (CPA) por canal
- Lead-to-trial conversion

#### Activation
- Trial-to-paid conversion (objetivo: 15%)
- Time-to-first-video (objetivo: < 10 min)
- Feature adoption rates

## 9. Análisis de Riesgos y Mitigación

### 9.1 Riesgos Técnicos

#### Dependencia de APIs de IA
- **Riesgo**: Cambios en pricing o disponibilidad
- **Mitigación**: Multi-provider setup + fallback systems

#### Performance de Generación
- **Riesgo**: Tiempos de generación > 5 minutos
- **Mitigación**: Queue system + parallel processing

#### Escalabilidad de Costos
- **Riesgo**: Costos de IA crecen más rápido que revenue
- **Mitigación**: Pricing tiers optimizados + efficiency improvements

### 9.2 Riesgos de Negocio

#### Competencia Directa
- **Riesgo**: Big Tech lanza producto similar
- **Mitigación**: Focus en nicho + brand building + feature velocity

#### Saturación de Mercado
- **Riesgo**: Fatigue de AI-generated content
- **Mitigación**: Calidad superior + human touch + evolución constante

#### Regulación de IA
- **Riesgo**: Restricciones en uso comercial de IA
- **Mitigación**: Compliance proactivo + legal advisory

### 9.3 Riesgos Operacionales

#### Team Scaling
- **Riesgo**: Dificultad para contratar talento IA
- **Mitigación**: Remote-first + competitive compensation + equity

#### Customer Support Scale
- **Riesgo**: Support no escala con user growth
- **Mitigación**: Self-service + chatbot + documentation

## 10. Métricas de Éxito y KPIs

### 10.1 Product-Market Fit
- **40%+ usuarios activos** generan >1 video/semana
- **NPS Score > 50** en primeros 6 meses
- **15%+ conversión** trial-to-paid consistente
- **<5% churn mensual** en plan Pro

### 10.2 Business KPIs
- **$50K MRR** al final año 1
- **10K usuarios registrados** en 6 meses
- **1.5K usuarios pagos** en 12 meses
- **LTV/CAC > 3:1** sostenible

### 10.3 Product KPIs
- **<2 min tiempo generación** promedio
- **>90% success rate** en generaciones
- **<5s load time** en dashboard
- **>80% feature adoption** en nuevas características

### 10.4 Marketing KPIs
- **<$30 CAC** blended across channels
- **>10% landing page** conversion rate
- **>500K impressions** mensuales orgánicas
- **>25 partnership deals** en año 1

## 11. Roadmap Futuro (Post v1.0)

### Q1 2025: Scale & Optimize
- API pública para developers
- Bulk video generation
- Advanced analytics dashboard
- Mobile app (iOS/Android)

### Q2 2025: AI Evolution
- Custom carpincho training
- Multiple character options
- Voice cloning personalizado
- Longer video formats (30s, 60s)

### Q3 2025: Enterprise Focus
- White-label solutions
- Team collaboration tools
- Advanced integrations (Zapier, etc.)
- Custom deployment options

### Q4 2025: Global Expansion
- Multi-language support
- Regional carpincho variants
- Local payment methods
- International marketing

---

## Apéndices

### A. User Stories Detalladas
*Ver archivo separado: user-stories.md*

### B. Technical Specifications
*Ver archivo separado: technical-specs.md*

### C. Best Practices
*Ver archivo separado: best-practices.md*

---

**Documento Version**: 1.0  
**Última Actualización**: Agosto 2024  
**Próxima Revisión**: Septiembre 2024  
**Owner**: Product Team CarpinchoAI