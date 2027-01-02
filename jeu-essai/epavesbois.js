/* Les épaves dans le bois : des vieux chars abandonnés le long des trails. Tu débarques, tu démontes ce qui est encore bon : des boulons, ou ben une patente pour ton sac (bris.js). Quatre morceaux par épave ; ça revient après trois jours.
   Les vrais modèles des cours à scrap (epaves.js), calés un peu dans la terre. */
import * as THREE from 'three';
import {hauteur,raidir,REL,trailA} from './relief.js?v=2701021332';
import {ouvrage} from './ouvrage.js?v=2701021332';
const PI=Math.PI,H=Math.hypot,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),CLE='chezmoi_epaves',REV=3*864e5;
/* une place sur la trail, son cap, le char : m le modèle, co la couleur, r le hasard de la rouille, c de quel bord y pointe */
const PL=[[122,5300,2.36,'pickup','#4f6f86',.31,.5],[-28,5404,2.27,'quatre','#7d3b2a',.62,2.5],[871,5045,2.36,'familiale','#7b7a52',.18,-.7],[824,3256,.61,'berline','#6b2f2f',.77,1.1],[-706,5264,.79,'vus','#3f4f42',.45,-2.2],[676,5190,2.44,'hayon','#a58a3a',.91,.2]];
export const MORCEAUX=[['🔋','La batterie',[0,1.62],'penche'],['🌀','L’alternateur',[.12,1.60],'penche'],['🛞','Un pneu encore bon',[1,1.18],'genoux'],['⚙️','La transmission',[1,.15],'genoux']];
/* k : scene, RX, la(), perso(), objet(), vitesse(), touches(), clac, dire, ding, gagner(n), libre(x,z,r), gang(), patente() → vrai s’il restait de la place dans le sac, bruit(f) */
export function epavesBois(k){const RX=k.RX,O=ouvrage(k),E=PL.map((q,i)=>({i,q,n:0,t:0,g:null,ch:0}));let S={},tP=0,T=0,cle=null;
 const lire=()=>{try{S=JSON.parse(localStorage.getItem(CLE)||'{}')||{}}catch(e){S={}}for(const e of E){const s=S[e.i];e.n=Array.isArray(s)&&Date.now()-s[1]<REV?Math.max(0,Math.min(4,s[0]|0)):0}};lire();addEventListener('chezmoi-relu',lire);
 const garder=e=>{S[e.i]=[e.n,Date.now()];try{localStorage.setItem(CLE,JSON.stringify(S))}catch(_){}};
 /* une place à côté de la trail : pas d’arbre, pas dans la bouette, pas trop penché */
 function chercher(q){const[x,z,c]=q,s=Math.sin(c),o=Math.cos(c);for(const d of[5.2,6.2,7.2,8.4])for(const b of[1,-1])for(const u of[0,4,-4,9,-9]){const X=x+s*u+o*d*b,Z=z+o*u-s*d*b;if(!k.libre(X,Z,2.5))continue;const t=trailA(X,Z);if(t&&t.d<2.2)continue;const h=[[1.2,0],[-1.2,0],[0,2.2],[0,-2.2]].map(([a,e])=>hauteur(X+a,Z+e));if(Math.max(...h)-Math.min(...h)>1.0)continue;return{x:X,z:Z,c:c+q[6],b}}return null}
 async function batir(e){e.ch=1;const p=e.p||(e.p=chercher(e.q));if(!p){e.ch=0;e.non=1;return}const[,,,m,co,r]=e.q;try{const{carcasse}=await import('./epaves.js?v=2701021332');const g=await carcasse({m,co,r,ro:.92,pl:1,ch:0,sr:e.n>=3});if(!e.ch)return;oterG(e);g.name='epavebois';const Y=hauteur(p.x,p.z),s=Math.sin(p.c),o=Math.cos(p.c),pen=(hauteur(p.x+s*1.3,p.z+o*1.3)-hauteur(p.x-s*1.3,p.z-o*1.3))/2.6,rou=(hauteur(p.x+o*.8,p.z-s*.8)-hauteur(p.x-o*.8,p.z+s*.8))/1.6;g.position.set(RX+p.x,0,p.z);g.rotation.set(-Math.atan(pen)+(e.q[5]-.5)*.05,p.c,Math.atan(rou)+(e.q[5]-.4)*.10,'YXZ');raidir(g,{get dy(){return Y-REL.h0-.10}});k.scene.add(g);e.g=g}catch(x){console.warn('épave',x);e.non=1}e.ch=0}
 const oterG=e=>{if(!e.g)return;e.g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});e.g.removeFromParent();e.g=null};
 const loc=(e,x,z)=>{const p=e.p,s=Math.sin(p.c),o=Math.cos(p.c),a=x-p.x,b=z-p.z;return[a*o-b*s,a*s+b*o]},mon=(e,u,v)=>{const p=e.p,s=Math.sin(p.c),o=Math.cos(p.c);return[p.x+u*o+v*s,p.z-u*s+v*o]};
 function proche(){const o=k.objet(),p=(o||k.perso().g).position,x=p.x-RX,z=p.z;let m=null,d=o?8:3.6;for(const e of E){if(!e.g||e.n>=4)continue;const q=H(e.p.x-x,e.p.z-z);if(q<d){d=q;m=e}}return m}
 /* le bord où t’es : le gars se met là */
 function demonter(e){if(O.actif||e.n>=4)return;const[i,n,[bu,bv],pose]=MORCEAUX[e.n],o=k.objet(),p=(o||k.perso().g).position,[u0]=loc(e,p.x-RX,p.z),b=u0>=0?1:-1,pen=pose==='penche';
  /* en avant du hood pour la batterie pis l’alternateur ; à genoux sur le côté pour le reste */const pu=pen?b*.25:b*1.18,pv=pen?2.55:bv,c=pen?e.p.c+PI:e.p.c-b*PI/2,[X,Z]=mon(e,pu,pv),[cx,cz]=mon(e,pen?b*.25:b*.78,pen?2.02:bv),y=pen?.92:.42;
  return O.commencer({D:6.5,i,et:['On débarre les boulons','On force un peu','On tire dessus'],pose,pied:()=>({x:X,z:Z,cap:c}),
   main:(t,et,w)=>{const s=Math.sin(c),q=Math.cos(c),a=Math.sin(t*(et===1?9:6))*(et===2?.05:.03),hy=hauteur(cx,cz)-hauteur(X,Z),x=RX+cx,z=cz;return{pen:pen?.62:.3,R:V(x-q*.11+s*a,y+hy+a*.8,z+s*.11+q*a),L:V(x+q*.10-s*a*.6,y+hy+.05-a*.5,z-s*.10-q*a*.6)}},
   cam:as=>{const d=as<1?1.35:1,[x,z]=mon(e,pen?b*2.4*d:b*3.1*d,pen?3.3*d:bv+1.9*d),[tx,tz]=mon(e,pen?0:b*.6,pen?1.9:bv);return{x,z,y:1.55,tx,ty:.72,tz,f:as<1?56:47}},
   fait:(dt,et,w)=>{if((T_-=dt)<0){T_=.34+Math.random()*.25;k.bruit?.(et===2?.5:.28)}},
   fin:()=>{e.n++;garder(e);const pat=e.n===1&&k.patente?.(),g=pat?0:k.gagner(1);k.ding?.();k.dire(i+' '+n+(pat?' · une patente de plus dans ton sac':g?' · +'+g+' 🔩':''),3200);if(e.n===3)batir(e);k.gang?.()?.envoyer({t:'epa',i:e.i,n:e.n})}})}let T_=0;
 return{E,get actif(){return O.actif},corps:(I,P)=>O.corps(I,P),camera:(c,dt)=>O.camera(c,dt),annuler:()=>O.annuler(),demonter,
  /* les points pour le GPS pis la carte */get places(){return E.filter(e=>e.g&&e.n<4).map(e=>({x:e.p.x,z:e.p.z,n:4-e.n}))},
  plein(x,z,m=0){for(const e of E){if(!e.g)continue;if(H(x-e.p.x,z-e.p.z)>4+m)continue;const[u,v]=loc(e,x,z);if(Math.abs(u)<.86+m&&Math.abs(v)<2.15+m)return true}return false},
  recu(id,o){const e=E[o.i];if(e&&Number.isInteger(o.n)&&o.n>e.n&&o.n<=4){e.n=o.n;garder(e);if(e.g&&e.n>=3)batir(e)}},
  actions(){if(O.actif)return[];const e=proche();return e&&(!k.objet()||Math.abs(k.vitesse())<1)?[[MORCEAUX[e.n][0]+' Démonter : '+MORCEAUX[e.n][1].toLowerCase(),()=>demonter(e),'']]:[]},
  maj(dt){T+=dt;O.maj(dt);if((tP-=dt)>0)return;tP=.7;const on=k.la(),p=k.perso().g.position,x=p.x-RX,z=p.z;for(const e of E){const d=on?H(e.q[0]-x,e.q[1]-z):1e9;if(d<130&&!e.g&&!e.ch&&!e.non)batir(e);else if(d>175){if(e.g)oterG(e);e.ch=0}}}}}
