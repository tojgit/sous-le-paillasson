/* Ce que voit quelqu'un qui ouvre un lien : le locataire, le ménage, l'artisan. Pas de compte.
   L'adresse finit par # et le jeton du lien : cette partie n'est jamais envoyée au serveur qui héberge les pages.
   Le propriétaire passe par les mêmes écrans pour son aperçu (APERCU), sans rien envoyer. */
let INV=null,JETON='',CODEI='',ETATI='',faux=false,SOU={piece:'',txt:''};
const PHOTOS=new Map(),ACCUEIL={loc:'pHote',men:'pMen',art:'pArt'},COTES={locataire:'loc',menage:'men',artisan:'art'},cleI=()=>CLE+'.lien.'+JETON;
const vueDe=id=>INV.logements.find(x=>x.id===id),vuePro=id=>Object.assign(neufL(),(vueDe(id)||{vue:{}}).vue.pro);
const coche=c=>INV.coches.includes(c),faites=m=>Object.entries(vuePro(m.logement).taches).reduce((a,[k,v])=>a+v.filter(x=>coche(`${m.id}|${k}|${x}`)).length,0);
async function api(f,args){const r=await fetch(`${SB_URL}/rest/v1/rpc/${f}`,{method:'POST',headers:{apikey:SB_CLE,'Content-Type':'application/json'},body:JSON.stringify({p_jeton:JETON,p_code:CODEI||null,...args})});if(!r.ok)throw new Error(f+' '+r.status);const x=await r.text();return x?JSON.parse(x):null}
const garderI=()=>{if(!APERCU)ecrireJ(cleI(),{...INV,code:CODEI,lg:LG})};
/* le logement qu'on regarde, dans la langue choisie : c'est lui que dessine le moteur */
function monter(id){const v=vueDe(id);if(!v)return;S=lire({...v.vue.s,v:3,mode:'clair',vue:id,objets:v.vue.s.objets.map(({photo,...o})=>o)})||neuf();S.vue=id;for(const m of S.maisons){const p=(v.vue.s.maisons.find(x=>x.id===m.id)||{}).photo,d=p&&(PHOTOS.get(p)||(PHOTO.test(p)?p:null));if(d)m.photo=d}const ph=new Map(v.vue.s.objets.map(o=>[o.id,o.photo]));
 for(const o of S.objets){const p=ph.get(o.id);o.photo=p?PHOTOS.get(p)||(PHOTO.test(p)?p:null):null;o.nom0=o.nom;o.precis0=o.precis;o.mots=[o.mots,o.nom,...(TR[o.nom]||[])].join(' ');o.nom=t(o.nom);o.precis=t(o.precis)}}
function entrerInvite(){COTE=COTES[INV.role]||'loc';$('bRange').hidden=true;$('bInfos').hidden=false;if(!INV.logements.length)return porte_('ferme');monter(logis()&&vueDe(logis())?logis():INV.logements[0].id);textes();ciel();dessiner();pile=[];page(ACCUEIL[COTE])}
const choixLangue=()=>`<div class="langues" role="group" aria-label="${t('Votre langue')}">${tr('monde')}${Object.entries(LANGUES).map(([k,v])=>`<button lang="${k}" data-h-langue="${k}" aria-pressed="${k===LG}" aria-label="${v[0]}">${k.toUpperCase()}</button>`).join('')}</div>`;
const horsLigne=()=>ETATI==='reseau'&&!APERCU?`<p class="avis plat">${t('Pas de réseau. Voici les dernières informations reçues.')}</p>`:'';
const infosDe=(l,v)=>v.filter(k=>rempli(l,k)),lignesInfo=l=>`<div class="bloc">${l.map(k=>`<button class="lig fl" data-h-info="${k}">${ico(k)}<span class="t"><b>${t(INFOS[k][0])}</b></span></button>`).join('')}</div>`;
const cocher_=(a,c,x)=>`<button class="lig" role="checkbox" aria-checked="${coche(c)}" data-${a}="${esc(c)}"><i class="case"></i><span class="t">${esc(t(x))}</span></button>`;

