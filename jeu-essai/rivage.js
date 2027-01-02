/* La vie de la rivière, quand on la descend : une truite qui saute de temps en temps, des p’tites qui mangent sur le dessus dans les places calmes, pis des bêtes d’ici sur le bord.
   Jamais trop : des grands bouts où y a juste l’eau. Les bêtes sont celles du bois (faune3d.js), la truite celle de la pêche (truite.js). Rien l’hiver : c’est gelé. */
import * as THREE from 'three';
import {eauA,courant,SAISON} from './terrain.js?v=2701012242';
import {trou} from './relief.js?v=2701012242';
import {truite} from './truite.js?v=2701012242';
import {beteOs,chargerBete} from './faune3d.js?v=2701012242';
const PI=Math.PI,al=(a,b)=>a+Math.random()*(b-a),borne=(v,a,b)=>v<a?a:v>b?b:v,angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* qui on croise : o = où (bord, eau au bord, flotte), c = combien de chances, s = les saisons, n = combien ensemble, g = trop lourd pour un téléphone */
const QUI={biche:{o:'bord',c:3,s:[1,2,3],n:[1,3],boit:1,v:7},cerf:{o:'bord',c:1.3,s:[2,3],n:[1,1],boit:1,v:7.5},orignale:{o:'eau',c:.8,s:[1,2,3],n:[1,1],boit:1,v:5},orignal:{o:'eau',c:.55,s:[2,3],n:[1,1],boit:1,v:5},castor:{o:'bord',c:1.1,s:[1,2,3],n:[1,2],v:1.6},heron:{o:'eau',c:1.5,s:[1,2],n:[1,1],v:0,pose:1},
 malard:{o:'flotte',c:1.4,s:[1,2,3],n:[2,2],avec:'cane'},harle:{o:'flotte',c:1,s:[1,2,3],n:[1,2]},huard:{o:'flotte',c:.6,s:[1,2],n:[1,1],lac:1},bernache:{o:'flotte',c:.7,s:[1,3],n:[3,5]},renard:{o:'bord',c:.8,s:[1,2,3],n:[1,1],v:6,g:1},raton:{o:'bord',c:.7,s:[1,2,3],n:[1,2],v:3,g:1}};
