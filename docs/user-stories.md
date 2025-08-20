# 📖 User Stories - CarpinchoAI

## Epic Structure

Las user stories están organizadas en épicos que representan las principales funcionalidades de la plataforma. Cada historia incluye criterios de aceptación detallados y casos de prueba.

---

## Epic 1: Autenticación y Onboarding

### US1.1: Registro de Usuario
**Como** un visitante nuevo  
**Quiero** crear una cuenta en CarpinchoAI  
**Para** empezar a generar videos personalizados  

#### Criterios de Aceptación
- [ ] Puedo registrarme con email y contraseña
- [ ] Puedo registrarme con Google OAuth
- [ ] Puedo registrarme con Facebook OAuth
- [ ] Recibo un email de confirmación después del registro
- [ ] Soy redirigido al onboarding después de confirmar mi email
- [ ] Mi plan se establece como "Free" automáticamente

#### Casos de Prueba
```gherkin
Scenario: Registro exitoso con email
  Given estoy en la página de registro
  When ingreso un email válido y contraseña segura
  And hago click en "Crear cuenta"
  Then veo un mensaje de confirmación
  And recibo un email de verificación
  And soy redirigido al onboarding

Scenario: Registro con email duplicado
  Given estoy en la página de registro
  When ingreso un email que ya existe
  Then veo un error "Este email ya está registrado"
  And tengo la opción de ir al login

Scenario: Registro con Google OAuth
  Given estoy en la página de registro
  When hago click en "Continuar con Google"
  And autorizo la aplicación en Google
  Then soy redirigido al onboarding
  And mi cuenta se crea automáticamente
```

#### Definición de Hecho
- [ ] Tests unitarios pasan
- [ ] Tests de integración pasan
- [ ] UI responsiva en mobile y desktop
- [ ] Analytics de registro configurados
- [ ] Validación de email implementada

---

### US1.2: Login de Usuario
**Como** un usuario registrado  
**Quiero** acceder a mi cuenta  
**Para** usar las funcionalidades de CarpinchoAI  

#### Criterios de Aceptación
- [ ] Puedo hacer login con email y contraseña
- [ ] Puedo hacer login con Google OAuth
- [ ] Puedo hacer login con Facebook OAuth
- [ ] Puedo recuperar mi contraseña si la olvido
- [ ] Soy redirigido al dashboard después del login
- [ ] Veo un mensaje de error claro si las credenciales son incorrectas

#### Casos de Prueba
```gherkin
Scenario: Login exitoso
  Given tengo una cuenta verificada
  When ingreso mis credenciales correctas
  Then soy redirigido al dashboard
  And veo mi información de perfil

Scenario: Login con credenciales incorrectas
  Given estoy en la página de login
  When ingreso credenciales incorrectas
  Then veo un error "Email o contraseña incorrectos"
  And permanezco en la página de login

Scenario: Recuperación de contraseña
  Given estoy en la página de login
  When hago click en "Olvidé mi contraseña"
  And ingreso mi email
  Then recibo un email con instrucciones
  And puedo crear una nueva contraseña
```

---

### US1.3: Onboarding de Nuevo Usuario
**Como** un usuario que acaba de registrarse  
**Quiero** una introducción guiada a la plataforma  
**Para** entender cómo crear mi primer video  

#### Criterios de Aceptación
- [ ] Veo un tour interactivo de 4 pasos
- [ ] Puedo saltar el onboarding si quiero
- [ ] Cada paso me explica una funcionalidad clave
- [ ] Al final puedo crear mi primer video gratis
- [ ] El progreso se guarda si cierro y vuelvo

#### Casos de Prueba
```gherkin
Scenario: Completar onboarding
  Given soy un usuario nuevo
  When completo los 4 pasos del onboarding
  Then entiendo cómo funciona la plataforma
  And puedo crear mi primer video
  And el onboarding se marca como completado

Scenario: Saltar onboarding
  Given estoy en el onboarding
  When hago click en "Saltar"
  Then voy directamente al dashboard
  And puedo acceder al tutorial desde configuración
```

---