/* ================= la porte : code, lien fermé, pas de réseau ================= */
nouvelle('pPorte','',()=>{const c=ETATI==='code'||ETATI==='faux'||ETATI==='bloque';corps('pPorte',`<div class="entree">${lueurM(0,['ferme','inconnu','reseau'].includes(ETATI)?'nuit':heureL())}</div><div class="accueil"><h2>${ETATI==='attente'?'':c?t('Votre code à quatre chiffres'):ETATI==='reseau'?t('Pas de réseau, réessayez dans un instant'):t('Ce lien n\'est plus ouvert')}</h2>${ETATI==='attente'?'':c?`<p>${t('Le propriétaire vous l\'a donné avec le lien.')}</p>`:ETATI==='reseau'?'':`<p>${t('Demandez un nouveau lien au propriétaire.')}</p>`}</div>${c?`<input class="champ codeC" id="iCode" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="${t('Votre code à quatre chiffres')}" style="margin-top:22px"><p class="faute" role="alert">${ETATI==='faux'?t('Ce code n\'est pas le bon'):ETATI==='bloque'?t('Trop d\'essais. Réessayez dans quinze minutes.'):''}</p><button class="plein j large" data-h-code>${t('Ouvrir')}</button>`:ETATI==='reseau'?`<button class="plein j large" data-h-essai>${t('Réessayer')}</button>`:''}`)},'racine');$('pPorte').querySelector('.tete').remove();
function porte_(e){ETATI=e;if(focus)rentrer();pile=[];page('pPorte');if($('iCode'))$('iCode').focus()}

/* ================= locataire ================= */
nouvelle('pHote','',()=>{const id=logis(),l=LO(id),bail=l.type==='bail',h=new Date().getHours(),w=l.infos.wifi,top=l.top.map(i=>S.objets.find(o=>o.id===i)).filter(Boolean),inf=infosDe(l,PAR[l.type]).filter(k=>k!=='wifi'),n=l.depart.filter(x=>coche('depart|'+x)).length;
 corps('pHote',`${affichage(id)}<div class="dedans">${horsLigne()}<p class="salut">${t(h<18&&h>4?'Bonjour':'Bonsoir')}${INV.nom?' '+esc(INV.nom):''}</p><p class="vide">${bail?t('Tout ce qu\'il faut savoir sur votre logement est ici.'):INV.au?t('Vous êtes chez vous jusqu\'au {x}, {h}.',{x:ecrits(dans_(INV.au)),h:heure(l.sortie||10)}):t('Bienvenue.')}</p>${choixLangue()}
 ${S.objets.length||inf.length?`<button class="chercher grand" id="hChercher" data-h-chercher>${tr('loupe')}${t('Que cherchez-vous ?')}</button>`:''}
 ${top.length?`<div class="puces souvent">${top.map(o=>`<button class="lien" data-h-objet="${o.id}">${esc(o.nom)}</button>`).join('')}</div>`:''}
 ${w&&(w.txt||w.nom)?`<div class="bloc wifi"><div class="lig">${ico('wifi')}<span class="t"><small>${esc(w.nom||'Wifi')}</small><b>${esc(w.txt)}</b></span>${w.txt?`<button class="act" data-h-copie>${t('Copier')}</button>`:''}</div></div>`:''}
 <button class="plein l large" data-h-maison>${tr('plan')}${t('Voir le plan de la maison')}</button>
 ${inf.length?section(t('Bon à savoir'))+lignesInfo(inf):''}
 ${l.depart.length?section(t(bail?'Avant de rendre les clés':'Le jour du départ'),`<small>${t('{x} sur {y}',{x:n,y:l.depart.length})}</small>`)+`<div class="bloc coches">${l.depart.map(x=>cocher_('h-coche','depart|'+x,x)).join('')}</div>${n===l.depart.length?`<p class="note">${t('Tout est fait. Merci, et bonne route !')}</p>`:''}${traduire(l.depart)}`:''}
 <button class="plein l large" style="margin-top:22px" data-h-souci>${t('Signaler un problème')}</button>${INV.nom||INV.au?`<p class="note">${t(bail?'Sans compte ni installation. Cette page se ferme à la fin du bail.':'Sans compte ni installation. Cette page se ferme après votre départ.')}</p>`:''}${marque('petite')}</div>`)},'racine',true);
