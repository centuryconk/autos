# CLAUDE.md — Plantilla Concesionaria de Autos (Web + Automatización IA)

> Archivo maestro de contexto para Claude Code. Vive en la raíz del repo.
> Claude Code lo lee al iniciar y actúa como especialista senior de este proyecto.
>
> **Este repositorio ES la plantilla.** Cada cliente se genera con "Use this template"
> en GitHub (o `git clone`) y se configura con su propio `.env`. El código base se mejora
> una vez acá y se propaga a las instancias.

---

## 1. IDENTIDAD DEL PROYECTO

**Negocio:** Concesionaria de venta de autos (cliente/socio).
**Mi rol:** Socio tecnológico. Cubro web, automatización e IA. Aporto arquitectura y
desarrollo; el objetivo es construir un caso de éxito que evolucione a retainer mensual o
participación, y luego **replicar la plantilla a otras concesionarias**.
**Objetivo del sistema:** Capturar más leads, calificarlos automáticamente, no perder
consultas fuera de horario, agilizar la carga de fichas de autos y dar visibilidad de
números al dueño.
**Principio rector:** Cada pieza debe generar un resultado medible (más citas agendadas,
menos tiempo manual, más leads capturados). Nada se construye "porque queda lindo".

---

## 2. STACK Y ARQUITECTURA

### Frontend / Web
- **Framework:** Astro + React (islas interactivas solo donde haga falta).
- **Deploy:** Cloudflare Pages (`@astrojs/cloudflare`, `output: 'server'` para las API routes).
- **Rutas:**
  - `/` y `/catalogo` → públicas (clientes).
  - `/dashboard` → privada, protegida con password (dueño y socio).
  - `/api/*` → API routes (backend seguro, nunca exponen keys al navegador).

### Backend de automatización
- **n8n** en VPS (Hetzner/Railway), 24/7. NO en local para producción.
- **Local solo para desarrollo** de workflows antes de subirlos.

### Inteligencia Artificial (¡distinguir las dos!)
- **Claude Code (esta herramienta):** mía, me asiste a programar. NO se mezcla con el producto.
- **Gemini API (bot/chat):** del NEGOCIO, su propia cuenta y key. Responde a clientes.
  Vive en variables de entorno del VPS/Cloudflare.

### Canal WhatsApp (decisión tomada)
- **Piloto:** Meta WhatsApp Cloud API directo (gratis hasta 1.000 conv/mes, número del negocio).
- **Escala multi-cliente:** 360dialog Partner (un panel para todos los números de clientes).
- **Twilio** queda como fallback documentado, no como default (más caro).
- **Regla de WhatsApp:** los mensajes proactivos (seguimiento día 1/3/7) requieren
  *templates* pre-aprobados por Meta. Las respuestas a entrantes dentro de la ventana de
  24 h son libres. Diseñar las secuencias con esto en cuenta.

### Datos
- **Google Sheets / Airtable** como base simple de leads y métricas.
- **Google Calendar** para agendar citas automáticamente.

### Diagrama mental
```
CLIENTE → WhatsApp (Meta Cloud API) → n8n (VPS) → Gemini API → Sheets → aviso al vendedor → Calendar
CLIENTE → Web (Cloudflare)          → /api/chat  → Gemini API
DUEÑO   → /dashboard (password)     → /api/dashboard-data → Sheets
```

---

## 3. REGLAS DE DESARROLLO (no negociables)

- **NUNCA** poner API keys, tokens o credenciales en el código. Siempre variables de entorno.
- **NUNCA** llamar a una API de IA directamente desde el frontend. Siempre vía API route.
- Antes de cada `git push`, correr `npm run build` para verificar que compila.
- Las credenciales que acceden a datos DEL NEGOCIO (Sheets, Calendar, Gemini) viven bajo la
  cuenta del negocio, no en mi cuenta personal.
