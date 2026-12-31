/* Le compte du propriétaire et sa synchronisation.
   L'appli travaille toujours sur S (logements, pièces, objets) et G.l (infos, tâches…), ici. C.base est le dernier état commun
   avec le compte ; ce qui a changé ici = la différence entre C.base et l'état d'ici, reportée sur l'état du compte (fusion).
   Les liens, les ménages et les demandes vivent dans la base : on les relit à chaque passage. */
const SB_URL='https://vhdbfeqcxvzsvkwqwfxq.supabase.co',SB_CLE='sb_publishable_Kgigk7-3c3IO5IpoZBG7DQ_cl_bFrv8',CLE_C=CLE+'.compte',CLE_MAIL=CLE+'.code',CLEG=CLE+'.pro',CH=['photo'],VV=1;/* VV : à augmenter quand vuesDe change, pour que tout soit republié */
const lireJ=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},ecrireJ=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let sb=null,moi=null,essaiSB=0,G=lireJ(CLEG);
const vide_=()=>({l:{},acces:[],missions:[],demandes:[],trouve:[],cals:[],coches:{}});if(!G||!G.l)G=vide_();if(!G.trouve)G.trouve=[];if(!G.cals)G.cals=[];
const poserG=(part=true)=>{ecrireJ(CLEG,G);if(part)synchroBientot()};
const J=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort((a,b)=>a[0]<b[0]?-1:1)):v);
const copie=x=>JSON.parse(JSON.stringify(x));
const lireC=()=>{const c=lireJ(CLE_C);return c&&c.u?Object.assign({base:null,attente:{},le:0},c):null},ecrireC=c=>ecrireJ(CLE_C,c);
/* empreintes des photos */
const empreintes=new Map(),refusees=new Set(),oublie=new Set();
const octets=d=>Uint8Array.from(atob(d.slice(d.indexOf(',')+1)),c=>c.charCodeAt(0));
/* les données du propriétaire, même pendant qu'il regarde l'aperçu d'un locataire */
const MOI=()=>ENTIER||S;
const vraies=()=>porteurs(MOI()).map(o=>o.photo).filter(d=>d&&d!==1&&!empreintes.has(d));
async function hacher(){for(let l;(l=vraies()).length;)for(const d of l){const h=await crypto.subtle.digest('SHA-256',octets(d));empreintes.set(d,[...new Uint8Array(h)].slice(0,20).map(x=>x.toString(16).padStart(2,'0')).join(''))}}
/* ce qu'un logement garde dans le compte ; les séjours et les accès sont dans la base */
const CHAMPS=['type','infos','taches','depart','modes','top','sortie'];
const proDe=()=>Object.fromEntries(MOI().maisons.map(m=>{const l=G.l[m.id]||neufL();return[m.id,Object.fromEntries(CHAMPS.map(k=>[k,l[k]]))]}));
/* l'état d'ici tel qu'il est écrit dans le compte : photos remplacées par leur empreinte */
const part=x=>idK(x.piece)?{...x,piece:racine(x.piece),chez:idK(x.piece)}:x;
function nuage(c){const avant=new Map((c.base?porteurs(c.base):[]).map(o=>[o.id,o]));
 const ph=o=>{const d=o.photo,a=avant.get(o.id);if(d&&d!==1){const h=empreintes.get(d);return refusees.has(h)?null:h}return d===1?(a&&a.photo)||null:c.attente[o.id+'.photo']||null};
 const{pieces,perso,maisons,salles,retouches}=MOI();
 return copie({vv:VV,objets:MOI().objets.map(part).map(o=>({...o,photo:ph(o)})),pieces,perso,maisons:maisons.map(({photo,...m})=>{const h=ph({id:m.id,photo});return h?{...m,photo:h}:m}),salles,retouches,pro:proDe()})}