nouvelle('pInfo','',()=>{const v=LO().infos[IL]||{},o=v.obj&&S.objets.find(x=>x.id===v.obj);titre('pInfo',t(INFOS[IL][0]));corps('pInfo',`<p class="texte">${esc(t(v.txt||'')).replace(/\n/g,'<br>')}</p>${traduire([v.txt])}${o?`<button class="plein j large" data-h-objet="${o.id}">${t('Me montrer où c\'est')}</button>`:''}`)});
nouvelle('pSouci','',()=>{titre('pSouci',t('Signaler un problème'));corps('pSouci',`<span class="lab">${t('Dans quelle pièce ?')}</span><div class="puces haut">${piecesDe(logis()).map(k=>`<button class="lien ${SOU.piece===k?'ok':''}" aria-pressed="${SOU.piece===k}" data-h-piece="${k}">${esc(np1(k))}</button>`).join('')}</div><label class="lab" for="tSouci">${t('Que se passe-t-il ?')}</label><textarea class="champ zone" id="tSouci" maxlength="300" placeholder="${esc(t('L\'ampoule est grillée'))}">${esc(SOU.txt)}</textarea><p class="note">${t('Une fuite ou une panne de courant ? Regardez d\'abord les infos du logement.')}</p><button class="plein j large" data-h-envoi>${t('Envoyer')}</button>`)});

/* ================= artisan ================= */
nouvelle('pArt','',()=>corps('pArt',`${affichage(logis())}<div class="dedans">${horsLigne()}<p class="salut">${t('Bonjour')}${INV.nom?' '+esc(INV.nom):''}</p><p class="vide">${t('Voici les informations utiles pour votre intervention.')}</p>${choixLangue()}${INV.logements.map(x=>{const l=vuePro(x.id),i=infosDe(l,VISIBLES.artisan);return`${INV.logements.length>1?section(esc(x.vue.s.maisons[0].nom||'')):'<div style="height:16px"></div>'}${i.length?`<div class="bloc">${i.map(k=>`<button class="lig fl" data-h-ailleurs="${x.id}" data-k="${k}">${ico(k)}<span class="t"><b>${t(INFOS[k][0])}</b></span></button>`).join('')}</div>`:''}`}).join('')}${marque('petite')}</div>`),'racine',true);

