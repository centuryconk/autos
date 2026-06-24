import type { APIRoute } from 'astro';

// Devuelve los KPIs agregados del dashboard. Exige el password en CADA request.
// Lee la base de leads (Sheets/Airtable) en el servidor y devuelve SOLO agregados,
// nunca datos crudos de más.
export const prerender = false;

export const GET: APIRoute = async ({ request, locals }) => {
  const env = (locals as any)?.runtime?.env ?? process.env;

  // Auth simple por password (header). El dashboard la manda en cada llamada.
  const auth = request.headers.get('x-dashboard-password');
  if (!env.DASHBOARD_PASSWORD || auth !== env.DASHBOARD_PASSWORD) {
    return json({ ok: false, error: 'no autorizado' }, 401);
  }

  // TODO (data-dashboard + integrations-api): leer Sheets/Airtable y agregar.
  // Stub de KPIs mientras se cablea la fuente real:
  const data = {
    leadsHoy: 0,
    leadsSemana: 0,
    pctCalificados: 0,
    citasAgendadas: 0,
    tiempoRespuestaProm: '—',
    origenLeads: { whatsapp: 0, web: 0, marketplace: 0, redes: 0 },
  };

  return json({ ok: true, data }, 200);
};

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