/* A = état commun, L = ici, D = compte. Ce qui n'a pas bougé ici suit le compte. */
const PLACE=['piece','chez','precis','avant','date'];
function fusion(A,L,D){A=A||{};const l=(x,k)=>x&&Array.isArray(x[k])?x[k]:[],idx=(x,k)=>new Map(l(x,k).map(o=>[o.id,o]));
 const champs=(a,i,d)=>{if(!i||!d)return i||d;const r={},bouge=k=>J(a&&a[k])!==J(i[k]),lieu=PLACE.some(bouge)&&!(PLACE.some(k=>J(a&&a[k])!==J(d[k]))&&d.date>i.date);
  for(const k of new Set([...Object.keys(d),...Object.keys(i)])){const v=(PLACE.includes(k)?lieu:bouge(k))?i[k]:d[k];if(v!==undefined)r[k]=v}return r};
 const parId=k=>{const a=idx(A,k),i=idx(L,k),d=idx(D,k),r=[];for(const id of new Set([...d.keys(),...i.keys()])){const x=a.get(id),y=i.get(id),z=d.get(id);if(!y&&x)continue;if(!z&&x&&J(x)===J(y))continue;r.push(champs(x,y,z))}return r};
 const liste=(k,cle=x=>x)=>{const a=new Set(l(A,k).map(cle)),i=new Set(l(L,k).map(cle)),d=new Set(l(D,k).map(cle)),r=new Map;for(const x of[...l(D,k),...l(L,k)]){const c=cle(x);if((i.has(c)&&(d.has(c)||!a.has(c)))||(!i.has(c)&&!a.has(c)))r.has(c)||r.set(c,x)}return[...r.values()]};
 const maisons=parId('maisons'),pro={};for(const m of maisons){const a=(A.pro||{})[m.id],i=(L.pro||{})[m.id],d=(D.pro||{})[m.id],x=pro[m.id]={};for(const k of CHAMPS){const v=!i?d&&d[k]:!d?i[k]:J(a&&a[k])!==J(i[k])?i[k]:d[k];if(v!==undefined)x[k]=v}}
 return{vv:VV,objets:parId('objets'),maisons,salles:parId('salles'),retouches:parId('retouches'),pieces:liste('pieces').sort(),perso:liste('perso',m=>plat(m[0])),pro}}
/* ce que chaque rôle peut voir. Tout ce qui n'est pas recopié ici reste chez le propriétaire : objets privés, valeurs, factures. */
const VISIBLES={locataire:null,menage:['poubelle','eau','disj','chauffage'],artisan:['eau','disj','chauffage','compteur','urgence']};
function vuesDe(M){const r=[],chez=x=>{const i=x.chez||'',s=M.salles.find(q=>q.id===i);return s?s.chez:i},chezK=k=>chez({chez:idK(k)});
 for(const m of M.maisons){const p=M.pro[m.id]||{},infos=p.infos||{},tous=M.objets.filter(o=>chez(o)===m.id&&!o.secret),ids=new Set(tous.map(o=>o.id));
  for(const role in VISIBLES){const inf={};for(const k in infos)if(!VISIBLES[role]||VISIBLES[role].includes(k)){const{nom,txt,obj}=infos[k];inf[k]={...(nom?{nom}:{}),txt:txt||'',...(ids.has(obj)?{obj}:{})}}
   const lies=new Set(Object.values(inf).map(i=>i.obj)),objets=(role==='artisan'?tous.filter(o=>lies.has(o.id)):tous).map(({id,nom,piece,chez,precis,illu,mots,photo,marque,date})=>({id,nom,piece,chez,precis,illu,mots,photo,marque,date}));
   const la=new Set(objets.map(o=>o.id)),modes=role==='artisan'?{}:Object.fromEntries(Object.entries(p.modes||{}).filter(([k])=>la.has(k)));
   r.push({logement:m.id,role,vue:copie({s:{v:3,vue:m.id,maisons:[m],pieces:M.pieces.filter(k=>chezK(k)===m.id),salles:M.salles.filter(x=>x.chez===m.id),retouches:M.retouches.filter(x=>chezK(x.id)===m.id),objets},
    pro:{type:p.type||'court',infos:inf,modes,sortie:p.sortie,...(role==='locataire'?{depart:p.depart||[],top:(p.top||[]).filter(i=>la.has(i))}:role==='menage'?{taches:p.taches||{}}:{})}})})}}
 return r}