## Epic 2: Creación de Videos

### US2.1: Configuración del Carpincho
**Como** un usuario  
**Quiero** personalizar mi carpincho  
**Para** que represente la personalidad que deseo en mi video  

#### Criterios de Aceptación
- [ ] Puedo elegir entre 3 géneros: masculino, femenino, neutro
- [ ] Cada género tiene 3 opciones de voz únicas
- [ ] Puedo previsualizar cada voz con una frase de ejemplo
- [ ] La configuración se guarda para próximos videos
- [ ] Veo una representación visual del carpincho seleccionado

#### Casos de Prueba
```gherkin
Scenario: Seleccionar género y voz
  Given estoy en el paso 1 de creación
  When selecciono "Femenino"
  And elijo la voz "Cariñosa"
  And hago click en preview
  Then escucho un ejemplo de esa voz
  And veo el carpincho femenino

Scenario: Cambiar configuración guardada
  Given tengo una configuración previa
  When cambio el género a "Neutro"
  Then se actualiza la configuración
  And se guarda para próximos videos
```

#### Definición de Hecho
- [ ] 3 géneros implementados
- [ ] 9 voces únicas (3 por género)
- [ ] Preview de audio funcional
- [ ] Persistencia de configuración
- [ ] UI intuitiva y responsiva

---

### US2.2: Selección de Escenario
**Como** un usuario  
**Quiero** elegir el ambiente donde aparece mi carpincho  
**Para** que el video se adapte al contexto de mi mensaje  

#### Criterios de Aceptación
- [ ] Puedo elegir entre categorías: Natural, Urbano, Fantástico
- [ ] Cada categoría tiene al menos 5 escenarios específicos
- [ ] Puedo subir una imagen personalizada como fondo
- [ ] Veo un preview del escenario antes de continuar
- [ ] Los escenarios se cargan rápidamente

#### Casos de Prueba
```gherkin
Scenario: Seleccionar escenario predefinido
  Given estoy en el paso 2 de creación
  When selecciono categoría "Natural"
  And elijo "Río cristalino"
  Then veo un preview del escenario
  And puedo continuar al siguiente paso

Scenario: Subir fondo personalizado
  Given estoy en el paso 2 de creación
  When hago click en "Fondo personalizado"
  And subo una imagen JPG válida
  Then veo un preview con mi imagen
  And puedo usar ese fondo en mi video

Scenario: Imagen personalizada inválida
  Given intento subir un fondo personalizado
  When subo un archivo que no es imagen
  Then veo un error "Formato no válido"
  And puedo intentar con otro archivo
```

#### Definición de Hecho
- [ ] 15+ escenarios predefinidos
- [ ] Upload de imágenes personalizado
- [ ] Validación de archivos
- [ ] Preview funcional
- [ ] Optimización de carga

---

### US2.3: Definición de Actividad y Mensaje
**Como** un usuario  
**Quiero** especificar qué hace mi carpincho y qué dice  
**Para** crear el contenido exacto que necesito  

#### Criterios de Aceptación
- [ ] Puedo elegir entre 10+ actividades diferentes
- [ ] Puedo escribir un mensaje de hasta 50 palabras
- [ ] Veo una estimación del tiempo de speech
- [ ] Puedo previsualizar el mensaje con la voz seleccionada
- [ ] Las actividades se muestran con iconos descriptivos

#### Casos de Prueba
```gherkin
Scenario: Configurar actividad y mensaje
  Given estoy en el paso 3 de creación
  When selecciono actividad "Presentando"
  And escribo "¡Hola! Bienvenidos a mi canal"
  Then veo que el mensaje dura ~3 segundos
  And puedo previsualizar el audio

Scenario: Mensaje demasiado largo
  Given estoy escribiendo mi mensaje
  When supero las 50 palabras
  Then veo un contador en rojo
  And no puedo continuar hasta acortar el mensaje

Scenario: Preview de mensaje
  Given tengo un mensaje escrito
  When hago click en "Preview audio"
  Then escucho el mensaje con la voz del carpincho
  And puedo editarlo si no me gusta
```

