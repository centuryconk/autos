---
name: lead-qualification-logic
description: Lógica de negocio para calificar un lead de una concesionaria de autos. Define los datos mínimos a capturar y el criterio caliente/tibio/frío. Usar al diseñar el workflow de calificación, el bot de WhatsApp o el chat web.
---

# Calificación de leads — concesionaria de autos

## Datos mínimos a capturar (en orden de prioridad)
1. **Contacto** — nombre + teléfono/WhatsApp. Sin esto no hay lead.
2. **Qué busca** — modelo/segmento o presupuesto aproximado.
3. **Presupuesto** — rango y si es contado o financia.
4. **Permuta** — ¿entrega un usado? (marca, modelo, año → afecta la operación).
5. **Urgencia** — ¿compra esta semana, este mes, está mirando?

El bot pide estos datos de a uno, conversacional, sin interrogar. Si el cliente no quiere
dar algo, no se traba: se guarda lo que haya.

## Criterio de temperatura

| Temperatura | Señales | Acción |
|---|---|---|
| 🔴 **Caliente** | Modelo concreto + presupuesto real + urgencia (≤30 días) o pide cita/test drive | Aviso al vendedor **al instante** + ofrecer agendar cita ya |
| 🟡 **Tibio** | Interés claro pero falta presupuesto o timing, o "estoy viendo opciones" | Guardar + entrar a secuencia de seguimiento (día 1/3/7) |
| ⚪ **Frío** | Solo curiosidad, sin datos de contacto útiles, o fuera de rango (busca algo que no se vende) | Guardar como registro; sin seguimiento activo |

## Reglas
- **Pide cita o test drive = caliente automático**, sin importar lo demás.
- **Sin teléfono ni WhatsApp = no es lead calificado** aunque la charla sea buena: el cierre
  necesita un canal de contacto.
- Un lead puede **subir de temperatura** con cada interacción; recalcular en cada toque.
- El score y la temperatura se escriben en la base (Sheets/Airtable) para que el dashboard
  reporte el % de calificados.

## Anti-alucinación
El bot **no inventa** disponibilidad, precio ni financiación. Si no tiene el dato del
catálogo, dice que lo confirma un asesor y deriva. Nunca promete una cuota o un precio que
no esté en los datos.
