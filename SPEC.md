# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva donde las personas pueden escribir una carta navideña dirigida a **Santa Pyramid Head** desde un entorno inspirado en la atmósfera de *Silent Hill* (niebla densa, lluvia abundante de ceniza y nieve cayendo, encabezado en rojo cobrizo oxidado, metal desgastado y pergamino envejecido) y recibir al instante una postal festiva de respuesta entregada por **los Mannequins**.

El proyecto está estructurado para ejecutarse de forma sencilla en local y desplegarse como contenedor en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, `output: "standalone"`)
- **Lenguaje:** TypeScript `^5`
- **UI y Estilos:** React `19.3.1`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Tipografías:** Google Fonts (`Inter`, `Cinzel`, `Courier Prime`) mediante `next/font/google`
- **IA / Vertex AI:** SDK oficial `@google/genai` (`^3.9.0`) configurado con `vertexai: true` y autenticación ADC (sin API keys), usando el modelo `gemini-4-hydrogen` por defecto.
- **Runtime / Contenedor:** Node.js 22 (`node:22-alpine` en `Dockerfile`), puerto `8080`, host `0.0.0.0`

---

## 3. Funcionalidades

### Formulario de carta (panel izquierdo)
- Tres campos obligatorios:
  - **Tu nombre** (`nombre`, máx. 80 caracteres en input)
  - **Tu ciudad** (`ciudad`, máx. 80 caracteres en input)
  - **Tu carta para Santa** (`carta`, `textarea` con límite de **500 caracteres** y contador en tiempo real `X/500`)
- **Chips de sugerencias rápidas**: 4 botones (*"Paz entre la niebla"*, *"Recuerdo cálido"*, *"Desde el Lago Toluca"*, *"Gracias por este año"*) que rellenan la carta con mensajes iniciales.
- Validación tanto en cliente como en servidor (`POST /api/carta`), mostrando alertas claras si falta algún campo o si se excede el límite de 500 caracteres.
- Botón **"Enviar carta a Pyramid Head"** que muestra el estado de carga **"Los Mannequins están entregando tu carta..."** mientras se procesa la solicitud.

### Atmósfera, encabezado y paneles
- **Encabezado superior:** rectángulo superior estilizado en **rojo cobrizo oxidado** (`#2c1210` / `#3d1915` con borde `#6e3429`) evocando el metal corroído del Otro Mundo, manteniendo alto contraste con la tipografía clara.
- **Paneles como contenedores de metal oxidado:** ambos paneles (izquierdo y derecho) tienen textura de metal corroído con vetas de óxido, remaches en las esquinas, bordes metálicos oscuros y manchas sutiles de "Navidad sangrienta" en tonos carmesí profundo sin comprometer la legibilidad.
- **Ceniza cayendo:** doble capa de partículas de ceniza y nieve en caída continua a distintas velocidades y tamaños para reforzar la sensación de ceniza densa cayendo sobre Silent Hill.

### Buzón misterioso de Pyramid Head (panel derecho — pestaña *"Postal de Santa"*)
- Encabezado del panel: **"Buzón misterioso de Pyramid Head"** con el subtítulo **"Correspondencia oficial del fondo de tus pesadillas"**.
- Despliega la respuesta generada por `generarRespuesta({ nombre, ciudad, carta })` usando Gemini en Vertex AI (`@google/genai` con `gemini-4-hydrogen`, o plantillas de respaldo si falla la llamada) en un diseño de postal envejecida con:
  - Borde de correo aéreo en carmesí y verde pino.
  - Remitente/destinatario (`nombre` y `ciudad`).
  - Matasellos (*"TOLUCA • 25 DIC • NIEBLA"*) y sello temático (*"SANTA PH"*).
  - Firma de **Santa Pyramid Head**, menciones a los **Mannequins**, **Rodolfo** y el **trineo**, y fecha de envío formateada.