#### Definición de Hecho
- [ ] 10+ actividades implementadas
- [ ] Contador de palabras funcional
- [ ] Preview de audio
- [ ] Validación de input
- [ ] UX fluida entre pasos

---

### US2.4: Generación y Descarga de Video
**Como** un usuario  
**Quiero** generar mi video y descargarlo  
**Para** usarlo en mis proyectos o redes sociales  

#### Criterios de Aceptación
- [ ] Veo una barra de progreso durante la generación
- [ ] El video se genera en menos de 2 minutos
- [ ] Puedo previsualizar el video antes de descargar
- [ ] Puedo descargar en la calidad de mi plan
- [ ] Recibo una notificación cuando esté listo

#### Casos de Prueba
```gherkin
Scenario: Generación exitosa
  Given he configurado todo mi video
  When hago click en "Generar video"
  Then veo una barra de progreso
  And recibo el video en menos de 2 minutos
  And puedo previsualizarlo y descargarlo

Scenario: Error en generación
  Given hay un problema con el servicio de IA
  When intento generar un video
  Then veo un mensaje de error claro
  And puedo reintentar la generación
  And se preserva mi configuración

Scenario: Descarga por calidad de plan
  Given soy usuario Free
  When genero un video
  Then puedo descargar en 720p con watermark
  
  Given soy usuario Pro
  When genero un video
  Then puedo descargar en 1080p sin watermark
```

#### Definición de Hecho
- [ ] Generación funcional con APIs reales
- [ ] Progress tracking implementado
- [ ] Error handling robusto
- [ ] Preview de video
- [ ] Descarga por tiers

---

## Epic 3: Dashboard y Gestión

### US3.1: Galería de Videos
**Como** un usuario  
**Quiero** ver todos mis videos creados  
**Para** gestionarlos y reutilizarlos  

#### Criterios de Aceptación
- [ ] Veo mis videos en una galería con thumbnails
- [ ] Puedo filtrar por fecha, estado, calidad
- [ ] Puedo buscar videos por título o descripción
- [ ] Puedo ver detalles de cada video
- [ ] Puedo eliminar videos que no necesito

#### Casos de Prueba
```gherkin
Scenario: Ver galería de videos
  Given tengo videos creados
  When voy a mi dashboard
  Then veo una galería con thumbnails
  And cada video muestra fecha y duración
  And puedo hacer click para ver detalles

Scenario: Filtrar videos
  Given tengo muchos videos
  When filtro por "Última semana"
  Then solo veo videos de los últimos 7 días
  And el filtro se mantiene al recargar

Scenario: Buscar videos
  Given tengo videos con diferentes títulos
  When busco "presentación"
  Then veo solo videos que contengan esa palabra
  And puedo limpiar la búsqueda
```

---

### US3.2: Estadísticas de Uso
**Como** un usuario  
**Quiero** ver mis estadísticas de uso  
**Para** entender cómo uso la plataforma  

#### Criterios de Aceptación
- [ ] Veo cuántos videos he generado este mes
- [ ] Veo mi límite según mi plan actual
- [ ] Veo un gráfico de uso por día/semana
- [ ] Veo mis escenarios y actividades más usados
- [ ] Puedo exportar mis datos de uso

#### Casos de Prueba
```gherkin
Scenario: Ver estadísticas básicas
  Given soy usuario Pro (50 videos/mes)
  When voy a mi dashboard
  Then veo "25 de 50 videos este mes"
  And veo cuántos días quedan para resetear

Scenario: Gráfico de uso
  Given he generado videos en diferentes días
  When veo mis estadísticas
  Then veo un gráfico de barras por día
  And puedo cambiar a vista semanal/mensual
```

---

### US3.3: Gestión de Perfil
**Como** un usuario  
**Quiero** gestionar mi información personal  
**Para** mantener mi cuenta actualizada  

#### Criterios de Aceptación
- [ ] Puedo cambiar mi nombre y apellido
- [ ] Puedo cambiar mi email (con reverificación)
- [ ] Puedo cambiar mi contraseña
- [ ] Puedo subir una foto de perfil
- [ ] Puedo eliminar mi cuenta si quiero

