---
name: n8n-workflow-standard
description: Estándar de mis workflows de n8n — formato JSON, convención de nombres de nodos, manejo de credenciales y webhooks. Usar al crear o editar cualquier workflow del proyecto.
---

# Estándar de workflows n8n

## Reglas duras
- **Cero secretos en el JSON.** Las credenciales se referencian por el credential store de
  n8n (ID), nunca con la key en texto. El JSON exportado debe poder subirse a un repo público
  sin filtrar nada.
- **Un workflow = un propósito.** No mezclar "responder WhatsApp" con "reporte semanal".
- **Idempotencia primero.** Todo trigger que crea registros deduplica (por teléfono+hora,
  por message_id de WhatsApp, etc.).
- **Rama de error siempre.** Cada llamada a un servicio externo tiene su manejo de fallo que
  registra y avisa; nunca se pierde un lead en silencio.

## Convención de nombres de nodos
`[Etapa] Acción` — legible de un vistazo:
- `[Trigger] Webhook WhatsApp`
- `[IA] Gemini responde`
- `[Datos] Guardar lead en Sheets`
- `[Notif] Avisar vendedor`
- `[Agenda] Crear cita Calendar`
- `[Error] Registrar fallo`

## Estructura mínima de un workflow
```
Trigger → Validar/Deduplicar → Lógica (IA o reglas) → Persistir → Notificar
                                      └── (rama error) → Registrar + avisar
```

## Backup
Tras cada cambio importante, exportar el JSON a `n8n-workflows/{nombre}.json` y commitear.
Los workflows con datos reales de prueba van como `{nombre}.local.json` (ignorado por git).

## Variables de entorno relevantes
`GEMINI_API_KEY`, `GOOGLE_SHEETS_ID`, `GOOGLE_CALENDAR_ID`, `WHATSAPP_TOKEN`,
`WHATSAPP_PHONE_NUMBER_ID`, `N8N_WEBHOOK_BASE_URL`. Ver `.env.example`.

## Workflows base del proyecto
- `whatsapp-bot.json` — responde consultas entrantes.
- `lead-qualification.json` — califica y rutea.
- `followup-sequence.json` — seguimiento con templates Meta (día 1/3/7).
