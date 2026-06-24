# Plantilla Concesionaria — Web + Automatización IA

Sistema replicable para concesionarias de autos: web con catálogo + chat IA, bot de WhatsApp
que califica leads y agenda citas, y dashboard de números para el dueño.

**Este repo es la plantilla.** Cada cliente se genera con "Use this template" en GitHub (o
`git clone`) y se configura con su propio `.env`. Una mejora se hace acá y baja a todas las
instancias.

## Stack
- **Web:** Astro + React (islas), deploy en Cloudflare Pages.
- **Automatización:** n8n en VPS (24/7).
- **IA del negocio:** Gemini API (cuenta del cliente).
- **Datos:** Google Sheets / Airtable + Google Calendar.
- **WhatsApp:** Meta Cloud API (piloto) → 360dialog (escala).

## Estructura
```
.
├── CLAUDE.md            Contexto maestro para Claude Code
├── .claude/
│   ├── agents/          6 subagentes especialistas
│   └── skills/          5 estándares del proyecto
├── src/
│   ├── pages/           rutas web + api/ (backend seguro)
│   ├── components/      CarCard (estático) · ChatWidget (isla React)
│   ├── layouts/         Base.astro
│   └── data/            autos.json (stock por cliente)
├── n8n-workflows/       workflows exportados (JSON)
└── docs/
    └── architecture.md  arquitectura completa y por qué de cada pieza
```

## Arranque
```bash
npm install
cp .env.example .env     # completar credenciales
npm run dev              # http://localhost:4321
npm run build            # verificar antes de subir
```

## Para una concesionaria nueva
1. "Use this template" en GitHub → repo del cliente.
2. Copiar `.env.example` a `.env` con las claves del negocio.
3. Reemplazar `src/data/autos.json` con su stock y los tokens de marca.
4. Deploy en Cloudflare Pages + importar los workflows de `n8n-workflows/` en su n8n.

Ver [docs/architecture.md](docs/architecture.md) para el detalle completo.