#### Casos de Prueba
```gherkin
Scenario: Actualizar información básica
  Given estoy en configuración de perfil
  When cambio mi nombre a "Juan Carlos"
  And hago click en "Guardar"
  Then veo "Perfil actualizado"
  And mi nombre se actualiza en toda la app

Scenario: Cambiar email
  Given quiero cambiar mi email
  When ingreso un nuevo email
  And confirmo con mi contraseña actual
  Then recibo un email de verificación
  And debo confirmar para completar el cambio
```

---

## Epic 4: Pagos y Suscripciones

### US4.1: Upgrade de Plan
**Como** un usuario Free  
**Quiero** upgradearte a un plan pagado  
**Para** acceder a más funcionalidades  

#### Criterios de Aceptación
- [ ] Puedo ver una comparación clara de planes
- [ ] Puedo upgradear directamente desde el dashboard
- [ ] El proceso de pago es seguro y rápido
- [ ] Mi nuevo límite se aplica inmediatamente
- [ ] Recibo una factura por email

#### Casos de Prueba
```gherkin
Scenario: Upgrade a Pro
  Given soy usuario Free
  When hago click en "Upgrade a Pro"
  And completo el pago con Stripe
  Then mi plan cambia a Pro inmediatamente
  And puedo generar videos en 1080p
  And recibo una factura por email

Scenario: Upgrade cuando llegué al límite
  Given he usado mis 3 videos gratuitos
  When intento generar otro video
  Then veo un modal de upgrade
  And puedo upgradear directamente
  And continuar con mi video
```

---

### US4.2: Gestión de Suscripción
**Como** un usuario con plan pagado  
**Quiero** gestionar mi suscripción  
**Para** tener control sobre mis pagos  

#### Criterios de Aceptación
- [ ] Puedo ver mi próxima fecha de facturación
- [ ] Puedo cambiar mi método de pago
- [ ] Puedo cancelar mi suscripción
- [ ] Puedo reactivar una suscripción cancelada
- [ ] Puedo descargar mis facturas históricas

#### Casos de Prueba
```gherkin
Scenario: Cancelar suscripción
  Given tengo un plan Pro activo
  When voy a configuración de facturación
  And hago click en "Cancelar suscripción"
  And confirmo la cancelación
  Then mi plan se cancela al final del período
  And mantengo acceso hasta la fecha de fin

Scenario: Cambiar método de pago
  Given tengo una tarjeta próxima a vencer
  When actualizo mi información de pago
  Then la nueva tarjeta se guarda
  And se usa para próximas facturas
```

---

## Epic 5: Funcionalidades Avanzadas

### US5.1: Fondos Personalizados
**Como** un usuario Pro+  
**Quiero** subir mis propias imágenes de fondo  
**Para** tener videos únicos con mi branding  

#### Criterios de Aceptación
- [ ] Puedo subir imágenes JPG, PNG hasta 10MB
- [ ] La imagen se procesa y optimiza automáticamente
- [ ] Puedo guardar fondos para reutilizar
- [ ] Puedo eliminar fondos que no uso
- [ ] Los fondos se integran perfectamente con el carpincho

#### Casos de Prueba
```gherkin
Scenario: Subir fondo personalizado
  Given soy usuario Pro
  When subo una imagen de 8MB en PNG
  Then se procesa y optimiza automáticamente
  And puedo usarla en mi video
  And se guarda en mi biblioteca

Scenario: Imagen demasiado grande
  Given intento subir una imagen de 15MB
  Then veo un error "Archivo muy grande (máx 10MB)"
  And puedo comprimir e intentar nuevamente
```

---

### US5.2: Batch Generation
**Como** un usuario Business+  
**Quiero** generar múltiples videos a la vez  
**Para** ser más eficiente en mi flujo de trabajo  

#### Criterios de Aceptación
- [ ] Puedo crear hasta 10 videos en una cola
- [ ] Cada video puede tener configuración diferente
- [ ] Veo el progreso de toda la cola
- [ ] Puedo pausar/reanudar la cola
- [ ] Recibo notificación cuando todos estén listos

