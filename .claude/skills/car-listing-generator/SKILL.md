---
name: car-listing-generator
description: Cómo generar la ficha de un auto a partir de datos básicos (marca, modelo, año, km, precio, fotos). Define tono, estructura, campos obligatorios y formato para publicar en web y Marketplace.
---

# Generador de fichas de auto

## Entrada mínima
`marca, modelo, año, km, precio, [transmisión], [combustible], [fotos]`

Si falta un campo obligatorio (marca, modelo, año, precio), se marca como pendiente y NO se
publica hasta completarlo. Los km son muy recomendados; sin ellos, advertir.

## Estructura de la ficha
1. **Título:** `{Marca} {Modelo} {Año} — {versión si hay}` (claro, buscable).
2. **Datos duros (tabla):** año, km, transmisión, combustible, color, puertas.
3. **Descripción (2–4 líneas):** estado general, uso, algún diferencial real ("único dueño",
   "service al día"). Tono honesto y vendedor, sin exagerar.
4. **Precio + condición:** contado / financiación / acepta permuta.
5. **Llamado a la acción:** "Consultá disponibilidad y coordiná para verlo."

## Tono
Vendedor pero **creíble**. Nada de "IMPECABLE!!! OPORTUNIDAD ÚNICA!!!". Destacar lo concreto.

## Anti-invención
**Solo se usa información provista.** El generador no inventa equipamiento, service ni
historia que no esté en los datos de entrada. Si no se sabe si tiene un extra, no se afirma.

## Formatos de salida
- **Web:** objeto JSON (`src/data/autos.json`) que consume el catálogo Astro.
- **Marketplace/redes:** versión texto plano lista para pegar, con hashtags básicos.

## Ejemplo (JSON web)
```json
{
  "id": "vw-gol-trend-2018",
  "marca": "Volkswagen", "modelo": "Gol Trend", "anio": 2018,
  "km": 70000, "precio": 8500000, "moneda": "ARS",
  "transmision": "Manual", "combustible": "Nafta",
  "titulo": "Volkswagen Gol Trend 2018",
  "descripcion": "Único dueño, service al día, muy buen estado general. Ideal primer auto o uso diario.",
  "permuta": true, "financiacion": true,
  "fotos": ["/autos/gol-trend-2018-1.jpg"]
}
```
