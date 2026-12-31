/* La préparation en photos : on fait le tour du logement, une pièce après l'autre. Un placard = une photo, son nom, et ce qu'il y a dedans.
   Tout est enregistré au fur et à mesure ; les objets d'un même placard partagent la photo. */
let TN=null;/* {i : la pièce, fin, n : objets notés, p : le placard en cours {photo,ou,sel,plus,libre}} */
/* ce qu'on trouve souvent dans les pièces que la liste prédéfinie ne vise pas */
const SOUVENT={buanderie:['Lave-linge','Sèche-linge','Étendoir','Fer à repasser','Produits d\'entretien','Aspirateur','Balai','Bacs de tri'],garage:['Vélos','Barbecue','Parasol','Serviettes de plage','Luges et raquettes','Bacs de tri','Tableau électrique'],cave:['Bois de cheminée','Chaudière','Compteur d\'eau','Vanne d\'eau','Bacs de tri','Ventilateur','Chauffage d\'appoint'],grenier:['Couettes et oreillers','Ventilateur','Chauffage d\'appoint','Luges et raquettes','Lit bébé'],bureau:['Box internet','Livres et guides','Rallonge','Ampoules de rechange'],enfant:['Draps et serviettes','Jeux de société','Lit bébé','Ventilateur'],
 wc:['Papier toilette','Produits d\'entretien'],dressing:['Draps et serviettes','Couettes et oreillers','Fer à repasser','Sèche-cheveux']};