/* ================= ménage ================= */
const joursM=()=>INV.missions.map(m=>({...m,j:dans_(m.jour)})).filter(m=>m.j>=0&&vueDe(m.logement));
const nbM=id=>Object.values(vuePro(id).taches).reduce((a,v)=>a+v.length,0),nomI=id=>vueDe(id).vue.s.maisons[0].nom||'';
/* le petit portrait d'un logement qui n'est pas forcément celui affiché */
const facadeI=id=>{const m=vueDe(id).vue.s.maisons[0],p=m.photo;return`<span class="mais">${portrait({id,photo:p?PHOTOS.get(p)||(PHOTO.test(p)?p:null):null})}</span>`};
nouvelle('pMen','',()=>{const ms=joursM(),au=ms.filter(m=>!m.j),ap=ms.filter(m=>m.j);titre('pMen',`${t('Bonjour')} ${INV.nom}`);
 const carte=m=>{const n=nbM(m.logement),f=faites(m),p=vueDe(m.logement).arrivee;return`<div class="bloc mission"><div class="lig">${facadeI(m.logement)}<span class="t"><b>${esc(nomI(m.logement))}</b><small>${m.fait?t('Terminé'):t('À finir avant {x}',{x:heure(m.avant)})}</small></span>${m.fait?`<span class="ico vert">${tr('coche')}</span>`:''}</div>${n?`<span class="avance"><i class="jauge"><i style="width:${f/n*100}%"></i></i><small>${t('{x} sur {y}',{x:f,y:n})}</small></span>`:''}${p?`<p class="note">${t('Prochaine arrivée {x}',{x:ecrits(dans_(p))})}</p>`:''}<button class="plein ${m.fait?'l':'j'} large" data-m-mission="${esc(m.id)}">${t(f?'Continuer':'Commencer')}</button></div>`};
 corps('pMen',`${choixLangue()}${horsLigne()}${section(t('Aujourd\'hui'),`<small>${maj(ecrits(0))}</small>`)}${au.map(carte).join('')||`<p class="vide">${t('Personne n\'est prévu aujourd\'hui.')}</p>`}${ap.length?section(t('À venir'))+`<div class="bloc">${ap.map(m=>ligneP(`data-m-mission="${esc(m.id)}"`,facadeI(m.logement),esc(nomI(m.logement)),`${maj(ecrits(m.j))}, ${heure(m.avant)}`)).join('')}</div>`:''}<p class="note" style="margin-top:20px">${t('Votre accès est personnel. Vous ne voyez ni le nom des locataires ni les objets privés.')}</p>${marque('petite')}`)},'racine');
nouvelle('pMission','',()=>{const m=INV.missions.find(x=>x.id===MI);if(!m)return;const l=LO(m.logement),n=nbM(m.logement),f=faites(m),inf=infosDe(l,VISIBLES.menage),T=Object.entries(l.taches).filter(([k,v])=>v.length&&S.pieces.includes(k)).sort((a,b)=>piecesDe(logis()).indexOf(a[0])-piecesDe(logis()).indexOf(b[0]));titre('pMission',nomI(m.logement));
 corps('pMission',`${n?`<div class="avis plat"><b>${t('{x} sur {y}',{x:f,y:n})}</b><i class="jauge"><i style="width:${f/n*100}%"></i></i></div>`:''}${S.objets.length?`<button class="chercher grand" data-h-chercher>${tr('loupe')}${t('Où sont les choses ?')}</button>`:''}
 ${T.map(([k,v])=>section(esc(np1(k)))+`<div class="bloc coches">${v.map(x=>cocher_('m-coche',`${m.id}|${k}|${x}`,x)).join('')}</div>`).join('')}${traduire(T.flatMap(x=>x[1]))}
 ${inf.length?section(t('Infos du logement'))+lignesInfo(inf):''}
 ${m.fait?'':`<button class="plein j large" style="margin-top:22px" data-m-fini>${t('Le logement est prêt')}</button>`}<button class="plein l large" data-h-souci>${t('Signaler un problème')}</button>`)});

