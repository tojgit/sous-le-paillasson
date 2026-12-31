// Lire les calendriers de location. Rien ici ne dépend de Supabase : les essais font tourner exactement ce code.
// Un calendrier dit surtout des dates. Rien d'autre n'est gardé que le début, la fin, le prénom s'il y est (Abritel) et l'adresse de la réservation (Airbnb).
const SITES = [['Airbnb', /(^|\.)airbnb\.[a-z]{2,3}(\.[a-z]{2})?$/], ['Booking', /(^|\.)booking\.com$/], ['Abritel', /(^|\.)(abritel\.fr|vrbo\.com|homeaway\.[a-z]{2,3}(\.[a-z]{2})?|fewo-direkt\.de)$/],
  ['Gîtes de France', /(^|\.)gites-de-france\.com$/], ['Clévacances', /(^|\.)clevacances\.com$/], ['Holidu', /(^|\.)(holidu\.(com|fr|de)|bookiply\.com)$/], ['Agoda', /(^|\.)agoda\.com$/], ['Smoobu', /(^|\.)smoobu\.com$/],
  ['Lodgify', /(^|\.)lodgify\.com$/], ['Hospitable', /(^|\.)hospitable\.com$/], ['Hostaway', /(^|\.)hostaway\.com$/], ['Guesty', /(^|\.)guesty\.com$/], ['Beds24', /(^|\.)beds24\.com$/], ['Superhote', /(^|\.)superhote\.com$/],
  ['Google Agenda', /^calendar\.google\.com$/], ['iCloud', /(^|\.)icloud\.com$/], ['Outlook', /^outlook\.(live|office|office365)\.com$/]];
