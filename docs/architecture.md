# Arquitectura — Plantilla Concesionaria de Autos

Documento técnico del sistema. Acompaña a [CLAUDE.md](../CLAUDE.md) (que es el contexto
operativo para Claude Code). Acá se define **qué hace cada pieza y por qué existe**.

---

## 1. Modelo del producto: una plantilla, muchos clientes

Este repositorio **es la plantilla**. No es el sitio de una concesionaria puntual: es el
molde del que salen todos los sitios.

```
                    ┌────────────────────────────┐
                    │   REPO PLANTILLA (GitHub)   │  ← se mejora UNA vez
                    │   AUTOS/                    │
                    └─────────────┬──────────────┘
            "Use this template" / git clone
            ┌─────────────┬───────────────┬──────────────┐
            ▼             ▼               ▼              ▼
      Concesionaria   Concesionaria   Concesionaria   ...
          A               B               C
      .env propio     .env propio     .env propio
      dominio A       dominio B       dominio C
```

**Por qué así:** el valor del negocio no es un sitio, es un **sistema replicable**. Cada
cliente nuevo es una copia configurada por `.env` y unos tokens de marca, no un desarrollo
desde cero. Una mejora en el bot o en el dashboard se hace en la plantilla y baja a todos.

Lo que cambia por cliente vive en datos/entorno, no en código:
`.env` (claves del negocio), `src/data/autos.json` (stock), tokens de marca (nombre, colores,
logo). El código es idéntico.

---

## 2. Las tres capas del sistema

```
┌──────────────────────────────────────────────────────────────────┐
│ CAPA 1 — WEB (Cloudflare Pages)                                    │
│   /          landing + chat                                        │
│   /catalogo  autos (estático, rápido, SEO)                         │
│   /dashboard panel del dueño (password)                            │
│   /api/*     backend seguro — única capa que toca claves           │
└───────────────────────────┬──────────────────────────────────────┘
                            │ HTTP
┌───────────────────────────▼──────────────────────────────────────┐
│ CAPA 2 — AUTOMATIZACIÓN (n8n en VPS, 24/7)                         │
│   whatsapp-bot · lead-qualification · followup-sequence           │
└───────────────────────────┬──────────────────────────────────────┘
                            │
┌───────────────────────────▼──────────────────────────────────────┐
│ CAPA 3 — SERVICIOS EXTERNOS (cuentas DEL NEGOCIO)                  │
│   Gemini API · Google Sheets/Airtable · Google Calendar · WhatsApp│
└───────────────────────────────────────────────────────────────────┘
```

### Por qué dos capas de backend (web + n8n)
- La **web** (Cloudflare) atiende al visitante que entra al sitio: rápida, barata, global.
- **n8n** (VPS) atiende lo que pasa fuera del sitio y necesita estar prendido siempre:
  WhatsApp entrante a las 23 h, crons de seguimiento, avisos al vendedor. Cloudflare Pages no
  sirve para procesos de larga duración ni para escuchar webhooks 24/7 con estado; n8n sí.

### Las dos IAs — no confundir
| | Para qué | Cuenta | Dónde vive la key |
|---|---|---|---|
| **Claude Code** | Me asiste a *construir* el sistema | Mía | Mi máquina |
| **Gemini API** | *Responde a los clientes* del negocio | Del negocio | Env del VPS/Cloudflare |

Claude Code nunca corre en producción. Gemini nunca toca mi código de desarrollo.

---

## 3. Flujos principales (qué hace cada uno y por qué)

### Flujo A — Consulta por WhatsApp (el de mayor impacto)
```
Cliente escribe al WhatsApp del negocio (incluso 23 h)
   → Meta Cloud API dispara webhook
   → n8n [whatsapp-bot]: arma contexto del catálogo
   → Gemini responde con tono de la skill whatsapp-tone
   → si el cliente da datos → n8n [lead-qualification] califica (caliente/tibio/frío)
   → guarda el lead en Sheets
   → si es caliente → aviso inmediato al vendedor + ofrece cita
   → si pide cita → crea evento en Google Calendar
```
**Por qué existe:** el lead que escribe fuera de horario hoy se pierde. Responder al
instante 24/7 es la mayor fuente de ventas recuperadas.

### Flujo B — Chat en la web
```
Visitante en / → ChatWidget (isla React) → POST /api/chat → Gemini → respuesta
```
**Por qué existe:** capturar al que entra a la web y tiene una duda, sin que tenga que
llamar. Mismo cerebro (Gemini + skills) que WhatsApp, distinta puerta.

### Flujo C — Dashboard del dueño
```
Dueño → /dashboard (password) → GET /api/dashboard-data (valida password)
   → lee Sheets → agrega KPIs → gráficos
```
**Por qué existe:** darle al dueño visibilidad de números sin que toque una planilla. Es lo
que convierte el trabajo en un caso de éxito demostrable (y justifica el retainer).

### Flujo D — Seguimiento automático (multi-toque)
```
Cron en n8n [followup-sequence] → busca leads sin respuesta
   → día 1, 3, 7 → manda template aprobado de Meta
```
**Por qué existe:** el 80% de las ventas necesita varios contactos. Automatizar el
seguimiento recupera leads tibios que el vendedor no alcanza a perseguir a mano.

---

## 4. Inventario de archivos (qué hace cada uno)