/* met l'état M du compte à la place de celui d'ici, en gardant les photos déjà là */
function poserNuage(M,c){const ici=new Map(porteurs(S).map(o=>[o.id,o])),connues=new Map([...empreintes].map(([d,h])=>[h,d])),avant=new Map(porteurs(nuage(c)).map(o=>[o.id,o])),voulu=new Map(porteurs(M).map(o=>[o.id,o]));
 const n=lire({...M,v:3,mode:'clair',vue:S.vue,objets:M.objets.map(o=>({...o,photo:null}))});if(!n)return false;const attente={};
 for(const o of porteurs(n)){const h=voulu.get(o.id).photo||null,a=ici.get(o.id);if(a&&(avant.get(o.id).photo||null)===h&&a.photo)o.photo=a.photo;else if(h&&connues.has(h))o.photo=connues.get(h);else if(/^[0-9a-f]{40}$/.test(h))attente[o.id+'.photo']=h}
 const vides=new Map(Object.entries(G.l));G.l={};for(const m of n.maisons)G.l[m.id]=Object.assign(neufL(),{sejours:(vides.get(m.id)||{}).sejours||[],affiche:(vides.get(m.id)||{}).affiche||null},M.pro[m.id]);
 S=n;c.attente=attente;return true}
/* on ne change rien sous les doigts : pas pendant une saisie, une fiche ouverte ou un « Annuler » */
const SAISIES=['pQuoi','pRange','pLieu','pChez','pInfos','pInfoEdit','pTaches','pNeuf','pSejour','pAcc','pMode','pMenage','pCompte','pTournee','pCals'];
const calme=()=>!APERCU&&!porte&&!guide&&!focus&&!($('mot').classList.contains('vue')&&$('mot').querySelector('button'))&&!pile.some(p=>SAISIES.includes(p));
const redessiner=()=>{ciel();dessiner();const h=pile[pile.length-1];if(h==='pCherche')chercher();else if(h==='pConnexion'||h==='pCompte'){}else if(RENDU[h])$(h).querySelector('.corps')?refaire(h):RENDU[h]()};
async function client(){if(sb)return sb;
 /* le navigateur garde en mémoire un chargement raté : on change d'adresse pour réessayer */
 try{const m=await import(new URL('vendor/supabase.js'+(essaiSB?'?essai='+essaiSB:''),document.baseURI).href);sb=sb||m.createClient(SB_URL,SB_CLE,{auth:{storageKey:CLE+'.session'}})}catch(e){essaiSB++;throw e}
 sb.auth.onAuthStateChange((e,s)=>{if(e==='SIGNED_OUT'&&!s)moi=null});return sb}
const rpc=async(f,args)=>{const{data,error}=await(await client()).rpc(f,args);if(error)throw error;return data};
let enCours=null,encore=false,minuterie,aPoser=false,etatC='';
const synchroBientot=(ms=1200)=>{if(!moi)return;clearTimeout(minuterie);minuterie=setTimeout(synchro,ms)};
function synchro(){clearTimeout(minuterie);if(!moi)return Promise.resolve(false);if(enCours){encore=true;return enCours}
 return enCours=(async()=>{const u=moi.id;try{await tour(u);etatC='ok';return true}catch(e){console.warn('synchro',e&&e.message||e);etatC=navigator.onLine?'echec':'reseau';return false}
  finally{enCours=null;etatCompte();if(encore){encore=false;synchroBientot(300)}}})()}
const fini=u=>{if(!moi||moi.id!==u)throw new Error('compte changé')};
const NU={vv:0,objets:[],pieces:[],perso:[],maisons:[],salles:[],retouches:[],pro:{}};
async function lireCompte(u){let d=await rpc('sp_compte');fini(u);if(!d){await rpc('sp_ecrire',{p_version:0,p_donnees:NU,p_vues:[]});fini(u);d=await rpc('sp_compte');fini(u)}return d}
async function tour(u){let D=await lireCompte(u),c,envoi,M;
 for(let i=0;;i++){if(i>4)throw new Error('trop d\'essais');
  await hacher();fini(u);c=lireC();if(!c||c.u!==u)throw new Error('compte changé');envoi=nuage(c);M=fusion(c.base,envoi,D.donnees);
  if(J(M)===J(D.donnees))break;
  if(await televerser(M,D.donnees,u))continue;
  const v=await rpc('sp_ecrire',{p_version:D.version,p_donnees:M,p_vues:vuesDe(M)});fini(u);if(v)break;D=await lireCompte(u)}
 /* le compte est à jour avec « envoi » : c'est le nouvel état commun */
 c=lireC();if(!c||c.u!==u)throw new Error('compte changé');c.base=envoi;c.le=Date.now();ecrireC(c);
 await hacher();fini(u);const N=nuage(c),X=fusion(envoi,N,M),change=J(X)!==J(N),frais=recevoir(D);
 if(change||frais){if(!calme()){aPoser=true;if(change)return}else{if(change&&poserNuage(X,c)){recevoir(D);garder(false);c.base=nuage(c);ecrireC(c)}poserG(false);redessiner()}}
 if(!change||calme())aPoser=false;if(J(N)!==J(envoi))encore=true;relireCals();await telecharger(u)}
