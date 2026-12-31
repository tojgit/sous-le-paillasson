/* L'image de l'appli : la lumière d'une fenêtre sur un mur. Elle suit l'heure, et sert de portrait à un logement
   tant que son propriétaire n'a pas mis la photo de sa maison. Aucun nom d'appli ici : le dessin va avec n'importe lequel. */
/* mur, mur éclairé, lumière, meuble, meuble dans l'ombre */
const HEURES={matin:['#cf9d86','#dfb29b','#fdeccb','#99604c','#78463a'],jour:['#c98a63','#d79a72','#f7dcae','#8b4f38','#6d3b2c'],soir:['#7b3f3c','#94504a','#f0a873','#4d2530','#371a26'],nuit:['#35233a','#443049','#93a7d0','#231528','#180d1c']};
const heureL=()=>{const h=new Date().getHours();return h<6||h>=21?'nuit':h<10?'matin':h<17?'jour':'soir'};
/* chaque logement a sa nature morte, toujours la même */
const poseDe=id=>[...String(id||'')].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%3;
let nLum=0;
function lueurM(pose=0,h=heureL()){const c=HEURES[h],n=++nLum,f=(x,y,r,s,k)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0q14-16 38-8-12 18-38 8z" fill="${k}"/>`;
 const objets=[
 /* un vase et ses branches */
 `<path d="M71 164c-4-40 6-70 22-92M72 160c-6-34-18-52-36-62M73 150c2-24 0-60-8-84" fill="none" stroke="${c[4]}" stroke-width="2"/>${[[93,72,-60],[90,92,10],[36,98,200],[50,112,240],[65,66,-110],[70,96,170]].map(x=>f(...x,.8,c[4])).join('')}<path d="M66 246c-22-8-26-42-8-58 7-7 5-16 3-24h22c-2 8-4 17 3 24 18 16 14 50-8 58z" fill="#f3e4d6"/><path d="M83 164c-2 8-4 17 3 24 18 16 14 50-8 58h-8c20-14 20-42 8-60-5-8-4-16-3-22z" fill="${c[2]}" opacity=".55"/><path d="M128 246q-2-16 30-16t30 16z" fill="${c[3]}"/><path d="M124 226h68q-4 18-34 18t-34-18z" fill="#e9d3c0"/>`,
 /* une lampe et trois livres */
 `${h==='soir'||h==='nuit'?`<ellipse cx="80" cy="176" rx="104" ry="92" fill="#ffcf8a" opacity=".16"/><ellipse cx="80" cy="182" rx="66" ry="62" fill="#ffcf8a" opacity=".18"/>`:''}<path d="M77 176h6v62h-6z" fill="${c[4]}"/><path d="M58 246q0-9 22-9t22 9z" fill="${c[4]}"/><path d="M58 118h44l18 62H40z" fill="${h==='soir'||h==='nuit'?'#ffdba3':'#f3e4d6'}"/><path d="M88 118h14l18 62H96z" fill="${c[2]}" opacity=".5"/><path d="M132 236h74v10h-74z" fill="#f3e4d6"/><path d="M138 226h62v10h-62z" fill="${c[3]}"/><path d="M134 217h58v9h-58z" fill="#e2bfa6"/><path d="M132 236h8v10h-8zM134 217h7v9h-7z" fill="${c[4]}" opacity=".5"/>`,
 /* une plante, une cafetière et une tasse */
 `<path d="M62 206c-4-30-18-50-34-60M64 206c0-40 4-66 16-92M66 206c6-24 18-40 36-48" fill="none" stroke="${c[4]}" stroke-width="2"/>${[[28,146,190],[40,160,215],[46,170,-70],[80,114,-80],[74,140,-20],[70,150,200],[102,158,-20],[88,168,-75],[66,176,175]].map(x=>f(...x,1,c[4])).join('')}<path d="M40 204h48l-6 42H46z" fill="#f3e4d6"/><path d="M72 204h16l-6 42H68z" fill="${c[2]}" opacity=".55"/><path d="M36 200h56v8H36z" fill="#e2bfa6"/><path d="M128 246l5-34h26l5 34zM135 210l3-10h16l3 10z" fill="${c[3]}"/><path d="M133 212l-10-6v6l9 8zM160 214h12v18h-10" fill="none" stroke="${c[3]}" stroke-width="4"/><path d="M182 230h22v6q0 10-11 10t-11-10z" fill="#f3e4d6"/><path d="M204 233h5v7h-7" fill="none" stroke="#f3e4d6" stroke-width="2.500"/>`][pose];
 return`<svg class="lumiere" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="lm${n}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></linearGradient><clipPath id="lf${n}"><path d="M150 12l78 26v88l-78-26zM236 41l78 26v88l-78-26zM150 110l78 26v80l-78-26zM236 139l78 26v80l-78-26z"/></clipPath></defs><path d="M-400-300h1200v700H-400z" fill="url(#lm${n})"/><g clip-path="url(#lf${n})"><path d="M100-20h250v300H100z" fill="${c[2]}" ${h==='nuit'?'opacity=".5"':''}/><g opacity=".85"><path d="M330 10q-70 30-120 110" fill="none" stroke="${c[0]}" stroke-width="4"/>${[[300,28,20],[272,44,-30],[262,72,30],[236,76,-20],[226,108,40],[208,112,-10],[312,60,60],[284,84,70],[246,122,70]].map(x=>f(...x,1,c[0])).join('')}</g></g><path d="M-400 252h1200v90H-400z" fill="${c[4]}"/><path d="M-400 246h1200v9H-400z" fill="${c[3]}"/>${objets}</svg>`}
/* le portrait d'un logement : sa photo, sinon la lumière du moment */
const aPhoto=m=>!!(m&&m.photo&&m.photo!==1),portrait=m=>aPhoto(m)?`<img class="maisonP" src="${esc(m.photo)}" alt="">`:lueurM(poseDe(m&&m.id));
const portraitDe=id=>portrait(S.maisons.find(m=>m.id===id)||{id});
/* le grand portrait en haut d'une page, avec son nom */
const affichage=(id,plus='')=>`<div class="portrait">${portraitDe(id)}<h2>${esc(nomM(id))}</h2>${plus}</div>`;
const initiale=(n,r)=>`<span class="ini ${r}" aria-hidden="true">${esc([...String(n||'?').trim()][0]||'?').toUpperCase()}</span>`;