- Commits descriptivos en español: qué se cambió y por qué.
- Un cambio de infraestructura (VPS, DNS, dominio) nunca se hace sin probarlo antes en un
  entorno de prueba.
- El dominio real se conecta SOLO cuando todo está aprobado (mover el DNS apaga la web vieja).
- Exportar el JSON de cada workflow de n8n como backup tras cada cambio importante
  (a `n8n-workflows/`).

---

## 4. COMANDOS FRECUENTES

```bash
npm install        # primera vez
npm run dev        # desarrollo local de la web
npm run build      # verificar build antes de subir
npm run preview    # previsualizar el build de producción
git add . && git commit -m "..." && git push   # publicar (Cloudflare deploya solo)
```

---

## 5. SUBAGENTES FUNDAMENTALES

> Viven en `.claude/agents/`. Cada uno es un especialista con contexto aislado.
> Se invocan automáticamente o explícitamente ("usá el subagente X para...").

| Subagente | Rol |
|---|---|
| `frontend-astro` | Web pública y dashboard en Astro/React. |
| `automation-n8n` | Workflows de n8n en JSON (leads, WhatsApp↔Gemini↔Sheets). |
| `integrations-api` | API routes seguras a Gemini, Sheets, Calendar, WhatsApp. |
| `security-reviewer` | Auditor adversarial. Obligatorio antes de cada deploy importante. |
| `data-dashboard` | Dashboard de métricas, lectura de Sheets, gráficos. |
| `sales-ops` | Estrategia de embudo y conversión (no técnico). |

Detalle completo en cada archivo de `.claude/agents/`.

---

## 6. SKILLS DEL PROYECTO

> Viven en `.claude/skills/`. Enseñan a Claude Code estándares específicos de ESTE proyecto.

| Skill | Qué estandariza |
|---|---|
| `n8n-workflow-standard` | Formato JSON, nombres de nodos, credenciales, webhooks. |
| `astro-component-style` | Estructura de componentes, naming, islas React vs estático. |
| `lead-qualification-logic` | Datos mínimos del lead y criterio caliente/tibio/frío. |
| `car-listing-generator` | Generación de fichas de auto desde datos básicos. |
| `whatsapp-tone` | Tono y guion del bot; cuándo derivar a humano. |

---

## 7. MCP — Servidores a conectar

| MCP | Para qué | Prioridad |
|---|---|---|
| GitHub MCP | Repos, issues, PRs, commits desde consola | Alta |
| Google Drive/Sheets MCP | Leer/escribir hojas de leads | Alta |
| n8n MCP / API REST | Crear/actualizar workflows sin la UI | Media |
| Filesystem MCP | Acceso controlado a archivos (a veces nativo) | Media |
| Web fetch/search MCP | Investigar precios de mercado | Baja |

---

## 8. ESTADO ACTUAL

- **Fase:** 0 — andamiaje del repo plantilla creado (este commit).
- **Próximo paso:** crear cuentas de infra (Cloudflare, VPS, Google Cloud, key Gemini) y
  levantar la primera instancia de cliente.
- **Pendiente con el cliente:** confirmar canal de leads, dominio actual, quién paga infra,
  KPIs del dashboard, plazo del piloto.

---

## 9. REPREGUNTAS ANTES DE AVANZAR

- ¿Esta función genera un resultado medible o es "lindo de tener"?
- ¿Qué pasa si falla un sábado a la noche sin que yo esté mirando?
- ¿La credencial que estoy usando es mía o del negocio? ¿Dónde debe vivir?
- ¿Estoy abriendo un frente nuevo sin haber cerrado el anterior?
- ¿El dueño realmente pidió esto o lo estoy asumiendo yo?
- ¿Cómo se cobra/compensa este trabajo? ¿Está por escrito?

> Conocimiento de dominio (embudo de ventas, dónde aporta la automatización, KPIs) y el
> roadmap de crecimiento están en [docs/architecture.md](docs/architecture.md).
