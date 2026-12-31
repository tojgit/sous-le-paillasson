// Va lire les calendriers de location quand quelqu'un ouvre l'appli : le navigateur n'a pas le droit de les lire lui-même.
// Le jeton de connexion est vérifié ici (verify_jwt = false) : le ménage n'a pas de compte, seulement son lien et son code.
import { traiter } from './ical.mjs';
const U = Deno.env.get('SUPABASE_URL')!, K = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const E = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type', 'content-type': 'application/json' };
const base = async (f: string, args: unknown) => {
  const r = await fetch(`${U}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: K, authorization: `Bearer ${K}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${f} ${r.status}`); const t = await r.text(); return t ? JSON.parse(t) : null;
};
async function qui(q: Request) {
  const a = q.headers.get('authorization') || ''; if (!/^Bearer ey/.test(a)) return null;
  const r = await fetch(`${U}/auth/v1/user`, { headers: { apikey: K, authorization: a } }); return r.ok ? (await r.json()).id || null : null;
}
Deno.serve(async q => {
  if (q.method === 'OPTIONS') return new Response('ok', { headers: E });
  try {
    const t = await q.text(); if (q.method !== 'POST' || t.length > 4000) return new Response('{"erreur":"refuse"}', { status: 400, headers: E });
    return new Response(JSON.stringify(await traiter({ corps: JSON.parse(t || '{}') || {}, moi: await qui(q), base, aller: fetch })), { headers: E });
  } catch (e) { console.error((e as Error)?.message); return new Response('{"erreur":"panne"}', { status: 500, headers: E }); }
});
