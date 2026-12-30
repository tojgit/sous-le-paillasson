// L'appli entière dans un navigateur, branchée sur la vraie base en mémoire : propriétaire, locataire, ménage, artisan.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), base = require('./base.js'), { servir, supabase, uid, lienMail } = require('./serveur.js');
const IMAGES = path.join(__dirname, 'images'), exe = '/opt/pw-browsers/chromium', LARGEUR = +process.env.LARGEUR || 0;
let ok = 0, rate = 0; const dit = (b, x) => { b ? ok++ : (rate++, console.log('RATÉ', x)); };
const jour = k => { const d = new Date(Date.now() + k * 864e5); return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(d); };
const PHOTO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGNgaGDAg0aWNAMDADfkMgG6xdfHAAAAAElFTkSuQmCC', 'base64');

async function parcours(nav, url, w, h) {
  const B = await base(), X = supabase(B), err = []; let n = 0; const mail = 'camille@exemple.fr', moi = uid(mail);
  const appareil = async (o = {}) => { const c = await nav.newContext({ viewport: { width: w, height: h }, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce', serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'], ...o });
    await c.route(/supabase\.co/, r => X.repondre(r)); const p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => err.push(e.stack.split('\n').slice(0, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !X.coupe && !/ERR_INTERNET|403/.test(m.text())) err.push(m.text().slice(0, 200)); }); return p; };
  // une image, et rien ne doit dépasser de l'écran
  const vue = async (p, nom) => { await p.waitForTimeout(120); const d = await p.evaluate(() => { const W = document.getElementById('tel').getBoundingClientRect(), r = [];
      for (const e of document.querySelectorAll('.page.vue .corps *, #feuille.vue *, #dock *, .page.vue .tete *')) { if (e.closest('svg, .defil, #cats, .sr, #logements')) continue; const b = e.getBoundingClientRect(); if (b.width && b.height && (b.right > W.right + 1.5 || b.left < W.left - 1.5)) r.push(e.tagName + '.' + e.className + ' ' + (e.textContent || '').slice(0, 30)); }
      if (document.documentElement.scrollWidth > innerWidth) r.push('la page défile de côté'); return r.slice(0, 3); });
    dit(!d.length, `${w} ${nom} dépasse : ${d}`); await p.screenshot({ path: path.join(IMAGES, `${w}-${String(++n).padStart(2, '0')}-${nom}.png`) }); };
  const texte = (p, s) => p.textContent(s), passe = async p => { const b = p.locator('[data-passe], #tour [data-suivant]').first(); if (await b.isVisible().catch(() => 0)) await b.click(); };
  const ajoute = async (p, nom, precis, prive) => { await p.click('#bRange'); await p.fill('#quoi', nom); await p.click(`#liste [data-modele="${nom}"]`); await p.fill('#fPrecis', precis); if (prive) { await p.click('#plus summary'); await p.click('[data-inter=secret]'); }
    await p.click('#bOk'); await p.waitForFunction(x => document.querySelector('#feuille.vue h2')?.textContent === x, nom); await p.click('#feuille [data-p-ferme]'); };

  /* ---- propriétaire ---- */
  const p = await appareil(); await p.goto(url); dit(await p.isVisible('#pConnexion.vue'), 'page de connexion'); await vue(p, 'connexion');
  await p.fill('#fMail', 'pas une adresse'); await p.click('#bMail'); dit(/Vérifiez/.test(await texte(p, '#faute')), 'adresse refusée');
  await p.fill('#fMail', mail); await p.click('#bMail'); await p.fill('#fCode', '000000'); await p.click('#bValide'); await p.waitForFunction(() => /pas le bon/.test(document.getElementById('faute').textContent)); await p.fill('#fCode', '123456'); await p.click('#bValide');
  await p.waitForSelector('#pNeuf.vue'); dit(!(await p.isVisible('#pNeuf .ferme')), 'premier logement sans retour'); await p.fill('#nNom', 'Le Mas des Oliviers'); await vue(p, 'premier-logement'); await p.click('[data-p-nok]'); await p.waitForSelector('#tour'); await vue(p, 'explications'); await passe(p);
  await vue(p, 'logement'); await p.click('#versMaison'); await ajoute(p, 'Sèche-cheveux', 'Sous le lavabo'); await ajoute(p, 'Tableau électrique', 'Derrière le grand tableau bleu'); await ajoute(p, 'Double des clés', 'Boîte rouge du garage', false);
  dit(await p.evaluate(() => S.objets.find(o => o.nom === 'Double des clés').secret), 'le double des clés est privé d\'office');
  // une photo, et un mode d'emploi
  await p.click('#scene .piece[data-p^=sdb]'); await p.click('#feuille [data-o]'); await p.waitForSelector('#feuille [data-modif]'); await p.click('#feuille [data-modif]'); await p.setInputFiles('#f2', { name: 'x.png', mimeType: 'image/png', buffer: PHOTO }); await p.waitForSelector('#cp'); await vue(p, 'modifier-objet'); await p.click('#bOk');
  await p.waitForSelector('#feuille.vue #grande img'); await p.click('#feuille [data-p-mode]'); await p.fill('#tMode', 'Appuyez deux secondes'); await p.click('[data-p-top]'); await p.click('[data-p-okmode]'); await p.waitForSelector('#feuille .pucee.ok'); await vue(p, 'objet'); await p.click('#feuille [data-p-ferme]'); await vue(p, 'plan'); await p.click('[data-p-retour]');
  await p.click('#pLoge [data-p-va=pInfos]'); await p.click('[data-p-info=wifi]'); await p.fill('#iNom', 'Mas-5G'); await p.fill('#iTxt', 'olive-2027'); await p.click('[data-p-okinfo]');
  await p.click('[data-p-info=disj]'); await p.fill('#iTxt', 'Relevez le bouton rouge, tout en haut.'); await p.selectOption('#iObj', await p.locator('#iObj option:has-text("Tableau")').getAttribute('value')); const lie = await p.evaluate(() => document.getElementById('iObj').selectedOptions[0].textContent); await p.click('[data-p-okinfo]');
  await p.click('[data-p-info=poubelle]'); await p.fill('#iTxt', 'Bac jaune le mardi.'); await p.click('[data-p-okinfo]');
  await p.selectOption('#iSortie', '11'); await p.click('[data-p-modele=depart]'); await vue(p, 'infos'); await p.click('[data-p-depart]');
  await p.click('#pLoge [data-p-va=pTaches]'); await p.click('[data-p-modele=taches]'); await vue(p, 'taches'); await p.click('[data-p-oktaches]');
  // une pièce créée, puis redessinée : ses tâches la suivent
  await p.click('#pLoge [data-p-va=pChez]'); await p.click('[data-creer=salle]'); await p.fill('#fLieu', 'Cellier frais'); await p.click('[data-genre=cellier]'); await vue(p, 'piece'); await p.click('#bLieu'); await p.waitForSelector('#pChez.vue'); await vue(p, 'pieces-et-facade');
  await p.click('#pChez .ferme'); await p.click('#pLoge [data-p-va=pTaches]'); await p.locator('[data-taches^="cuisine@s"]').fill('Balayer'); await p.click('[data-p-oktaches]');
  await p.click('#pLoge [data-p-va=pChez]'); await p.click('#chez [data-piece^="cuisine@s"]'); await p.click('[data-genre=buanderie]'); await p.click('#bLieu'); await p.waitForSelector('#pChez.vue'); dit(await p.evaluate(() => Object.entries(G.l[logis()].taches).some(([k, v]) => /^buanderie@s/.test(k) && v[0] === 'Balayer')), 'les tâches suivent la pièce'); await p.click('#pChez .ferme');

  /* ---- accès ménage, séjour, ménage prévu tout seul ---- */
  await p.click('#pLoge .ferme'); await p.waitForSelector('#pLogs.vue'); await p.click('#pLogs [data-p-onglet=pAcces]'); await p.click('[data-p-acces=""]'); await p.fill('#aNom', 'Rosa'); await p.selectOption('#aLg', 'es'); await p.click('[data-p-aok]'); await p.waitForSelector('#pAcc .lienb b.gros');
  const lienR = await texte(p, '#pAcc .adresse'), codeR = await texte(p, '#pAcc b.gros'); dit(/^\d{4}$/.test(codeR), 'code du ménage'); await vue(p, 'acces-menage'); await p.click('#pAcc .ferme'); await vue(p, 'acces'); await p.click('#pAcces [data-p-onglet=pLogs]'); await vue(p, 'logements');
  await p.click('[data-p-loge]'); await p.waitForTimeout(900); dit(!(await p.locator('#tour').count()), 'les explications passées ne reviennent pas'); await p.click('#pLoge .liens, #pLoge button[data-p-sejour=""]'); await p.fill('#sNom', 'Emma'); await p.selectOption('#sLg', 'en'); await p.click('[data-p-sok]'); dit(/Il manque/.test(await texte(p, '#mot')), 'dates obligatoires');
  await p.fill('#sDu', jour(0)); await p.fill('#sAu', jour(3)); await p.click('[data-p-sok]'); await p.waitForSelector('#pSejour .lienb'); const lienE = await texte(p, '#pSejour .adresse'); await vue(p, 'sejour');
  await p.click('#pSejour [data-p-copie]'); dit(await p.evaluate(() => navigator.clipboard.readText()) === lienE, 'lien copié'); await p.evaluate(() => { navigator.share = undefined; }); await p.click('#pSejour [data-p-envoie]'); await p.waitForTimeout(100); dit(/^Hello Emma, .*Mas des Oliviers:\nhttp/.test(await p.evaluate(() => navigator.clipboard.readText())), 'message dans la langue du locataire');
  await p.click('#pSejour .ferme'); dit(/avant 16 h/.test(await texte(p, '#pLoge')), 'ménage prévu au départ');
  // le ménage est avancé à aujourd'hui
  await p.click('#pLoge [data-p-mission]:not([data-p-mission=""])'); await p.fill('#gJour', jour(0)); await p.selectOption('#gAvant', '15 h'); await vue(p, 'menage'); await p.click('[data-p-gok]'); await p.waitForSelector('#pLoge.vue');
  await p.click('#versPartage'); await p.click('[data-p-affiche]'); await p.waitForSelector('.affiche .qr svg'); await vue(p, 'affiche'); const lienA = await p.evaluate(() => adresse(LO().affiche.jeton)); await p.click('#pPartage .ferme');

  /* ---- locataire ---- */
  const g = await appareil(); await g.goto(lienE); await g.waitForSelector('#pHote.vue'); const T = await texte(g, '#pHote');
  dit(/Emma/.test(T) && /11 am/.test(T) && /olive-2027/.test(T) && /Close the shutters/.test(T), 'accueil du locataire en anglais'); await vue(g, 'locataire');
  dit(!/clés|Boîte rouge/.test(JSON.stringify(await g.evaluate(() => [INV, { ...localStorage }]))), 'aucun objet privé envoyé');
  await g.click('[data-h-coche]'); await g.waitForFunction(() => document.querySelector('[data-h-coche]').getAttribute('aria-checked') === 'true'); await g.click('#hChercher'); await g.fill('#q', 'hair dryer'); await vue(g, 'recherche'); await g.click('#res [data-o]'); await g.waitForSelector('#feuille.vue h2'); dit(await texte(g, '#feuille h2') === 'Hair dryer', 'objet trouvé en anglais'); await g.waitForSelector('#feuille #grande img'); dit(await g.isVisible('#feuille a.trad'), 'mode d\'emploi à traduire'); await vue(g, 'objet-trouve');
  await g.click('#feuille [data-p-ferme]'); await g.click('#bInfos'); await g.click('[data-h-info=disj]'); await vue(g, 'info'); dit(await g.isVisible('#pInfo [data-h-objet]') && /translate\.google/.test(await g.getAttribute('#pInfo a.trad', 'href')), `info reliée au plan (${lie})`); await g.click('#pInfo .ferme');
  await g.click('#hChercher'); await g.fill('#q', 'corkscrew'); await g.click('[data-h-demande]'); await g.waitForFunction(() => /Request sent/.test(document.getElementById('mot').textContent)); await g.click('#pCherche .ferme');
  await g.click('#pHote [data-h-souci]'); await g.click('[data-h-piece^=sdb]'); await g.fill('#tSouci', 'The shower leaks'); await vue(g, 'probleme'); await g.click('[data-h-envoi]'); await g.waitForSelector('#pHote.vue');
  await g.click('[data-h-langue=de]'); dit(/Hallo|Guten/.test(await texte(g, '#pHote')), 'passage en allemand'); await vue(g, 'locataire-allemand');
  // sans réseau, l'essentiel reste lisible
  X.coupe = true; await g.reload(); await g.waitForSelector('#pHote.vue'); dit(/olive-2027/.test(await texte(g, '#pHote')) && /Keine Verbindung/.test(await texte(g, '#pHote')), 'locataire sans réseau'); X.coupe = false; await g.evaluate(() => rafraichir()); await g.waitForFunction(() => !/Keine Verbindung/.test(document.getElementById('pHote').textContent));

  /* ---- ménage ---- */
  const r = await appareil(); await r.goto(lienR); await r.waitForSelector('#iCode'); await vue(r, 'code'); await r.fill('#iCode', codeR === '0000' ? '1111' : '0000'); await r.waitForFunction(() => /no es correcto/.test(document.querySelector('#pPorte .faute').textContent)); await r.fill('#iCode', codeR);
  await r.waitForSelector('#pMen.vue'); await vue(r, 'menage-accueil'); const M = await r.evaluate(() => JSON.stringify([INV, { ...localStorage }])); dit(!/Emma|olive-2027|Mas-5G|Boîte rouge/.test(M), 'le ménage ne reçoit ni nom, ni wifi, ni objet privé');
  await r.click('[data-m-mission]'); await vue(r, 'taches-menage'); dit(/Cambiar las sábanas/.test(await texte(r, '#pMission')), 'tâches en espagnol'); const nb = await r.locator('[data-m-coche]').count(); for (let i = 0; i < nb - 1; i++) { await r.locator('[data-m-coche]').nth(i).click(); }
  await r.click('[data-m-fini]'); dit(/1/.test(await texte(r, '#mot')), 'une tâche oubliée est rappelée'); await r.locator('[data-m-coche]').nth(nb - 1).click(); await r.waitForTimeout(150); await r.click('[data-m-fini]'); await r.waitForSelector('#pMen.vue'); await vue(r, 'menage-fini');
  await r.reload(); await r.waitForSelector('#pMen.vue'); dit(true, 'code retenu');

  /* ---- retour chez le propriétaire ---- */
  await p.click('#pLoge .ferme'); await p.click('#pLogs [data-p-onglet=pPro]'); await p.evaluate(() => synchro()); await p.waitForFunction(() => document.querySelectorAll('#pPro .demande').length === 3); const A = await texte(p, '#pPro'); dit(/Logement prêt/.test(A) && /Tire-bouchon/.test(A) && /corkscrew/.test(A) && /The shower leaks/.test(A) && /signalé par Emma/.test(A), 'les trois demandes arrivent'); await vue(p, 'agenda');
  await p.click('#pPro .demande:has-text("Tire-bouchon") .act'); await p.fill('#fPrecis', 'Tiroir du haut'); await p.click('#bOk'); await p.waitForFunction(() => G.demandes.length === 2); await p.click('#feuille [data-p-ferme]'); await p.evaluate(() => synchro()); await g.evaluate(() => rafraichir()); await g.waitForFunction(() => INV.logements[0].vue.s.objets.some(o => o.nom === 'Tire-bouchon')); dit(true, 'l\'objet ajouté arrive chez le locataire');
  // aperçu : la même vue, rien n'est envoyé, rien n'est perdu
  await p.click('[data-p-retour]'); const avant = await p.evaluate(() => S.objets.length); await p.click('[data-p-voir]'); await p.waitForSelector('#pHote.vue'); dit(/Hello|Good/.test(await texte(p, '#pHote')), 'aperçu dans la langue du locataire'); await vue(p, 'apercu'); await p.evaluate(() => synchro()); await p.click('[data-p-finapercu]'); await p.waitForSelector('#pLoge.vue'); dit(await p.evaluate(() => S.objets.length) === avant && avant === 4, 'rien de perdu après l\'aperçu'); await p.evaluate(() => synchro());

  /* ---- un deuxième appareil, une copie, une suppression ---- */
  const q = await appareil(); await q.goto(url); await q.fill('#fMail', mail); await q.click('#bMail'); await q.fill('#fCode', '123456'); await q.click('#bValide'); await q.waitForSelector('#pPro.vue'); dit(await q.evaluate(() => S.objets.length === 4 && LO(LOGIS()[0]).infos.wifi.txt === 'olive-2027'), 'deuxième appareil');
  const z = await appareil(); await z.goto(url + lienMail(mail)); await z.waitForSelector('#pPro.vue'); dit(await z.evaluate(() => S.objets.length === 4 && !/access_token/.test(location.href)), 'connexion par le lien de l\'e-mail'); await z.context().close();
  await q.waitForFunction(() => S.objets.some(o => o.photo && o.photo !== 1)); await q.click('#pPro [data-p-onglet=pLogs]'); await q.click('[data-p-va=pNeuf]'); await q.fill('#nNom', 'Studio du port'); await q.selectOption('#nDe', { index: 1 }); await q.click('[data-p-nok]'); await q.waitForSelector('#pLoge.vue'); await q.waitForTimeout(700); await passe(q);
  dit(await q.evaluate(() => { const id = logis(), l = LO(id); return !l.infos.wifi && !!l.infos.disj.obj && objetsDe(id).length === 3 && nbTaches(id) > 5; }), 'copie sans wifi ni objet privé'); await q.evaluate(() => synchro()); await p.evaluate(() => synchro()); dit(await p.evaluate(() => LOGIS().length) === 2, 'le nouveau logement arrive sur le premier appareil');
  await q.click('#pLoge [data-p-va=pChez]'); await q.click('[data-p-loin]'); await q.click('#mot button'); await q.waitForFunction(() => LOGIS().length === 1); await q.evaluate(() => synchro()); await p.evaluate(() => synchro()); dit(await p.evaluate(() => LOGIS().length === 1 && S.objets.length === 4), 'logement supprimé partout, l\'autre intact');

  /* ---- artisan, affiche remplacée, lien coupé ---- */
  await p.click('#pLoge .ferme').catch(() => {}); await p.evaluate(() => { pile = []; page('pAcces'); }); await p.click('[data-p-acces=""]'); await p.click('[data-p-arole=artisan]'); await p.fill('#aNom', 'Plomberie Roux'); await p.click('[data-p-aok]'); await p.waitForSelector('#pAcc .lienb'); await vue(p, 'acces-artisan'); const a = await appareil(); await a.goto(await texte(p, '#pAcc .adresse')); await a.waitForSelector('#pArt.vue'); await vue(a, 'artisan'); const D = await a.evaluate(() => JSON.stringify(INV)); dit(!/olive|Sèche|Emma|jaune/.test(D) && /bouton rouge/.test(D), 'l\'artisan ne voit que le technique');
  const f = await appareil(); await f.goto(lienA); await f.waitForSelector('#pHote.vue'); await vue(f, 'depuis-affiche'); await p.evaluate(() => action('sp_lien_renouveler', { p_id: LO(LOGIS()[0]).affiche.id })); await f.reload(); await f.waitForFunction(() => /plus ouvert/.test(document.getElementById('pPorte').textContent)); await vue(f, 'lien-ferme'); dit(!(await f.evaluate(() => JSON.stringify({ ...localStorage }))).includes('olive'), 'copie locale effacée');
  await p.evaluate(() => { SP = LO(LOGIS()[0]).sejours[0].id; page('pSejour'); }); await p.click('[data-p-sfin]'); await p.click('#mot button'); await p.waitForFunction(() => !LO(LOGIS()[0]).sejours.length); await g.reload(); await g.waitForFunction(() => /nicht mehr aktiv|n'est plus ouvert/.test(document.getElementById('pPorte').textContent)); dit(true, 'lien coupé');
  // sans réseau : on peut noter, pas créer de lien ; tout part ensuite
  X.coupe = true; await p.evaluate(() => { pile = ['pLoge']; IL = 'parking'; page('pInfoEdit'); }); await p.fill('#iTxt', 'Place 12'); await p.click('[data-p-okinfo]'); dit(await p.evaluate(() => action('sp_lien', { p: { role: 'menage', logements: [logis()] } })) === null, 'pas de lien sans réseau'); X.coupe = false; await p.evaluate(() => synchro()); await q.evaluate(() => synchro()); dit(await q.evaluate(() => LO(LOGIS()[0]).infos.parking?.txt) === 'Place 12', 'les notes sans réseau partent après');

  /* ---- réglages ---- */
  await p.reload(); await p.waitForSelector('#pPro.vue'); await p.waitForFunction(() => moi); await p.click('#pPro [data-p-va=pCompte]'); await vue(p, 'reglages'); await p.click('#bDeco'); await p.waitForSelector('#pConnexion.vue'); dit(!(await p.evaluate(() => JSON.stringify({ ...localStorage }))).includes('olive'), 'la déconnexion efface l\'appareil');
  await q.evaluate(() => { pile = ['pPro']; page('pCompte'); }); await q.click('#bSuppr'); await vue(q, 'suppression'); await q.click('#bSuppr2'); await q.waitForSelector('#pConnexion.vue'); dit(+(await B.db.query('select (select count(*) from comptes) + (select count(*) from liens) + (select count(*) from photos) + (select count(*) from vues) as n')).rows[0].n === 0, 'compte supprimé, plus rien en base');
  dit(!err.length, w + ' erreurs : ' + [...new Set(err)].slice(0, 5).join(' | ')); dit(!X.erreurs.length, w + ' base : ' + X.erreurs.slice(0, 5).join(' | '));
}
(async () => {
  fs.mkdirSync(IMAGES, { recursive: true }); const nav = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {}), { s, url } = await servir();
  await Promise.all([[390, 844], [360, 640]].filter(x => !LARGEUR || x[0] === LARGEUR).map(([w, h]) => parcours(nav, url, w, h).catch(e => { rate++; console.log('ARRÊT', w, e.message.slice(0, 500), (e.stack.match(/essais\.js:\d+:\d+/) || [])[0]); })));
  await nav.close(); s.close(); console.log(`${ok} vérifications réussies, ${rate} ratée(s)`); process.exit(rate ? 1 : 0);
})();