/* les calendriers de location sont lus par le serveur (supabase/functions/calendriers), au plus une fois par heure, quand quelqu'un ouvre l'appli */
let calT=0;
async function calendriers(corps){const{data,error}=await(await client()).functions.invoke('calendriers',{body:corps});if(error)throw error;return data||{}}
function relireCals(){if(!G.cals.some(k=>!k.lu||Date.now()-new Date(k.lu)>36e5)||Date.now()-calT<6e5)return;calT=Date.now();calendriers({}).then(r=>{if(r.lus)synchroBientot(100)},e=>console.warn('calendriers',e&&e.message||e))}
/* les liens, les ménages et les demandes de la base, rangés comme les écrans les attendent. Les jours sont comptés à partir d'aujourd'hui. */
const midi=x=>new Date(x+'T12:00').getTime(),dans_=x=>Math.round((midi(x)-new Date().setHours(12,0,0,0))/JR);
function recevoir(D){G.brut={liens:D.liens,missions:D.missions,demandes:D.demandes,reponses:D.reponses||[],calendriers:D.calendriers||[]};const etat_=()=>J([G.acces,G.missions,G.demandes,G.trouve,G.cals,Object.values(G.l).map(l=>[l.sejours,l.affiche,l.ecartes])]),av=etat_();
 G.cals=(D.calendriers||[]).filter(k=>G.l[k.logement]).map(k=>({id:k.id,l:k.logement,site:k.site,lu:k.lu,ok:k.ok,erreur:k.erreur}));for(const id in G.l){G.l[id].sejours=[];G.l[id].ecartes=[];G.l[id].affiche=null}G.acces=[];
 for(const x of D.liens){const y={id:x.id,nom:x.nom,langue:x.langue,jeton:x.jeton,ouvert:x.ouvert_le};
  if(x.role!=='locataire')G.acces.push({...y,role:x.role,l:x.logements,code:x.code,fin:x.au?dans_(x.au):null});
  else{const l=G.l[x.logements[0]];if(!l)continue;if(!x.du)l.affiche=y;else(x.ecarte?l.ecartes:l.sejours).push({...y,du:dans_(x.du),au:x.au?dans_(x.au):3650,coches:x.coches,...(x.cal?{cal:x.cal,site:(G.cals.find(k=>k.id===x.cal)||{}).site||'calendrier',resa:x.resa,absent:x.absent}:{})})}}
 G.missions=D.missions.map(m=>({id:m.id,l:m.logement,acces:m.lien,jour:dans_(m.jour),avant:m.avant,fait:m.fait}));
 G.demandes=D.demandes.map(d=>({...d,l:d.logement})).filter(d=>G.l[d.l]);G.trouve=(D.reponses||[]).map(r=>({l:r.logement,cle:r.cle,n:r.n})).filter(r=>G.l[r.l]);ecrireJ(CLEG,G);
 return av!==etat_()}
/* envoie les photos que le compte n'a pas encore ; vrai si l'une d'elles est refusée : l'objet part sans elle */
async function televerser(M,D,u){const la=new Set(porteurs(D).map(o=>o.photo)),parH=new Map([...empreintes].map(([d,h])=>[h,d]));let refus=false;
 for(const h of new Set(porteurs(M).map(o=>o.photo).filter(h=>h&&!la.has(h)&&parH.has(h)))){const d=parH.get(h);if(d.length>=4e5||!await rpc('sp_photo_ajouter',{p_id:h,p_image:d})){refusees.add(h);refus=true}fini(u)}
 if(refus)mot('Des photos ne tiennent pas dans votre compte : elles restent sur cet appareil',null,null,6000);return refus}
async function telecharger(u){let n=0;for(const[k,h]of Object.entries(lireC()?.attente||{})){if(oublie.has(h))continue;
  const d=await rpc('sp_photo',{p_id:h});fini(u);if(!d||!PHOTO.test(d)){oublie.add(h);continue}
  const o=porteurs(MOI()).find(o=>o.id+'.photo'===k),c=lireC();if(!c||c.u!==u)return;if(c.attente[k]!==h)continue;
  if(o&&!o.photo){empreintes.set(d,h);o.photo=d;n++;garder(false);await file}delete c.attente[k];ecrireC(c)}
 if(n&&calme())redessiner()}