#### Casos de Prueba
```gherkin
Scenario: Crear cola de videos
  Given soy usuario Business
  When creo una cola con 5 videos
  And cada uno tiene diferente mensaje
  And inicio la generación en lote
  Then se procesan uno por uno
  And veo progreso de toda la cola

Scenario: Pausar cola de generación
  Given tengo una cola de 8 videos procesándose
  When hago click en "Pausar cola"
  Then se pausa después del video actual
  And puedo reanudar cuando quiera
```

---

## Epic 6: Social y Compartir

### US6.1: Compartir Videos
**Como** un usuario  
**Quiero** compartir mis videos directamente  
**Para** publicarlos en redes sociales fácilmente  

#### Criterios de Aceptación
- [ ] Puedo compartir directamente a Instagram, TikTok, YouTube
- [ ] Puedo copiar link para compartir por WhatsApp/email
- [ ] Puedo generar código embed para websites
- [ ] El video se optimiza según la plataforma destino
- [ ] Puedo trackear visualizaciones del link compartido

#### Casos de Prueba
```gherkin
Scenario: Compartir a Instagram Stories
  Given tengo un video en formato 9:16
  When hago click en "Compartir a Instagram"
  Then se abre Instagram con mi video
  And está optimizado para Stories
  And puedo publicar directamente

Scenario: Generar link compartible
  Given quiero compartir por WhatsApp
  When hago click en "Copiar link"
  Then se copia un link público
  And cualquiera puede ver el video
  And puedo ver estadísticas de visualización
```

---

### US6.2: Galería Pública (Futuro)
**Como** un usuario  
**Quiero** compartir mis videos en una galería pública  
**Para** mostrar mi trabajo y ganar visibilidad  

#### Criterios de Aceptación
- [ ] Puedo marcar videos como públicos
- [ ] Otros usuarios pueden ver y dar like
- [ ] Puedo seguir a otros creadores
- [ ] Puedo ver videos trending
- [ ] Puedo reportar contenido inapropiado

---

## Epic 7: API y Integraciones

### US7.1: API para Desarrolladores
**Como** un desarrollador  
**Quiero** integrar CarpinchoAI en mi aplicación  
**Para** ofrecer generación de videos a mis usuarios  

#### Criterios de Aceptación
- [ ] Puedo obtener API keys desde mi dashboard
- [ ] Puedo generar videos via REST API
- [ ] Puedo recibir webhooks cuando estén listos
- [ ] Tengo documentación completa con ejemplos
- [ ] Puedo monitorear mi uso de API

#### Casos de Prueba
```gherkin
Scenario: Generar video via API
  Given tengo una API key válida
  When envío un POST a /api/videos con configuración
  Then recibo un job_id
  And puedo consultar el estado con ese ID
  And recibo webhook cuando esté listo

Scenario: API key inválida
  Given uso una API key incorrecta
  When hago una llamada a la API
  Then recibo error 401 "Invalid API key"
  And instrucciones para obtener una válida
```

---

### US7.2: Integración con Zapier
**Como** un usuario no técnico  
**Quiero** conectar CarpinchoAI con otras herramientas  
**Para** automatizar mi flujo de trabajo  

#### Criterios de Aceptación
- [ ] Puedo crear Zaps que generen videos automáticamente
- [ ] Puedo usar triggers como "nuevo email" → "generar video"
- [ ] Puedo configurar las opciones del carpincho en Zapier
- [ ] Los videos se envían automáticamente donde necesito
- [ ] Tengo plantillas de Zaps populares

---

## Epic 8: Móvil y PWA

### US8.1: Experiencia Móvil Optimizada
**Como** un usuario móvil  
**Quiero** crear videos desde mi teléfono  
**Para** ser productivo desde cualquier lugar  

#### Criterios de Aceptación
- [ ] La interfaz es completamente responsiva
- [ ] Puedo crear videos touch-friendly
- [ ] La carga es rápida en conexiones lentas
- [ ] Puedo usar la cámara para fondos personalizados
- [ ] Los videos se reproducen perfectamente en móvil