/* ================= gestes ================= */
/* une réponse trouvée ici, c'est une question de moins au propriétaire : on compte la fiche ouverte, une fois par jour, sans rien afficher */
const TROUVES=new Set();
function trouve_(c){if(COTE==='pro'||APERCU||!INV)return;const l=logis(),k=[l,c,dISO(0)].join('|');if(TROUVES.has(k))return;TROUVES.add(k);api('sp_trouve',{p_logement:l,p_cle:c}).catch(()=>TROUVES.delete(k))}
/* depuis une info, « Me montrer où c'est » répond à la même question : pas compté deux fois */
{const _o=ouvrirObjet;ouvrirObjet=(id,rapide)=>{const suite=pile[pile.length-1]==='pInfo';if(!suite)trouve_(id);return _o(id,rapide)}}
const sansRien=()=>mot('Aperçu : rien n\'est envoyé');
/* envoie au propriétaire ; vrai si c'est bien arrivé */
async function envoyer(f,args){if(APERCU){sansRien();return false}try{const r=await api(f,args);if(r==='ok')return true;if(r==='trop')mot(t('Vous avez déjà envoyé beaucoup de demandes aujourd\'hui'));else if(['ferme','inconnu','code','faux','bloque'].includes(r))rafraichir();else mot(t('Pas de réseau, réessayez dans un instant'))}catch(e){mot(t('Pas de réseau, réessayez dans un instant'))}return false}
async function basculeCoche(c,p){const la=coche(c);INV.coches=la?INV.coches.filter(x=>x!==c):[...INV.coches,c];refaire(p);if(APERCU)return;garderI();if(!await envoyer('sp_cocher',{p_cle:c,p_fait:!la})){INV.coches=la?[...INV.coches,c]:INV.coches.filter(x=>x!==c);garderI();if(pile[pile.length-1]===p)refaire(p)}}
async function demander(x){const f=enFr(x);if(await envoyer('sp_demander',{p:{type:'cherche',logement:logis(),txt:(f||maj(x)).slice(0,60),orig:LG!=='fr'?x.slice(0,60):'',langue:LG,piece:''}}))mot(t('Demande envoyée'))}
Object.assign(ACTES,{
 hLangue(v){LG=v;garderI();monter(logis());textes();dessiner();refaire(ACCUEIL[COTE])},
 hChercher(){$('q').value='';page('pCherche');chercher();setTimeout(()=>$('q').focus(),350)},hObjet(v){ouvrirObjet(v)},hInfo(v){IL=v;page('pInfo');trouve_('i:'+v)},hAilleurs(v,b){if(v!==logis()){monter(v);dessiner()}IL=b.dataset.k;page('pInfo');trouve_('i:'+IL)},hMaison(){fermerPages();dessiner()},
 hAccueil(){if(focus)rentrer();if(COTE==='men'&&MI){pile=['pMen'];return page('pMission')}pile=[];page(ACCUEIL[COTE])},
 hCopie(){copier(LO().infos.wifi.txt,t('Mot de passe copié'))},hCoche(v){basculeCoche(v,'pHote')},mCoche(v){basculeCoche(v,'pMission')},
 hSouci(){SOU={piece:'',txt:''};page('pSouci');haut('pSouci')},hPiece(v){SOU={piece:v,txt:$('tSouci').value};refaire('pSouci')},
 async hEnvoi(v,b){const x=val('tSouci'),f=enFr(x);if(!x){$('tSouci').focus();return mot(t('Décrivez le problème en deux mots'))}occupe(b,true);const ok=await envoyer('sp_demander',{p:{type:'souci',logement:logis(),txt:f||x,orig:f&&LG!=='fr'?x:'',langue:f?'fr':LG,piece:SOU.piece?PIECES[SOU.piece].n:''}});occupe(b,false);if(ok){reculer();mot(t('Le propriétaire est prévenu'))}},
 hDemande(v){demander(v)},hAbsent(v){rentrer();demander(v)},
 mMission(v){MI=v;const m=INV.missions.find(x=>x.id===v);monter(m.logement);ciel();dessiner();page('pMission');haut('pMission')},
 mFini(v,b){const m=INV.missions.find(x=>x.id===MI),r=nbM(m.logement)-faites(m),pret_=async()=>{occupe(b,true);const ok=await envoyer('sp_pret',{p_mission:MI});occupe(b,false);if(!ok)return;m.fait=true;garderI();pile=['pMen'];page('pMen');mot(t('C\'est noté, le propriétaire est prévenu'))};return r>0?mot(t('Il reste {x} tâches',{x:r}),t('Le logement est prêt'),pret_,8000):pret_()},
 hCode(){const c=val('iCode').replace(/\D/g,'');if(c.length<4)return $('iCode').focus();CODEI=c;ouvrirLien()},hEssai(){ouvrirLien()}});
$('tel').addEventListener('input',e=>{if(e.target.id==='iCode'&&/^\d{4}$/.test(e.target.value))ACTES.hCode()});

