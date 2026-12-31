// Le réseau d'abord, la copie gardée sinon : une correction arrive tout de suite, et l'appli s'ouvre quand même sans réseau.
const PREFIXE = 'sous-le-paillasson-v', CACHE = PREFIXE + '4';
const FICHIERS = ['./', 'app.css', 'js/langues.js', 'js/moteur.js', 'js/compte.js', 'js/porte.js', 'js/pro.js', 'js/tournee.js', 'js/calendriers.js', 'js/invite.js', 'vendor/qrcode.js', 'vendor/supabase.js', 'fonts/figtree-latin.woff2', 'fonts/stardos-stencil-700.woff2', 'icons/logo.svg', 'manifest.webmanifest', 'confidentialite.html'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(PREFIXE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(u.pathname, copie))); } return r; })
    .catch(async () => (await caches.match(u.pathname)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
