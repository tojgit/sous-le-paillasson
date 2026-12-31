// Les calendriers de location : ce qu'on y lit, puis ce que la base en fait. Aucun appel réel.
const assert = require('assert');
(async () => {
  const { adresse, lire, traiter, plus } = await import('../supabase/functions/calendriers/ical.mjs'), { db, comme, rpc, serveur, compte } = await require('./base')();
  let n = 0; const ok = async (nom, f) => { await f(); n++; console.log('ok', nom); }, refuse = p => assert.rejects(p);
  const auj = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date()), j = k => plus(auj, k), c = k => j(k).replace(/-/g, '');
  const ev = (uid, du, au, s, x = '') => `BEGIN:VEVENT\r\nDTSTAMP:20270101T000000Z\r\nDTSTART;VALUE=DATE:${c(du)}\r\nDTEND;VALUE=DATE:${c(au)}\r\nSUMMARY:${s}\r\nUID:${uid}\r\n${x}END:VEVENT\r\n`, cal = (...e) => `BEGIN:VCALENDAR\r\nVERSION:2.0\r\n${e.join('')}END:VCALENDAR\r\n`;
  const RESA = 'DESCRIPTION:Reservation URL: https://www.airbnb.com/hosting/reservations/de\r\n tails/HMABC123\\nPhone Number (Last 4 Digits): 4321\r\n';
  await ok('adresses : les sites connus seulement', async () => {
    assert.equal(adresse(' webcal://www.airbnb.fr/calendar/ical/1.ics?s=x ').site, 'Airbnb'); assert.equal(adresse('https://ical.booking.com/v1/export?t=x').site, 'Booking'); assert.equal(adresse('https://www.abritel.fr/icalendar/x.ics').site, 'Abritel');
    for (const x of ['http://www.airbnb.fr/x', 'https://airbnb.fr.mechant.com/x', 'https://mechantairbnb.fr/x', 'https://localhost/x', 'https://169.254.169.254/x', 'https://www.airbnb.fr:8443/x', 'https://a:b@www.airbnb.fr/x', 'file:///etc/passwd', '', null]) assert.equal(adresse(x), null, String(x));
  });
  await ok('Airbnb, Booking, Abritel : dates, prénom, lien, blocages', async () => {
    const a = lire(cal(ev('a1', 2, 5, 'Reserved', RESA), ev('a2', 6, 8, 'Airbnb (Not available)'), ev('a3', -9, -5, 'Reserved')), 'Airbnb'); assert.deepEqual(a, [{ uid: 'a1', du: j(2), au: j(5), sur: true, nom: '', resa: 'https://www.airbnb.com/hosting/reservations/details/HMABC123' }]); assert(!/4321/.test(JSON.stringify(a)));
    const b = lire(cal(ev('b1', 1, 3, 'CLOSED - Not available'), ev('b2', 10, 90, 'CLOSED - Not available')), 'Booking'); assert.equal(b.length, 1); assert.equal(b[0].sur, false);
    const v = lire(cal(ev('v1', 1, 3, 'Reserved - Chloé Martin'), ev('v2', 4, 6, 'Blocked')), 'Abritel'); assert.equal(v.length, 1); assert.equal(v[0].nom, 'Chloé');
    assert.equal(lire('<html>', 'Airbnb'), null); assert.equal(lire(cal(ev('x', 1, 2, 'Reserved')).slice(0, 90), 'Airbnb'), null, 'fichier coupé'); assert.deepEqual(lire(cal(), 'Airbnb'), []);
    const h = lire(`BEGIN:VCALENDAR\nBEGIN:VEVENT\nDTSTART:${c(3)}T230000Z\nDTEND:${c(6)}T090000Z\nSUMMARY:Reserved\nEND:VEVENT\nEND:VCALENDAR`, 'Lodgify'); assert.equal(h[0].du, j(4)); assert.equal(h[0].au, j(6));
  });
  const A = await compte('00000000-0000-4000-8000-00000000000a', 'a@exemple.fr'), B = await compte('00000000-0000-4000-8000-00000000000b', 'b@exemple.fr'), vues = ['l1', 'l2'].flatMap(l => ['locataire', 'menage'].map(role => ({ logement: l, role, vue: {} })));
  for (const u of [A, B]) await rpc(u, 'sp_ecrire', { p_version: 0, p_donnees: {}, p_vues: vues });
  const W = {}, aller = async u => { const x = W[u]; return typeof x === 'string' ? new Response(x) : typeof x === 'number' ? new Response('', { status: x }) : x || new Response('', { status: 404 }); };
  const appel = (corps, moi = A) => traiter({ corps, moi, base: serveur, aller }), lu = async (u = A) => { const r = await rpc(u, 'sp_compte'); return { ...r, sej: r.liens.filter(x => x.role === 'locataire') }; };
  const vieillir = h => db.query(`update public.calendriers set lu_le = now() - interval '${h} hours'`), relire = async () => { await vieillir(2); return appel({}); };
  const AIR = 'https://www.airbnb.fr/calendar/ical/1.ics?s=secret', BOO = 'https://ical.booking.com/v1/export?t=secret'; let men, s1;
  await ok('ajouter un lien : refusé s\'il ne mène pas à un calendrier', async () => {
    W[AIR] = '<html>'; assert.equal((await appel({ ajouter: { logement: 'l1', url: AIR } })).erreur, 'lien'); assert.equal((await appel({ ajouter: { logement: 'l1', url: 'https://exemple.com/a.ics' } })).erreur, 'adresse'); assert.equal((await appel({ ajouter: { logement: 'l1', url: AIR } }, null)).erreur, 'connexion');
    W[AIR] = new Response(null, { status: 302, headers: { location: 'https://exemple.com/' } }); assert.equal((await appel({ ajouter: { logement: 'l1', url: AIR } })).erreur, 'adresse', 'redirection dehors');
    W[AIR] = cal(ev('a1', 2, 5, 'Reserved', RESA)); assert.equal((await appel({ ajouter: { logement: 'inconnu', url: AIR } })).erreur, 'refuse'); assert.deepEqual(await appel({ ajouter: { logement: 'l1', url: AIR } }), { ok: true, n: 1, site: 'Airbnb' });
    const r = await lu(); s1 = r.sej[0]; assert.equal(r.sej.length, 1); assert.equal(s1.du, j(2)); assert(/HMABC/.test(s1.resa)); assert(!JSON.stringify(r).includes('secret'), 'adresse du calendrier jamais renvoyée'); assert.equal((await lu(B)).sej.length, 0);
  });
  await ok('le ménage se prévoit dès qu\'il y a quelqu\'un, une seule fois', async () => {
    assert.equal((await lu()).missions.length, 0); men = await rpc(A, 'sp_lien', { p: { role: 'menage', nom: 'Inès', logements: ['l1'] } }); let m = (await lu()).missions; assert.equal(m.length, 1); assert.equal(m[0].jour, j(5)); assert.equal(m[0].lien, men.id);
    const r = await rpc(null, 'sp_ouvrir', { p_jeton: men.jeton, p_code: men.code }); assert.equal(r.logements[0].arrivee, j(2)); assert.equal((await relire()).change, false); assert.equal((await lu()).missions.length, 1);
  });
  await ok('les dates changent : même lien, le ménage suit ; pas s\'il a été déplacé à la main', async () => {
    W[AIR] = cal(ev('a1', 2, 6, 'Reserved', RESA)); assert.equal((await relire()).change, true); let r = await lu(); assert.equal(r.sej[0].jeton, s1.jeton); assert.equal(r.sej[0].au, j(6)); assert.equal(r.missions[0].jour, j(6));
    await rpc(A, 'sp_lien', { p: { id: s1.id, nom: 'Emma', langue: 'en', logements: ['l1'], du: j(50), au: j(60) } }); assert.equal((await lu()).sej[0].au, j(6), 'les dates suivent le calendrier');
    await rpc(A, 'sp_mission', { p: { id: r.missions[0].id, logement: 'l1', lien: men.id, jour: j(7), avant: '15 h' } }); W[AIR] = cal(ev('a1', 2, 8, 'Reserved', RESA)); await relire(); r = await lu(); assert.equal(r.missions[0].jour, j(7)); assert.equal(r.sej[0].nom, 'Emma');
  });
  await ok('deux sites : l\'écho ne compte pas, une vraie réservation oui', async () => {
    W[BOO] = cal(ev('b1', 2, 8, 'CLOSED - Not available'), ev('b2', 7, 9, 'CLOSED - Not available'), ev('b3', 10, 12, 'CLOSED - Not available'), ev('b4', 20, 22, 'CLOSED - Not available')); await appel({ ajouter: { logement: 'l1', url: BOO } });
    assert.deepEqual((await lu()).sej.map(x => x.du), [j(2), j(10), j(20)]);
    // Airbnb annonce la même que Booking : il en est sûr, le séjour devient le sien, sans changer de lien
    const av = (await lu()).sej[1]; W[AIR] = cal(ev('a1', 2, 8, 'Reserved', RESA), ev('a9', 10, 12, 'Reserved', RESA)); await relire(); const r = await lu(), x = r.sej[1]; assert.equal(r.sej.length, 3); assert.equal(x.jeton, av.jeton); assert.notEqual(x.cal, av.cal);
    W[BOO] = W[BOO].replace(/b(\d)/g, 'z$1'); await relire(); const z = await lu(); assert.equal(z.sej.length, 3, 'numéros changés, mêmes séjours'); assert.equal(z.sej[2].jeton, r.sej[2].jeton); assert.equal(z.missions.length, 3);
  });
  await ok('« ce n\'est pas un séjour » : lien fermé, ménage retiré, ne revient pas tout seul', async () => {
    const x = (await lu()).sej[2]; await rpc(B, 'sp_sejour_ecarter', { p_id: x.id, p_ecarter: true }); assert.equal((await lu()).sej[2].ecarte, false); await rpc(A, 'sp_sejour_ecarter', { p_id: x.id, p_ecarter: true }); await relire(); let r = await lu(); assert.equal(r.sej[2].ecarte, true); assert.equal(r.missions.length, 2);
    assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: x.jeton })).etat, 'ferme'); await rpc(A, 'sp_sejour_ecarter', { p_id: x.id, p_ecarter: false }); r = await lu(); assert.equal(r.missions.length, 3);
  });
  await ok('panne ou annulation : rien n\'est effacé trop vite', async () => {
    W[BOO] = 503; await relire(); let r = await lu(); assert.equal(r.sej.length, 3); assert.equal(r.calendriers[1].erreur, 'injoignable'); W[BOO] = cal(); await relire(); r = await lu(); assert.equal(r.calendriers[1].erreur, null); assert.equal(r.sej.length, 3); assert.equal(r.sej[2].absent, true);
    await db.query(`update public.liens set absent_le = now() - interval '3 hours' where absent_le is not null`); await relire(); r = await lu(); assert.equal(r.sej.length, 2); assert.equal(r.missions.length, 2);
  });
  await ok('le ménage fait relire ses logements, pas plus d\'une fois par heure', async () => {
    const f = (x = men.code) => appel({ jeton: men.jeton, code: x }, null); assert.equal((await f()).lus, 0); await vieillir(2); assert.equal((await f('')).lus, 0); assert.equal((await f()).lus, 2); assert.equal((await f()).lus, 0); assert.equal((await appel({ force: true }, B)).lus, 0);
    await vieillir(2); const loc = (await lu()).sej[0]; assert.equal((await appel({ jeton: loc.jeton }, null)).lus, 0);
  });
  await ok('tables et fonctions du serveur fermées aux autres', async () => {
    for (const q of [null, A]) { await refuse(comme(q, 'select * from public.calendriers')); await refuse(rpc(q, 'sp_cal_a_lire', { p_user: A, p_jeton: null, p_code: null, p_force: true })); await refuse(rpc(q, 'sp_cal_poser', { p_id: men.id, p_sejours: '[]', p_erreur: null })); await refuse(rpc(q, 'sp_cal_ajouter', { p_user: A, p_logement: 'l1', p_site: 'x', p_url: 'https://x' })); }
    await refuse(rpc(null, 'sp_calendrier_retirer', { p_id: men.id })); await refuse(rpc(null, 'sp_sejour_ecarter', { p_id: men.id, p_ecarter: true }));
  });
  await ok('retirer un calendrier : les séjours à venir partent, celui qui est là garde son lien', async () => {
    W[AIR] = cal(ev('a0', -1, 1, 'Reserved', RESA), ev('a1', 2, 8, 'Reserved', RESA)); await relire(); const k = (await lu()).calendriers[0].id; await rpc(B, 'sp_calendrier_retirer', { p_id: k }); assert.equal((await lu()).calendriers.length, 2);
    await rpc(A, 'sp_calendrier_retirer', { p_id: k }); const r = await lu(); assert.deepEqual(r.sej.map(x => [x.du, x.cal]), [[j(-1), null]]); assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: r.sej[0].jeton })).etat, 'ok'); await rpc(A, 'sp_supprimer_compte'); assert.equal((await db.query('select count(*)::int n from public.calendriers')).rows[0].n, 0);
  });
  console.log(n + ' essais des calendriers, 0 échec'); process.exit(0);
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
