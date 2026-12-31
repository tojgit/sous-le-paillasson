// Qui peut voir et faire quoi, essayé directement sur la base.
const assert = require('assert');
(async () => {
  const { db, comme, rpc, compte } = await require('./base')(), A = await compte('00000000-0000-4000-8000-00000000000a', 'a@exemple.fr'), B = await compte('00000000-0000-4000-8000-00000000000b', 'b@exemple.fr');
  let n = 0; const ok = async (nom, f) => { await f(); n++; console.log('ok', nom); }, refuse = p => assert.rejects(p);
  const jour = d => new Date(Date.now() + d * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), ph = 'a'.repeat(40), ph2 = 'b'.repeat(40), img = 'data:image/jpeg;base64,/9j/';
  const vues = l => [{ logement: l, role: 'locataire', vue: { wifi: 'secret-wifi', photo: ph } }, { logement: l, role: 'menage', vue: { taches: ['draps'] } }, { logement: l, role: 'artisan', vue: { eau: 'cave' } }];
  let loc, men;
  await ok('compte vide, puis écrit, puis conflit de version', async () => {
    assert.equal(await rpc(A, 'sp_compte'), null);
    assert.equal(await rpc(A, 'sp_ecrire', { p_version: 0, p_donnees: { objets: ['objet privé'] }, p_vues: [...vues('l1'), ...vues('l2')] }), 1);
    assert.equal(await rpc(A, 'sp_ecrire', { p_version: 1, p_donnees: { x: 1, photo: ph }, p_vues: [...vues('l1'), ...vues('l2')] }), 2);
    assert.equal(await rpc(A, 'sp_ecrire', { p_version: 1, p_donnees: { x: 2 }, p_vues: [] }), null);
    assert.equal((await rpc(A, 'sp_compte')).donnees.x, 1);
    await rpc(B, 'sp_ecrire', { p_version: 0, p_donnees: {}, p_vues: vues('l1') });
  });
  await ok('aucune table n\'est lisible, ni sans compte ni avec', async () => {
    for (const t of ['comptes', 'vues', 'liens', 'missions', 'coches', 'demandes', 'photos', 'reponses']) for (const q of [null, A]) { await refuse(comme(q, `select * from public.${t}`)); await refuse(comme(q, `delete from public.${t}`)); }
    await refuse(comme(A, 'select prive.jeton()'));
  });
  await ok('sans connexion, aucune fonction du propriétaire', async () => {
    for (const [f, a] of [['sp_compte', {}], ['sp_ecrire', { p_version: 0, p_donnees: {}, p_vues: [] }], ['sp_lien', { p: {} }], ['sp_photo', { p_id: ph }], ['sp_supprimer_compte', {}]]) await refuse(rpc(null, f, a));
  });
  await ok('un locataire ne reçoit que son logement et sa vue', async () => {
    loc = await rpc(A, 'sp_lien', { p: { role: 'locataire', nom: 'Camille', langue: 'en', logements: ['l1'], du: jour(-1), au: jour(2) } });
    const r = await rpc(null, 'sp_ouvrir', { p_jeton: loc.jeton }); assert.equal(r.etat, 'ok'); assert.deepEqual(r.logements.map(x => x.id), ['l1']);
    const t = JSON.stringify(r); assert(/secret-wifi/.test(t) && !/draps|objet privé|a@exemple/.test(t)); assert.deepEqual(r.missions, []);
  });
  await ok('le lien se ferme le lendemain du départ, et un lien inventé n\'ouvre rien', async () => {
    const v = await rpc(A, 'sp_lien', { p: { role: 'locataire', nom: 'Ancien', logements: ['l1'], du: jour(-5), au: jour(-1) } }), d = await rpc(A, 'sp_lien', { p: { role: 'locataire', nom: 'Dernier jour', logements: ['l1'], du: jour(-5), au: jour(0) } });
    assert.deepEqual(await rpc(null, 'sp_ouvrir', { p_jeton: v.jeton }), { etat: 'ferme', langue: 'fr' }); assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: d.jeton })).etat, 'ok');
    assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: 'x' })).etat, 'inconnu'); assert.equal(await rpc(null, 'sp_demander', { p_jeton: v.jeton, p_code: null, p: { type: 'souci', logement: 'l1', txt: 'x' } }), 'ferme');
  });
  await ok('le ménage a un code, sans nom de locataire ni wifi', async () => {
    men = await rpc(A, 'sp_lien', { p: { role: 'menage', nom: 'Inès', langue: 'pt', logements: ['l1', 'l2'] } }); assert.match(men.code, /^\d{4}$/);
    await rpc(A, 'sp_lien', { p: { role: 'locataire', nom: 'Pablo', logements: ['l1'], du: jour(3), au: jour(6) } });
    assert.deepEqual(await rpc(null, 'sp_ouvrir', { p_jeton: men.jeton }), { etat: 'code', langue: 'pt' });
    const r = await rpc(null, 'sp_ouvrir', { p_jeton: men.jeton, p_code: men.code }), t = JSON.stringify(r);
    assert.equal(r.logements.length, 2); assert.equal(r.logements[0].arrivee, jour(3)); assert(!/Pablo|Camille|secret-wifi/.test(t));
  });
  await ok('cinq codes faux bloquent, même le bon code', async () => {
    const x = await rpc(A, 'sp_lien', { p: { role: 'menage', nom: 'Test', logements: ['l1'] } }), faux = x.code === '0000' ? '1111' : '0000', e = [];
    for (let i = 0; i < 5; i++) e.push((await rpc(null, 'sp_ouvrir', { p_jeton: x.jeton, p_code: faux })).etat); assert.deepEqual(e, ['faux', 'faux', 'faux', 'faux', 'bloque']);
    assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: x.jeton, p_code: x.code })).etat, 'bloque');
    await db.query(`update public.liens set bloque_jusqu = now() - interval '1 second' where id = $1`, [x.id]); assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: x.jeton, p_code: x.code })).etat, 'ok');
  });
  await ok('mission : cochée, prête une seule fois, seulement par la bonne personne', async () => {
    const m = await rpc(A, 'sp_mission', { p: { logement: 'l1', lien: men.id, jour: jour(0), avant: '15 h' } }), c = { p_jeton: men.jeton, p_code: men.code };
    assert.equal((await rpc(null, 'sp_ouvrir', c)).missions.length, 1); assert.equal(await rpc(null, 'sp_cocher', { ...c, p_cle: m + '|draps', p_fait: true }), 'ok'); assert.deepEqual((await rpc(null, 'sp_ouvrir', c)).coches, [m + '|draps']);
    await rpc(null, 'sp_pret', { p_jeton: loc.jeton, p_code: null, p_mission: m }); assert.equal((await rpc(A, 'sp_compte')).demandes.length, 0);
    await rpc(null, 'sp_pret', { ...c, p_mission: m }); await rpc(null, 'sp_pret', { ...c, p_mission: m }); const d = (await rpc(A, 'sp_compte')).demandes; assert.equal(d.length, 1); assert.equal(d[0].type, 'pret'); assert.equal(d[0].qui, 'Inès');
    await refuse(rpc(B, 'sp_mission', { p: { logement: 'l1', lien: men.id, jour: jour(0), avant: '15 h' } }));
  });
  await ok('demandes : regroupées, limitées à vingt par jour, pas pour un autre logement', async () => {
    const d = (txt, l = 'l1') => rpc(null, 'sp_demander', { p_jeton: loc.jeton, p_code: null, p: { type: 'cherche', logement: l, txt, orig: 'iron', langue: 'en' } });
    await d('Fer'); await d('fer'); assert.equal((await rpc(A, 'sp_compte')).demandes.find(x => x.txt === 'Fer').n, 2); assert.equal(await d('Fer', 'l2'), 'refuse');
    for (let i = 0; i < 19; i++) assert.equal(await d('objet ' + i), 'ok'); assert.equal(await d('de trop'), 'trop');
  });
  await ok('fiches ouvertes : comptées une fois par jour, sans dire par qui, et seulement ce que le lien montre', async () => {
    const vue = { s: { objets: [{ id: 'o1', nom: 'Fer' }] }, pro: { infos: { wifi: { txt: 'x' } } } }, tous = ['l1', 'l2'].flatMap(l => ['locataire', 'menage'].map(role => ({ logement: l, role, vue: role === 'menage' ? { ...vue, pro: { infos: {} } } : { ...vue, photo: ph } })));
    const c0 = await rpc(A, 'sp_compte'); await rpc(A, 'sp_ecrire', { p_version: c0.version, p_donnees: c0.donnees, p_vues: tous });
    const f = (l, cle, code = null, log = 'l1') => rpc(null, 'sp_trouve', { p_jeton: l.jeton, p_code: code, p_logement: log, p_cle: cle }), lu = async u => (await rpc(u, 'sp_compte')).reponses;
    assert.deepEqual(await lu(A), []); assert.equal(await f(loc, 'o1'), 'ok'); assert.equal(await f(loc, 'o1'), 'ok'); assert.equal(await f(loc, 'i:wifi'), 'ok'); assert.equal(await f(men, 'o1', men.code), 'ok');
    assert.deepEqual(await lu(A), [{ logement: 'l1', cle: 'o1', n: 2 }, { logement: 'l1', cle: 'i:wifi', n: 1 }]); assert.deepEqual(await lu(B), []);
    for (const [l, cle, code, log] of [[loc, 'inventé'], [loc, 'i:disj'], [loc, null], [loc, 'o1', null, 'l2'], [men, 'i:wifi', men.code]]) assert.equal(await f(l, cle, code, log), 'refuse');
    assert.equal(await f(men, 'o1'), 'code'); assert.equal(await f({ jeton: 'x' }, 'o1'), 'inconnu');
    await db.query(`insert into public.reponses (user_id, logement, cle, lien_id, jour) select $1, 'l1', 'x' || i, $2, prive.aujourdhui() from generate_series(1, 38) i`, [A, loc.id]); assert.equal(await f(loc, 'o1', null), 'trop');
    await db.query(`update public.reponses set jour = jour - 40 where cle like 'x%'`); assert.equal((await lu(A)).length, 2); await db.query(`update public.reponses set jour = jour - 30 where cle like 'x%'`); await lu(A); assert.equal((await db.query('select count(*)::int n from public.reponses')).rows[0].n, 3);
  });
  await ok('photos : celles de la vue seulement', async () => {
    await rpc(A, 'sp_photo_ajouter', { p_id: ph, p_image: img }); await rpc(A, 'sp_photo_ajouter', { p_id: ph2, p_image: img });
    assert.equal(await rpc(null, 'sp_photo_lien', { p_jeton: loc.jeton, p_code: null, p_id: ph }), img); assert.equal(await rpc(null, 'sp_photo_lien', { p_jeton: loc.jeton, p_code: null, p_id: ph2 }), null);
    assert.equal(await rpc(B, 'sp_photo', { p_id: ph }), null); await refuse(rpc(A, 'sp_photo_ajouter', { p_id: ph.replace(/a/g, 'c'), p_image: 'data:text/html;base64,x' }));
  });
  await ok('un propriétaire ne touche pas aux liens d\'un autre', async () => {
    await rpc(B, 'sp_lien_couper', { p_id: loc.id }); await refuse(rpc(B, 'sp_lien_renouveler', { p_id: loc.id })); await refuse(rpc(B, 'sp_lien', { p: { id: loc.id, logements: ['l1'] } })); await refuse(rpc(B, 'sp_lien', { p: { role: 'locataire', logements: ['l2'] } }));
    assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: loc.jeton })).etat, 'ok'); assert.equal((await rpc(B, 'sp_compte')).liens.length, 0);
  });
  await ok('couper ou renouveler un lien ferme l\'ancien', async () => {
    const neuf = await rpc(A, 'sp_lien_renouveler', { p_id: loc.id }); assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: loc.jeton })).etat, 'inconnu'); assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: neuf.jeton })).etat, 'ok');
    await rpc(A, 'sp_lien_couper', { p_id: men.id }); assert.equal((await rpc(null, 'sp_ouvrir', { p_jeton: men.jeton, p_code: men.code })).etat, 'inconnu');
  });
  await ok('supprimer son compte efface tout, et seulement le sien', async () => {
    await rpc(A, 'sp_supprimer_compte'); for (const t of ['comptes', 'vues', 'liens', 'missions', 'coches', 'demandes', 'photos', 'reponses']) assert.equal((await db.query(`select count(*)::int n from public.${t} ${t === 'coches' ? '' : `where user_id = '${A}'`}`)).rows[0].n, 0, t);
    assert(await rpc(B, 'sp_compte'));
  });
  console.log(n + ' essais des droits, 0 échec'); process.exit(0);
})().catch(e => { console.error('ÉCHEC', e); process.exit(1); });