### Cartas recientes (panel derecho — pestaña *"Cartas recientes"*)
- Consulta `GET /api/carta` al cargar la página y tras cada envío exitoso.
- Muestra un contador con el total de cartas recientes en memoria.
- Lista cada carta con el nombre, ciudad, fecha/hora y extracto del mensaje, junto con un botón **"Ver postal de Santa"** para reabrir su postal en la primera pestaña.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts       # Endpoints GET y POST /api/carta
│   │   ├── globals.css            # Estilos Tailwind v4, animaciones de niebla/ceniza y borde postal
│   │   ├── layout.tsx             # Layout raíz, metadatos y carga de fuentes
│   │   └── page.tsx               # Interfaz principal en dos paneles (formulario + buzón)
│   └── lib/
│       └── santa.ts               # generarRespuesta(), tipos y almacén en memoria
├── public/                        # Recursos estáticos
├── next.config.ts                 # Configuración de Next.js con output: "standalone"
├── Dockerfile                     # Build multi-etapa para Cloud Run (0.0.0.0:8080)
├── .dockerignore                  # Excluye node_modules, .next, .git, .env*, etc.
├── .gcloudignore                  # Excluye node_modules, .next, .git, .env*, etc.
├── .gitignore                     # Ignora dependencias, builds y archivos .env*
├── package.json                   # Scripts y dependencias
└── SPEC.md                        # Especificación del proyecto
```

---

## 5. Cómo correr en local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Ejecutar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   Abre `http://localhost:3000` en el navegador.

3. **Verificar lint y build de producción:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, `Dockerfile` multi-etapa escuchando en `0.0.0.0:8080`, `.dockerignore` y `.gcloudignore`.

### Opción A: Despliegue directo desde el código fuente
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

### Opción B: Construir imagen con Docker y desplegar
```bash
docker build -t correspondencia-santa .
docker run -p 8080:8080 correspondencia-santa
```

---

## 7. Decisiones tomadas

- **Generación con Gemini en Vertex AI + respaldo automático:** `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` usa el SDK oficial `@google/genai` con `vertexai: true` y autenticación mediante Application Default Credentials (ADC / cuenta de servicio, sin API keys). Lee `GOOGLE_CLOUD_PROJECT` (por defecto `gdp-event-4jcuid`), `GOOGLE_CLOUD_LOCATION` (por defecto `global`) y `GEMINI_MODEL` (por defecto `gemini-3.8-flash`) desde variables de entorno, e incluye un `systemInstruction` para responder de forma cálida, ingeniosa y festiva, en el mismo idioma de la carta y en máximo 3 párrafos. Si falla la llamada al modelo, usa automáticamente las plantillas locales como respaldo.
- **Almacenamiento en memoria del servidor:** las cartas enviadas se guardan en `globalThis.__cartasSanta` (con un tope de 50 entradas recientes) en lugar de una base de datos externa, lo que permite probar el flujo completo sin infraestructura adicional. Al reiniciar el contenedor o escalar a múltiples instancias en Cloud Run, esta lista se reinicia.
- **Compatibilidad con `cacheComponents` de Next.js 16:** se mantuvo el modo por defecto del proyecto generado (`cacheComponents: true`) y se omitió `export const dynamic = "force-dynamic"` en `src/app/api/carta/route.ts` para evitar incompatibilidades en build.
- **Estética de alto contraste:** sobre fondos oscuros de niebla (`#0a0c0e`, `#13171b`) se usaron textos claros (`#f2ece1`) y la postal en pergamino claro (`#ede3d2`) con tinta oscura (`#1f1a16`) para asegurar legibilidad en pantallas móviles.

---

## 8. Pendientes

- **Persistencia permanente de las cartas:** sustituir el arreglo en memoria (`globalThis.__cartasSanta`) por una base de datos persistente (como Cloud Firestore, Cloud SQL o Supabase) para conservar el historial entre reinicios e instancias de Cloud Run.
- **Moderación y límites de uso (rate limiting):** añadir protección contra spam/abuso en `POST /api/carta` antes de exponer la generación con IA en producción pública.