#### Casos de Prueba
```gherkin
Scenario: Crear video desde móvil
  Given estoy en mi teléfono
  When voy a crear un video
  Then la interfaz se adapta perfectamente
  And puedo tocar para seleccionar opciones
  And el proceso es tan fluido como en desktop

Scenario: Subir foto con cámara
  Given estoy creando un video en móvil
  When quiero usar fondo personalizado
  Then puedo tomar foto con la cámara
  And se procesa automáticamente
  And puedo usarla como fondo
```

---

### US8.2: Aplicación PWA
**Como** un usuario frecuente  
**Quiero** instalar CarpinchoAI como app  
**Para** acceso rápido desde mi pantalla de inicio  

#### Criterios de Aceptación
- [ ] Puedo instalar la PWA desde el navegador
- [ ] Funciona offline para ver videos guardados
- [ ] Recibo notificaciones push cuando videos estén listos
- [ ] El ícono aparece en mi pantalla de inicio
- [ ] Se actualiza automáticamente

---

## Métricas de Éxito por Epic

### Epic 1: Autenticación
- **Conversion Rate**: >12% de visitantes se registran
- **Onboarding Completion**: >80% completan el tour
- **Time to First Video**: <10 minutos promedio

### Epic 2: Creación de Videos
- **Success Rate**: >95% de generaciones exitosas
- **Time to Generate**: <2 minutos promedio
- **User Satisfaction**: >9/10 en calidad de video

### Epic 3: Dashboard
- **Daily Active Users**: >70% de usuarios registrados
- **Feature Usage**: >60% usan filtros y búsqueda
- **Session Duration**: >8 minutos promedio

### Epic 4: Pagos
- **Free to Paid Conversion**: >15% en primeros 30 días
- **Subscription Retention**: >85% mensual
- **Payment Success Rate**: >98%

### Epic 5: Funcionalidades Avanzadas
- **Custom Background Usage**: >40% usuarios Pro+
- **Batch Generation Usage**: >25% usuarios Business+
- **Feature Adoption**: >30% en 60 días

### Epic 6: Social
- **Share Rate**: >30% de videos se comparten
- **Viral Coefficient**: >0.3 (cada usuario trae 0.3 nuevos)
- **Social Traffic**: >20% de nuevos usuarios

---

## Proceso de Validación

### Definition of Ready (DoR)
- [ ] User story tiene criterios de aceptación claros
- [ ] Casos de prueba están definidos
- [ ] Mockups/wireframes están aprobados
- [ ] Dependencies identificadas y resueltas
- [ ] Estimación completada por el equipo

### Definition of Done (DoD)
- [ ] Funcionalidad implementada según criterios
- [ ] Tests unitarios y de integración pasan
- [ ] UI/UX revisado y aprobado
- [ ] Performance dentro de métricas esperadas
- [ ] Accesibilidad validada (WCAG 2.1 AA)
- [ ] Responsividad verificada en dispositivos
- [ ] Analytics/tracking implementado
- [ ] Documentación actualizada

---

## Priorización y Planning

### Método de Priorización: RICE
**Reach** × **Impact** × **Confidence** / **Effort** = Score

#### Ejemplos:
- **US2.1 (Configuración Carpincho)**: (1000 × 3 × 0.9) / 3 = 900
- **US4.1 (Upgrade Plan)**: (800 × 4 × 0.8) / 2 = 1280
- **US5.1 (Fondos Personalizados)**: (300 × 2 × 0.7) / 5 = 84

### Sprint Planning
- **Sprint 1-4**: Epic 1 + Epic 2 (Core functionality)
- **Sprint 5-8**: Epic 3 + Epic 4 (User management + monetization)
- **Sprint 9-12**: Epic 5 + Epic 6 (Advanced features + social)
- **Sprint 13+**: Epic 7 + Epic 8 (API + mobile)

---

**Última Actualización**: Agosto 2024  
**Versión**: 1.0  
**Mantenido por**: Product Team CarpinchoAI