const COINS={cuisine:['Placard du bas','Premier tiroir','Plan de travail','Derrière la porte'],entree:['Placard','Derrière la porte'],salon:['Placard','Premier tiroir'],chambre:['Placard','Commode','Derrière la porte'],sdb:['Placard','Derrière la porte']};
/* comme on visite : l'entrée, le rez-de-chaussée, l'étage, puis le reste */
const pasT=k=>genre(k)==='entree'?0:PIECES[k].e===1?1:PIECES[k].e===2?2:3,piecesT=()=>[...piecesDe(logis())].sort((a,b)=>pasT(a)-pasT(b)),pieceT=()=>piecesT()[TN.i];
const coinsT=k=>[...new Set([...PIECES[k].p,...(COINS[genre(k)]||COINS[racine(k)]||['Placard'])])];
/* proposés : les objets habituels de la pièce, sauf ceux déjà notés dans ce logement. Les objets privés ne se préparent pas ici : la photo serait partagée. */
function proposes(k){const la=new Set(objetsDe(logis()).map(o=>plat(o.nom))),g=SOUVENT[genre(k)]||SOUVENT[racine(k)],l=g||LISTE.flatMap(c=>c[1]).filter(m=>m[2]===racine(k)&&!m[4]).sort((a,b)=>rangT(a)-rangT(b)).map(m=>m[0]);return l.filter(n=>!la.has(plat(n)))}
/* le technique (vanne, chaudière) après ce qui se range */
const rangT=m=>LISTE[0][1].includes(m)?1:0;
const placardsT=k=>{const r=new Map();for(const o of S.objets.filter(o=>o.piece===k&&!o.secret)){const c=o.precis||'Sans précision';r.set(c,[...(r.get(c)||[]),o])}return[...r]};
const prise=(c,x)=>`<label class="${c}">${x}<input type="file" accept="image/*" ${c==='vise'?'capture="environment"':''} data-v-photo></label>`;
nouvelle('pTournee','Préparer en photos',()=>{if(!TN)return;const ks=piecesT(),k=ks[TN.i],p=TN.p;
 if(TN.fin||!k){const e=etatDe(logis()),n=objetsDe(logis()).filter(o=>!o.secret).length,inf=e.manque.find(m=>INFOS[m[2]]);titre('pTournee','Le tour est fait');
  return corps('pTournee',`<div class="avis plat"><b>${TN.n?`${s_(TN.n,'objet')} de plus sur le plan`:`${s_(n,'objet')} sur le plan`}</b><i class="jauge"><i style="width:${e.pc}%"></i></i><p class="note">${e.pc===100?'Le logement est prêt à être partagé.':`Prêt à ${e.pc} %. Il reste : ${e.manque.slice(0,3).map(m=>m[0].toLowerCase()).join(', ')}.`}</p></div>${inf?`<button class="plein j large" data-v-infos>Remplir les infos pratiques</button>`:''}<button class="plein ${inf?'l':'j'} large" data-p-voir>Voir ce que verra le locataire</button><button class="plein l large" data-v-fin>Terminer</button>`)}
 titre('pTournee',p?np1(k):'Préparer en photos');
 if(!p){const la=placardsT(k),der=TN.i===ks.length-1;
  return corps('pTournee',`<div class="etage">${piecette(k)}<div><h3>${esc(np1(k))}</h3><p>Pièce ${TN.i+1} sur ${ks.length}</p></div></div><i class="jauge"><i style="width:${(TN.i+1)/ks.length*100}%"></i></i>
  ${prise('vise',`${tr('photo')}${la.length?'Un autre placard':'Photographier un placard'}<small>Ouvrez-le, prenez la photo, dites ce qu'il contient</small>`)}
  <div class="duoC">${prise('plein l photo2','Depuis la galerie')}<button class="plein l" data-v-sans style="margin:0">Sans photo</button></div>
  ${la.length?`<div class="bloc rangs">${la.map(([c,l])=>`<div class="lig"><span class="vig">${img(l.find(o=>o.photo&&o.photo!==1)||l[0])}</span><span class="t"><b>${esc(c)}</b><small>${l.map(o=>esc(o.nom)).join(', ')}</small></span></div>`).join('')}</div>`:''}
  <button class="plein ${la.length?'j':'l'} large" data-v-suite>${der?'J\'ai fait le tour':`Pièce suivante : ${esc(np1(ks[TN.i+1]))}`}</button>${TN.i?`<button class="lien" style="margin-top:12px" data-v-avant>Revenir à : ${esc(np1(ks[TN.i-1]))}</button>`:''}<p class="note">Vos locataires et le ménage verront ces photos : évitez les papiers et les objets personnels.</p>`)}
 const l=[...proposes(k),...p.plus],n=p.sel.length;
 corps('pTournee',`${p.photo?`<img class="vue1" src="${p.photo}" alt="Votre photo du placard">`:''}<label class="lab" for="vOu">Où est-ce ?</label><input class="champ" id="vOu" value="${esc(p.ou)}" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="Placard du haut"><div class="puces">${coinsT(k).map(c=>`<button class="lien ${p.ou===c?'ok':''}" aria-pressed="${p.ou===c}" data-v-ou="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 <span class="lab">Qu'y a-t-il dedans ?</span><div class="puces haut">${l.map(x=>{const y=p.sel.includes(x);return`<button class="lien ${y?'ok':''}" aria-pressed="${y}" data-v-objet="${esc(x)}">${esc(x)}</button>`}).join('')}</div><div class="ajout1"><input class="champ" id="vAutre" value="${esc(p.libre)}" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Autre chose" placeholder="Autre chose"><button class="act" data-v-ajout>Ajouter</button></div>
 <div class="bas1"><button class="plein j large" style="margin-top:0" id="bPlacard" data-v-range></button></div>`);boutonT()});
/* le nom écrit mais pas encore ajouté compte aussi */
const choisisT=()=>{const x=val('vAutre'),l=TN.p.sel;return x&&!l.some(y=>plat(y)===plat(x))?[...l,maj(x)]:l};
function boutonT(){const b=$('bPlacard');if(!b)return;const n=choisisT().length;b.disabled=!n;b.textContent=n?`Enregistrer ${s_(n,'objet')}`:'Choisissez au moins un objet'}
const memoT=()=>{TN.p.ou=val('vOu');TN.p.libre=val('vAutre')},placardT=photo=>{TN.p={photo,ou:'',sel:[],plus:[],libre:''};refaire('pTournee');haut('pTournee')};
Object.assign(ACTES,{
 vDebut(){const ks=piecesT(),i=ks.findIndex(k=>!dans(k).length);TN={i:i<0?0:i,fin:false,n:0,p:null};page('pTournee');haut('pTournee')},
 vSans(){placardT(null)},vSuite(){TN.i<piecesT().length-1?TN.i++:TN.fin=true;refaire('pTournee');haut('pTournee')},vAvant(){TN.i--;refaire('pTournee');haut('pTournee')},
 vOu(v){memoT();TN.p.ou=TN.p.ou===v?'':v;refaire('pTournee')},vObjet(v){memoT();const s=TN.p.sel;TN.p.sel=s.includes(v)?s.filter(x=>x!==v):[...s,v];refaire('pTournee')},
 vAjout(){memoT();const p=TN.p,x=maj(p.libre);if(!x)return $('vAutre').focus();const la=[...proposes(pieceT()),...p.plus].find(y=>plat(y)===plat(x));if(!la)p.plus.push(x);if(!p.sel.includes(la||x))p.sel.push(la||x);p.libre='';refaire('pTournee');$('vAutre').focus({preventScroll:true})},
 vRange(){const k=pieceT(),p=TN.p,l=choisisT(),ou_=val('vOu');if(!l.length)return;
  l.forEach((nom,i)=>{const m=modele(nom)||S.perso.find(x=>plat(x[0])===plat(nom)),deja=S.objets.find(o=>o.piece===k&&plat(o.nom)===plat(nom)&&o.precis===ou_);
   if(deja){if(p.photo){deja.photo=p.photo;deja.marque=null}return}
   if(!m)S.perso.unshift([nom,'boite',racine(k),'']);
   S.objets.push({id:'o'+sid()+i,date:Date.now(),nom:m?m[0]:nom,piece:k,precis:ou_,photo:m&&m[4]?null:p.photo,marque:null,facture:null,illu:m?m[1]:'boite',mots:m&&m[3]||'',secret:!!(m&&m[4]),important:false,valeur:null});TN.n++});
  TN.p=null;const ok=garder();dessiner();refaire('pTournee');haut('pTournee');mot(ok?`${s_(l.length,'objet')} : c'est noté`:'Mémoire de l\'appareil pleine, pas enregistré')},
 vInfos(){pile=['pLogs','pLoge'];page('pInfos');haut('pInfos')},vFin(){pile=['pLogs'];page('pLoge');haut('pLoge')}});
/* Retour quitte d'abord le placard commencé, qu'on peut reprendre */
{const _r=reculer;reculer=()=>{if(pile[pile.length-1]!=='pTournee'||!TN||!TN.p||TN.fin)return _r();memoT();const p=TN.p,i=TN.i;TN.p=null;refaire('pTournee');haut('pTournee');if(p.photo||p.sel.length||p.libre)mot('Ce placard n\'est pas enregistré','Reprendre',()=>{if(pile[pile.length-1]==='pTournee'&&!TN.fin){TN.i=i;TN.p=p;refaire('pTournee')}})}}
$('tel').addEventListener('change',async e=>{if(!e.target.matches('[data-v-photo]'))return;e.stopImmediatePropagation();const f=e.target.files[0];if(!f)return;const d=await reduire(f);if(d&&TN&&pile[pile.length-1]==='pTournee')placardT(d)},true);
$('tel').addEventListener('input',e=>{if(e.target.id==='vAutre')boutonT()});
$('tel').addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='vAutre'){e.preventDefault();ACTES.vAjout()}else if(e.target.id==='vOu')e.target.blur()});