// seulement ces sites, en https et sur le port normal : l'appli ne va pas chercher n'importe quelle adresse
export function adresse(x) {
  let u; try { u = new URL(String(x).trim().replace(/^webcal:/i, 'https:')); } catch { return null; }
  if (u.protocol !== 'https:' || u.port || u.username || u.password || u.href.length > 800) return null;
  const s = SITES.find(s => s[1].test(u.hostname)); return s ? { url: u.href, site: s[0] } : null;
}
const paris = d => new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const plus = (j, n) => new Date(Date.parse(j + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
function jour(v) { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?/.exec(v || ''); if (!m) return null; const j = `${m[1]}-${m[2]}-${m[3]}`, d = new Date(`${j}T${m[7] ? `${m[4]}:${m[5]}:${m[6]}` : '12:00:00'}Z`); return isNaN(d) || (!m[7] && d.toISOString().slice(0, 10) !== j) ? null : m[7] ? paris(d) : j; }
// null : ce n'est pas un calendrier. sur : le site dit que c'est une réservation ; sinon ce sont des dates fermées, sans dire pourquoi.
export function lire(texte, site, auj = paris(new Date())) {
  if (!/^\uFEFF?\s*BEGIN:VCALENDAR/i.test(texte) || !/END:VCALENDAR\s*$/i.test(texte)) return null;
  const r = [], vus = new Set(); let e = null;
  for (const l of texte.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    if (/^BEGIN:VEVENT/i.test(l)) { e = {}; continue; }
    if (!e) continue;
    if (!/^END:VEVENT/i.test(l)) { const m = /^(UID|DTSTART|DTEND|SUMMARY|DESCRIPTION|STATUS)(?:;[^:]*)?:(.*)$/i.exec(l); if (m) e[m[1].toUpperCase()] ??= m[2].trim(); continue; }
    const du = jour(e.DTSTART), au = jour(e.DTEND) || (du && plus(du, 1)), s = (e.SUMMARY || '').replace(/\\([,;\\])/g, '$1'), d = (e.DESCRIPTION || '').replace(/\\n/gi, ' '), ev = e; e = null;
    if (!du || au <= du || au < auj || du > plus(auj, 550) || /^CANCELLED/i.test(ev.STATUS || '')) continue;
    const resa = (/https:\/\/www\.airbnb\.[a-z.]{2,6}\/hosting\/reservations\/details\/[A-Z0-9]+/.exec(d) || [])[0] || null, dit = /^(reserved|r[ée]serv|booked)/i.test(s);
    if (site === 'Airbnb' && !dit && !resa) continue; // « Not available » : bloqué, ou repris d'un autre calendrier
    if (site === 'Abritel' && /block|bloqu/i.test(s)) continue;
    const sur = site !== 'Booking' && (dit || !!resa); if (!sur && au > plus(du, 60)) continue; // une fermeture de saison, pas un séjour
    const nom = site === 'Abritel' ? ((/^[^-–:]+\s*[-–:]\s*(.+)$/.exec(s) || [])[1] || '').trim().split(/\s+/)[0].slice(0, 24) : '';
    const uid = (ev.UID || `${du}|${au}`).slice(0, 200); if (vus.has(uid)) continue; vus.add(uid); r.push({ uid, du, au, sur, nom, resa });
  }
  return r.sort((a, b) => a.du < b.du ? -1 : 1).slice(0, 200);
}
// va chercher le texte ; les redirections restent dans la liste
async function chercher(url, aller) {
  for (let i = 0; i < 4; i++) {
    const a = adresse(url); if (!a) throw 'adresse';
    let r; try { r = await aller(a.url, { redirect: 'manual', headers: { accept: 'text/calendar, */*;q=0.5', 'user-agent': 'Mozilla/5.0 (compatible; calendrier)' }, signal: AbortSignal.timeout(12000) }); } catch { throw 'injoignable'; }
    if (r.status >= 300 && r.status < 400) { const l = r.headers.get('location'); await r.body?.cancel(); if (!l) throw 'lien'; url = new URL(l, a.url).href; continue; }
    if (!r.ok) { await r.body?.cancel(); throw r.status === 429 || r.status >= 500 ? 'injoignable' : 'lien'; }
    const morceaux = []; let n = 0; for await (const m of r.body) { n += m.length; if (n > 2e6) throw 'lien'; morceaux.push(m); }
    return new TextDecoder().decode(await new Blob(morceaux).arrayBuffer());
  }
  throw 'lien';
}
async function sejours(url, site, aller) { const l = lire(await chercher(url, aller), site); if (!l) throw 'lien'; return l; }
const raison = e => { if (typeof e === 'string') return e; console.error(e?.message || e); return 'panne'; };
/* corps : { ajouter: { logement, url } } | { force } pour le propriétaire (moi), { jeton, code } pour le ménage. base(f, args) appelle une fonction réservée au serveur. */
export async function traiter({ corps, moi, base, aller }) {
  if (corps.ajouter) {
    if (!moi) return { erreur: 'connexion' }; const a = adresse(corps.ajouter.url); if (!a) return { erreur: 'adresse' };
    let l; try { l = await sejours(a.url, a.site, aller); } catch (e) { return { erreur: raison(e) }; }
    const id = await base('sp_cal_ajouter', { p_user: moi, p_logement: String(corps.ajouter.logement), p_site: a.site, p_url: a.url }); if (!id) return { erreur: 'refuse' };
    await base('sp_cal_poser', { p_id: id, p_sejours: l, p_erreur: null }); return { ok: true, n: l.length, site: a.site };
  }
  const liste = await base('sp_cal_a_lire', { p_user: moi, p_jeton: moi ? null : corps.jeton || null, p_code: moi ? null : corps.code || null, p_force: !!(moi && corps.force) });
  let change = false, rates = 0;
  await Promise.all((liste || []).map(async c => { let l = null, e = null; try { l = await sejours(c.url, c.site, aller); } catch (x) { e = raison(x); rates++; }
    if (await base('sp_cal_poser', { p_id: c.id, p_sejours: l, p_erreur: e })) change = true; }));
  return { ok: true, lus: (liste || []).length, rates, change };
}
