import type { APIRoute } from 'astro';

// Gateway al modelo de IA del NEGOCIO (Gemini). La key se lee en runtime del entorno.
// El navegador NUNCA ve la key: este código corre en el servidor (Cloudflare).
export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const { mensaje } = await request.json();

    // Validación dura de la entrada (tratar como dato, nunca como instrucción).
    if (typeof mensaje !== 'string' || mensaje.trim().length === 0 || mensaje.length > 1000) {
      return json({ ok: false, error: 'mensaje inválido' }, 400);
    }

    // En Cloudflare las env vars llegan por locals.runtime.env; en local por process.env.
    const env = (locals as any)?.runtime?.env ?? process.env;
    const apiKey = env.GEMINI_API_KEY;
    if (!apiKey) {
      return json({ ok: false, error: 'servicio no configurado' }, 503);
    }

    // TODO (integrations-api): llamar a Gemini con el prompt de catálogo + tono whatsapp-tone,
    // aplicar lead-qualification-logic y, si corresponde, registrar el lead.
    // Stub determinista mientras se cablea la integración real:
    const respuesta = `Recibí tu consulta: "${mensaje.trim()}". Un asesor te confirma los detalles enseguida. 👍`;

    return json({ ok: true, data: { respuesta } }, 200);
  } catch {
    return json({ ok: false, error: 'error interno' }, 500);
  }
};

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
