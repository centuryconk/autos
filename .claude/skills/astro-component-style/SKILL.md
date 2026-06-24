---
name: astro-component-style
description: Convenciones de los componentes Astro/React del proyecto — estructura de carpetas, naming, cuándo usar isla React vs página estática, tokens de diseño. Usar al crear o editar cualquier parte de la web.
---

# Estilo de componentes Astro/React

## Estructura de carpetas
```
src/
  pages/        rutas (.astro) y api/ (endpoints .ts)
  components/   componentes reutilizables (.astro estáticos, .tsx islas)
  layouts/      envoltorios de página (Base.astro)
  data/         datos del cliente (autos.json) y tokens
```

## Estático vs isla — la regla
- **`.astro` (estático)** por defecto: catálogo, fichas, landing, header/footer. Cero JS al
  cliente salvo lo necesario. Es lo rápido y lo que rankea en Google.
- **`.tsx` con `client:*`** SOLO si hay interactividad real: `ChatWidget` (`client:load`),
  filtros del catálogo (`client:visible`), gráficos del dashboard (`client:visible`).
- Si dudás si algo necesita ser isla, **no lo es**. Empezá estático.

## Naming
- Componentes en `PascalCase`: `CarCard.astro`, `ChatWidget.tsx`, `LeadChart.tsx`.
- Páginas en `kebab-case` por ruta: `index.astro`, `catalogo.astro`, `dashboard.astro`.
- API routes describen el recurso: `api/chat.ts`, `api/dashboard-data.ts`.

## Tokens de diseño (configurables por cliente)
Colores de marca, logo, nombre y datos de contacto viven en `src/data/` (o variables CSS en
el layout), NO hardcodeados en cada componente. Cambiar de cliente = cambiar el token, no el
código.

## Reglas
- Mobile-first. Probar todo en viewport angosto primero.
- Ningún componente lee una API externa ni una key: pide datos a `/api/*`.
- Accesibilidad básica: alt en imágenes de autos, labels en inputs del chat.