/* de combien l’oiseau cale dans l’eau */const CALE={malard:.11,cane:.10,harle:.12,huard:.16,bernache:.17};
export function rivage(k){
 const {scene,RX,rond}=k,G=new THREE.Group();G.name='rivage';const B=[],S=[];let T=0,tSaut=al(9,20),tGobe=al(1,4),fait=-1,prochain=al(60,140),dern='',gouttes=null,vG=[],occupe=false;
 /* ---------- le son : un « plouc » fait maison, une goutte grave pis un peu de mousse ---------- */
 function plouc(f=1,d=0,loin=1){try{const A=k.ac?.(),n=(k.niveauSon?.()??.8);if(!A||A.state!=='running'||n<=0)return;const t=A.currentTime+d,v=n*borne(1.1-loin/26,.12,1)*Math.min(1,.35+f*.5),S_=k.sortie?.()||A.destination,o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.setValueAtTime(620/(.55+f*.75),t);o.frequency.exponentialRampToValueAtTime(190/(.6+f*.7),t+.07+.03*f);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.20*v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+.13+.06*f);o.connect(g);g.connect(S_);o.start(t);o.stop(t+.3);
   if(f>.45){const N=Math.round(A.sampleRate*.26),b=A.createBuffer(1,N,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<N;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/N,2.4);const s=A.createBufferSource(),q=A.createBiquadFilter(),h=A.createGain();s.buffer=b;q.type='bandpass';q.frequency.setValueAtTime(1500/(.7+f*.4),t);q.frequency.exponentialRampToValueAtTime(520,t+.22);q.Q.value=.7;h.gain.value=.16*v*Math.min(1.2,f);s.connect(q);q.connect(h);h.connect(S_);s.start(t)}}catch(e){}}
 /* ---------- les gouttes ---------- */
 function jaillir(x,y,z,f){if(!gouttes){gouttes=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.016,0),new THREE.MeshStandardMaterial({color:'#dfeef2',roughness:.15,metalness:.05,transparent:true,opacity:.85}),40);gouttes.frustumCulled=false;gouttes.castShadow=false;gouttes.name='gouttes';gouttes.count=0;G.add(gouttes)}for(let i=0;i<9+f*9&&vG.length<40;i++){const a=al(0,2*PI),q=al(.25,1.1)*f;vG.push({x:x+Math.cos(a)*.05,y:y+.03,z:z+Math.sin(a)*.05,vx:Math.cos(a)*q,vz:Math.sin(a)*q,vy:al(1.1,2.5)*Math.sqrt(f),y0:y,s:al(.6,1.5)})}}
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P_=new THREE.Vector3(),E_=new THREE.Vector3();
 function gouter(dt){if(!gouttes)return;for(let i=vG.length-1;i>=0;i--){const g=vG[i];g.vy-=9.8*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;if(g.y<g.y0&&g.vy<0)vG.splice(i,1)}vG.forEach((g,i)=>gouttes.setMatrixAt(i,M.compose(P_.set(g.x,g.y,g.z),Q,E_.setScalar(g.s))));gouttes.count=vG.length;gouttes.instanceMatrix.needsUpdate=true}
 const niveau=(x,z)=>-trou(x,z),calme=(x,z)=>{const c=courant(x,z);return Math.hypot(c[0],c[1])>.25?1-borne(c[2]*1.6,0,1):1};
 /* une place dans l’eau, en avant de toi : à d mètres, un peu de côté */
 function devant(e,d,l,fond){const s=Math.sin(e.cap),c=Math.cos(e.cap);for(let i=0;i<9;i++){const q=d*al(.75,1.25),w=al(-l,l),x=e.x+s*q+c*w,z=e.z+c*q-s*w;if(eauA(x,z)<fond)return[x,z]}return null}
 /* ---------- la truite qui saute ---------- */
 const ESP=['mouchetee','mouchetee','mouchetee','arc','brune'];
 function sauter(x,z,cap,l,encore){const e=ESP[Math.random()*ESP.length|0],o=truite(e,l);o.visible=false;o.traverse(m=>{if(m.isMesh)m.castShadow=false});o.rotation.order='YXZ';G.add(o);S.push({o,x,z,cap,l,t:-.05,d:.62+l*.28,h:.28+l*.85+al(0,.22),p:.7+l*1.3,r:al(-.5,.5),y:niveau(x,z),encore})}
 function voler(dt,e){for(let i=S.length-1;i>=0;i--){const s=S[i],a=s.t;s.t+=dt;const u=s.t/s.d,loin=Math.hypot(s.x-e.x,s.z-e.z);if(a<=0&&s.t>0){s.o.visible=true;rond(RX+s.x,s.z,s.y,.55+s.l);jaillir(RX+s.x,s.y,s.z,.55+s.l*.5);plouc(.45+s.l*.5,0,loin)}
   if(u>0&&u<1){const X=s.x+Math.sin(s.cap)*s.p*u,Z=s.z+Math.cos(s.cap)*s.p*u,y=4*s.h*u*(1-u)-.12*s.l;s.o.position.set(RX+X,s.y+y,Z);s.o.rotation.set(-Math.atan2(4*s.h*(1-2*u),s.p)*.92,s.cap,s.r*Math.sin(u*PI)*1.5);s.o.userData.nager(s.t*26,.85)}
   else if(u>=1){const X=s.x+Math.sin(s.cap)*s.p,Z=s.z+Math.cos(s.cap)*s.p;rond(RX+X,Z,s.y,1+s.l);jaillir(RX+X,s.y,Z,.9+s.l*.6);plouc(.9+s.l,0,loin);plouc(.5,.13,loin);s.o.removeFromParent();s.o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});S.splice(i,1);/* des fois, elle recommence un peu plus loin */if(s.encore&&eauA(X+Math.sin(s.cap)*1.4,Z+Math.cos(s.cap)*1.4)<-1.2)setTimeout(()=>{if(k.la())sauter(X+Math.sin(s.cap)*al(.7,1.3),Z+Math.cos(s.cap)*al(.7,1.3),s.cap+al(-.4,.4),s.l,0)},al(900,2200))}}}
 /* ---------- les bêtes ---------- */
 const max=()=>{const q=k.qual?.()??2;return k.petit||q<1?1:q<2?2:3};
 function choisir(lac){const s=SAISON.value,L=Object.entries(QUI).filter(([n,q])=>q.s.includes(s)&&n!==dern&&(!q.g||!k.petit&&(k.qual?.()??2)>=2)&&(!q.lac||lac)&&(k.nuit?.()>.5?q.o!=='flotte':true));let t=L.reduce((a,[,q])=>a+q.c,0)*Math.random();for(const[n,q]of L)if((t-=q.c)<=0)return n;return L[0]?.[0]}
 /* le bord le plus proche de ce point de la rivière, d’un côté ou de l’autre : où l’eau finit */
 function bord(x,z,c,lo){const s=Math.random()<.5?1:-1;for(const sg of[s,-s])for(let r=3;r<34;r+=.7){const X=x+Math.cos(c)*sg*r,Z=z-Math.sin(c)*sg*r,d=eauA(X,Z);if(d>lo){return k.libre(RX+X,Z)||lo<0?{x:X,z:Z,cap:Math.atan2(x-X,z-Z),sg}:null}}return null}
 async function naitre(e,A){if(occupe||e.n===null||!A)return;occupe=true;try{/* plus loin en bas, hors de la vue ou presque */let n=e.n;const but=A.D[e.n]+al(58,92);while(n<A.P.length-3&&A.D[n]<but)n++;if(n>=A.P.length-6)return;const[x,z]=A.P[n],r=A.P[n+1],c=Math.atan2(r[0]-x,r[1]-z),nom=choisir(e.lac);if(!nom)return;const q=QUI[nom],nb=Math.round(al(q.n[0],q.n[1])),L=[];
   if(q.o==='flotte'){if(courant(x,z)[2]>.22&&Math.hypot(...courant(x,z).slice(0,2))>.25)return;const b=bord(x,z,c,-1.6);if(!b)return;for(let i=0;i<nb;i++)L.push({nom:i&&q.avec||nom,x:b.x+al(-1.6,1.6),z:b.z+al(-1.6,1.6),cap:c+al(-.8,.8)})}
   else{const b=bord(x,z,c,q.o==='eau'?-.75:al(.5,1.5));if(!b||k.maison?.(b.x,b.z))return;for(let i=0;i<nb;i++)L.push({nom,x:b.x+(i?al(-3.4,3.4):0)-Math.sin(b.cap)*(i?al(.5,2.6):0),z:b.z+(i?al(-3.4,3.4):0)-Math.cos(b.cap)*(i?al(.5,2.6):0),cap:b.cap+al(-.5,.5)})}
   await Promise.all([...new Set(L.map(q=>q.nom))].map(chargerBete));if(!k.la())return;dern=nom;
   L.forEach((l,i)=>{if(q.o!=='flotte'&&i&&(eauA(l.x,l.z)<.2||!k.libre(RX+l.x,l.z)))return;const o=beteOs(l.nom,{ombre:!k.petit}),j=nom==='biche'&&i>1?.62:al(.94,1.06);o.g.scale.setScalar(j);o.g.rotation.y=l.cap;G.add(o.g);B.push({...l,o,q,j,nb:n,t:al(0,9),tete:0,v:0,peur:0,va:null,ph:al(0,9)})});return true}catch(err){}finally{occupe=false}}
 function vivre(dt,e,A){for(let i=B.length-1;i>=0;i--){const b=B[i],q=b.q,d=Math.hypot(b.x-e.x,b.z-e.z),o=b.o;b.t+=dt;
   if(d>95||e.n!==null&&A&&A.D[b.nb]<A.D[e.n]-46||b.parti&&b.parti>14){o.g.removeFromParent();B.splice(i,1);continue}
   if(q.o==='flotte'){/* ils se tassent tranquillement, sans paniquer */const fuit=d<9?1:0;b.v+=((fuit?.95:.16)-b.v)*Math.min(1,dt*1.4);if(fuit){const a=Math.atan2(b.x-e.x,b.z-e.z);b.cap+=angle(a-b.cap)*Math.min(1,dt*1.3)}else b.cap+=Math.sin(b.t*.31+b.ph)*.18*dt;const X=b.x+Math.sin(b.cap)*b.v*dt,Z=b.z+Math.cos(b.cap)*b.v*dt;if(eauA(X,Z)<-.45){b.x=X;b.z=Z}else b.cap+=dt*1.9;o.tete=fuit?.5:Math.sin(b.t*.4+b.ph)>.82?-.6:0;o.g.position.set(RX+b.x,niveau(b.x,b.z)-(CALE[b.nom]||.1)*b.j+.008*Math.sin(b.t*2.1+b.ph),b.z);o.g.rotation.set(0,b.cap,0);o.anime(dt,0);continue}
   /* boire, lever la tête, t’écouter arriver, pis s’en aller dans le bois si t’es trop proche */
   const c=(b.t+b.ph)%13,seuil=q.pose?0:q.v<2?7:11;if(!b.va&&d<seuil){b.va={cap:b.cap+PI+al(-.5,.5),t:al(0,.35)}}
   if(b.va&&(b.va.t-=dt)<0){b.parti=(b.parti||0)+dt;let a=b.va.cap;const X=b.x+Math.sin(a)*2.2,Z=b.z+Math.cos(a)*2.2;if(eauA(X,Z)<.3||!k.libre(RX+X,Z)){/* un arbre, une roche, l’eau : il passe à côté */const g=k.libre(RX+b.x+Math.sin(a+.8)*2.2,b.z+Math.cos(a+.8)*2.2)&&eauA(b.x+Math.sin(a+.8)*2.2,b.z+Math.cos(a+.8)*2.2)>.3;b.va.cap=a=a+(g?1:-1)*dt*3.2}b.cap+=angle(a-b.cap)*Math.min(1,dt*6);b.v+=(q.v-b.v)*Math.min(1,dt*2.6);b.x+=Math.sin(b.cap)*b.v*dt;b.z+=Math.cos(b.cap)*b.v*dt;o.tete=.35;o.queue=q.boit&&b.nom!=='orignal'&&b.nom!=='orignale'?1:0}
   else{b.v=0;o.tete=d<26?1:q.boit?(c<7?-1:c<10?.1:.9):q.pose?(c<9?.15:-.5):c<5?-.7:.4;o.regard=d<30?borne(angle(Math.atan2(e.x-b.x,e.z-b.z)-b.cap),-1.1,1.1):Math.sin(b.t*.5+b.ph)*.4}
   o.g.position.set(RX+b.x,eauA(b.x,b.z)<0?niveau(b.x,b.z)-Math.min(q.pose?.28:.5,-eauA(b.x,b.z)*.42):0,b.z);o.g.rotation.set(0,b.cap,0);o.anime(dt,b.v)}}
 return{G,etat:()=>({betes:B.map(b=>[b.nom,+b.x.toFixed(1),+b.z.toFixed(1),+b.v.toFixed(1),b.o.pret]),sauts:S.length,tSaut,prochain}),
  /* pour les essais : tout de suite, pas tantôt */vite(q){if(q==='saut')tSaut=0;else if(q==='bete')prochain=0;else if(QUI[q]){for(const n in QUI)QUI[n].c=n===q?1:0;dern='';prochain=0}},
  partir(){if(!G.parent)scene.add(G);T=0;tSaut=al(9,20);fait=-1;prochain=al(40,110)},
  cacher(){for(const b of B)b.o.g.removeFromParent();B.length=0;for(const s of S)s.o.removeFromParent();S.length=0;vG.length=0;if(gouttes)gouttes.count=0;G.removeFromParent()},
  maj(dt,e,A){if(SAISON.value===0)return;T+=dt;const c=calme(e.x,e.z);
   /* une grosse de temps en temps ; dans les rapides, presque jamais */if((tSaut-=dt*(.22+.78*c))<0){tSaut=al(24,62);const p=devant(e,al(7,13),4,-1.5);if(p&&calme(...p)>.35)sauter(p[0],p[1],al(0,2*PI),al(.28,.5),Math.random()<.3)}
   /* les p’tites qui mangent sur le dessus : un rond, des fois un p’tit « ploc » */if((tGobe-=dt*(.1+.9*c*c))<0){tGobe=al(2.2,7.5);const p=devant(e,al(6,16),6,-.7);if(p&&calme(...p)>.6){const y=niveau(...p);rond(RX+p[0],p[1],y,al(.28,.5));if(Math.random()<.45){plouc(.16,0,Math.hypot(p[0]-e.x,p[1]-e.z));if(Math.random()<.35)plouc(.13,al(.16,.3),12)}}}
   if(A&&e.n!==null){const D=A.D[e.n];if(fait<0)fait=D;if(D-fait>prochain){fait=D;prochain=al(90,330)/(k.petit?.8:1);if(B.length<max())naitre(e,A)}}
   voler(dt,e);gouter(dt);vivre(dt,e,A)}}}
