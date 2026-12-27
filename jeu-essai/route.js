/* La route jusqu'au village : les vraies rues pis la rivière (© les contributeurs d'OpenStreetMap),
   avec des maisons inventées. Bâtie seulement quand on y va. 1 unité = 1 mètre. */
import {rueMat,neigeMat,rubans,bancDeNeige,plaques} from './sol.js?v=2612270828';
import {pylones} from './pylone.js?v=2612270828';
import * as THREE from 'three';
import {signaler} from './signalisation.js?v=2612270828';
import {village,chargerLoin} from './village.js?v=2612270828';
import {coniferes} from './conifere.js?v=2612270828';
import {sentier} from './sentier.js?v=2612270828';
import {patinoire} from './patinoire.js?v=2612270828';
import {carteDonnees} from './donnees.js?v=2612270828';
import {REL,brancher,charger as chargerRelief,finirRelief,aplanir,hauteur,suivre,dy,trou} from './relief.js?v=2612270828';
import {cyclable} from './cyclable.js?v=2612270828';
import {egouts} from './egouts.js?v=2612270828';
import {fleurir} from './fleurs.js?v=2612270828';
import {COURS,dansCour,preparerCours,batirCours} from './scrap.js?v=2612270828';
import {epaves} from './epaves.js?v=2612270828';
import {batirTerre,bosse} from './solcour.js?v=2612270828';
import {vieCour} from './cour_vie.js?v=2612270828';
import {ranger as rangerPonts,batirPonts} from './ponts.js?v=2612270828';
import {ranger as rangerParcs,batirParcs} from './parcs.js?v=2612270828';
import {ruisA,surPont,preparerRuisseaux} from './ruisseaux.js?v=2612270828';
import {terrain,PAVE,tracerRues,lireNature,eauA,tondu,bois,boisPixel,nature,SAISON,uTerrain} from './terrain.js?v=2612270828';
import {menes} from './menes.js?v=2612270828';
import {tripes} from './tripes.js?v=2612270828';
import {lieux,preparerLieux} from './lieux.js?v=2612270828';
import {coinsDuVillage} from './coins.js?v=2612270828';
import {chantier,maison,remise,eglise,ecole,preparerMaisons,uM} from './maisons.js?v=2612270828';
import {chargerArbres} from './arbres.js?v=2612270828';
import {herbe,brins} from './herbe.js?v=2612270828';
import {berges} from './berge.js?v=2612270828';
import {lointain} from './loin.js?v=2612270828';
brancher();

export const RX=7000; /* dans le jeu : x = x de la carte + RX */
export const surRoute=x=>x>3000&&x<11400;/* après, c’est le chemin des poteaux */
const BOITE={x1:-3950,x2:3950,z1:-12650,z2:4560};
const J=[-153.4,-122.6]; /* le coin de la p’tite rue pis de l’avenue */
const DIR=(()=>{const x=87.5,z=-82.6,l=Math.hypot(x,z);return[x/l,z/l]})();
export const DEPART={x:RX+J[0]+DIR[0]*18+1.6,z:J[1]+DIR[1]*18+1.7,cap:Math.atan2(DIR[0],DIR[1])};

let graine=97;const rnd=()=>(graine=(graine*16807)%2147483647)/2147483647,H=(a,b)=>a+rnd()*(b-a),au=L=>L[rnd()*L.length|0];
const demi=g=>g==='secondary'||g==='tertiary'?4.6:g==='service'?2.3:3.4;

/* grille pour trouver vite ce qui est proche */
function grille(c=30){const M=new Map(),cle=(i,j)=>i*100003+j;
 return{mettre(x1,z1,x2,z2,o){for(let i=Math.floor(Math.min(x1,x2)/c);i<=Math.floor(Math.max(x1,x2)/c);i++)for(let j=Math.floor(Math.min(z1,z2)/c);j<=Math.floor(Math.max(z1,z2)/c);j++){const k=cle(i,j);(M.get(k)||M.set(k,[]).get(k)).push(o)}},
  pres(x,z,r=c){const R=Math.ceil(r/c),I=Math.floor(x/c),J_=Math.floor(z/c),L=[];for(let i=I-R;i<=I+R;i++)for(let j=J_-R;j<=J_+R;j++){const t=M.get(cle(i,j));if(t)L.push(...t)}return L}}}
function surSeg(x,z,s){const dx=s.bx-s.ax,dz=s.bz-s.az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.ax)*dx+(z-s.az)*dz)/l2)),px=s.ax+dx*t,pz=s.az+dz*t;return{d:Math.hypot(x-px,z-pz),x:px,z:pz}}