### Configuración (raíz)
| Archivo | Función |
|---|---|
| `CLAUDE.md` | Contexto maestro para Claude Code. Lo lee al iniciar. |
| `package.json` | Dependencias (Astro, React, adaptador Cloudflare) y scripts. |
| `astro.config.mjs` | Configura SSR + adaptador Cloudflare + React. |
| `.env.example` | Plantilla de variables. Se copia a `.env` (que nunca se commitea). |
| `.gitignore` | Excluye `node_modules`, `.env`, claves `*-key.json`, builds. |

### `.claude/agents/` — 6 subagentes (especialistas con contexto aislado)
| Agente | Función |
|---|---|
| `frontend-astro` | Web pública y dashboard (Astro/React). |
| `automation-n8n` | Workflows de n8n en JSON. |
| `integrations-api` | API routes seguras a servicios externos. |
| `security-reviewer` | Auditoría adversarial obligatoria antes de deploy. |
| `data-dashboard` | KPIs, gráficos, panel del dueño. |
| `sales-ops` | Estrategia de embudo y conversión (no técnico). |

### `.claude/skills/` — 5 estándares del proyecto
| Skill | Función |
|---|---|
| `n8n-workflow-standard` | Formato y convenciones de los workflows. |
| `astro-component-style` | Convenciones de componentes y cuándo usar isla React. |
| `lead-qualification-logic` | Criterio caliente/tibio/frío y datos mínimos del lead. |
| `car-listing-generator` | Generación de fichas de auto. |
| `whatsapp-tone` | Tono y guion del bot; cuándo derivar a humano. |

### `src/` — la web
| Archivo | Función |
|---|---|
| `layouts/Base.astro` | Envoltorio de página; lee el nombre del cliente del entorno. |
| `pages/index.astro` | Landing + monta el chat (isla). |
| `pages/catalogo.astro` | Lista los autos de `data/autos.json` con `CarCard`. |
| `pages/dashboard.astro` | Contenedor del panel (Fase 1). |
| `pages/api/chat.ts` | Gateway a Gemini. Valida entrada, oculta la key. |
| `pages/api/dashboard-data.ts` | KPIs agregados; exige password en cada request. |
| `components/CarCard.astro` | Tarjeta de auto (estática). |
| `components/ChatWidget.tsx` | Chat (isla React); solo habla con `/api/chat`. |
| `data/autos.json` | Stock del cliente (se reemplaza por instancia). |

### `n8n-workflows/` — automatización versionada
JSON exportado de cada workflow (backup + punto de partida por cliente). Ver su README.

### `docs/`
Este documento. La doctrina de negocio (embudo, KPIs, crecimiento) está abajo.

---

## 5. Reglas de seguridad (resumen del porqué)
1. **Keys solo en el backend.** Una key en el frontend es pública: cualquiera la roba del
   navegador y gasta la cuota del negocio. Por eso todo pasa por `/api/*`.
2. **Credenciales del negocio bajo la cuenta del negocio.** Si mañana el socio se va, el
   negocio no queda rehén de mis cuentas personales.
3. **`security-reviewer` antes de cada deploy.** Un paso adversarial fijo evita el descuido
   que filtra datos un sábado a la noche.
4. **DNS al final.** Mover el dominio apaga la web vieja: solo se hace con todo aprobado.

---

## 6. Conocimiento de dominio: concesionaria

### Embudo de ventas
`atracción → consulta → calificación → cita → negociación → cierre → post-venta`

### Dónde aporta la automatización (orden de impacto)
1. **Respuesta 24/7** → no se pierde el lead nocturno.
2. **Calificación automática** → el vendedor solo ve leads que valen su tiempo.
3. **Seguimiento multi-toque** → recupera el 80% de ventas que necesitan varios contactos.
4. **Fichas automáticas** → cargar 20 autos/mes a mano consume horas.
5. **Recordatorio service/recompra** → reactiva clientes viejos (venta cruzada).

### KPIs del dashboard
Leads nuevos (día/semana) · % calificados · citas agendadas · tiempo de respuesta · autos
publicados/vendidos · origen del lead.

---

## 7. Roadmap

### Fase 0 — Andamiaje (este commit)
Repo plantilla, agentes, skills, esqueleto web compilable.

### Fase 1 — Piloto (primer cliente)
- Bot WhatsApp que califica y agenda (Meta Cloud API).
- Web con catálogo + chat conectado a Gemini real.
- Dashboard de leads leyendo Sheets.

### Fase 2 — Profundización
- Seguimiento multi-toque (templates Meta día 1/3/7).
- Generador de fichas + publicación en Marketplace/redes.
- Scoring de leads más fino.
- Encuesta post-venta + pedido de reseña.

### Fase 3 — Escala (multi-cliente)
- Migrar WhatsApp a 360dialog Partner (un panel para todos los clientes).
- Onboarding de cliente nuevo en horas (clonar plantilla + cargar `.env`).
- Reportes semanales por IA al dueño.
- CRM propio simple conectado a todo.

---

## 8. Decisiones abiertas (a confirmar con el cliente)
- Base de leads: **Google Sheets** (más simple, gratis) vs **Airtable** (más estructura).
- Proveedor WhatsApp del piloto: Meta Cloud API directo (recomendado) vs 360dialog desde ya.
- Quién paga la infra (VPS, dominio) y cómo se compensa el trabajo (retainer vs participación).
- Dominio actual del cliente y plazo del piloto.
