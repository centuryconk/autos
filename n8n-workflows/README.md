# Workflows de n8n

JSON exportado de cada workflow. Versionado = backup + punto de partida por cliente.

> **Regla dura:** ningún JSON acá adentro contiene secretos. Las credenciales se referencian
> por el credential store de n8n (ID), nunca con la key en texto. Ver la skill
> `n8n-workflow-standard`.

## Workflows del MVP (se agregan en Fase 1)
| Archivo | Función |
|---|---|
| `whatsapp-bot.json` | Responde consultas entrantes de WhatsApp con Gemini. |
| `lead-qualification.json` | Califica el lead (caliente/tibio/frío) y rutea. |
| `followup-sequence.json` | Seguimiento día 1/3/7 con templates aprobados de Meta. |

## Convención
- Exportar e commitear tras cada cambio importante.
- Workflows con datos reales de prueba: `*.local.json` (ignorado por git).
- Nombres de nodos según `n8n-workflow-standard`: `[Etapa] Acción`.
