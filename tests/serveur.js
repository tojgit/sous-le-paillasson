// L'appli servie en local et un Supabase d'essai : la vraie base (tests/base.js) derrière les mêmes adresses. Aucun appel réel.
const http = require('http'), fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const R = path.join(__dirname, '..'), TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), E = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
const uid = mail => '00000000-0000-4000-8000-' + createHash('sha1').update(mail).digest('hex').slice(0, 12);
exports.servir = () => new Promise(ok => { const s = http.createServer((q, r) => {
  let f = path.join(R, decodeURIComponent(q.url.split(/[?#]/)[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); r.end(d || ''); }); }).listen(0, () => ok({ s, url: `http://localhost:${s.address().port}/` })); });
exports.supabase = base => { const X = { coupe: false, cal: 0, sites: {}, appels: [], async repondre(route) {
  const q = route.request(), u = new URL(q.url()), rep = (status, json) => route.fulfill({ status, headers: E, ...(json === undefined ? {} : { contentType: 'application/json', body: JSON.stringify(json) }) });
  if (q.method() === 'OPTIONS') return rep(200); if (X.coupe) return route.abort('internetdisconnected');
  if (u.pathname === '/auth/v1/otp') return rep(200, {}); if (u.pathname === '/auth/v1/logout') return rep(204);
  if (u.pathname === '/auth/v1/verify') { const { email, token } = q.postDataJSON(); if (token !== '123456') return rep(403, { code: 'otp_expired', error_code: 'otp_expired', msg: 'expired' });
    const user = { id: uid(email), email, aud: 'authenticated' }, exp = Math.floor(Date.now() / 1000) + 3600; await base.compte(user.id, email);
    return rep(200, { access_token: `${b64({ alg: 'HS256' })}.${b64({ sub: user.id, exp })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r', user }); }
  if (u.pathname === '/auth/v1/user') { const j = JSON.parse(Buffer.from((q.headers().authorization || '').split('.')[1], 'base64url')); return rep(200, { id: j.sub, email: j.email, aud: 'authenticated' }); }
  if (u.pathname === '/functions/v1/calendriers') { let moi = null; try { moi = JSON.parse(Buffer.from((q.headers().authorization || '').split('.')[1], 'base64url')).sub || null; } catch (e) {}
    const { traiter } = await import('../supabase/functions/calendriers/ical.mjs'); X.cal++; return rep(200, await traiter({ corps: q.postDataJSON() || {}, moi, base: base.serveur, aller: async a => X.sites[a] ? new Response(X.sites[a]) : new Response('', { status: 404 }) })); }
  const m = u.pathname.match(/^\/rest\/v1\/rpc\/(\w+)$/); if (!m) return rep(404, {});
  let moi = null; try { moi = JSON.parse(Buffer.from((q.headers().authorization || '').split('.')[1], 'base64url')).sub || null; } catch (e) {}
  X.appels.push(m[1]);
  try { const v = await base.rpc(moi, m[1], q.postDataJSON() || {}); return rep(200, v === undefined ? null : v); } catch (e) { X.erreurs.push(m[1] + ' : ' + e.message); return rep(400, { code: e.code || 'P0001', message: e.message }); }
}, erreurs: [] }; return X; };
exports.uid = uid;
// ce que Supabase met au bout de l'adresse quand on touche le lien de l'e-mail
exports.lienMail = mail => { const exp = Math.floor(Date.now() / 1000) + 3600; return `#access_token=${b64({ alg: 'HS256' })}.${b64({ sub: uid(mail), email: mail, exp })}.x&expires_at=${exp}&expires_in=3600&refresh_token=r&token_type=bearer&type=magiclink`; };