/* une action qui a besoin du réseau tout de suite : créer un lien, couper un accès… */
async function action(f,args){if(!moi){mot(navigator.onLine?'Reconnectez-vous d\'abord':'Il faut du réseau pour ça');return null}
 try{if(enCours)await enCours;if(!await synchro())throw new Error('synchro');const r=await rpc(f,args);const D=await rpc('sp_compte');recevoir(D);return r??true}catch(e){console.warn(f,e&&e.message||e);mot(navigator.onLine?'Ça n\'a pas marché, réessayez dans un instant':'Il faut du réseau pour ça');return null}}
/* tout ce qui est sur cet appareil appartient à un compte : on l'efface en le quittant */
function viderIci(){S=neuf();G=vide_();ecrireC(null);ecrireJ(CLEG,null);garder(false);empreintes.clear();oublie.clear();refusees.clear()}
async function entrer(u){const c=lireC();if(!c||c.u!==u.id){viderIci();ecrireC({u:u.id,base:null,attente:{},le:0})}
 ecrireC(Object.assign(lireC(),{mail:u.email||''}));moi=u;return synchro()}
async function demarrerCompte(){const q=new URLSearchParams(location.search),lien=/access_token=|error_description=/.test(location.hash)||q.has('token_hash');if(!lireC()&&!lien)return;
 try{const s=await client();if(q.has('token_hash'))await s.auth.verifyOtp({token_hash:q.get('token_hash'),type:q.get('type')||'email'});
  const{data}=await s.auth.getSession();if(lien)history.replaceState(null,'',location.pathname);
  if(data.session){await entrer(data.session.user);if(lien){ecrireJ(CLE_MAIL,null);ouvrirPro()}}else if(lien)mot('Ce lien n\'est plus valable, demandez un nouveau code');else if(lireC())mot('Vous êtes déconnecté','Me connecter',()=>{pile=[];page('pConnexion')},9000)}catch(e){}}
function erreurCompte(e){const c=e&&e.code||'';return c==='otp_expired'?'Ce code n\'est pas le bon, ou il a expiré':/rate_limit/.test(c)||e&&e.status===429?'Trop de demandes : attendez une minute, puis réessayez':c==='email_address_invalid'||c==='validation_failed'?'Cette adresse e-mail n\'est pas valide':c==='email_address_not_authorized'?'Les e-mails ne sont pas encore ouverts à cette adresse':navigator.onLine?'Ça n\'a pas marché, réessayez dans un instant':'Pas de réseau pour l\'instant'}
let vueC='';
/* la page de connexion : c'est l'accueil quand personne n'est connecté */
function connexion(){const c=lireC(),m=lireJ(CLE_MAIL),att=m&&Date.now()-m.t<36e5?m.mail:null,code=att&&vueC!=='mail';
 corps('pConnexion',`<div class="entree">${lueurM()}</div><div class="accueil"><p class="nomA">Sous le paillasson</p><h2>Tout savoir<br>sur la maison</h2><p>Le plan, les objets et les infos de votre logement, pour vos locataires et le ménage, dans leur langue.</p></div>`+(code?
  `<p class="intro" style="margin-top:20px">Un e-mail vient de partir vers <b style="overflow-wrap:anywhere">${esc(att)}</b>. Touchez le lien qu'il contient, ou recopiez le code s'il y en a un. Regardez aussi dans les indésirables.</p><label class="lab" for="fCode">Le code reçu</label><input class="champ codeC" id="fCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10"><p class="faute" id="faute" role="alert"></p><button class="plein j large" id="bValide">Me connecter</button><button class="plein l large" id="bAutre">Changer d'adresse ou renvoyer</button>`:
  `<label class="lab" for="fMail" style="margin-top:24px">Votre adresse e-mail</label><input class="champ" type="email" id="fMail" autocomplete="email" inputmode="email" placeholder="camille@exemple.fr" value="${esc(att||c&&c.mail||'')}"><p class="faute" id="faute" role="alert"></p><button class="plein j large" id="bMail">Recevoir l'e-mail de connexion</button><p class="note">Pas de mot de passe. Le compte est créé à la première connexion.</p>`)+
  `<p class="note" style="margin-top:22px">Vous êtes locataire ? Ouvrez le lien envoyé par le propriétaire.</p><p class="note"><a href="confidentialite.html" style="color:inherit">Confidentialité</a></p>`)}