/* ================= aperçu du propriétaire ================= */
function apercevoir(role,ids,qui){if(!ids.length)return mot('Aucun logement pour cet accès');const M={vv:VV,objets:S.objets.map(part),pieces:S.pieces,perso:[],maisons:S.maisons,salles:S.salles,retouches:S.retouches,pro:proDe()},vs=vuesDe(M).filter(v=>v.role===role&&ids.includes(v.logement)),lg=qui&&qui.langue||'fr';
 APERCU={pile:[...pile],vue:S.vue};ENTIER=S;INV={role,nom:qui?qui.nom:'Léa',du:null,au:role==='locataire'&&LO(ids[0]).type==='court'?dISO(qui&&qui.au!=null&&qui.au<3000?qui.au:3):null,logements:vs.map(v=>({id:v.logement,vue:v.vue,arrivee:prochain(v.logement)?dISO(prochain(v.logement).du):null})),missions:role==='menage'?G.missions.filter(m=>m.acces===qui.id).map(m=>({id:m.id,logement:m.l,jour:dISO(m.jour),avant:m.avant,fait:m.fait})):[],coches:[]};
 LG=lg;MI=null;$('tel').classList.add('enapercu');$('tel').insertAdjacentHTML('beforeend',`<div id="apercu"><span>${role==='locataire'?'Vue du locataire':`Vue de ${esc(qui.nom)}`}</span><button data-p-finapercu>Revenir</button></div>`);entrerInvite();veille()}
function finApercu(){if(!APERCU)return;const{pile:p,vue}=APERCU;if(focus)rentrer();S=ENTIER;ENTIER=APERCU=INV=null;COTE='pro';LG='fr';MI=null;S.vue=vue;$('tel').classList.remove('enapercu');$('apercu').remove();$('mot').classList.remove('vue');$('bRange').hidden=false;$('bInfos').hidden=true;garder(false);textes();ciel();dessiner();pile=p.slice(0,-1);page(p[p.length-1]);synchroBientot(500)}
ACTES.pFinapercu=()=>finApercu();

/* ================= ouvrir un lien ================= */
let essaiI=0;
async function ouvrirLien(){const n=++essaiI,c=lireJ(cleI());if(!CODEI&&c)CODEI=c.code||'';let r;try{r=await api('sp_ouvrir',{})}catch(e){if(n!==essaiI)return;ETATI='reseau';if(INV)return refaireI();if(c&&c.logements&&!(c.au&&dans_(c.au)<0)){INV=c;LG=LANGUES[c.lg]?c.lg:'fr';return entrerInvite()}return porte_('reseau')}
 if(n!==essaiI)return;if(!r||r.etat!=='ok'){const e=r&&r.etat||'inconnu';if(!INV&&LANGUES[r&&r.langue])LG=r.langue;if(e!=='bloque'){CODEI='';if(e!=='code')ecrireJ(cleI(),null)}if(e==='ferme'||e==='inconnu'){ecrireJ(cleI(),null);try{caches.delete('sous-le-paillasson-photos')}catch(x){}}INV=null;document.documentElement.lang=LG;return porte_(e)}
 const premier=!INV,memeI=INV&&J([INV.logements,INV.missions,INV.coches,INV.au,INV.nom])===J([r.logements,r.missions,r.coches,r.au,r.nom]),av=ETATI;INV=r;ETATI='ok';if(premier)LG=c&&LANGUES[c.lg]?c.lg:LANGUES[r.langue]?r.langue:'fr';garderI();if(premier)entrerInvite();else if(!memeI||av!=='ok')refaireI();photosI();relireI()}
