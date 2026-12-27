/* La route jusqu'au village : les vraies rues pis la rivière (© les contributeurs d'OpenStreetMap),
   avec des maisons inventées. Bâtie seulement quand on y va. 1 unité = 1 mètre. */
import {texJour,texSoir,texPorte} from './facade.js?v=2612262047';
import {neigeMat,rueMat,rubans,bancDeNeige} from './sol.js?v=2612262047';
import * as THREE from 'three';
import {signaler} from './signalisation.js?v=2612262047';
import {village} from './village.js?v=2612262047';
import {silhouette} from './silhouette.js?v=2612262047';
import {sentier} from './sentier.js?v=2612262047';
import {patinoire} from './patinoire.js?v=2612262047';

export const RX=5000; /* dans le jeu : x = x de la carte + RX */
export const surRoute=x=>x>3000&&x<8000;/* après 8000, c’est le chemin des poteaux */
const BOITE={x1:-1250,x2:2850,z1:-6900,z2:2700};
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
 const groupe=new THREE.Group();groupe.position.x=RX;groupe.visible=false;scene.add(groupe);
 let vil=null,sig=null,sen=null,pat=null,portes=[],voiesD=null,pret=null,fini=false,horsRue=()=>false,aPied=()=>false,dansZone_=()=>false,vuX=1e9,vuZ=1e9,aFaire=[];
 const bosquets=[],lots=[],rues=grille(30),maisons=grille(30),entrees=grille(12),troncs=grille(12),coins=[],TC=200,parCase=new Map();
 const coin=(x,z)=>{const i=Math.floor(x/TC),j=Math.floor(z/TC),key=i+','+j;let c=parCase.get(key);
  if(!c){c={x:(i+.5)*TC,z:(j+.5)*TC,sol:rubans(),g:new THREE.Group(),tas:new Map(),inst:new Map(),sapins:[]};parCase.set(key,c);coins.push(c);groupe.add(c.g)}return c};

 /* la rue la plus proche : { d : distance au bord (négatif = dessus), s : le bout de rue, x, z } */
 function proche(x,z,r=30,sauf=null){let m=null;for(const s of rues.pres(x,z,r)){if(s.id===sauf)continue;const p=surSeg(x,z,s),d=p.d-s.hw;if(!m||d<m.d)m={d,s,x:p.x,z:p.z}}return m}

 async function lire(){
  const D=await fetch('q/carte.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
  const inb=([x,z])=>x>BOITE.x1&&x<BOITE.x2&&z>BOITE.z1&&z<BOITE.z2;
  const eau=D.eau.filter(p=>p.some(inb)),cadres=eau.map(p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}/* la rivière est un long ruban : on la coupe en tranches pour chercher vite */const T=new Map();for(let i=0,j=p.length-1;i<p.length;j=i++){const lo=Math.floor(Math.min(p[i][1],p[j][1])/60),hi=Math.floor(Math.max(p[i][1],p[j][1])/60);for(let k=lo;k<=hi;k++)(T.get(k)||T.set(k,[]).get(k)).push(p[i],p[j])}return{a,b,c,d,T}}),mouille=(x,z)=>cadres.some(q=>{if(x<q.a||x>q.b||z<q.c||z>q.d)return false;const L=q.T.get(Math.floor(z/60));if(!L)return false;let d=false;for(let i=0;i<L.length;i+=2){const [a,b]=L[i],[c,e]=L[i+1];if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)d=!d}return d});

  /* ---------- les matières ---------- */
  const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
  const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  const bruit=(fond,a,b,n)=>toile(256,256,g=>{g.fillStyle=fond;g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?a:b;g.fillRect(rnd()*256,rnd()*256,1+rnd()*4,1+rnd()*3)}});
  const mats={jaune:M('#c99a2e',{roughness:.7}),blanc:M('#f4f7fb'),grande:rueMat('grande'),petite:rueMat('petite'),allee:rueMat('entree'),banc:neigeMat({force:.9})};

  /* ---------- le sol pis la rivière ---------- */
  {const L=BOITE.x2-BOITE.x1+500,P=BOITE.z2-BOITE.z1+500,g=new THREE.PlaneGeometry(L,P,8,16),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L/3.4,u.getY(i)*P/3.4);const s=new THREE.Mesh(g,neigeMat({force:1}));s.rotation.x=-Math.PI/2;s.position.set((BOITE.x1+BOITE.x2)/2,-.02,(BOITE.z1+BOITE.z2)/2);s.receiveShadow=true;groupe.add(s)}
  {const m=M('#24394a',{roughness:.18,metalness:.5});for(const p of eau){const f=new THREE.Shape(p.map(([x,z])=>new THREE.Vector2(x,-z)));const o=new THREE.Mesh(new THREE.ShapeGeometry(f),m);o.rotation.x=-Math.PI/2;o.position.y=.004;groupe.add(o)}}

  /* ---------- les rues : on les découpe en petits bouts ---------- */
  const voies=[];voiesD=voies;let id=0;
  const couper=(p,pas)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],[bx,bz]=p[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/pas));for(let j=1;j<=n;j++)o.push([ax+(bx-ax)*j/n,az+(bz-az)*j/n])}return o};
  for(const r of D.rues){let bout=[];const finir=()=>{if(bout.length>1)voies.push({n:r.n||'',g:r.g,hw:demi(r.g),p:couper(bout,4),id:id++});bout=[]};for(const q of couper(r.p,40)){if(inb(q))bout.push(q);else finir()}finir()}
  for(const v of voies)for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],s={ax,az,bx,bz,hw:v.hw,id:v.id,n:v.n};rues.mettre(ax,az,bx,bz,s)}

  /* ---------- les bâtiments : aux vraies places, mais inventés ---------- */
  const libreLot=(x,z,r)=>!maisons.pres(x,z,40).some(l=>Math.hypot(x-l.x,z-l.z)<r+l.r);
  const garder=l=>{l.r=Math.hypot(l.w,l.d)/2;lots.push(l);maisons.mettre(l.x,l.z,l.x,l.z,l)};
  const tourner=(x,z,a,w,d)=>{const p=proche(x,z,90),vx=p?p.x-x:0,vz=p?p.z-z:1;let m=null;for(let i=0;i<4;i++){const t=a+i*Math.PI/2,s=Math.sin(t)*vx+Math.cos(t)*vz;if(!m||s>m.s)m={s,t,w:i%2?d:w,d:i%2?w:d}}return m};
  /* les terrains des commerces : pas de maison, d’arbre ni de banc de neige dessus */
  const zones=[],dansZone=(x,z,m=0)=>zones.some(q=>{const s=Math.sin(q.t),c=Math.cos(q.t),dx=x-q.x,dz=z-q.z;return Math.abs(dx*c-dz*s)<q.w/2+m&&Math.abs(dx*s+dz*c)<q.d/2+m});
  dansZone_=dansZone;const zoner=l=>{const s=Math.sin(l.t),c=Math.cos(l.t),av=l.prof+2.3,e=av/2;zones.push({x:l.x+s*e,z:l.z+c*e,t:l.t,w:l.w+l.large,d:l.d+av+.6})};
  /* la profondeur entre la façade pis la rue */const devant=l=>{const s=Math.sin(l.t),c=Math.cos(l.t);let e=0;for(;e<24;e+=.4){const p=proche(l.x+s*(l.d/2+e),l.z+c*(l.d/2+e),30);if(p&&p.d<.2)break}return e};
  const gros=[];for(const b of D.bat)if(b.g==='church'||b.a||b.g==='school'||b.g==='retail'||b.g==='commercial'||/IGA|picerie|station/i.test(b.n||'')){const x=b.p.reduce((a,q)=>a+q[0],0)/b.p.length,z=b.p.reduce((a,q)=>a+q[1],0)/b.p.length;gros.push([x,z,Math.max(...b.p.map(q=>Math.hypot(q[0]-x,q[1]-z)))])}
  /* les nouveaux commerces : on leur trouve une vraie place au bord de la grand-rue */
  for(const[sorte,style,X,Z,w,d,prof,large]of[['pharmacie','pharmacie',74,-300,19,13,9,5],['sousmarin','sousmarin',74,-300,11,12,9,4],['station','express',754,-3225,15,11,15,7],['station','coin',198,-630,14,10,15,7],['poste','poste',452,-2816,12,11,7,4],['salon','salon',600,-3080,26,13,9,4],['garage','garage',470,-2900,23,12,12,5]]){let m=null;for(const v of voies){if(v.g!=='secondary'&&v.g!=='tertiary')continue;for(let i=2;i<v.p.length-2;i++){const[px,pz]=v.p[i],dd=Math.hypot(px-X,pz-Z);if(dd>260||m&&dd>m.dd)continue;const[a,b]=v.p[i-2],[e,f]=v.p[i+2],l=Math.hypot(e-a,f-b)||1;for(const c of[1,-1]){const nx=-(f-b)/l*c,nz=(e-a)/l*c,W=w+large,P=v.hw+.4+prof+2.3+d;let bon=true;for(let u=-1;u<=1.01&&bon;u+=.25)for(let q=v.hw+1.4;q<P+1&&bon;q+=3){const x=px+nx*q-nz*u*W/2,z=pz+nz*q+nx*u*W/2,o=proche(x,z,24);if(!inb([x,z])||mouille(x,z)||o&&o.d<.8||dansZone(x,z,1.5)||gros.some(g=>Math.hypot(g[0]-x,g[1]-z)<g[2]+5))bon=false}if(!bon)continue;const q=v.hw+.4+prof+2.3+d/2;m={dd,x:px+nx*q,z:pz+nz*q,t:Math.atan2(-nx,-nz)}}}}
   if(m){const l={x:m.x,z:m.z,w,d,t:m.t,sorte,style,large,prof,vrai:1};l.prof=Math.max(2,Math.min(prof+2,devant(l)-2.3));garder(l);zoner(l)}else console.warn('pas de place pour',style)}
  const VRAI={epicerie:'epicerie',station:'station',resto:'resto',mairie:'mairie',caserne:'caserne',magasin:'magasin'};
  for(const b of D.bat){const p=b.p;if(!p.every(inb))continue;let L=0,a=0;for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],l=Math.hypot(dx,dz);if(l>L){L=l;a=Math.atan2(-dz,dx)}}
   const c=Math.cos(a),s=Math.sin(a);let u1=1e9,u2=-1e9,v1=1e9,v2=-1e9;for(const [x,z] of p){const u=x*c-z*s,v=x*s+z*c;u1=Math.min(u1,u);u2=Math.max(u2,u);v1=Math.min(v1,v);v2=Math.max(v2,v)}
   const um=(u1+u2)/2,vm=(v1+v2)/2,x=um*c+vm*s,z=-um*s+vm*c;let w=u2-u1,d=v2-v1;if(w<2.5||d<2.5)continue;
   const sorte=b.g==='church'||b.a==='place_of_worship'?'eglise':b.g==='school'?'ecole':b.a==='fire_station'?'caserne':b.a==='restaurant'?'resto':b.a==='townhall'?'mairie':/IGA|picerie/i.test(b.n||'')?'epicerie':/station/i.test(b.n||'')?'station':/sucre/i.test(b.n||'')?'cabane':b.g==='retail'||b.g==='commercial'?'magasin':b.g==='garage'||b.g==='shed'||w*d<42?'remise':'maison';
   if(sorte==='maison'){w=Math.min(w,18);d=Math.min(d,12)}const o=tourner(x,z,a,w,d),pr=proche(x,z,60);if(pr&&pr.d<Math.min(o.w,o.d)/2+.4&&sorte==='maison')continue;
   if((sorte==='maison'||sorte==='remise')&&(!libreLot(x,z,3)||dansZone(x,z,Math.max(o.w,o.d)/2+1)))continue;const l={x,z,w:o.w,d:o.d,t:o.t,sorte};
   if(VRAI[sorte]&&w*d>40){l.vrai=1;l.style=VRAI[sorte];l.large=sorte==='caserne'?8:4;if(sorte==='magasin'){l.style=Math.hypot(x-641.7,z+3168)<20?'moto':Math.hypot(x-209,z+702)<20?'casse':'magasin';l.sorte=l.style==='casse'?'casse':l.style==='moto'?'moto':'quincaillerie'}/* on recule la façade quand la bâtisse colle à la rue */const e=devant(l),veut=sorte==='epicerie'?17:sorte==='caserne'?0:6;if(sorte==='caserne'){const g=Math.max(0,15-e);l.x-=Math.sin(l.t)*g;l.z-=Math.cos(l.t)*g}if(e<veut&&l.d>11){const g=Math.min(veut-e,l.d-(sorte==='epicerie'?28:9));if(g>0){l.x-=Math.sin(l.t)*g/2;l.z-=Math.cos(l.t)*g/2;l.d-=g}}l.prof=Math.max(1.2,Math.min(sorte==='station'?15:14,devant(l)-2.3));if(sorte==='epicerie')l.w=Math.min(l.w,42);zoner(l)}garder(l)}
  const teinte=()=>{const v=(210+rnd()*45)|0;return`rgb(${v},${v},${Math.min(255,v+4)})`};
  vil=village({groupe,scene,X:RX,vrai:(n,q)=>k.vrai?.(n,q),coin,lots,proche,maisons,entrees,mouille,voies,rnd,H,au,grille,petit:!!k.petit});vil.reserver();
  sen=sentier({groupe,scene,RX,petit:!!k.petit,voies,grille,mouille,entrees,maisons,proche,dire,gagner:n=>k.gagner?.(n),boire:q=>k.boire?.(q),arbreLoin:(x,z,h,r)=>{const c=coin(x,z);(c.inst.get('loin')||c.inst.set('loin',[]).get('loin')).push([new THREE.Matrix4().compose(V.set(x,0,z),q.setFromAxisAngle(Y,rnd()*6),S.set(r,h,r)),teinte()])}});if(!sen.tracer())sen=null;
  for(const v of voies){if(v.g==='service'||v.n==='Rue de l\'Écart'||v.n==='Rue Drouin')continue;let s=rnd()*30;
   for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az);s+=l;if(s<34)continue;s=0;const nx=-(bz-az)/l,nz=(bx-ax)/l;
    for(const c of[1,-1]){if(rnd()<.3)continue;const e=v.hw+H(11,17),x=bx+nx*c*e,z=bz+nz*c*e,w=H(7,11),d=H(6,8.5),pr=proche(x,z,40);if(dansZone(x,z,7)||!pr||pr.d<7.5||mouille(x,z)||!libreLot(x,z,Math.hypot(w,d)/2+4)||!inb([x,z]))continue;
     garder({x,z,w,d,t:Math.atan2(bx-x,bz-z),sorte:'maison'})}}}

  /* ---------- les maisons en copies (léger sur le téléphone) ---------- */
  const boite=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),plan=new THREE.PlaneGeometry(1,1);
  const prisme=(()=>{const g=new THREE.BufferGeometry(),a=[-.5,0,.5],b=[.5,0,.5],c=[.5,1,0],d=[-.5,1,0],e=[-.5,0,-.5],f=[.5,0,-.5],v=[a,b,c,a,c,d, f,e,d,f,d,c, b,f,c, e,a,d];g.setAttribute('position',new THREE.Float32BufferAttribute(v.flat(),3));g.computeVertexNormals();return g})();
  /* le revêtement : des planches de clin, dessinées dans la matière (aucun triangle de plus) */
  const clin=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float yM;').replace('#include <begin_vertex>','#include <begin_vertex>\nyM=(instanceMatrix*vec4(position,1.)).y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float yM;').replace('#include <color_fragment>','#include <color_fragment>\n{float u=yM/.17,w=fwidth(u),l=fract(u),k=1.-smoothstep(.25,.8,w);diffuseColor.rgb*=1.-k*(.26*(1.-smoothstep(0.,.10+w,l))+.07*(1.-l));}')};return m};
  const tJ=texJour(),tS=texSoir();
  const im={mur:[boite,clin(M('#ffffff',{roughness:.8}))],toit:[prisme,M('#ffffff',{roughness:.7,side:THREE.DoubleSide})],neige:[prisme,M('#eef2f8',{roughness:.95,side:THREE.DoubleSide})],
   cadre:[plan,M('#f4f4f1')],vitre:[plan,M('#ffffff',{map:tJ,roughness:.16,envMapIntensity:1.15})],veille:[plan,M('#ffffff',{map:tJ,roughness:.16,envMapIntensity:1.15,emissive:'#ffffff',emissiveMap:texSoir(true),emissiveIntensity:0})],chaud:[plan,M('#ffffff',{map:tS,roughness:.3,emissive:'#ffffff',emissiveMap:texSoir(true),emissiveIntensity:.42})],porte:[plan,M('#ffffff',{map:texPorte(),roughness:.55})],garage:[plan,M('#ffffff',{roughness:.6})],bloc:[boite,M('#ffffff')]};
  const q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3();
  const noter=(c,nom,l,lx,y,lz,sx,sy,sz,coul,ry=0)=>{const s=Math.sin(l.t),co=Math.cos(l.t);V.set(l.x+lx*co+lz*s,y,l.z-lx*s+lz*co);q.setFromAxisAngle(Y,l.t+ry);S.set(sx,sy,sz);const m=new THREE.Matrix4().compose(V,q,S);(c.inst.get(nom)||c.inst.set(nom,[]).get(nom)).push([m,coul])};
  const MURS=['#e9e7e0','#d8cdb4','#b9c6cc','#8f9e8a','#9a4a37','#c98a3c','#6e5644','#aab1b5','#cfc3a6','#57718a','#f1efe9','#7d8a93'],TOITS=['#2a2c31','#3a2c26','#6b2620','#2f4a3b','#35445a'],PORTES=['#f2f2ee','#7a2c22','#2f4a3b','#2d3f5c','#4a2f1c'];
  const fenetre=(c,l,lx,y,lz,w,h,ry)=>{const n=[Math.sin(ry),Math.cos(ry)];noter(c,'cadre',l,lx+n[0]*.03,y,lz+n[1]*.03,w+.16,h+.16,1,null,ry);{const v=rnd();noter(c,v<.22?'chaud':v<.60?'veille':'vitre',l,lx+n[0]*.06,y,lz+n[1]*.06,w,h,1,null,ry)}};
  const enseigne=(c,l,texte,y,large,fond='#23324a')=>{const t=toile(512,96,(g,w,h)=>{g.fillStyle=fond;g.fillRect(0,0,w,h);g.strokeStyle='#f4ead2';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#f4ead2';let p=50;do{g.font=`bold ${p}px system-ui,sans-serif`;p-=2}while(g.measureText(texte).width>w-44);g.textAlign='center';g.textBaseline='middle';g.fillText(texte,w/2,h/2+2)});
   const o=new THREE.Mesh(new THREE.PlaneGeometry(large,large*96/512),new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.15}));const s=Math.sin(l.t),co=Math.cos(l.t),lz=l.d/2+.12;o.position.set(l.x+lz*s,y,l.z+lz*co);o.rotation.y=l.t;c.g.add(o)};
  for(const l of lots){const c=coin(l.x,l.z),{w,d}=l,f=d/2;
   if(l.sorte==='remise'){const h=2.2,col=au(MURS);noter(c,'mur',l,0,0,0,w,h,d,col);noter(c,'toit',l,0,h,0,w+.4,.8,d+.4,au(TOITS));noter(c,'neige',l,0,h+.12,0,w+.45,.8,d+.25);noter(c,'garage',l,0,.95,f+.03,Math.min(2.4,w*.7),1.9,1,'#d9dcda');continue}
   if(l.sorte==='eglise'){const h=7,W=Math.min(Math.max(w,11),16),P=Math.min(Math.max(d,20),30),e={...l,w:W,d:P};
    noter(c,'mur',e,0,0,0,W,h,P,'#cfc9bb');noter(c,'toit',{...e,t:e.t+Math.PI/2},0,h,0,P+.6,4.6,W+.8,'#3a3f47');noter(c,'neige',{...e,t:e.t+Math.PI/2},0,h+.25,0,P+.7,4.6,W+.5);
    noter(c,'mur',e,0,0,P/2+1.6,5,15,5,'#d8d2c4');{const g=new THREE.ConeGeometry(3.6,9,4).translate(0,4.5,0),o=new THREE.Mesh(g,M('#4b525c',{metalness:.4,roughness:.45}));const s=Math.sin(e.t),co=Math.cos(e.t),lz=P/2+1.6;o.position.set(e.x+lz*s,15,e.z+lz*co);o.rotation.y=e.t+Math.PI/4;o.castShadow=true;c.g.add(o);
     for(const [a,b,y] of[[.22,2.4,24.6],[1.2,.22,25.1]]){const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,.22),M('#e8c56a',{metalness:.8,roughness:.3}));m.position.set(o.position.x,y,o.position.z);m.rotation.y=e.t;c.g.add(m)}}
    noter(c,'porte',e,0,1.6,P/2+4.13,2.4,3.2,1,'#5a3320');fenetre(c,e,0,7.2,P/2+4.11,1.5,2,0);fenetre(c,e,0,12,P/2+4.11,1,1.8,0);
    for(const s of[1,-1])for(let z=-P/2+3;z<P/2-2;z+=4.2)fenetre(c,e,s*W/2,3.4,z,1.2,3.2,s*Math.PI/2);enseigne(c,{...e,d:P+8.2},'Église',4,3.6);continue}
   if(l.vrai){l.h=4.4;continue}
   if(l.sorte!=='maison'){const ec=l.sorte==='ecole',ca=l.sorte==='caserne',h=l.h=ec?7:ca?5.2:l.sorte==='mairie'?4.6:3.8,col=ec?'#a5573f':ca?'#9c3027':au(['#d8cdb4','#57718a','#c98a3c','#8f9e8a']);
    noter(c,'mur',l,0,0,0,w,h,d,col);noter(c,'bloc',l,0,h,0,w+.5,.25,d+.5,'#44474d');noter(c,'bloc',l,0,h+.25,0,w-.4,.22,d-.4,'#eef2f8');
    if(ca){const n=Math.max(2,Math.min(4,w/5|0));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w-1.5)/n;noter(c,'cadre',l,x,1.75,f+.04,3.4,3.5,1);noter(c,'garage',l,x,1.7,f+.07,3.1,3.3,1,'#b8bdc2')}enseigne(c,l,'Caserne',4.3,Math.min(7,w*.6),'#7d1d16')}
    else{for(let e=0;e<(ec?2:1);e++)for(let x=-w/2+1.8;x<w/2-1.2;x+=ec?2.6:3){if(e===0&&Math.abs(x)<1.6)continue;fenetre(c,l,x,1.6+e*3.2,f,ec?1.5:2.1,1.5,0)}
     noter(c,'porte',l,0,1.15,f+.05,ec?2:1.4,2.3,1,ec?'#2d3f5c':'#e9eef2');enseigne(c,l,({ecole:'École',resto:'Resto du village',mairie:'Hôtel de ville',epicerie:'Épicerie du village',station:'Gaz du Nord',cabane:'Cabane à sucre'})[l.sorte]||'Magasin général',h-.55,Math.min(8,w*.7))}
    for(const s of[1,-1])for(let z=-d/2+2;z<d/2-1.5;z+=3.4)fenetre(c,l,s*w/2,1.6,z,1.2,1.2,s*Math.PI/2);continue}
   const etages=rnd()<.28?2:1,h=l.h=etages*2.6+.2,col=au(MURS),toit=au(TOITS),rise=H(1.1,2.1),dessus=1.45;
   noter(c,'mur',l,0,0,0,w,h,d,col);noter(c,'toit',l,0,h,0,w+.5,rise,d+.8,toit);noter(c,'neige',l,0,h+.16,0,w+.6,rise,d+.5);
   const pe=l.pe=rnd()<.5?0:H(-.12,.12)*w;noter(c,'cadre',l,pe,1.06,f+.02,1.12,2.14,1);noter(c,'porte',l,pe,1.02,f+.05,.95,2.02,1,au(PORTES));
   for(let e=0;e<etages;e++)for(const x of[-w*.3,w*.3]){fenetre(c,l,x,dessus+e*2.6,f,Math.min(1.5,w*.17),1,0);fenetre(c,l,x,dessus+e*2.6,-f,1,1,Math.PI)}
   for(const s of[1,-1])fenetre(c,l,s*w/2,dessus,0,1,1,s*Math.PI/2);
   if(rnd()<.55){const x=H(-.3,.3)*w;l.chem=[x,h+rise*1.3,-d*.18];noter(c,'bloc',l,x,h+rise*.35,-d*.18,.55,rise*.9,.55,'#4a4038')}
   const pr=proche(l.x,l.z,45);if(pr&&pr.d<22){const s=Math.sin(l.t),co=Math.cos(l.t),ox=w*.32*(rnd()<.5?1:-1),x0=l.x+ox*co+f*s,z0=l.z-ox*s+f*co,p2=proche(x0,z0,45);if(p2){const n=Math.ceil(Math.hypot(p2.x-x0,p2.z-z0)/2.5);for(let i=0;i<n;i++){const x=x0+(p2.x-x0)*(i+.5)/n,z=z0+(p2.z-z0)*(i+.5)/n;entrees.mettre(x,z,x,z,{x,z})}
       const L=Math.hypot(p2.x-x0,p2.z-z0),m=new THREE.Matrix4(),ang=Math.atan2(p2.x-x0,p2.z-z0);l.ent={x:x0,z:z0,a:ang,L,ox,hw:p2.s.hw};if(L>1){const t=coin(l.x,l.z),g_=Math.min(1.1,L*.3);t.sol.allee('allee',x0,z0,p2.x+(p2.x-x0)/L*g_,p2.z+(p2.z-z0)/L*g_,3.1)}}}}

  /* ---------- le pavé, les traces pis les bancs de neige ---------- */
  const tri=(c,nom,a,b,d)=>{(c.tas.get(nom)||c.tas.set(nom,[]).get(nom)).push(...a,...b,...d)};
  const carre=(c,nom,a,b,cc,dd)=>{tri(c,nom,a,b,cc);tri(c,nom,a,cc,dd)};
  for(const v of voies){const p=v.p,n=p.length,N=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
   const y=.016+(v.g==='secondary'?.008:v.g==='tertiary'?.006:v.g==='service'?0:.003)+(v.id%7)*.0004,pt=(i,e,h)=>[p[i][0]+N[i][0]*e,h,p[i][1]+N[i][1]*e];
   const haut=[1,-1].map(c=>p.map((_,i)=>{const x=p[i][0]+N[i][0]*c*(v.hw+.75),z=p[i][1]+N[i][1]*c*(v.hw+.75),a=proche(x,z,24,v.id);if(a&&a.d<1.3)return 0;if(entrees.pres(x,z,5).some(e=>Math.hypot(e.x-x,e.z-z)<2.2))return 0;if(dansZone(x,z,1.2))return 0;if(mouille(x,z))return 0;return .44+.30*Math.abs(Math.sin(i*.61+c*2+v.id))+.12*Math.sin(i*1.7+v.id)}));
   /* pas de p'tit tas tout seul au milieu d'une entrée */for(const h of haut)for(let i=0;i<h.length;){if(!h[i]){i++;continue}let j=i;while(j<h.length&&h[j])j++;if(j-i<3)h.fill(0,i,j);i=j}
   let lg=(v.id*3.7)%5;const mat=v.g==='secondary'||v.g==='tertiary'?'grande':v.g==='service'?'allee':'petite';
   for(let i=1;i<n;i++){const c=coin((p[i][0]+p[i-1][0])/2,(p[i][1]+p[i-1][1])/2),h=v.hw,l0=lg/(h*4);lg+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    c.sol.quad(mat,pt(i-1,h,y),pt(i,h,y),pt(i,-h,y),pt(i-1,-h,y),l0,lg/(h*4));
    if((v.g==='secondary'||v.g==='tertiary')&&i%3)carre(c,'jaune',pt(i-1,.07,y+.008),pt(i,.07,y+.008),pt(i,-.07,y+.008),pt(i-1,-.07,y+.008))}
   for(const [k_,s] of[[0,1],[1,-1]])bancDeNeige((q,R)=>coin(q[0],q[2]).sol.bande('banc',R),p,N,v.hw,s,haut[k_],v.id)}

  /* ---------- les sapins : détaillés au bord, simples au loin ---------- */
  const libre=(x,z,a,b)=>{const p=proche(x,z,30);return(!p||p.d>a)&&!dansZone(x,z,1.5)&&!mouille(x,z)&&!maisons.pres(x,z,30).some(l=>Math.hypot(x-l.x,z-l.z)<l.r+b)&&!entrees.pres(x,z,6).some(e=>Math.hypot(e.x-x,e.z-z)<2.6)};
  for(const v of voies){let s=rnd()*20;for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1;s+=l;if(s<22)continue;s=0;const nx=-(bz-az)/l,nz=(bx-ax)/l;
    for(const c of[1,-1]){const e=v.hw+H(4,22),x=bx+nx*c*e+H(-6,6),z=bz+nz*c*e+H(-6,6);const r=H(1.4,2.4);if(rnd()<.35||!libre(x,z,r*1.6+2.5,r))continue;coin(x,z).sapins.push([x,z,H(6,12),r,0]);troncs.mettre(x,z,x,z,{x,z})}}}
  const loin=[],pas=new Set();for(const v of voies)for(let i=0;i<v.p.length;i+=3){const I=Math.floor(v.p[i][0]/15),J_=Math.floor(v.p[i][1]/15);for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++)pas.add((I+a)*4096+J_+b)}
  for(const cle_ of pas){const J0=((cle_+2048)%4096+4096)%4096-2048,x=(cle_-J0)/4096*15,z=J0*15;if(x<BOITE.x1||x>BOITE.x2||z<BOITE.z1||z>BOITE.z2)continue;const a=x+H(-6,6),b=z+H(-6,6);const p=proche(a,b,60);if(rnd()<(p&&p.d<34?.5:.16)||!p||p.d>130||p.d<20||!libre(a,b,20,7))continue;loin.push([a,b,H(6,13),H(1.6,3)])}
  /* un sapin de loin : des étages de branches inégales, la neige au bout (~100 triangles) */
  const cone=(()=>{const pos=[],nor=[],col=[],A=new THREE.Color();let g_=11;const r_=()=>(g_=(g_*48271)%2147483647)/2147483647;const N=8,V_=['#12201a','#16271f','#1b2e25','#21372c','#294135','#35503f','#5d7468','#a9b8ba'];
   for(let q=0;q<N;q++){const u=q/N,r=(1-u)**.92,y=.035+u*.90,h=Math.min(1,y+.26*(1-u*.45)),n=q<3?8:q<6?6:5;for(let i=0;i<n;i++){const a=(i+q*.37)/n*Math.PI*2,k=.72+.42*r_(),d=.02+.045*r_(),L=.55/n*Math.PI*2,P=(t,e,Y)=>[Math.cos(t)*r*e,Y,Math.sin(t)*r*e],S_=[0,h,0],p1=P(a-L,.62*k,y+.05),p2=P(a,k,y-d+.02),p3=P(a+L,.62*k,y+.05),nv=r_()<.62?'#c3ced6':'#7d9089';
     for(const [t,cs] of[[[S_,p2,p1],[V_[q],nv,V_[q]]],[[S_,p3,p2],[V_[q],V_[q],nv]]])t.forEach((v,j)=>{pos.push(...v);const l=Math.hypot(v[0],.55*r+.12,v[2])||1;nor.push(v[0]/l,(.55*r+.12)/l,v[2]/l);A.set(cs[j]);col.push(A.r,A.g,A.b)})}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g})();
  const portrait=silhouette(k.rendu?.(),epinettes);im.loin=portrait?[portrait.geo,portrait.mat]:[cone,M('#ffffff',{vertexColors:true,side:THREE.DoubleSide,roughness:.95})];
  for(const [x,z,h,r] of loin){const c=coin(x,z);(c.inst.get('loin')||c.inst.set('loin',[]).get('loin')).push([new THREE.Matrix4().compose(V.set(x,0,z),q.setFromAxisAngle(Y,rnd()*6),S.set(r,h,r)),teinte()]);troncs.mettre(x,z,x,z,{x,z})}

  /* ---------- les pancartes de rue, les poteaux pis la bienvenue ---------- */
  const poteau=(c,x,z,h,r=.09)=>(c.inst.get('poteau')||c.inst.set('poteau',[]).get('poteau')).push([new THREE.Matrix4().compose(V.set(x,0,z),q.identity(),S.set(r*2,h,r*2)),null]);
  im.poteau=[boite,M('#5a4636')];
  const pancarte=(x,z,a,texte,fond,large,y)=>{const t=toile(512,96,(g,w,h)=>{g.fillStyle=fond;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';let p=54;do{g.font=`bold ${p}px system-ui,sans-serif`;p-=2}while(g.measureText(texte).width>w-36);g.textAlign='center';g.textBaseline='middle';g.fillText(texte,w/2,h/2+2)});
   const c=coin(x,z),m=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.2});for(const s of[0,Math.PI]){const o=new THREE.Mesh(new THREE.PlaneGeometry(large,large*96/512),m);o.position.set(x+Math.sin(a+s)*.06,y,z+Math.cos(a+s)*.06);o.rotation.y=a+s;c.g.add(o)}poteau(c,x,z,y)};
  const grandes=voies.filter(v=>v.g==='secondary'||v.g==='tertiary');
  {const vus=new Set();for(const v of voies){if(!v.n||v.g==='secondary'||v.g==='tertiary'||vus.has(v.n))continue;for(const bout of[0,v.p.length-1]){const [x,z]=v.p[bout],a=proche(x,z,12,v.id);if(!a||a.d>1.5||!grandes.some(g=>g.id===a.s.id))continue;
     const j=bout?Math.max(0,bout-3):Math.min(v.p.length-1,3),dx=v.p[j][0]-x,dz=v.p[j][1]-z,l=Math.hypot(dx,dz)||1,px=x+dx/l*7-dz/l*(v.hw+2),pz=z+dz/l*7+dx/l*(v.hw+2);if(proche(px,pz,20)?.d<.8)continue;vus.add(v.n);pancarte(px,pz,Math.atan2(dx,dz)+Math.PI/2,v.n,'#1f6b45',2.6,2.5);break}}}
  for(const v of grandes){let s=0;for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1;s+=l;if(s<36)continue;s=0;const x=bx-(bz-az)/l*(v.hw+2.6),z=bz+(bx-ax)/l*(v.hw+2.6);if(proche(x,z,20)?.d>.6&&!dansZone(x,z,.5)){poteau(coin(x,z),x,z,8.5,.13);vil.poteau(x,z,Math.atan2(bx-ax,bz-az),v.id);troncs.mettre(x,z,x,z,{x,z})}}}
  {const vers=(zz)=>{let m=null;for(const v of grandes)for(let i=1;i<v.p.length;i++){const d=Math.abs(v.p[i][1]-zz);if(v.n==='Avenue Sainte-Brigitte'&&(!m||d<m.d))m={d,v,i}}return m};
   const m=vers(-2350);if(m){const [ax,az]=m.v.p[m.i-1],[bx,bz]=m.v.p[m.i],l=Math.hypot(bx-ax,bz-az)||1,s=(bz<az)?1:-1,tx=(bx-ax)/l*s,tz=(bz-az)/l*s,x=bx-tz*(m.v.hw+4),z=bz+tx*(m.v.hw+4),a=Math.atan2(-tx,-tz);
    pancarte(x,z,a,'Bienvenue à Sainte-Brigitte-de-Laval','#23324a',6.4,3)}}

  sig=signaler({brut:D.rues.map(r=>({...r,p:r.p.filter(inb)})).filter(r=>r.p.length>1),demi,proche,vil,coin,lots,voies,troncs,dire,groupe,petit:!!k.petit,mal:k.mal,bon:k.bon});
  vil.batir();sen?.batir(vil,coin,rnd);pat=patinoire({...k,vil,groupe,scene,RX,petit:!!k.petit,mot:(t,d=2200)=>dire(t,d)});
  /* les portes : on rentre partout */const ENTRE={resto:['resto','🚪 Entrer chez Ti-Gus'],casse:['casse','🚪 Entrer chez Lulu'],epicerie:['epicerie','🚪 Entrer à l’épicerie'],pharmacie:['pharmacie','🚪 Entrer à la pharmacie'],sousmarin:['sousmarin','🚪 Entrer au Sous-Marin Vert'],quincaillerie:['quincaillerie','🚪 Entrer à la quincaillerie'],moto:['moto','🚪 Entrer voir les motos'],poste:['poste','🚪 Entrer au bureau de poste'],salon:['salon','🚪 Entrer aux Galeries'],mairie:['mairie','🚪 Entrer à l’hôtel de ville'],caserne:['caserne','🚪 Entrer à la caserne'],eglise:['eglise','🚪 Entrer à l’église'],station:[null,'🚪 Entrer au dépanneur'],garage:['garage','🔧 Le garage']};
  portes=lots.filter(l=>(ENTRE[l.sorte]||l.sorte==='cabane')&&proche(l.x,l.z,90)).map(l=>{const eg=l.sorte==='eglise',ca=l.sorte==='caserne',[x,z]=eg?vil.sur(l,0,Math.min(Math.max(l.d,20),30)/2+5.6):ca?vil.sur(l,4.1,l.d/2+1.3):vil.sur(l,l.vrai?l.pe||0:0,l.d/2+1.2);const pr=proche(x,z,120);let loin=null;if(pr&&pr.d>14&&!l.vrai){loin={ax:x,az:z,bx:pr.x,bz:pr.z};const L=Math.hypot(pr.x-x,pr.z-z),g_=1;coin(x,z).sol.allee('allee',x,z,pr.x+(pr.x-x)/L*g_,pr.z+(pr.z-z)/L*g_,3.4)}
   const e=ENTRE[l.sorte];return{x,z,loin,lot:l,l:l.sorte==='cabane'?[['🍁 De la tire sur la neige',()=>k.boire?.('tire',l.t)]]:l.sorte==='garage'?[['🔧 Le garage : reviens avec ton char',()=>k.dire?.('🔧 Embarque dans ton char pis avance-le devant une porte',3200)]]:[[e[1],()=>k.entrer?.({x:x+RX,z,cap:l.t},e[0])]]}});
  /* ---------- on fabrique les morceaux ---------- */
  for(const c of coins){c.sol.cuire(mats,c.g);
   for(const [nom,a] of c.tas){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const nb=a.length/3,no=new Float32Array(a.length),uv=new Float32Array(nb*2);for(let i=0;i<nb;i++){uv[i*2]=a[i*3]/2.6;uv[i*2+1]=a[i*3+2]/2.6}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    {for(let i=0;i<a.length;i+=9){const ny=(a[i+5]-a[i+2])*(a[i+6]-a[i])-(a[i+3]-a[i])*(a[i+8]-a[i+2]);if(ny<0)for(let j=0;j<3;j++){const t=a[i+3+j];a[i+3+j]=a[i+6+j];a[i+6+j]=t}}g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));for(let i=1;i<no.length;i+=3)no[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(no,3))}
    const m=mats[nom];m.side=THREE.DoubleSide;const o=new THREE.Mesh(g,m);o.receiveShadow=true;c.g.add(o)}
   for(const [nom,L] of c.inst){const [g,m]=im[nom],o=new THREE.InstancedMesh(g,m,L.length),C=new THREE.Color();L.forEach(([mx,coul],i)=>{o.setMatrixAt(i,mx);if(coul)o.setColorAt(i,C.set(coul))});
    o.castShadow=nom==='mur'||nom==='toit';o.receiveShadow=nom!=='loin';o.computeBoundingSphere();c.g.add(o)}
   /* les vrais sapins : bâtis quand t'arrives proche ; de loin, leur portrait */
   if(c.sapins.length){if(!portrait)epinettes(c.g,c.sapins,false,true);else{const B=new Map();for(const a of c.sapins){const j=Math.floor(a[0]/45)+','+Math.floor(a[1]/45);(B.get(j)||B.set(j,[]).get(j)).push(a)}
     for(const L of B.values()){const o=new THREE.InstancedMesh(portrait.geo,portrait.mat,L.length);let x=0,z=0;L.forEach((a,i)=>{o.setMatrixAt(i,new THREE.Matrix4().compose(V.set(a[0],a[4]||0,a[1]),q.setFromAxisAngle(Y,i*1.7),S.set(a[3],a[2],a[3])));x+=a[0]/L.length;z+=a[1]/L.length});o.computeBoundingSphere();o.receiveShadow=false;c.g.add(o);bosquets.push({c,x,z,L,o,g:null})}}}
   c.tas=c.inst=c.sapins=null;c.g.visible=false;c.g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()})}
  aPied=(x,z)=>!mouille(x,z)&&!maisons.pres(x,z,30).some(l=>{if(l.libre)return false;const s=Math.sin(l.t),c=Math.cos(l.t),dx=x-l.x,dz=z-l.z,eg=l.sorte==='eglise';return Math.abs(dx*c-dz*s)<(eg?Math.min(Math.max(l.w,11),16):l.w)/2+.45&&Math.abs(dx*s+dz*c)<(eg?Math.min(Math.max(l.d,20),30)+8.6:l.d)/2+.45})&&!troncs.pres(x,z,3).some(l=>Math.hypot(x-l.x,z-l.z)<.5);
  horsRue=(x,z)=>!mouille(x,z)&&!vil.plein(x,z,.9)&&!maisons.pres(x,z,24).some(l=>Math.hypot(x-l.x,z-l.z)<l.r*.82)&&!troncs.pres(x,z,3).some(l=>Math.hypot(x-l.x,z-l.z)<.55);
  /* la nuit : les fenêtres s'allument, les lampadaires font des ronds de lumière */k.heure?.abonner((n,m)=>{im.veille[1].emissiveIntensity=.95*n;im.veille[1].envMapIntensity=im.vitre[1].envMapIntensity=1.15-.8*n;im.chaud[1].emissiveIntensity=.42+.75*n;vil.nuit(n,m)});
  fini=true}

 return{
  charger(){return pret||(pret=lire().catch(e=>{pret=null;console.warn('route',e);dire('La route n’a pas pu se charger. Vérifie ta connexion.');throw e}))},
  pret:()=>fini,
  /* on reste sur les rues pis leurs accotements */
  permis(x,z){if(!fini)return false;const lx=x-RX,dn=k.interieur?.()?.permis(lx,z);if(dn===true||dn===false)return dn;const a=pat?.permis(lx,z);if(a===true||a===false)return a;if(vil.plein(lx,z,.25)||k.vehicules?.(lx,z,.22))return false;const s=sen?.permis(lx,z);if(s===true||s===false)return s;const p=proche(lx,z,30);return!!p&&(p.d<.9||(p.d<17||dansZone_(lx,z,.5))&&aPied(lx,z))||portes.some(q=>q.loin&&surSeg(lx,z,q.loin).d<1.6)},
  /* en char : le garage */actionsChar(x,z){if(!fini)return[];const lx=x-RX,l=lots.find(l=>l.sorte==='garage');if(!l||Math.hypot(l.x-lx,l.z-z)>34)return[];const s=Math.sin(l.t),c=Math.cos(l.t),dx=lx-l.x,dz=z-l.z,u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)>l.w/2+2||v<l.d/2-1||v>l.d/2+l.prof+2)return[];const[a,b]=vil.sur(l,Math.max(-l.w/2+3,Math.min(l.w/2-3,u)),l.d/2+6.2);return[['🔧 Entrer au garage',()=>k.entrer?.({x:a+RX,z:b,cap:l.t},'garage'),'lance']]},
  actions(x,z){if(!fini)return[];const lx=x-RX,di=k.interieur?.();if(di?.actif())return di.actions(lx,z);const L=[...(pat?.actions(lx,z)||[]),...(sen?.actions(lx,z)||[]),...(k.extras?.(lx,z)||[])];for(const q of portes)if(Math.hypot(q.x-lx,q.z-z)<2.3)L.push(...q.l);return L},/* où arriver pour visiter une place ; en char, sur la rue la plus proche */
  place(id,auto,lot_=null){if(!fini)return null;let x,z,c=null;const D=(l,e)=>vil.sur(l,0,e);if(id==='patinoire'&&pat){[x,z]=pat.w(8.6,8.7);c=pat.L.t+Math.PI}else if(id==='sentier'&&sen){const e=sen.entree();x=e.x-e.ux*1.5;z=e.z-e.uz*1.5;c=e.a+Math.PI}else{const l=lot_||lots.find(l=>l.sorte===id);if(!l)return null;if(id==='eglise'){[x,z]=D(l,Math.min(Math.max(l.d,20),30)/2+9.5)}else{[x,z]=D(l,l.d/2+2.6)}c=l.t+Math.PI}
   const p=proche(x,z,60);if(p&&(auto||!this.permis(x+RX,z))){const s=p.s,l=Math.hypot(s.bx-s.ax,s.bz-s.az)||1;x=p.x;z=p.z;if(auto)c=Math.atan2((s.bx-s.ax)/l,(s.bz-s.az)/l)}return{x:x+RX,z,cap:c}},patin:()=>pat,sentier:()=>sen,portes:()=>portes,
  /* en char, on peut monter dans le banc de neige pis un peu dans le champ */
  casser:(x,z,...a)=>fini?vil.casser(x-RX,z,...a).map(q=>({...q,x:q.x+RX})):[],village:()=>vil,
  permisAuto(x,z,tt=0){if(!fini)return false;const lx=x-RX;if(k.vehicules?.(lx,z,.05))return false;const p=proche(lx,z,30);if(p&&p.d<1.2)return true;if(tt===2)return parCase.has(Math.floor(lx/TC)+','+Math.floor(z/TC))&&horsRue(lx,z);return!!p&&p.d<(tt?26:11)&&horsRue(lx,z)},
  /* ta voie, sur la rue la plus proche */
  surLaRoute(x,z,cap){if(!fini)return null;const lx=x-RX;let p=null;for(const r of[30,60,120,240])if(p=proche(lx,z,r))break;if(!p)return null;const s=p.s,l=Math.hypot(s.bx-s.ax,s.bz-s.az)||1;let ux=(s.bx-s.ax)/l,uz=(s.bz-s.az)/l;if(ux*Math.sin(cap)+uz*Math.cos(cap)<0){ux=-ux;uz=-uz}const e=Math.min(2.1,s.hw*.42);return{x:p.x-uz*e+RX,z:p.z+ux*e,cap:Math.atan2(ux,uz)}},
  neige(x,z){if(!fini)return 0;const p=proche(x-RX,z,30);if(!p||p.d<.1)return 0;const b=Math.max(0,1-Math.abs(p.d-.8)/.9);return Math.max(.42*b,p.d>.9?.3:0)},
  nom(x,z){const p=fini&&proche(x-RX,z,30);return p&&p.s.n?p.s.n:'Sainte-Brigitte'},
  /* rendu au coin de chez vous, en prenant votre rue */
  versChezMoi(x,z){const lx=x-RX,d=Math.hypot(lx-J[0],z-J[1]);if(!fini||d<12||d>70)return false;const p=proche(lx,z,30);return!!p&&p.s.n==='Rue de l\'Écart'&&p.d<0},
  /* on n'affiche que ce qui est proche */
  maj(joueur,dt=.016,oeil=null){const la=surRoute(joueur.x);groupe.visible=la&&fini;if(fini&&la&&aFaire.length){const b=aFaire.shift();if(!b.g){b.g=new THREE.Group();epinettes(b.g,b.L,false,true,true);b.g.traverse(o=>{o.matrixAutoUpdate=false});b.c.g.add(b.g);b.o.visible=false}}if(fini){if(la)sig?.maj(dt,joueur.x-RX,joueur.z,k.conduite?.()||null);vil.maj(dt,joueur.x-RX,joueur.z,oeil,la);sen?.maj(dt,joueur.x-RX,joueur.z,la);pat?.maj(dt,joueur.x-RX,joueur.z,la)}if(!groupe.visible){vuX=1e9;return}const x=joueur.x-RX,z=joueur.z;if(Math.hypot(x-vuX,z-vuZ)<20)return;vuX=x;vuZ=z;
   for(const c of coins)c.g.visible=Math.hypot(c.x-x,c.z-z)<370;
   const PR=k.petit?40:58;aFaire=bosquets.filter(b=>{const p=Math.hypot(b.x-x,b.z-z)<PR+(b.g?.visible?8:0);if(p&&!b.g)return true;if(b.g){b.g.visible=p;b.o.visible=!p}return false}).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))},
  frein:(x,z,...a)=>sig?sig.frein(x-RX,z,...a):99,signaux:()=>sig,station:(X,Z)=>{const L=lots.filter(l=>l.pompes);if(X===undefined)return L[0]||null;let m=null,d=1e9;for(const l of L){const e=Math.hypot(l.x+RX-X,l.z-Z);if(e<d){d=e;m=l}}return m},vil:()=>vil,surPlace:(x,z)=>dansZone_(x,z),lots:()=>lots,voies:()=>fini?voiesD:null,X:RX,
  village:()=>vil,etat:()=>({...vil?.etat?.(),coins:coins.length,vus:coins.filter(c=>c.g.visible).length})}}