/* les réglages */
function compte(){const c=lireC();$('compte').innerHTML=`<div class="bloc"><div class="lig"><span class="t"><b style="overflow-wrap:anywhere">${esc(moi&&moi.email||c&&c.mail||'')}</b><small id="etatC"></small></span></div>${installee()?'':ligneP('data-page="pInst"',ico('plus'),'Installer l\'appli','Sur votre écran d\'accueil')}${ligneP('data-p-tour',ico('loupe'),'Revoir les explications','En trois étapes')}</div>
 ${moi?'<button class="plein l large" id="bDeco">Me déconnecter</button><button class="plein l large r" id="bSuppr">Supprimer mon compte</button>':'<button class="plein j large" data-p-connexion>Me connecter</button>'}<p class="note" style="margin-top:20px">Ni publicité, ni suivi. <a href="confidentialite.html" style="color:inherit">Confidentialité</a></p><p class="note">Version ${VERSION}</p>`;etatCompte()}
function etatCompte(){const e=$('etatC'),c=lireC();if(!e)return;const n=Object.keys(c&&c.attente||{}).length;e.textContent=!moi?'Déconnecté : vos changements restent ici':enCours?'Synchronisation…':etatC==='reseau'?'Pas de réseau : vos changements partiront plus tard':etatC==='echec'?'La synchronisation n\'a pas marché, nouvel essai bientôt':n?`${n} photo${n>1?'s':''} à récupérer`:'Tout est enregistré'}
const attends=(b,x)=>{const e=$(b);if(e)e.disabled=x},faute=t=>{const f=$('faute');if(f)f.textContent=t;else if(t)mot(t)};
async function envoyerMail(){const mail=$('fMail').value.trim();if(!/^\S+@\S+\.\S+$/.test(mail)){faute('Vérifiez cette adresse');return $('fMail').focus()}faute('');attends('bMail',true);
 try{const{error}=await(await client()).auth.signInWithOtp({email:mail,options:{emailRedirectTo:location.origin+location.pathname}});if(error)throw error;ecrireJ(CLE_MAIL,{mail,t:Date.now()});vueC='';connexion();$('fCode').focus()}catch(e){attends('bMail',false);faute(erreurCompte(e))}}
async function validerCode(){const token=$('fCode').value.replace(/\D/g,''),m=lireJ(CLE_MAIL);if(token.length<6||!m)return $('fCode').focus();faute('');attends('bValide',true);
 try{const{data,error}=await(await client()).auth.verifyOtp({email:m.mail,token,type:'email'});if(error)throw error;flou();const ok=await entrer(data.user||data.session.user);ecrireJ(CLE_MAIL,null);ouvrirPro();if(!ok)mot('Connecté, la synchronisation suivra')}
 catch(e){attends('bValide',false);faute(erreurCompte(e))}}
async function deconnecter(sur){if(!sur){attends('bDeco',true);const ok=await synchro();attends('bDeco',false);if(!ok)return mot('Vos derniers changements ne sont pas encore partis','Me déconnecter quand même',()=>deconnecter(true),9000)}
 try{await sb.auth.signOut({scope:'local'})}catch(e){}moi=null;clearTimeout(minuterie);viderIci();ouvrirPro();mot('Vous êtes déconnecté')}
function confirmerSuppr(){$('compte').innerHTML=`<p class="intro"><b>Supprimer votre compte ?</b></p><p class="intro">Vos logements, vos objets, vos photos et tous les liens envoyés seront effacés. C'est définitif.</p><button class="plein j large" id="bGarde">Garder mon compte</button><button class="plein l large r" id="bSuppr2">Supprimer définitivement</button>`}
async function supprimerCompte(){attends('bSuppr2',true);try{if(enCours)await enCours;clearTimeout(minuterie);await rpc('sp_supprimer_compte');try{await sb.auth.signOut({scope:'local'})}catch(e){}moi=null;viderIci();ouvrirPro();mot('Compte supprimé')}catch(e){attends('bSuppr2',false);mot(erreurCompte(e))}}
/* une autre fenêtre de l'appli a changé quelque chose : on reprend sa version */
async function recharger(){let n=null;try{n=lire(JSON.parse(localStorage.getItem(CLE)))}catch(e){}if(!n)return;S=n;G=lireJ(CLEG)||G;for(const o of porteurs(S))if(o.photo===1)o.photo=enBase.get(o.id+'.photo')||1;
 if(calme())redessiner()}