/* le ménage aussi fait relire les calendriers : ses jours suivent, même si le propriétaire n'ouvre pas l'appli */
let calI=0;
async function relireI(){if(INV.role!=='menage'||Date.now()-calI<6e5)return;calI=Date.now();try{const r=await fetch(`${SB_URL}/functions/v1/calendriers`,{method:'POST',headers:{apikey:SB_CLE,'Content-Type':'application/json'},body:JSON.stringify({jeton:JETON,code:CODEI})});if(r.ok&&(await r.json()).change&&INV)rafraichir()}catch(e){}}
const rafraichir=()=>ouvrirLien();
function refaireI(){const h=pile[pile.length-1];if(focus||['pSouci','pCherche','pInfo'].includes(h))return;if(!INV.logements.length)return porte_('ferme');const id=vueDe(logis())?logis():INV.logements[0].id;monter(id);dessiner();if(h==='pMission'&&!INV.missions.some(m=>m.id===MI)){pile=[];page('pMen')}else if(h)refaire(h)}
/* les photos arrivent après, une par une, et restent sur l'appareil tant que le lien est ouvert */
async function photosI(){let n=0,cache_=null;try{cache_=await caches.open('sous-le-paillasson-photos')}catch(e){}
 for(const h of new Set(INV.logements.flatMap(l=>[...l.vue.s.maisons,...l.vue.s.objets].map(o=>o.photo)))){if(!/^[0-9a-f]{40}$/.test(h)||PHOTOS.has(h))continue;const u=new URL('photo/'+h,document.baseURI).href;try{const la=cache_&&await cache_.match(u);let d=la&&await la.text();if(!d){d=await api('sp_photo_lien',{p_id:h});if(d&&cache_)await cache_.put(u,new Response(d))}if(d&&PHOTO.test(d)){PHOTOS.set(h,d);n++}}catch(e){break}}
 if(!n||!INV)return;const v=vueDe(logis());if(v)for(const x of v.vue.s.objets){const o=S.objets.find(y=>y.id===x.id);if(o&&PHOTOS.has(x.photo))o.photo=PHOTOS.get(x.photo)}
 if(v)for(const x of v.vue.s.maisons){const m=S.maisons.find(y=>y.id===x.id);if(m&&PHOTOS.has(x.photo))m.photo=PHOTOS.get(x.photo)}if(!focus&&pile[pile.length-1]===ACCUEIL[COTE])refaire(ACCUEIL[COTE]);if(focus){const o=S.objets.find(y=>y.id===($('grande')||{dataset:{}}).dataset.id);if(o&&$('feuille').classList.contains('vue'))feuilleObjet(o)}}

/* ================= démarrage ================= */
RENDU.pCompte=()=>compte();SAISIES.push('pSouci');
new ResizeObserver(()=>{aller(true);placer()}).observe($('tel'));document.fonts&&document.fonts.ready.then(()=>aller(true));
addEventListener('hashchange',()=>{if(/^#[0-9a-f]{40}$/.test(location.hash)||JETON)location.reload()});
{const j=/^#([0-9a-f]{40})$/.exec(location.hash);
if(j){JETON=j[1];COTE='loc';S=neuf();/* installée depuis un lien, l'appli doit rouvrir ce lien et pas la page de connexion */document.querySelector('link[rel=manifest]').remove();const n=(navigator.language||'fr').slice(0,2);LG=LANGUES[n]?n:'fr';INV={logements:[]};textes();ciel();dessiner();INV=null;ETATI='attente';pile=[];page('pPorte');ouvrirLien();
 setInterval(()=>{if(!document.hidden&&INV)rafraichir()},3e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&INV)rafraichir()});addEventListener('online',()=>rafraichir())}
else{if(G.brut)recevoir(G.brut);ouvrirPro();chargerPhotos().then(()=>{menage();refaireP();return demarrerCompte()});
 setInterval(()=>{if(!document.hidden&&moi)synchro()},6e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(G.brut)recevoir(G.brut);if(moi)synchro()}});
 addEventListener('online',()=>{if(lireC()&&!moi)demarrerCompte();else synchroBientot(200)});addEventListener('storage',e=>{if(e.key===CLE&&COTE==='pro')recharger()})}}
setTimeout(veille,300);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