export function route(k){
 const {scene,epinettes,dire}=k;
 const groupe=new THREE.Group();groupe.position.x=RX;groupe.updateMatrix();groupe.matrixAutoUpdate=false;groupe.updateMatrixWorld(true);groupe.add=(...L)=>{THREE.Group.prototype.add.apply(groupe,L);for(const o of L)o.updateWorldMatrix(false,true);return groupe};groupe.visible=false;scene.add(groupe);
 let vil=null,sig=null,sen=null,pat=null,portes=[],voiesD=null,pret=null,fini=false,EP=null,CV=null,surPiste_=()=>false,horsRue=()=>false,aPied=()=>false,mouille_=(x,z)=>eauA(x,z)<.2&&!surPont(x,z),dansZone_=()=>false,surRoc_=()=>false,vuX=1e9,vuZ=1e9;
 const bosquets=[],lots=[],rues=grille(30),maisons=grille(30),entrees=grille(12),troncs=grille(12),pistes=grille(12),coins=[],TC=200,parCase=new Map(),noels=[];let MEN=null,TRI=null,LIE=null,COI=null,sol_=null,loin_=null,cuireCoin=null,feu3D=null,poser=null,file=[],chantierOuvert=null,herbe_=null,brins_=null;
 const coin=(x,z)=>{const i=Math.floor(x/TC),j=Math.floor(z/TC),key=i+','+j;let c=parCase.get(key);
  if(!c){c={i,j,x:(i+.5)*TC,z:(j+.5)*TC,sol:rubans(),g:new THREE.Group(),tas:new Map(),inst:new Map(),sapins:[],lots:[],voies:new Set(),etat:0,moitie:[]};c.g.visible=false;parCase.set(key,c);coins.push(c);groupe.add(c.g)}return c};

 /* la rue la plus proche : { d : distance au bord (négatif = dessus), s : le bout de rue, x, z } */
 function proche(x,z,r=30,sauf=null){let m=null;for(const s of rues.pres(x,z,r)){if(s.id===sauf)continue;const p=surSeg(x,z,s),d=p.d-s.hw;if(!m||d<m.d)m={d,s,x:p.x,z:p.z}}return m}

 async function lire(){
  const D=await carteDonnees();await Promise.all([chargerRelief('q/relief.png',D.relief,RX),lireNature(D),preparerMaisons(),chargerLoin()]);preparerLieux(D);preparerRuisseaux(D,RX);
  /* jusqu’où va la carte au sud */BOITE.z2=D.bord||4560;
  const arb=new Uint8Array(await fetch('q/arbres.bin').then(r=>r.arrayBuffer())),GX=42,GZ=D.arbres?.[1]||88,nb=new Uint16Array(arb.buffer.slice(0,GX*GZ*2)),deb=new Uint32Array(GX*GZ);{let o=GX*GZ*2;for(let i=0;i<deb.length;i++){deb[i]=o;o+=nb[i]*3}}
  const inb=([x,z])=>x>BOITE.x1&&x<BOITE.x2&&z>BOITE.z1&&z<BOITE.z2,mouille=(x,z)=>eauA(x,z)<.2||ruisA(x,z)<.5;

  /* ---------- les matières ---------- */
  const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
  const mats={jaune:M('#c99a2e',{roughness:.7}),blanc:M('#f4f7fb'),grande:rueMat('grande'),petite:rueMat('petite'),allee:rueMat('entree'),piste:rueMat('piste'),camion:(()=>{const m=rueMat('piste');m.color.setRGB(2.3,2.05,1.72);return m})(),cour:rueMat('cour'),banc:neigeMat({force:.9})};

  /* ---------- les rues : on les découpe en petits bouts ---------- */
  const voies=[];voiesD=voies;let id=0;
  const couper=(p,pas)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],[bx,bz]=p[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/pas));for(let j=1;j<=n;j++)o.push([ax+(bx-ax)*j/n,az+(bz-az)*j/n])}return o};
  for(const r of D.rues){if(r.p.length<2)continue;const v={n:r.n||'',g:r.g,hw:demi(r.g),p:couper(r.p,4),id:id++};let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,z]of v.p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}v.bb=[a,b,c,d];voies.push(v)}
  /* les bouts d’une même rue se cousent : même sens, même coupe au joint, pis les traces de pneus continuent sans marche */
  {const B=new Map(),cl=(v,e)=>{const q=v.p[e?v.p.length-1:0];return Math.round(q[0]*5)+','+Math.round(q[1]*5)+'|'+v.n+'|'+v.g};for(const v of voies)if(v.n)for(const e of[0,1]){const k=cl(v,e);(B.get(k)||B.set(k,[]).get(k)).push(v)}
   /* l’autre rue au bout e de v, pis par quel bout elle y touche */const autre=(v,e)=>{const k=cl(v,e),L=B.get(k);if(!L||L.length!==2)return null;const w=L[0]===v?L[1]:L[0];return w===v?null:[w,cl(w,0)===k?0:1]},long=v=>{let l=0;for(let i=1;i<v.p.length;i++)l+=Math.hypot(v.p[i][0]-v.p[i-1][0],v.p[i][1]-v.p[i-1][1]);return l},vu=new Set();
   for(const v0 of voies){if(!v0.n||vu.has(v0))continue;let v=v0,e=0;for(let n=0,o;n<400&&(o=autre(v,e))&&o[0]!==v0;n++){v=o[0];e=1-o[1]}
    let lg=(v.id*3.7)%5,av=null;for(let n=0;n<400&&!vu.has(v);n++){vu.add(v);const o=autre(v,1-e);if(e)v.p.reverse();v.lg0=lg;lg+=long(v);if(av){v.pav=av.p[av.p.length-2];av.pap=v.p[1]}av=v;if(!o)break;[v,e]=o}}}
  for(const v of voies)for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],s={ax,az,bx,bz,hw:v.hw,id:v.id,n:v.n};rues.mettre(ax,az,bx,bz,s);coin((ax+bx)/2,(az+bz)/2).voies.add(v)}
  /* les croisements : où trois bouts de rue se rencontrent, l’asphalte est usée partout, plus de lignes ni de traces */
  {const N=new Map();for(const v of voies)for(let i=0;i<v.p.length;i++){const k=Math.round(v.p[i][0]*5)+','+Math.round(v.p[i][1]*5),q=N.get(k)||N.set(k,{x:v.p[i][0],z:v.p[i][1],n:0,g:0,hw:0,s:0}).get(k);q.n+=i>0&&i<v.p.length-1?2:1;if(v.g!=='service')q.g++;else q.s++;q.hw=Math.max(q.hw,v.g==='service'&&q.g?0:v.hw);{const o=v.p[i===0?1:i-1],l=Math.hypot(o[0]-q.x,o[1]-q.z)||1;(q.d||(q.d=[])).push([(o[0]-q.x)/l,(o[1]-q.z)/l,v.id])}}
   for(const q of N.values()){const coude=q.n===2&&q.d.length===2&&q.d[0][2]!==q.d[1][2]&&q.d[0][0]*q.d[1][0]+q.d[0][1]*q.d[1][1]>-.93;if(q.n>2||coude){const c=coin(q.x,q.z);(c.croix||(c.croix=[])).push([q.x,q.z,q.hw+(q.g>1?.9:-.4),q.hw+(q.g>1?3.6:1.5)])}}
   for(const[x,z]of D.ronds||[]){const p=proche(x,z,12);if(!p||p.d>2)continue;const c=coin(x,z);(c.croix||(c.croix=[])).push([x,z,7.2,8.6]);for(let i=0;i<10;i++){const a=i*.6283;entrees.mettre(x+Math.sin(a)*4,z+Math.cos(a)*4,x+Math.sin(a)*4,z+Math.cos(a)*4,{x:x+Math.sin(a)*4,z:z+Math.cos(a)*4})}}}
  /* les vrais stationnements */for(const q of D.places)if(q.s==='stationnement'&&q.p.length>2&&q.p.every(inb)){let x=0,z=0;for(const a of q.p){x+=a[0]/q.p.length;z+=a[1]/q.p.length}const c=coin(x,z);(c.parcs||(c.parcs=[])).push(q.p)}
  /* les chemins de bois pis les sentiers */
  const chemins=[];for(const r of D.sentiers){if(r.p.length<2||r.p.some(q=>!inb(q)))continue;const w=r.w||(r.g==='track'?1.5:r.g==='ski'?1.3:.62),p=couper(r.p,r.w?1.2:3.2);chemins.push({p,w,n:r.n,g:r.g});for(let i=1;i<p.length;i++){const s={ax:p[i-1][0],az:p[i-1][1],bx:p[i][0],bz:p[i][1],w,n:r.n};pistes.mettre(s.ax,s.az,s.bx,s.bz,s)}}
  for(const h of chemins)for(let i=1;i<h.p.length;i++){const c=coin((h.p[i][0]+h.p[i-1][0])/2,(h.p[i][1]+h.p[i-1][1])/2);(c.chemins||(c.chemins=new Map())).set(h,1)}

  /* ---------- les commerces et les édifices, à leur vraie place ---------- */
  const libreLot=(x,z,r)=>!maisons.pres(x,z,40).some(l=>Math.hypot(x-l.x,z-l.z)<r+l.r);
  const garder=l=>{l.r=Math.hypot(l.w,l.d)/2;lots.push(l);maisons.mettre(l.x-l.r*.7,l.z-l.r*.7,l.x+l.r*.7,l.z+l.r*.7,l);coin(l.x,l.z).lots.push(l)};
  const tourner=(x,z,a,w,d)=>{const p=proche(x,z,90),vx=p?p.x-x:0,vz=p?p.z-z:1;let m=null;for(let i=0;i<4;i++){const t=a+i*Math.PI/2,s=Math.sin(t)*vx+Math.cos(t)*vz;if(!m||s>m.s)m={s,t,w:i%2?d:w,d:i%2?w:d}}return m};
  const zones=[],zg=grille(60),dansZone=(x,z,m=0)=>zg.pres(x,z,30).some(q=>{const s=Math.sin(q.t),c=Math.cos(q.t),dx=x-q.x,dz=z-q.z;return Math.abs(dx*c-dz*s)<q.w/2+m&&Math.abs(dx*s+dz*c)<q.d/2+m});
  dansZone_=dansZone;const zoner=l=>{const s=Math.sin(l.t),c=Math.cos(l.t),av=l.prof+2.3,e=av/2,q={x:l.x+s*e,z:l.z+c*e,t:l.t,w:l.w+l.large,d:l.d+av+.6};zones.push(q);const r=Math.hypot(q.w,q.d)/2;zg.mettre(q.x-r,q.z-r,q.x+r,q.z+r,q)};
  /* la profondeur entre la façade pis la rue */const devant=l=>{const s=Math.sin(l.t),c=Math.cos(l.t);let e=0;for(;e<24;e+=.4){const p=proche(l.x+s*(l.d/2+e),l.z+c*(l.d/2+e),30);if(p&&p.d<.2)break}return e};
  const rectDe=p=>{let L=0,a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],dx=q[0]-p[i][0],dz=q[1]-p[i][1],l=Math.hypot(dx,dz);if(l>L){L=l;a=Math.atan2(-dz,dx)}}const c=Math.cos(a),s=Math.sin(a);let u1=1e9,u2=-1e9,v1=1e9,v2=-1e9;for(const [x,z] of p){const u=x*c-z*s,v=x*s+z*c;u1=Math.min(u1,u);u2=Math.max(u2,u);v1=Math.min(v1,v);v2=Math.max(v2,v)}const um=(u1+u2)/2,vm=(v1+v2)/2,x=um*c+vm*s,z=-um*s+vm*c;return{x,z,...tourner(x,z,a,u2-u1,v2-v1)}};
  const LARGE={concession:26,caserne:8,epicerie:6,station:8,garage:5,place:4,casse:9},VEUT={epicerie:17,station:14,garage:11,place:13,salon:9,moto:7,quincaillerie:7,resto:6,casse:7,poste:6,golf:9,centre:9,residence:7,garderie:7,municipal:9};
  /* La Fringale, sur le boulevard Raymond : poste à gaz, dépanneur, épicerie pis boucherie */for(const b of D.lieux)if(b.s==='gros'&&b.p&&Math.hypot(b.p[0][0]+507.5,b.p[0][1]-2698.3)<3){b.s='station';b.y='domaine'}else if(b.y==='station'){/* la concession de chars, pis le garage juste en face */b.s=b.y='concession'}
  D.lieux=D.lieux.filter(b=>!(b.s==='gros'&&b.p&&dansCour(b.p[0][0],b.p[0][1],6)));if(!D.lieux.some(b=>b.y==='mecano')){const s=Math.sin(157*Math.PI/180),c=Math.cos(157*Math.PI/180);D.lieux.push({s:'gros',y:'mecano',p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[-422.2+a*6.3*c+b*12.1*s,2508.5-a*6.3*s+b*12.1*c])})}
  for(const b of D.lieux){let o;/* au 247, face à l’avenue */if(b.y==='coin')o={x:208,z:-634,w:17,d:11,t:Math.PI/2};else if(b.s==='casse')o={x:207.5,z:-702.6,w:23.6,d:11.6,t:Math.PI/2};else if(b.p)o=rectDe(b.p);else{const[x,z]=b.c,p=proche(x,z,90),t=p?Math.atan2(p.x-x,p.z-z):0;o={x,z,w:15,d:10,t}}
   const l={x:o.x,z:o.z,w:o.w,d:o.d,t:o.t,sorte:b.s,style:b.y||b.s};if(b.s==='eglise'||b.s==='ecole'){garder(l);l.niv=hauteur(l.x,l.z);l.prof=6;l.large=2;zoner(l);l.plat=1;continue}
   if(b.s==='gros'&&!b.y)l.style=l.w*l.d>900?'gros':'atelier';l.vrai=1;l.large=LARGE[b.s]||4;/* on recule la façade quand la bâtisse colle à la rue */const e=devant(l),veut=VEUT[b.s]||0;if(b.s==='caserne'){const g=Math.max(0,15-e);l.x-=Math.sin(l.t)*g;l.z-=Math.cos(l.t)*g}else if(e<veut&&l.d>11){const g=Math.min(veut-e,l.d-(b.s==='epicerie'?28:9));if(g>0){l.x-=Math.sin(l.t)*g/2;l.z-=Math.cos(l.t)*g/2;l.d-=g}}else if(e<veut&&!b.p&&b.y!=='coin'){const g=veut-e;l.x-=Math.sin(l.t)*g;l.z-=Math.cos(l.t)*g}
   l.prof=Math.max(1.2,Math.min(b.s==='station'?15:14,devant(l)-2.3));if(b.s==='epicerie')l.w=Math.min(l.w,46);
   /* la place commerciale : de gauche à droite la clinique-pharmacie, les sous-marins, le vétérinaire, pis le dentiste au coin */
   if(b.s==='place'){const P=[['pharmacie',.40],['sousmarin',.21],['veterinaire',.20],['dentiste',.19]];let u=-l.w/2;const c=Math.cos(l.t),s=Math.sin(l.t);for(const[n,k]of P){const w=l.w*k,m=u+w/2;u+=w;/* le dentiste, au bout à droite, avance : ça fait le coin en L */const av=n==='dentiste'?Math.min(5.5,Math.max(0,l.prof-7)):0;garder({x:l.x+m*c+s*av/2,z:l.z-m*s+c*av/2,w:w-.05,d:l.d+av,t:l.t,sorte:n,style:n,vrai:1,large:0,prof:l.prof-av,plat:1,niv:0,mere:l})}l.niv=hauteur(l.x+Math.sin(l.t)*(l.d/2+l.prof),l.z+Math.cos(l.t)*(l.d/2+l.prof));zoner(l);aplanir(l,l.prof+2.3);for(const q of lots.slice(-4))q.niv=l.niv;continue}
   garder(l);zoner(l);l.niv=hauteur(l.x+Math.sin(l.t)*(l.d/2+l.prof*.8),l.z+Math.cos(l.t)*(l.d/2+l.prof*.8));l.plat=1}
  for(const l of lots)if(l.plat&&!l.mere)aplanir(l,(l.prof||4)+2.3);
  for(const q of COURS){const b0=q.bat[0],niv=hauteur(b0.x+Math.sin(b0.t)*b0.d/2,b0.z+Math.cos(b0.t)*b0.d/2);for(const b of q.plats||[]){b.niv=b.mur?niv:hauteur(b.x,b.z);b.prof=1;aplanir(b,1.5)}for(const b of q.bat.slice().reverse()){b.prof=6;b.niv=niv;aplanir(b,8.3)}}
  finirRelief();for(const l of lots)l.niv=hauteur(l.x,l.z);

  /* ---------- les maisons : vraie place, vraie grandeur, vraie hauteur, vraie année ---------- */
  for(const q of D.maisons){if(dansCour(q[0]/10,q[1]/10)||COURS.some(c=>c.bat.some(b=>Math.hypot(b.x-q[0]/10,b.z-q[1]/10)<11)))continue;const l={x:q[0]/10,z:q[1]/10,w:q[2]/10,d:q[3]/10,t:q[4]*Math.PI/180,k:q[5],hp:q[6]/10,an:q[7],genre:q[8],et:q[9],lien:q[10],rgb:q[11],sorte:q[5]===2?'maison':'remise',neuve:1};if(dansZone(l.x,l.z,1)||lots.some(o=>o.vrai&&Math.abs(o.x-l.x)<60&&Math.abs(o.z-l.z)<60&&Math.hypot(o.x-l.x,o.z-l.z)<o.r*.72))continue;garder(l)}
  const voisinage_=l=>maisons.pres(l.x,l.z,60).filter(o=>o!==l&&o.sorte==='maison'&&Math.hypot(o.x-l.x,o.z-l.z)<70).length;
  for(const l of lots){if(!l.neuve)continue;const s=Math.sin(l.t),c=Math.cos(l.t),f=l.d/2,h=(u,v)=>hauteur(l.x+u*c+v*s,l.z-u*s+v*c),hs=[h(-l.w/2,f),h(l.w/2,f),h(-l.w/2,-f),h(l.w/2,-f)];l.niv=Math.max(h(0,f+1),(Math.max(...hs)+Math.min(...hs))/2)-.05;
   if(l.sorte==='maison'){l.chalet=l.an<2005&&voisinage_(l)<2&&(l.x*7+l.z*3|0)%3!==0;l.cg=(Math.floor(l.x*13+l.z*7)&1)?1:-1;l.tole=l.an<1970&&(Math.floor(l.x*5-l.z*3)&7)===0;
    /* l’entrée de cour, du bord de la maison à la rue */const pr=proche(l.x,l.z,60);if(pr&&pr.d<48){const ox=l.cg*(l.lien>=2?l.w*.30:Math.min(l.w/2+2.1,l.w*.5+1.2)),dans=l.lien>=2||l.w>12;const ux=dans?l.cg*(l.w/2-2.2):ox,vz=dans?f+.3:f*.35,x0=l.x+ux*c+vz*s,z0=l.z-ux*s+vz*c,p2=proche(x0,z0,60);if(p2){const L=Math.hypot(p2.x-x0,p2.z-z0),n=Math.ceil(L/2.4);for(let i=0;i<n;i++){const x=x0+(p2.x-x0)*(i+.5)/n,z=z0+(p2.z-z0)*(i+.5)/n;entrees.mettre(x,z,x,z,{x,z})}l.ent={x:x0,z:z0,a:Math.atan2(p2.x-x0,p2.z-z0),L,ox:ux,hw:p2.s.hw}}}}}

  vil=village({groupe,scene,X:RX,vrai:(n,q)=>k.vrai?.(n,q),coin,lots,proche,maisons,entrees,mouille,voies,rnd,H,au,grille,petit:!!k.petit,places:D.places,noels,niveau:k.niveau});vil.reserver();{const P=vil.places.patin;if(P){aplanir({x:P.x,z:P.z,t:P.t,w:34,d:22,niv:hauteur(P.x,P.z)},0,3);REL.tex.needsUpdate=true}}
  sen=sentier({groupe,scene,RX,petit:!!k.petit,voies,grille,mouille,entrees,maisons,proche,dire,gagner:n=>k.gagner?.(n),boire:q=>k.boire?.(q),arbreLoin:()=>{}});if(!sen.tracer())sen=null;
  const CY=cyclable({voies,proche,coin,pistes,grille,entrees,maisons,dansZone});surRoc_=CY.roc;surPiste_=(x,z)=>surPiste(x,z,.2);
  tracerRues(D.rues);loin_=lointain({D,lots,coins,TC,petit:!!k.petit});groupe.add(loin_.groupe);
  sol_=terrain({petit:!!k.petit,groupe,X:RX,rendu:k.rendu?.(),scene,eaux:D});

  const im={},q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3(),Mx=new THREE.Matrix4();
  /* le gazon pis le foin, partout où y a pas de rue, d’eau, de bâtisse ni de stationnement */const parcsT=[];for(const c of coins)for(const p of c.parcs||[])parcsT.push(p);const auParc=(x,z)=>dansCour(x,z,3)||parcsT.some(P=>{if(P.b===undefined){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of P){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}P.b=[a,b,c,d]}if(x<P.b[0]||x>P.b[1]||z<P.b[2]||z>P.b[3])return false;let d=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])d=!d;return d});
  MEN=menes({groupe,petit:!!k.petit});brins_=brins({groupe,petit:!!k.petit});herbe_=herbe({groupe,petit:!!k.petit,permis:(x,z,t)=>{const m=t<4?.55:.85,p=proche(x,z,12);if(p&&p.d<(SAISON.value?m-.35:1.9))return false;if(dansZone(x,z,.4)||mouille(x,z)||auParc(x,z)||surPiste(x,z,.25)||surRoc_(x,z,.4))return false;if(entrees.pres(x,z,4).some(e=>Math.hypot(e.x-x,e.z-z)<1.9+(t<4?.3:.6)))return false;return!maisons.pres(x,z,26).some(l=>{if(l.libre)return l.dans?l.dans(x,z):Math.hypot(x-l.x,z-l.z)<l.r;const s=Math.sin(l.t),c=Math.cos(l.t),dx=x-l.x,dz=z-l.z;return Math.abs(dx*c-dz*s)<l.w/2+(t<4?.5:.35)&&Math.abs(dx*s+dz*c)<l.d/2+(t<4?.5:.35)+(l.perron||0)})}});
  const AR=await chargerArbres(SAISON.value,!!k.petit),CO=coniferes(AR);im.poteau=[new THREE.CylinderGeometry(.5,.62,1,8).translate(0,.5,0),M('#6a5544')];
  /* ---------- le pavé, les traces pis les bancs de neige (une rue à la fois, quand t’approches) ---------- */
  const tri=(c,nom,a,b,d)=>{(c.tas.get(nom)||c.tas.set(nom,[]).get(nom)).push(...a,...b,...d)};
  const carre=(c,nom,a,b,cc,dd)=>{tri(c,nom,a,b,cc);tri(c,nom,a,cc,dd)};
  /* les vrais ponts sur la rivière : là où le terrain est creusé sous la rue */
  function grandPont(v,p,N){const n=p.length,cr=p.map(q=>trou(q[0],q[1])),bord=(i,s)=>trou(p[i][0]+N[i][0]*s*(v.hw+.5),p[i][1]+N[i][1]*s*(v.hw+.5));if(!cr.some(c=>c>.3))return;let der=-1e9,lg=0;
   for(let i=1;i<n;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);lg+=l;const g=[1,-1].map(s=>Math.max(bord(i-1,s),bord(i,s))),m=Math.max(cr[i-1],cr[i],...g);if(m<.3||l<.05)continue;const x=(p[i][0]+p[i-1][0])/2,z=(p[i][1]+p[i-1][1])/2;if((D.ponts||[]).some(o=>o[0]==='r'&&Math.hypot(o[1]-x,o[2]-z)<o[5]+9))continue;/* une autre rue passe là : pas de mur en travers */const t=Math.atan2(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),pilier=m>2.4&&lg-der>15;if(pilier)der=lg;const cote=[1,-1].map(s=>{const X=x+N[i][0]*s*(v.hw+.9),Z=z+N[i][1]*s*(v.hw+.9),a=proche(X,Z,20,v.id);if(a&&a.d<.8)return 0;return CY.sur(x+N[i][0]*s*(v.hw+3.1),z+N[i][1]*s*(v.hw+3.1),.6)?4.75:.32}),c=coin(x,z),sens=N[i][0]*Math.cos(t)-N[i][1]*Math.sin(t)>0?1:-1;
    (c.jeux||(c.jeux=[])).push({x,z,t,f:A=>{const L=l+.10,h=v.hw;for(const q of[0,1]){if(!cote[q])continue;const s=(q?-1:1)*sens,e=s*(h+cote[q]),b=g[q];if(b<.22)continue;A.b('beton',0,.40,.98,L,e,-.34,0).b('beton',0,.52,.12,L,e,.21,0);/* le garde-fou */for(const[y,w]of[[.94,.05],[.82,.085],[.70,.05]])A.b('galva',0,w,.10,L,e-s*(.05+w/2),y,0);for(let k=0,K=Math.max(1,Math.round(l/2));k<K;k++)A.b('galva',0,.10,.86,.14,e,.62,-l/2+(k+.5)*l/K);
      /* le mur de soutènement, tant que le sol est proche */if(b<2.6)A.b('beton',0,.36,b+1.3,L,e-s*.04,-.7-(b+1.3)/2+.3,0);else A.b('plast','#4d4238',.26,.82,L,e-s*.75,-.98,0).b('plast','#4d4238',.46,.05,L,e-s*.75,-1.40,0)}
     if(m>2.2)A.b('beton',0,h*2+.5,.20,L,0,-.42,0).b('plast','#4d4238',.26,.82,L,0,-.98,0).b('plast','#4d4238',.46,.05,L,0,-1.40,0);
     if(pilier){const H=Math.max(...cr.slice(Math.max(0,i-1),i+1),m)+1.2;A.b('beton',0,h*2+.3,.60,1.10,0,-1.72,0);for(const q of[-h*.62,h*.62])A.cyl('beton',0,.46,H,q,-2.0-H/2,0,14);A.b('beton',0,h*2-.2,.5,1.5,0,-m-.55,0)}}})}}
  function paver(v){v.fait=true;const p=v.p,n=p.length,N=p.map((_,i)=>{const a=i?p[i-1]:v.pav||p[0],b=i<n-1?p[i+1]:v.pap||p[n-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
   const y=.016+(v.g==='secondary'?.008:v.g==='tertiary'?.006:v.g==='service'?0:.003)+(v.id%7)*.0004,pt=(i,e,h)=>[p[i][0]+N[i][0]*e,h,p[i][1]+N[i][1]*e];
   const haut=[1,-1].map(c=>p.map((_,i)=>{const x=p[i][0]+N[i][0]*c*(v.hw+.75),z=p[i][1]+N[i][1]*c*(v.hw+.75),a=proche(x,z,24,v.id);if(a&&a.d<1.3)return 0;if(entrees.pres(x,z,5).some(e=>Math.hypot(e.x-x,e.z-z)<2.2))return 0;if(dansZone(x,z,1.2)||auParc(x,z))return 0;if(mouille(x,z)||trou(x,z)>.25)return 0;return .44+.30*Math.abs(Math.sin(i*.61+c*2+v.id))+.12*Math.sin(i*1.7+v.id)}));
   grandPont(v,p,N);
   /* pas de p'tit tas tout seul au milieu d'une entrée */for(const h of haut)for(let i=0;i<h.length;){if(!h[i]){i++;continue}let j=i;while(j<h.length&&h[j])j++;if(j-i<3)h.fill(0,i,j);i=j}
   let lg=v.lg0??(v.id*3.7)%5;const mat=v.g==='secondary'||v.g==='tertiary'?'grande':v.g==='service'?'allee':'petite';
   for(let i=1;i<n;i++){const c=coin((p[i][0]+p[i-1][0])/2,(p[i][1]+p[i-1][1])/2),h=v.hw,l0=lg/(h*4);lg+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    c.sol.quad(mat,pt(i-1,h,y),pt(i,h,y),pt(i,-h,y),pt(i-1,-h,y),l0,lg/(h*4));
}
   for(const[k_,s]of[[0,1],[1,-1]])bancDeNeige((q,R)=>coin(q[0],q[2]).sol.bande('banc',R),p,N,v.hw,s,haut[k_],v.id)}
  function border(c,P){if(P.fait)return;P.fait=true;let ai=0;for(let i=0,j=P.length-1;i<P.length;j=i++)ai+=P[j][0]*P[i][1]-P[i][0]*P[j][1];const Q=ai>0?P:P.slice().reverse(),p=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2));for(let k=0;k<n;k++)p.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}p.push(p[0]);const n=p.length,N=p.map((_,i)=>{const a=p[i?i-1:n-2],b=p[i<n-1?i+1:1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]}),g=(P.length*7+Math.abs(P[0][0]))%19;
   const h=p.map(([x,z],i)=>{const q=proche(x+N[i][0]*1.5,z+N[i][1]*1.5,24);if(q&&q.d<2.2||entrees.pres(x,z,5).some(e=>Math.hypot(e.x-x,e.z-z)<2.4)||surPiste(x,z,.6)||dansZone(x,z,.5)||mouille(x,z)||maisons.pres(x,z,20).some(l=>!l.libre&&Math.hypot(x-l.x,z-l.z)<l.r+.5))return 0;return .40+.30*Math.abs(Math.sin(i*.47+g))+.10*Math.sin(i*1.9+g)});for(let i=0;i<n;){if(!h[i]){i++;continue}let j=i;while(j<n&&h[j])j++;if(j-i<3)h.fill(0,i,j);i=j}bancDeNeige((q,R)=>coin(q[0],q[2]).sol.bande('banc',R),p,N,-.75,1,h,g)}
  function frayer(h){h.fait=true;const p=h.p,n=p.length;let lg=0;for(let i=1;i<n;i++){const N=j=>{const a=p[Math.max(0,j-1)],b=p[Math.min(n-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},A=N(i-1),B=N(i),w=h.w,l0=lg/(w*4);lg+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const x=(p[i][0]+p[i-1][0])/2,z=(p[i][1]+p[i-1][1])/2;if((proche(x,z,20)?.d??9)<.2)continue;coin(x,z).sol.quad('piste',[p[i-1][0]+A[0]*w,.075,p[i-1][1]+A[1]*w],[p[i][0]+B[0]*w,.075,p[i][1]+B[1]*w],[p[i][0]-B[0]*w,.075,p[i][1]-B[1]*w],[p[i-1][0]-A[0]*w,.075,p[i-1][1]-A[1]*w],l0,lg/(w*4))}}

  /* ---------- les arbres : ceux du relevé lidar un par un près des rues, le reste du bois rempli selon sa vraie hauteur ---------- */
  const surPiste=(x,z,m)=>pistes.pres(x,z,8).some(s=>surSeg(x,z,s).d<s.w+m);
  const libre=(x,z,a,b)=>{const p=proche(x,z,24);return(!p||p.d>a)&&trou(x,z)<.3&&!dansCour(x,z,2)&&!dansZone(x,z,.6)&&!mouille(x,z)&&!maisons.pres(x,z,26).some(l=>{if(l.libre)return l.dans?l.dans(x,z,1.5):Math.hypot(x-l.x,z-l.z)<l.r+1;const s=Math.sin(l.t),c=Math.cos(l.t),dx=x-l.x,dz=z-l.z;return Math.abs(dx*c-dz*s)<l.w/2+b&&Math.abs(dx*s+dz*c)<l.d/2+b+(l.sorte==='eglise'?8:0)})&&!entrees.pres(x,z,6).some(e=>Math.hypot(e.x-x,e.z-z)<2.3)&&!surPiste(x,z,.7)&&!surRoc_(x,z,1)};
  function boiser(c){const N=nature(),gi=Math.floor((c.x+4200)/200),gj=Math.floor((c.z+12900)/200),x0=c.x-100,z0=c.z-100,occ=new Uint8Array(27*27);c.feu=[];const petit=!!k.petit;
   if(gi>=0&&gj>=0&&gi<GX&&gj<GZ){const g=gj*GX+gi;for(let i=0;i<nb[g];i++){const o=deb[g]+i*3,x=gi*200-4200+arb[o]/1.275,z=gj*200-12900+arb[o+1]/1.275,h=(arb[o+2]&127)/3,co=arb[o+2]>127;occ[(Math.floor((z-z0)/8)+1)*27+Math.floor((x-x0)/8)+1]=1;if(petit&&i%2)continue;if(!libre(x,z,1.4,1.2))continue;if(co)c.sapins.push([x,z,h*1.04,Math.max(.9,h*.17),0]);else c.feu.push([x,z,h*1.06]);if(h>3.4)troncs.mettre(x,z,x,z,{x,z})}}
   const i0=Math.round((x0-N.x0)/8),j0=Math.round((z0-N.z0)/8);for(let j=0;j<25;j++)for(let i=0;i<25;i++){const h=boisPixel(i0+i,j0+j);if(h<3.4)continue;let v=0;for(let a=0;a<3;a++)for(let b=0;b<3;b++)v+=occ[(j+a)*27+i+b];if(v>1)continue;const n=petit?rnd()<.55?1:0:rnd()<.5?2:1;for(let m=0;m<n;m++){const x=x0+(i+rnd())*8,z=z0+(j+rnd())*8;if(!libre(x,z,3,2))continue;const H_=h*(.78+rnd()*.42);/* les résineux aiment les creux pis les bords d’eau */const co=rnd()<(.30+.34*Math.sin(x*.011+1)*Math.sin(z*.013)+(eauA(x,z)<30?.18:0));if(co)c.sapins.push([x,z,H_*1.05,Math.max(1,H_*.165),0]);else c.feu.push([x,z,H_]);troncs.mettre(x,z,x,z,{x,z})}}}

  /* ---------- les pancartes, les vrais poteaux d’électricité, la bienvenue ---------- */
  const poteau=(c,x,z,h,r=.09)=>(c.inst.get('poteau')||c.inst.set('poteau',[]).get('poteau')).push([new THREE.Matrix4().compose(V.set(x,0,z),q.identity(),S.set(r*2,h,r*2)),null]);
  const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const pancarte=(x,z,a,texte,fond,large,y)=>{const c=coin(x,z);poteau(c,x,z,y);(c.pancartes||(c.pancartes=[])).push(()=>{const t=toile(512,96,(g,w,h)=>{g.fillStyle=fond;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';let p=54;do{g.font=`bold ${p}px system-ui,sans-serif`;p-=2}while(g.measureText(texte).width>w-36);g.textAlign='center';g.textBaseline='middle';g.fillText(texte,w/2,h/2+2)}),m=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.2});for(const s of[0,Math.PI]){const o=new THREE.Mesh(new THREE.PlaneGeometry(large,large*96/512),m);o.position.set(x+Math.sin(a+s)*.06,y,z+Math.cos(a+s)*.06);o.rotation.y=a+s;c.g.add(o)}})};
  D.lignes.forEach((L,n)=>{for(let i=0;i<L.length;i++){let[x,z]=L[i];const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],p=proche(x,z,20);if(p&&p.d<.55){/* le vrai poteau tombe sur notre pavé : on le tasse sur l’accotement */const l=Math.hypot(x-p.x,z-p.z)||1,e=p.s.hw+.9;x=p.x+(l>.05?(x-p.x)/l:1)*e;z=p.z+(l>.05?(z-p.z)/l:0)*e;if((proche(x,z,20)?.d??9)<.2)continue}if(CY.sur(x,z,.45)&&p){const l=Math.hypot(x-p.x,z-p.z)||1,e=p.s.hw+.95;x=p.x+(x-p.x)/l*e;z=p.z+(z-p.z)/l*e}if(dansZone(x,z,-1)||mouille(x,z))continue;poteau(coin(x,z),x,z,8.6,.13);vil.poteau(x,z,Math.atan2(b[0]-a[0],b[1]-a[1]),'l'+n);troncs.mettre(x,z,x,z,{x,z})}});
  if(D.ht?.length)groupe.add(pylones(D.ht,hauteur,k.petit));
  {const g_=voies.filter(v=>v.n==='Avenue Sainte-Brigitte');let m=null;for(const v of g_)for(let i=1;i<v.p.length;i++){const d=Math.abs(v.p[i][1]+2350);if(!m||d<m.d)m={d,v,i}}if(m){const [ax,az]=m.v.p[m.i-1],[bx,bz]=m.v.p[m.i],l=Math.hypot(bx-ax,bz-az)||1,s=(bz<az)?1:-1,tx=(bx-ax)/l*s,tz=(bz-az)/l*s;pancarte(bx-tz*(m.v.hw+4),bz+tx*(m.v.hw+4),Math.atan2(-tx,-tz),'Bienvenue à Sainte-Brigitte-de-Laval','#23324a',6.4,3)}}

  sig=signaler({brut:D.rues.map(r=>({...r,p:r.p})).filter(r=>r.p.length>1),demi,proche,vil,coin,lots,voies,troncs,dire,groupe,petit:!!k.petit,mal:k.mal,bon:k.bon});
  vil.batir();sen?.batir(vil,coin,rnd);pat=patinoire({...k,niveau:k.volume,vil,groupe,scene,RX,petit:!!k.petit,mot:(t,d=2200)=>dire(t,d)});

  /* ---------- un coin de carte, bâti par étapes quand t’approches ---------- */
  const lotGr=l=>{let g=(Math.abs(Math.floor(l.x*97+l.z*131))%2147480000)+7;return()=>(g=(g*48271)%2147483647)/2147483647};
  for(const o of D.ponts||[])if(o[0]==='r')for(const s of[1,-1])if(CY.sur(o[1]+Math.cos(o[3])*(o[6]+3.1)*s,o[2]-Math.sin(o[3])*(o[6]+3.1)*s,.6))o.velo=s;LIE=lieux({...k,D,RX,groupe,proche});LIE.ranger({coin,maisons,troncs,pancarte});COI=coinsDuVillage({...k,D,RX,proche,hauteur:(x,z)=>hauteur(x,z)});COI.ranger({coin,maisons,troncs,pancarte});TRI=tripes({...k,D,RX,groupe,petit:!!k.petit,hauteur:(x,z)=>hauteur(x,z),dire});if(TRI){TRI.ranger({coin,maisons});const p=TRI.parc(),c=coin(...p[0]);(c.parcs||(c.parcs=[])).push(p)}rangerPonts(D,coin);preparerCours({coin,proche,maisons,troncs,rnd,petit:!!k.petit});EP=epaves({groupe,cours:COURS,niveau:k.niveau,petit:!!k.petit});CV=vieCour({scene,RX,dire:(...a)=>k.dire?.(...a),cours:COURS,petit:!!k.petit,niveau:k.niveau});/* le bout de la rue du Carrefour : un cap de roche au-dessus de la rivière */for(const a of[[130.6,-29.6,2.3,.4,0,.1,.62],[127.0,-28.4,1.7,1.9,1,0,.7],[134.6,-31.6,2.0,2.7,2,-.1,.7],[137.6,-35.2,1.5,.9,0,0,.8],[123.4,-27.2,1.3,3.3,2,0,.8],[131.8,-26.4,1.9,5.1,1,.1,.6],[127.6,-25.2,1.5,4.0,0,0,.6],[136.2,-28.8,1.4,2.2,1,0,.6],[139.4,-31.4,1.2,1.2,2,0,.7],[125.4,-31.8,.62,.2,3],[133.2,-34.4,.55,2.2,4]]){const c=coin(a[0],a[1]);(c.rochers||(c.rochers=[])).push(a)}for(const l of lots)if(l.sorte==='casse'){/* la ruelle du service à l’auto : pas d’arbre là */const S_=Math.sin(l.t),C_=Math.cos(l.t),dans=(x,z,m=0)=>{const a=x-l.x,b=z-l.z,u=a*C_-b*S_-l.w/2,v=a*S_+b*C_;return u>.5-m&&u<5.4+m&&v<l.d/2+8+m&&v>-l.d/2-10-m};maisons.mettre(l.x-28,l.z-28,l.x+28,l.z+28,{x:l.x,z:l.z,w:1,d:1,t:l.t,r:.1,libre:true,sport:true,dans});const e=l.w/2+3.1,v_=-2.6,q={x:l.x+e*C_+v_*S_,z:l.z-e*S_+v_*C_,t:l.t,w:4.8,d:l.d+19};zones.push(q);zg.mettre(q.x-18,q.z-18,q.x+18,q.z+18,q)}rangerParcs(D,{coin,maisons,troncs,pancarte,petit:!!k.petit});const PL=plaques(),BG=berges(),EG=egouts({proche,maisons,mouille});for(const v of voies)EG.semer(v,coin);const FL=fleurir({D,proche,maisons,entrees,dansZone,surPiste,surRoc:CY.roc,auParc,troncs,petit:!!k.petit});
  function*bâtirCoin(c){graine=(Math.abs(c.i*7919+c.j*104729)%2147480000)+11;
   for(const v of c.voies)if(!v.fait){paver(v);yield'paver'}
   if(c.chemins)for(const h of c.chemins.keys())if(!h.fait){frayer(h);yield'frayer'}
   for(const l of c.lots)if(l.ent&&l.ent.L>1){/* les cours asphaltées : au village pis dans le neuf ; ailleurs, du gravier */const e=l.ent,cs=l.an>1972&&e.L<26&&(Math.floor(l.x*11+l.z*5)&3)>0?'cour':'allee',l_=Math.max(1.2,e.L-e.hw+.45),X=e.x+Math.sin(e.a)*l_,Z=e.z+Math.cos(e.a)*l_,n=Math.max(1,Math.ceil(l_/3)),w=l.w>12&&l.an>1995?4.6:3.2;for(let i=0;i<n;i++)c.sol.allee(cs,e.x+(X-e.x)*i/n,e.z+(Z-e.z)*i/n,e.x+(X-e.x)*(i+1)/n,e.z+(Z-e.z)*(i+1)/n,w,.022)}
   if(c.croix)for(const q of c.croix)PL.rond(...q);if(c.parcs)for(const q of c.parcs){PL.terrain(q);border(c,q);yield'parcs'}yield'entrees';PL.finir(c.g);yield'PL.finir';batirTerre(c);
   yield'batirTerre';const T=chantier();let n=0;for(const l of c.lots){if(l.sorte==='eglise'){eglise(T,l);continue}if(l.sorte==='ecole'){ecole(T,l);continue}if(!l.neuve)continue;const r=lotGr(l);l.sorte==='maison'?maison(T,l,r):remise(T,l,r);if(l.sorte==='maison'){const n0=noels.length;vil.maison(l);for(let i=n0;i<noels.length;i++)noels[i].c=c}if(++n%2===0)yield'maisons'}yield'maisons'
   T.finir(c.g,{ombre:!k.petit});yield'T.finir';batirPonts(c,{ombre:!k.petit});yield'ponts';FL.semer(c,rnd);yield'FL.semer';batirParcs(c,{ombre:!k.petit});yield'batirParcs';batirCours(c,!k.petit);LIE?.batir(c);yield'batirCours';CY.batir(c,!k.petit);yield'CY';EG.batir(c);c.etat=1;yield'EG';boiser(c);yield'boiser';if(c.pommiers)c.feu.push(...c.pommiers);/* les sapins de Noël du monde */for(let i=noels.length-1;i>=0;i--){const a=noels[i];if(a.c===c||!a.c&&Math.abs(a[0]-c.x)<=100&&Math.abs(a[1]-c.z)<=100){noels.splice(i,1);a.f=4;a.c=null;c.sapins.push(a)}}yield'noel';FL.batir(c);yield'FL.batir';BG.semer(c,{x0:c.x-100,z0:c.z-100,rnd,petit:!!k.petit,troncs,libre:(x,z,eau)=>{const p=proche(x,z,24);return(!p||p.d>(eau?1.2:2.2))&&!maisons.pres(x,z,20).some(l=>Math.hypot(x-l.x,z-l.z)<l.r+.5)},aulne:(x,z,h)=>{if(eauA(x,z)>.6&&libre(x,z,2,1.5))c.feu.push([x,z,h])}});yield'berge';
   c.sol.cuire(mats,c.g);yield'sol.cuire';
   for(const[nom,a]of c.tas){const g=new THREE.BufferGeometry(),nb=a.length/3,no=new Float32Array(a.length),uv=new Float32Array(nb*2);for(let i=0;i<nb;i++){uv[i*2]=a[i*3]/2.6;uv[i*2+1]=a[i*3+2]/2.6}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    for(let i=0;i<a.length;i+=9){const ny=(a[i+5]-a[i+2])*(a[i+6]-a[i])-(a[i+3]-a[i])*(a[i+8]-a[i+2]);if(ny<0)for(let j=0;j<3;j++){const t=a[i+3+j];a[i+3+j]=a[i+6+j];a[i+6+j]=t}}g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));for(let i=1;i<no.length;i+=3)no[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(no,3));
    const m=mats[nom];m.side=THREE.DoubleSide;const o=new THREE.Mesh(g,m);o.receiveShadow=true;c.g.add(o)}
   yield'tas';for(const f of c.pancartes||[])f();yield'pancartes';
   for(const[nom,L]of c.inst){const[g,m]=im[nom],o=new THREE.InstancedMesh(g,m,L.length);L.forEach(([mx],i)=>o.setMatrixAt(i,mx));o.castShadow=false;o.receiveShadow=true;o.computeBoundingSphere();c.g.add(o)}
   yield'inst';
   /* de loin : une image par arbre, tout le coin en un seul coup */
   for(const a of c.sapins){const u=Math.floor(Math.abs(a[0]*2.3+a[1]*4.1))%5;a.e=a.f||3+(a[2]>9&&u<2?2:u<4?0:1);a.w=a[3];a.y=0}for(const a of c.feu){a.e=Math.floor(Math.abs(a[0]*3.7+a[1]*5.3))%7<2?2:Math.floor(Math.abs(a[0]+a[1]*2))%2;const f=Math.abs(Math.sin(a[0]*12.3+a[1]*7.1));a.w=a[2]*(a.e===2?.95+.25*f:a[2]>9?.66+.24*f:.80+.22*f);a.y=-.05}
   const mel=L=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
   {const L=mel([...c.sapins,...c.feu]);if(L.length){const o=AR.portraits(L,a=>a.e,(a,i,m)=>{a.n=i;a.a=a[0]*3.1+a[1]*1.7;poser(a,m)});c.g.add(o);c.moitie.push(o);bouquets(c,L,o)}}yield'portraits';
   c.g.traverse(o=>{if(/^sol-(grande|petite|entree|allee|cour|piste|plaque)/.test(o.name))o.layers.enable(PAVE)});c.tas=c.inst=c.sapins=c.feu=c.pancartes=null;c.g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()});/* ça bouge pas : placé une fois pour toutes */c.g.updateWorldMatrix(true,true);c.g.matrixWorldAutoUpdate=false;c.etat=2;axX=1e9}
  poser=(a,m)=>m.compose(V.set(a[0],a.y,a[1]),q.setFromAxisAngle(Y,a.a),S.set(a.w,a[2],a.w));
  const bouquets=(c,L,o)=>{const B=new Map();for(const a of L){const j=Math.floor(a[0]/24)+','+Math.floor(a[1]/24);(B.get(j)||B.set(j,[]).get(j)).push(a)}for(const Q of B.values()){let x=0,z=0;for(const a of Q){x+=a[0]/Q.length;z+=a[1]/Q.length}bosquets.push({c,x,z,L:Q,o,g:null})}};
  /* de proche : le vrai 3D, une espèce à la fois */
  cuireCoin=bâtirCoin;/* une réserve par espèce : on y met les arbres les plus proches, c’est tout */feu3D=[];for(let e=0;e<6;e++){const v=e%3,P=e<3?[[AR.F[v].bois,AR.matBois[v]],[AR.F[v].feuilles,AR.matF]]:[[CO.A[v].g,CO.mat],[CO.A[v].t,CO.matT]];feu3D.push(P.map(([ge,ma])=>{const o=new THREE.InstancedMesh(ge,ma,48);o.count=0;o.name='arbre-pres';o.frustumCulled=false;/* son ombre vient de son image : pareille à l’œil, cent fois plus légère */o.castShadow=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.updateMatrix();groupe.add(o);return o}))}
  /* les portes : on rentre partout */const ENTRE={resto:['resto','🚪 Entrer chez Ti-Gus'],casse:['casse','🚪 Entrer chez Lulu'],epicerie:['epicerie','🚪 Entrer à l’épicerie'],pharmacie:['pharmacie','🚪 Entrer à la pharmacie'],sousmarin:['sousmarin','🚪 Entrer au Sous-Marin Vert'],quincaillerie:['quincaillerie','🚪 Entrer à la quincaillerie'],moto:['moto','🚪 Entrer voir les motos'],poste:['poste','🚪 Entrer au bureau de poste'],salon:['salon','🚪 Entrer au Gros Dollar'],mairie:['mairie','🚪 Entrer à l’hôtel de ville'],caserne:['caserne','🚪 Entrer à la caserne'],dentiste:[null,'🦷 Sonner chez le dentiste'],veterinaire:[null,'🐾 Sonner chez le vétérinaire'],eglise:['eglise','🚪 Entrer à l’église'],station:[null,'🚪 Entrer au dépanneur'],garage:['garage','🔧 Le garage']};
  portes=lots.filter(l=>(ENTRE[l.sorte]||l.sorte==='cabane')&&proche(l.x,l.z,90)).map(l=>{const eg=l.sorte==='eglise',ca=l.sorte==='caserne',[x,z]=eg?vil.sur(l,0,Math.min(Math.max(l.d,20),30)/2+5.6):ca?vil.sur(l,4.1,l.d/2+1.3):vil.sur(l,l.vrai?l.pe||0:0,l.d/2+1.2);const pr=proche(x,z,120);let loin=null;if(pr&&pr.d>14&&!l.vrai){loin={ax:x,az:z,bx:pr.x,bz:pr.z};const L=Math.hypot(pr.x-x,pr.z-z),g_=1;coin(x,z).sol.allee('allee',x,z,pr.x+(pr.x-x)/L*g_,pr.z+(pr.z-z)/L*g_,3.4)}
   const e=ENTRE[l.sorte];return{x,z,loin,lot:l,l:l.sorte==='cabane'?[['🍁 De la tire sur la neige',()=>k.boire?.('tire',l.t)]]:l.sorte==='garage'?[['🔧 Le garage : reviens avec ton char',()=>k.dire?.('🔧 Embarque dans ton char pis avance-le devant une porte',3200)]]:l.sorte==='dentiste'||l.sorte==='veterinaire'?[[e[1],()=>dire(l.sorte==='dentiste'?'🦷 Dre Molaire : « On est complet cette semaine, brosse tes dents en attendant ! »':'🐾 « Votre animal a l’air en pleine forme, y a pas d’urgence icitte ! »',4200)]]:[[e[1],()=>k.entrer?.({x:x+RX,z,cap:l.t},e[0])]]}});
  if(TRI){const p=TRI.porte();portes.push({x:p.x,z:p.z,lot:p.lot,l:[['🍺 Entrer au Bar-Resto La P’tite Vite',()=>k.entrer?.({x:p.x+RX,z:p.z,cap:p.t},'resto')]]})}
  for(const l of lots)if(l.sorte==='concession'){const[x,z]=vil.sur(l,0,l.d/2+1.2),[ex,ez]=vil.sur(l,3.5,l.d/2+l.prof+.6),j=new Date().getDate(),C_=[['compacte','une compacte'],['vus','un VUS'],['camion','un pick-up'],['berline','une berline'],['toutterrain','un 4x4'],['coupe','un coupé sport'],['familiale','une familiale']],L=[0,1,2].map(i=>C_[(i*2+j)%C_.length]);portes.push({x,z,lot:l,l:L.map(([c,n])=>['🔑 Essayer '+n,()=>k.essai?.(c,ex+RX,ez,l.t+Math.PI/2)])})}
  /* l’entrée des cours : on ouvre le banc de neige jusqu’à la rue */for(const q of[...COURS,...TRI?[{acces:TRI.acces().map(a=>[...a,7])}]:[]])for(const[x,z,w]of q.acces||[]){const p=proche(x,z,60);if(!p)continue;const L=Math.hypot(p.x-x,p.z-z)||1,ux=(p.x-x)/L,uz=(p.z-z)/L;coin(x,z).sol.allee(q.P?'allee':'cour',x,z,p.x-ux*.3,p.z-uz*.3,w);for(let i=0;i<=Math.ceil(L/2);i++)for(let e=-w/2+.8;e<=w/2-.7;e+=1.6){const X=x+ux*i*2-uz*e,Z=z+uz*i*2+ux*e;entrees.mettre(X,Z,X,Z,{x:X,z:Z})}}
  for(const q of COURS){const b=q.bat[0],s=Math.sin(b.t),c=Math.cos(b.t),po=b.po??b.port.at(-1).x,x=b.x+po*c+(b.d/2+1.2)*s,z=b.z-po*s+(b.d/2+1.2)*c;portes.push({x,z,lot:b,l:q.mots.map(([a,t])=>[a,()=>k.dire?.(t[Math.floor(Math.random()*t.length)],4600)])})}
  aPied=(x,z)=>(!!k.gue?.(x,z)||!mouille_(x,z)&&!surRoc_(x,z))&&!maisons.pres(x,z,30).some(l=>{if(l.libre)return false;const s=Math.sin(l.t),c=Math.cos(l.t),dx=x-l.x,dz=z-l.z,eg=l.sorte==='eglise';return Math.abs(dx*c-dz*s)<(eg?Math.min(Math.max(l.w,11),16):l.w)/2+.38&&Math.abs(dx*s+dz*c)<(eg?Math.min(Math.max(l.d,20),30)+8.6:l.d)/2+.45})&&!troncs.pres(x,z,3).some(l=>Math.hypot(x-l.x,z-l.z)<.5);
  horsRue=(x,z)=>!mouille_(x,z)&&!surRoc_(x,z)&&!vil.plein(x,z,.9)&&!maisons.pres(x,z,24).some(l=>{if(l.libre)return!l.sport&&(l.dans?l.dans(x,z,-.4):Math.hypot(x-l.x,z-l.z)<l.r*.82);const s=Math.sin(l.t),c=Math.cos(l.t),dx=x-l.x,dz=z-l.z;return Math.abs(dx*c-dz*s)<l.w/2+.35&&Math.abs(dx*s+dz*c)<l.d/2+.35})&&!troncs.pres(x,z,3).some(l=>Math.hypot(x-l.x,z-l.z)<.55);
  /* la nuit : les fenêtres s'allument, les lampadaires font des ronds de lumière */k.heure?.abonner((n,m)=>{uM.uNuitM.value=n;uTerrain.uNuit.value=n;uTerrain.uCiel.value.set(m==='nuit'?'#1c2b4a':m==='soir'?'#d99a78':'#aebfce');uTerrain.uHaut.value.set(m==='nuit'?'#070d1c':m==='soir'?'#4b5a86':'#6f93b8');uTerrain.uSolC.value.set(m==='nuit'?'#9fb4e8':m==='soir'?'#ffb27a':'#fff1d8');vil.nuit(n,m)});
  fini=true}

 let VUE=k.petit?300:400,niv_=-1;
 /* un arbre détaillé prend la place de son portrait */
 /* les arbres tout près : des vrais, les plus proches d’abord, jamais plus que ce que l’ordi peut prendre. On regarde ça aux trois mètres */
 let axX=1e9,axZ=0,vrais_=new Set();const Mp=new THREE.Matrix4();const NB=k.petit?[14,12,9,7,5]:[44,30,20,13,9],PR=k.petit?[20,18,16,14,12]:[34,28,23,19,16];
 function arbresPres(x,z){const nv=k.niveau?.()??0;if(Math.hypot(x-axX,z-axZ)<3&&nv===niv_)return;axX=x;axZ=z;if(nv!==niv_){niv_=nv;vuX=1e9;VUE=(k.petit?[300,300,280,240,220]:[400,400,350,300,260])[nv]??300}
  const p=PR[nv]??16,L=[];for(const b of bosquets){if(Math.abs(b.x-x)>p+24||Math.abs(b.z-z)>p+24||b.c.etat!==2)continue;for(const a of b.L){const d=Math.hypot(a[0]-x,a[1]-z);if(d<p){a.d=d;a.o=b.o;L.push(a)}}}
  L.sort((a,b)=>a.d-b.d);L.length=Math.min(L.length,NB[nv]??9);const n=[0,0,0,0,0,0],N=new Set(),M=new Set();for(const a of L){if(n[a.e]>=48)continue;poser(a,Mp);for(const o of feu3D[a.e])o.setMatrixAt(n[a.e],Mp);n[a.e]++;N.add(a)}
  feu3D.forEach((P,e)=>P.forEach(o=>{o.count=n[e];o.visible=n[e]>0;o.instanceMatrix.needsUpdate=true}));
  for(const a of vrais_)if(!N.has(a)){a.o.geometry.attributes.cache.array[a.n]=0;M.add(a.o)}for(const a of N)if(!vrais_.has(a)){a.o.geometry.attributes.cache.array[a.n]=1;M.add(a.o)}for(const o of M)o.geometry.attributes.cache.needsUpdate=true;vrais_=N}
 /* les coins qui s’en viennent, du plus proche au plus loin */
 function planifier(x,z){const i0=Math.floor((x-VUE-40)/TC),i1=Math.floor((x+VUE+40)/TC),j0=Math.floor((z-VUE-40)/TC),j1=Math.floor((z+VUE+40)/TC);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const X=(i+.5)*TC,Z=(j+.5)*TC;if(X>BOITE.x1&&X<BOITE.x2&&Z>BOITE.z1&&Z<BOITE.z2)coin(X,Z)}file=coins.filter(c=>c.etat<2&&c!==chantierOuvert?.c&&Math.hypot(c.x-x,c.z-z)<VUE+60).sort((a,b)=>Math.hypot(b.x-x,b.z-z)-Math.hypot(a.x-x,a.z-z))}
 function travailler(j,ms,max=1e9){const t0=performance.now();do{if(!chantierOuvert){const c=file.pop();if(!c)return;if(c.etat===2)continue;if(Math.hypot(c.x-j.x+RX,c.z-j.z)>max){file.push(c);return}chantierOuvert={c,g:cuireCoin(c)}}const q0=performance.now(),r=chantierOuvert.g.next();globalThis.__pas?.push([chantierOuvert.c.i,chantierOuvert.c.j,r.value||'fin',performance.now()-q0]);if(r.done){const c=chantierOuvert.c;c.g.visible=Math.hypot(c.x-j.x+RX,c.z-j.z)<VUE;chantierOuvert=null;vuX=1e9;k.ombres?.()}}while(performance.now()-t0<ms)}

 return{groupe,pres:(x,z)=>fini?maisons.pres(x,z,34):[],
  charger(){return pret||(pret=lire().catch(e=>{pret=null;console.warn('route',e);dire('La route n’a pas pu se charger. Vérifie ta connexion.');throw e}))},
  pret:()=>fini,
  /* on reste sur les rues pis leurs accotements */
  /* un sentier est un peu plus haut que le bois autour */piste:(x,z)=>fini&&surPiste_(x-RX,z),
  permis(x,z){if(!fini)return false;const lx=x-RX,dn=k.interieur?.()?.permis(lx,z);if(dn===true||dn===false)return dn;const a=pat?.permis(lx,z);if(a===true||a===false)return a;if(vil.plein(lx,z,.25)||k.vehicules?.(lx,z,.22)||CV?.plein(lx,z,.25))return false;const s=sen?.permis(lx,z);if(s===true||s===false)return s;if(lx<BOITE.x1+6||lx>BOITE.x2-6||z<BOITE.z1+6||z>BOITE.z2-6)return false;const p=proche(lx,z,30),cr=trou(lx,z);if(cr>.5&&p&&p.d>.35&&p.d<1.8&&!surPiste_(lx,z)&&!surPont(lx,z))return false;return!!p&&p.d<.9||aPied(lx,z)||portes.some(q=>q.loin&&surSeg(lx,z,q.loin).d<1.6)},
  /* en char : le garage */actionsChar(x,z){if(!fini)return[];const lx=x-RX;const l=lots.find(l=>l.sorte==='garage');if(!l||Math.hypot(l.x-lx,l.z-z)>34)return[];const s=Math.sin(l.t),c=Math.cos(l.t),dx=lx-l.x,dz=z-l.z,u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)>l.w/2+2||v<l.d/2-1||v>l.d/2+l.prof+2)return[];const[a,b]=vil.sur(l,Math.max(-l.w/2+3,Math.min(l.w/2-3,u)),l.d/2+6.2);return[['🔧 Entrer au garage',()=>k.entrer?.({x:a+RX,z:b,cap:l.t},'garage'),'lance']]},
  actions(x,z){if(!fini)return[];const lx=x-RX,di=k.interieur?.();if(di?.actif())return di.actions(lx,z);if(TRI?.actif())return TRI.actions(lx,z);const L=[...(TRI?.actions(lx,z)||[]),...(LIE?.actions(lx,z)||[]),...(pat?.actions(lx,z)||[]),...(sen?.actions(lx,z)||[]),...(k.extras?.(lx,z)||[])];for(const q of portes)if(Math.hypot(q.x-lx,q.z-z)<2.3)L.push(...q.l);return L},/* où arriver pour visiter une place ; en char, sur la rue la plus proche */
  place(id,auto,lot_=null){if(!fini)return null;let x,z,c=null;const D=(l,e)=>vil.sur(l,0,e);if(id==='patinoire'&&pat){[x,z]=pat.w(8.6,8.7);c=pat.L.t+Math.PI}else if((id==='camping'||id==='observatoire')&&COI?.entree(id)){const e=COI.entree(id);x=e.x;z=e.z;c=e.cap}else if(id==='ile'&&LIE?.entree()){const e=LIE.entree();x=e.x;z=e.z;c=e.cap}else if(id==='glissades'&&TRI){const e=auto?TRI.stationner():TRI.entree();x=e.x;z=e.z;c=e.cap}else if(id==='sentier'&&sen){const e=sen.entree();x=e.x-e.ux*1.5;z=e.z-e.uz*1.5;c=e.a+Math.PI}else{const l=lot_||lots.find(l=>l.sorte===id);if(!l)return null;if(id==='eglise'){[x,z]=D(l,Math.min(Math.max(l.d,20),30)/2+9.5)}else{[x,z]=D(l,l.d/2+2.6)}c=l.t+Math.PI}
   const p=proche(x,z,60);if(p&&(auto||!this.permis(x+RX,z))){const s=p.s,l=Math.hypot(s.bx-s.ax,s.bz-s.az)||1;x=p.x;z=p.z;if(auto)c=Math.atan2((s.bx-s.ax)/l,(s.bz-s.az)/l)}return{x:x+RX,z,cap:c}},patin:()=>pat,sentier:()=>sen,portes:()=>portes,
  /* en char, on peut monter dans le banc de neige pis un peu dans le champ */
  casser:(x,z,...a)=>fini?vil.casser(x-RX,z,...a).map(q=>({...q,x:q.x+RX})):[],village:()=>vil,
  permisAuto(x,z,tt=0){if(!fini)return false;const lx=x-RX;if(k.vehicules?.(lx,z,.05)||CV?.plein(lx,z,.3))return false;const p=proche(lx,z,30),cr=trou(lx,z);/* le bord d’un pont : ça tombe */if(cr>.5&&p&&p.d>.25&&p.d<3.2)return false;if(p&&p.d<1.2)return true;if(dansCour(lx,z))return horsRue(lx,z);if(tt&&pistes.pres(lx,z,8).some(s=>surSeg(lx,z,s).d<s.w+.8))return!mouille_(lx,z);if(tt===2)return lx>BOITE.x1+6&&lx<BOITE.x2-6&&z>BOITE.z1+6&&z<BOITE.z2-6&&horsRue(lx,z);return!!p&&p.d<(tt?26:11)&&horsRue(lx,z)},
  /* ta voie, sur la rue la plus proche */
  surLaRoute(x,z,cap){if(!fini)return null;const lx=x-RX;let p=null;for(const r of[30,60,120,240])if(p=proche(lx,z,r))break;if(!p)return null;const s=p.s,l=Math.hypot(s.bx-s.ax,s.bz-s.az)||1;let ux=(s.bx-s.ax)/l,uz=(s.bz-s.az)/l;if(ux*Math.sin(cap)+uz*Math.cos(cap)<0){ux=-ux;uz=-uz}const e=Math.min(2.1,s.hw*.42);return{x:p.x-uz*e+RX,z:p.z+ux*e,cap:Math.atan2(ux,uz)}},
  /* le vrai sol près des ponts, plus bas que la rue */fond(x,z){if(!fini)return 0;const lx=x-RX,c=trou(lx,z);if(c<.05)return bosse(lx,z);const p=proche(lx,z,12);if(p&&p.d<.6||surPiste_(lx,z)||surPont(lx,z))return 0;return-c},
  neige(x,z){if(!fini)return 0;const lx=x-RX;if(dansZone_(lx,z,0))return 0;const p=proche(lx,z,30);if(p&&p.d<.1)return 0;if(pistes.pres(lx,z,8).some(s=>surSeg(lx,z,s).d<s.w+.2))return .04;if(!p)return .34;const b=Math.max(0,1-Math.abs(p.d-.8)/.9);return Math.max(.42*b,p.d>.9?.3:0)},
  nom(x,z){if(!fini)return'Sainte-Brigitte';const p=proche(x-RX,z,30);if(p&&p.s.n)return p.s.n;for(const s of pistes.pres(x-RX,z,12))if(s.n&&surSeg(x-RX,z,s).d<6)return s.n;return'Sainte-Brigitte'},
  /* rendu au coin de chez vous, en prenant votre rue */
  versChezMoi(x,z){const lx=x-RX,d=Math.hypot(lx-J[0],z-J[1]);if(!fini||d<12||d>70)return false;const p=proche(lx,z,30);return!!p&&p.s.n==='Rue de l\'Écart'&&p.d<0},
  /* on n'affiche que ce qui est proche */
  maj(joueur,dt=.016,oeil=null){const la=surRoute(joueur.x);groupe.visible=la&&fini&&!k.interieur?.()?.actif?.();suivre(la&&fini,joueur.x,joueur.z);
   if(fini&&la){{const o=k.oeil?.();sol_.maj(dt,o?o.x:joueur.x-RX,o?o.z:joueur.z);uTerrain.uPj.value.set(joueur.x-RX,joueur.z)}herbe_.maj(dt,joueur.x-RX,joueur.z);brins_.maj(dt,joueur.x-RX,joueur.z);brins_.niveau(k.niveau?.()??0);MEN.maj(dt,joueur.x-RX,joueur.z);TRI?.maj(dt,joueur.x-RX,joueur.z);LIE?.maj(dt,joueur.x-RX,joueur.z);travailler(joueur,3.2);arbresPres(joueur.x-RX,joueur.z);EP?.maj(joueur.x-RX,joueur.z);CV?.maj(dt,joueur,!k.enAuto?.());}
   if(fini){if(la)sig?.maj(dt,joueur.x-RX,joueur.z,k.conduite?.()||null);vil.maj(dt,joueur.x-RX,joueur.z,oeil,la);sen?.maj(dt,joueur.x-RX,joueur.z,la);pat?.maj(dt,joueur.x-RX,joueur.z,la)}if(!groupe.visible){vuX=1e9;return}const x=joueur.x-RX,z=joueur.z;if(Math.hypot(x-vuX,z-vuZ)<14)return;vuX=x;vuZ=z;planifier(x,z);
   for(const c of coins){const d=Math.hypot(c.x-x,c.z-z);c.g.visible=c.etat===2&&d<VUE;if(c.berge)c.berge.visible=d<([240,210,180,150,125][k.niveau?.()??0]??180);if(c.g.visible)if(k.petit)for(const o of c.moitie)o.count=Math.ceil(o.instanceMatrix.count*(d<150?1:.65))}sol_.masquer(x,z);loin_.maj();},
  /* tout ce qui est proche doit être prêt avant qu’on te montre l’image */async preparer(X,z){if(!fini)return;planifier(X-RX,z);for(let i=0;i<400&&(file.some(c=>Math.hypot(c.x-X+RX,c.z-z)<250)||chantierOuvert);i++){travailler({x:X,z},24,250);await new Promise(r=>setTimeout(r,0))}herbe_.remplir(X-RX,z);vuX=axX=1e9},hauteur:(x,z)=>hauteur(x-RX,z),dy,
  frein:(x,z,...a)=>sig?sig.frein(x-RX,z,...a):99,signaux:()=>sig,station:(X,Z)=>{const L=lots.filter(l=>l.pompes);if(X===undefined)return L[0]||null;let m=null,d=1e9;for(const l of L){const e=Math.hypot(l.x+RX-X,l.z-Z);if(e<d){d=e;m=l}}return m},vil:()=>vil,surPlace:(x,z)=>dansZone_(x,z),lots:()=>lots,voies:()=>fini?voiesD:null,X:RX,
  village:()=>vil,menes:()=>MEN,tripes:()=>TRI,lieux:()=>LIE,coins:()=>COI,etat:()=>({...vil?.etat?.(),coins:coins.length,vus:coins.filter(c=>c.g.visible).length,faits:coins.filter(c=>c.etat===2).length,file:file.length})}}
