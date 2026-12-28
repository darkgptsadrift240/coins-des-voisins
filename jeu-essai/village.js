/* Le village habité : galeries, abris Tempo, chars dans les cours, lumières de Noël, fils électriques, pancartes, montagnes autour.
   Tout est inventé. Chaque morceau de 200 m est cuit en un seul objet quand on s'en approche, pis jeté quand on est loin : ça reste léger. */
import * as THREE from 'three';
import {hauteur} from './relief.js';
import {SAISON} from './terrain.js';
import {noel} from './saison.js';
const HIVER_=SAISON.value<.5,NOEL=noel()&&HIVER_,NOELS=new Set(['guirc','guirb','guirf','sapinlum','renne','couronne']);
/* ce qui revole quand un char rentre dedans : [rayon, sorte] */
const CASSE={bonhomme:[.42,'neige'],boite:[.24,'objet'],bac:[.36,'objet'],renne:[.42,'objet'],banc:[.62,'objet']};
/* ce qui a un vrai modèle détaillé quand t’es proche (proches.js) */
const VRAIS=new Set(['berline','vus','pickup','banc','borne','bac','boite','lampe']);
const PI=Math.PI,C_=new THREE.Color();
/* le menu : on le voit pas à 150 mètres */
const MENU=new Set(['bac','boite','borne','renne','couronne','bonhomme','guirc','guirb','guirf','moto','banc','basket','corde']);

/* ---------- les modèles : des petites formes soudées, une seule fois ---------- */
const G={b:(w,h,d)=>new THREE.BoxGeometry(w,h,d),c:(a,b,h,n=8,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),s:(r,a=8,b=6)=>new THREE.SphereGeometry(r,a,b),k:(r,h,n=7)=>new THREE.ConeGeometry(r,h,n),o:r=>new THREE.TetrahedronGeometry(r*1.5,0),t:(r,e,a=6,b=14)=>new THREE.TorusGeometry(r,e,a,b)};
/* p : [forme, couleur ('T' = prend la couleur donnée), x,y,z, rx,ry,rz, lumière (0 non, 1 fixe, 2 clignote)] */
function modele(P){const S=[[],[]];for(const [g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,l=0] of P){const q=g.clone();if(rx||ry||rz)q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));q.translate(x,y,z);S[l?1:0].push([q,c,l])}
 return S.map(L=>{let n=0,m=0;for(const [g] of L){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}const p=new Float32Array(n*3),no=new Float32Array(n*3),c=new Uint8Array(n*4),t=new Uint8Array(n),i=new Uint16Array(m);let a=0,b=0;
  for(const [g,co,l] of L){const k=g.attributes.position.count;p.set(g.attributes.position.array,a*3);no.set(g.attributes.normal.array,a*3);C_.set(co==='T'?'#ffffff':co);for(let j=0;j<k;j++){c[(a+j)*4]=C_.r*255;c[(a+j)*4+1]=C_.g*255;c[(a+j)*4+2]=C_.b*255;c[(a+j)*4+3]=l===2?0:255;t[a+j]=co==='T'?1:0}
   if(g.index)for(let j=0;j<g.index.count;j++)i[b++]=g.index.array[j]+a;else for(let j=0;j<k;j++)i[b++]=a+j;a+=k}
  return{n,m,p,no,c,t,i}})}
/* le côté d'un char, extrudé : c'est ce qui fait qu'on le reconnaît */
const profil=(pts,l)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));return new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:1,curveSegments:1}).translate(0,0,-l/2).rotateY(-PI/2)};
function char(caisse,cabine,vitres,roues,{l=1.62,r=.33,neige}={}){const P=[[profil(caisse,l),'T'],[profil(cabine,l-.22),'T']];
 for(const v of vitres)P.push([profil(v,l-.13),'#0d1318']);
 for(const z of roues)for(const s of[1,-1])P.push([G.c(r,r,.22,10),'#101114',s*(l/2-.05),r,z,0,0,PI/2],[new THREE.CircleGeometry(r*.6,8),'#9aa1a8',s*(l/2+.065),r,z,0,s*PI/2]);
 for(const [w,h,d,x,y,z] of neige)P.push([G.b(w,h,d),'#f3f6fb',x,y,z]);
 const z1=Math.max(...caisse.map(p=>p[0])),z0=Math.min(...caisse.map(p=>p[0]));for(const s of[1,-1])P.push([G.b(.34,.14,.06),'#e9eef2',s*.56,.66,z1+.05],[G.b(.30,.13,.06),'#8c1414',s*.60,.72,z0-.05]);P.push([G.b(l*.8,.1,.06),'#15181c',0,.42,z1+.05],[G.b(l*.8,.1,.06),'#15181c',0,.42,z0-.05]);return modele(P)}
let MOD=null;
function modeles(){if(MOD)return MOD;const M=MOD={};
 M.b=modele([[G.b(1,1,1).translate(0,.5,0),'T']]);M.c=modele([[G.c(1,1,1,8).translate(0,.5,0),'T']]);
 M.berline=char([[-2.15,.28],[2.15,.28],[2.2,.62],[1.95,.86],[.95,.98],[-1.55,1.0],[-2.12,.92]],[[-1.62,.96],[.98,.96],[.28,1.44],[-.98,1.46]],[[[-1.42,1.0],[-.28,1.0],[-.28,1.38],[-.92,1.38]],[[-.18,1.0],[.78,1.0],[.24,1.37],[-.18,1.38]]],[1.32,-1.32],{neige:[[1.3,.10,1.25,0,1.55,-.36],[1.35,.07,.85,0,1.0,1.42]]});
 M.vus=char([[-2.2,.34],[2.15,.34],[2.2,.8],[1.95,1.0],[1.0,1.08],[-2.18,1.1]],[[-2.12,1.04],[1.0,1.04],[.42,1.68],[-1.95,1.70]],[[[-1.92,1.14],[-1.02,1.14],[-1.02,1.60],[-1.80,1.60]],[[-.92,1.14],[-.05,1.14],[-.05,1.60],[-.92,1.60]],[[.05,1.14],[.80,1.14],[.38,1.59],[.05,1.60]]],[1.35,-1.35],{l:1.7,r:.37,neige:[[1.38,.12,2.1,0,1.79,-.78],[1.4,.08,.8,0,1.10,1.42]]});
 M.pickup=char([[-2.75,.42],[2.6,.42],[2.65,.9],[2.35,1.08],[1.35,1.14],[-2.7,1.14]],[[-.75,1.1],[1.4,1.1],[.85,1.80],[-.62,1.82]],[[[-.62,1.18],[.14,1.18],[.14,1.72],[-.52,1.72]],[[.24,1.18],[1.18,1.18],[.80,1.71],[.24,1.72]]],[1.65,-1.7],{l:1.78,r:.41,neige:[[1.5,.12,1.2,0,1.91,.1],[1.5,.10,1.7,0,1.18,-1.75]]});
 /* l'abri Tempo : la vraie marque de l'hiver au Québec (toile blanche, arceaux, p'tites fenêtres) */
 {const P=[],n=9,R=1.62,arc=[];for(let i=0;i<=n;i++){const a=PI*i/n;arc.push([Math.cos(a)*R,Math.max(0,Math.sin(a))**.62*2.45])}
  const pos=[],idx=[];for(const z of[-3.05,3.05])for(const [x,y] of arc)pos.push(x,y,z);for(let i=0;i<n;i++)idx.push(i,i+1,n+1+i, i+1,n+2+i,n+1+i, i,n+1+i,i+1, i+1,n+1+i,n+2+i);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const g2=g.toNonIndexed();g2.computeVertexNormals();P.push([g2,'#e4e8ec']);
  for(const z of[-3.05,-1.02,1.02,3.05])for(let i=0;i<n;i++){const [x1,y1]=arc[i],[x2,y2]=arc[i+1],l=Math.hypot(x2-x1,y2-y1);P.push([G.b(l,.05,.05),'#8d949b',(x1+x2)/2*1.012,(y1+y2)/2*1.012,z,0,0,Math.atan2(y2-y1,x2-x1)])}
  for(const s of[1,-1])for(const z of[-1.9,0,1.9])P.push([G.b(.03,.5,.8),'#9fb7c4',s*1.63,1.15,z]);
  P.push([new THREE.CircleGeometry(1.55,12,0,PI).scale(1,1.52,1).rotateY(PI),'#dfe4e9',0,.02,-3.0],[new THREE.CircleGeometry(1.55,12,0,PI).scale(1,1.52,1),'#c4cad1',0,.02,-2.98]);P.push([G.b(1.5,.10,5.6),'#f7f9fc',0,2.46,0]);M.tempo=modele(P)}
 M.neige_=modele([[G.s(1,9,5).scale(1,.42,1),'#f1f4fa']]);
 {const o='#1b1b1d',P=[[G.s(.46,9,6),'#f4f7fc',0,.40,0],[G.s(.34,8,5),'#f4f7fc',0,1.0,0],[G.s(.235,8,5),'#f4f7fc',0,1.47,0],[G.k(.045,.26,6),'#e8782a',0,1.47,.34,PI/2],[G.c(.18,.2,.16,9),'T',0,1.70,0],[G.s(.07,6,5),'#f4f4f4',0,1.82,0],[G.t(.20,.055,4,9),'T',0,1.25,0,PI/2],[G.b(.09,.34,.05),'T',.12,1.08,.30]];for(const s of[1,-1])P.push([G.s(.028,5,4),o,s*.09,1.55,.205],[G.c(.018,.026,.72,5),'#5a4030',s*.60,1.12,0,0,0,s*-1.05]);for(const y of[.92,1.06])P.push([G.s(.03,5,4),o,0,y,.33]);M.bonhomme=modele(P)}
 M.boite=modele([[G.b(.08,1.05,.08),'#6a4c33',0,.52,0],[G.b(.22,.22,.44),'T',0,1.14,0],[G.b(.24,.05,.46),'#f3f6fb',0,1.27,0],[G.b(.02,.16,.05),'#c22a22',.13,1.24,-.1]]);
 M.bac=modele([[G.b(.52,.86,.60),'T',0,.50,0],[G.b(.58,.07,.68),'T',0,.96,.02],[G.b(.50,.05,.55),'#f3f6fb',0,1.02,0],[G.c(.09,.09,.60,8),'#141416',0,.09,-.26,0,0,PI/2]]);
 {const P=[[G.b(1.95,1.0,.36),'#4a3423',.03,.52,0]];for(let r=0;r<5;r++)for(let i=0;i<9;i++)for(const f of[0,PI]){const X=(i-4)*.215+(r%2?.1:0),q=[new THREE.CircleGeometry(.102,6),['#8a6242','#77512f','#9a7350'][(r*5+i*3)%3]],e=[new THREE.CircleGeometry(.078,5),'#d2a878'],Y=.12+r*.19;P.push([...q,X,Y,f?-.20:.20,0,f],[...e,X,Y,f?-.215:.215,0,f])}P.push([G.b(2.15,.14,.5),'#f3f6fb',.03,1.12,0]);M.corde=modele(P)}
 M.octo=modele([[new THREE.CylinderGeometry(.5,.5,.03,8).rotateX(PI/2).rotateZ(PI/8),'#9aa0a6',0,0,0]]);
 M.moto=modele([[profil([[-1.25,.32],[.95,.30],[1.35,.52],[.95,.78],[.35,.86],[-.1,.66],[-1.2,.70]],.62),'T'],[G.b(.40,.26,.05),'#26323b',0,1.02,.42,-.6],[G.b(.42,.14,1.1),'#17181b',0,.80,-.62],[G.b(.40,.18,1.9),'#0f1012',0,.16,-.25],[G.b(.13,.05,1.0),'#d9dde2',.38,.06,1.05],[G.b(.13,.05,1.0),'#d9dde2',-.38,.06,1.05],[G.b(.70,.04,.04),'#101114',0,1.0,.16],[G.b(.45,.07,.9),'#f3f6fb',0,.90,-.62]]);
 M.basket=modele([[G.c(.05,.07,3.0,7),'#26292e',0,1.5,0],[G.b(1.1,.72,.05),'#eef1f4',0,3.15,.42],[G.b(.46,.34,.055),'#c9402e',0,3.02,.425],[G.b(.38,.26,.06),'#eef1f4',0,3.02,.426],[G.b(.05,.05,.45),'#26292e',0,2.95,.2],[G.t(.23,.018,5,14),'#e06a25',0,2.86,.70,PI/2],[G.c(.22,.14,.36,10,true),'#dfe5ea',0,2.67,.70]]);
 M.banc=modele([[G.b(1.6,.06,.42),'#7b5535',0,.45,0],[G.b(1.6,.36,.05),'#7b5535',0,.74,-.21,-.12],[G.b(.07,.45,.4),'#2b2d31',.7,.22,0],[G.b(.07,.45,.4),'#2b2d31',-.7,.22,0],[G.b(1.5,.08,.36),'#f3f6fb',0,.52,.02]]);
 M.couronne=modele([[G.t(.24,.075,4,10),'#1f4a2c'],[G.b(.16,.10,.06),'#c02222',.07,-.24,.07,0,0,.4],[G.b(.16,.10,.06),'#c02222',-.07,-.24,.07,0,0,-.4],...Array.from({length:7},(_,i)=>[G.o(.032),['#ff5140','#ffd35c','#fff2cf'][i%3],Math.cos(i*.9)*.24,Math.sin(i*.9)*.24,.075,0,0,0,2])]);
 /* le sapin de Noël : la guirlande pis l’étoile ; l’arbre, c’est un vrai sapin de la forêt (route.js) */
 {const P=[];for(let i=0;i<72;i++){const u=i/72,a=i*.62,r=((1-u)*.93+.05)*(.88+.16*((i*7%5)/4));P.push([G.o(.030),['#ff4a3c','#ffd24a','#49c7ff','#6df08a','#ffb14a'][i%5],Math.cos(a)*r,.24+u*2.6-.16*r,Math.sin(a)*r,0,0,0,2])}
  for(let i=0;i<5;i++)P.push([G.k(.045,.20,4),'#ffe27a',Math.sin(i*1.2566)*.10,3.12+Math.cos(i*1.2566)*.10,0,0,0,-i*1.2566,1]);P.push([G.o(.055),'#ffe27a',0,3.12,0,0,0,0,1]);M.sapinlum=modele(P)}
 /* le chevreuil en fil de lumières */
 {const P=[],fil=(x1,y1,x2,y2,z=0)=>{const l=Math.hypot(x2-x1,y2-y1);P.push([G.b(.02,l,.02),'#cfd6dd',z,(y1+y2)/2,(x1+x2)/2,Math.atan2(x2-x1,y2-y1)]);const n=Math.max(2,Math.round(l/.13));for(let i=0;i<n;i++){const u=(i+.5)/n;P.push([G.o(.026),'#fff0c4',z,y1+(y2-y1)*u,x1+(x2-x1)*u,0,0,0,1])}};fil(-.5,.75,.42,.78);fil(-.5,1.05,.42,1.1);fil(-.5,.75,-.5,1.05);fil(.42,.78,.62,1.45);fil(.42,1.1,.55,1.5);fil(.55,1.5,.92,1.38);fil(.62,1.45,.92,1.38);for(const s of[.12,-.12]){fil(-.48,.75,-.52,0,s);fil(.40,.78,.42,0,s);fil(.55,1.5,.42,1.98,s);fil(.48,1.74,.62,1.92,s)}M.renne=modele(P)}
 {const col=['#ff4a3c','#ffd24a','#49c7ff','#6df08a','#ff8ad0'],f=(c)=>modele(Array.from({length:9},(_,i)=>[G.o(.05),c(i),(i-4)*.111,-.05-.03*(i%2),0,0,0,0,2]));M.guirc=f(i=>col[i%5]);M.guirb=f(()=>'#ffe6ae');M.guirf=f(i=>i%2?'#8fd0ff':'#e8f4ff')}
 M.lampe=modele([[G.b(1.9,.07,.07),'#7d848c',.95,0,0,0,0,.10],[G.b(.55,.10,.22),'#6d747c',1.95,.10,0],[G.b(.46,.04,.18),'#ffe9bd',1.95,.04,0,0,0,0,1]]);
 M.fanion=modele([[new THREE.ConeGeometry(.17,.40,3,1).rotateX(PI).scale(1,1,.12).translate(0,-.2,0),'T'],[G.b(.64,.012,.012),'#e8eaec',0,0,0]]);
 M.croix=modele([[G.b(2.3,.12,.10),'#5a4636',0,0,0],...[-1,-.05,1].map(x=>[G.c(.045,.06,.18,4,true),'#a9b8b4',x,.14,0])]);
 M.transfo=modele([[G.c(.24,.24,.72,8),'#8b949b',.36,0,0],[G.c(.05,.07,.18,4,true),'#7a4b32',.36,.44,.1],[G.b(.3,.06,.1),'#5a5f64',.15,.2,0]]);
 M.volet=modele([[G.b(1,1,.05),'T'],...Array.from({length:3},(_,i)=>[G.b(.8,.05,.07),'T',0,-.3+i*.3,0])]);
 M.borne=modele([[G.c(.13,.16,.62,9),'#d3341f',0,.33,0],[G.s(.15,9,5),'#d3341f',0,.66,0],[G.c(.06,.06,.42,7),'#e8c13c',0,.45,0,0,0,PI/2],[G.c(.02,.02,1.4,5),'#e04a22',.16,1.1,0]]);
 M.feup=modele([[G.c(.09,.13,5.9,9),'#7d848c',0,2.95,0],[G.c(.20,.24,.30,9),'#5d636b',0,.15,0]]);
 M.feut=modele([[G.b(.46,1.22,.30),'#1a1c1f'],[G.b(.62,1.40,.03),'#c9a21c',0,0,-.10],[G.b(.50,1.26,.02),'#1a1c1f',0,0,-.08],...[.36,0,-.36].map(y=>[G.b(.40,.05,.20),'#0f1012',0,y+.19,.24])]);
 M.clign=modele([[G.b(.62,.20,.12),'#1a1c1f'],[G.c(.075,.075,.05,12),'#ffb52a',-.18,0,.07,PI/2,0,0,2],[G.c(.075,.075,.05,12),'#ffb52a',.18,0,.07,PI/2,0,0,2]]);
 M.mat=modele([[G.c(.05,.08,7.5,8),'#dfe4e8',0,3.75,0],[G.s(.11,8,6),'#e8c56a',0,7.55,0]]);
 return M}

/* ---------- les affiches : une seule grande image pour toutes les pancartes pis les vitrines ---------- */
const TW=256,TH=128,NC=4,NL=8;let ATLAS=null;
function atlas(){if(ATLAS)return ATLAS;const c=document.createElement('canvas');c.width=TW*NC;c.height=TH*NL;const x=c.getContext('2d'),T={};let n=0;
 const carre=(nom,f)=>{const i=n%NC,j=n/NC|0;n++;x.save();x.beginPath();x.rect(i*TW,j*TH,TW,TH);x.clip();x.translate(i*TW,j*TH);f(x,TW,TH);x.restore();T[nom]=[i*TW+1.5,j*TH+1.5,TW-3,TH-3]};
 const txt=(t,X,Y,p,c='#fff',l=240,g='bold')=>{x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';do{x.font=`${g} ${p}px system-ui,sans-serif`;p-=2}while(x.measureText(t).width>l);x.fillText(t,X,Y)},fond=(a,b)=>{x.fillStyle=a;x.fillRect(0,0,TW,TH);if(b){x.strokeStyle=b;x.lineWidth=6;x.strokeRect(7,7,TW-14,TH-14)}};
 const demi=(f1,f2)=>(g,w,h)=>{x.save();x.beginPath();x.rect(0,0,128,h);x.clip();f1();x.restore();x.save();x.translate(128,0);x.beginPath();x.rect(0,0,128,h);x.clip();f2();x.restore()};
 carre('rue1',demi(()=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<8;i++){const a=PI/8+i*PI/4;x.lineTo(64+Math.cos(a)*63,64+Math.sin(a)*63)}x.fill();x.fillStyle='#c4161c';x.beginPath();for(let i=0;i<8;i++){const a=PI/8+i*PI/4;x.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58)}x.fill();txt('ARRÊT',64,66,34,'#fff',100)},()=>{x.fillStyle='#fff';x.beginPath();x.roundRect(20,2,88,124,8);x.fill();x.strokeStyle='#111';x.lineWidth=4;x.beginPath();x.roundRect(25,7,78,114,6);x.stroke();txt('MAXIMUM',64,28,17,'#111',72);txt('50',64,78,62,'#111',72)}));T.arret=[T.rue1[0],T.rue1[1],125,125];T.v50=[T.rue1[0]+128,T.rue1[1],123,125];
 const losange=f=>()=>{x.save();x.translate(64,64);x.rotate(PI/4);x.fillStyle='#111';x.fillRect(-44,-44,88,88);x.fillStyle='#f5c21b';x.fillRect(-41,-41,82,82);x.restore();f()};
 carre('rue2',demi(losange(()=>{/* l'orignal */x.fillStyle='#111';x.beginPath();x.ellipse(60,62,22,11,-.1,0,7);x.fill();x.fillRect(42,64,5,27);x.fillRect(51,66,4,25);x.fillRect(68,66,4,25);x.fillRect(75,62,5,29);x.beginPath();x.ellipse(84,50,9,6,.7,0,7);x.fill();x.beginPath();x.ellipse(78,40,13,4,-.35,0,7);x.fill();for(const a of[68,74,80,86])x.fillRect(a,32,2.5,8)}),losange(()=>{/* la motoneige */x.fillStyle='#111';x.beginPath();x.moveTo(34,72);x.lineTo(40,60);x.lineTo(66,58);x.lineTo(76,48);x.lineTo(80,50);x.lineTo(84,64);x.lineTo(94,70);x.lineTo(90,76);x.lineTo(40,78);x.fill();x.fillRect(80,80,18,3);x.beginPath();x.arc(60,40,6,0,7);x.fill();x.fillRect(54,46,11,14)})));T.orignal=[T.rue2[0],T.rue2[1],125,125];T.motoneige=[T.rue2[0]+128,T.rue2[1],123,125];
 carre('ecole',()=>{fond('#f5c21b','#111');txt('ZONE SCOLAIRE',128,40,26,'#111',220);txt('30 km/h · on ralentit',128,86,24,'#111',220)});
 /* le jaune-vert des écoliers : deux enfants qui marchent ; la traverse ; le 30 */{const abri=f=>()=>{x.fillStyle='#111';x.beginPath();x.moveTo(64,3);x.lineTo(124,46);x.lineTo(124,125);x.lineTo(4,125);x.lineTo(4,46);x.closePath();x.fill();x.fillStyle='#c9ee1c';x.beginPath();x.moveTo(64,9);x.lineTo(119,49);x.lineTo(119,120);x.lineTo(9,120);x.lineTo(9,49);x.closePath();x.fill();f()},perso=(X,Y,e,s=1)=>{x.save();x.translate(X,Y);x.scale(e*s,e);x.fillStyle=x.strokeStyle='#111';x.lineCap='round';x.lineWidth=7;x.beginPath();x.arc(0,-31,7.5,0,7);x.fill();x.beginPath();x.moveTo(0,-20);x.lineTo(0,2);x.moveTo(0,2);x.lineTo(-9,24);x.moveTo(0,2);x.lineTo(10,23);x.moveTo(0,-17);x.lineTo(-11,-5);x.moveTo(0,-17);x.lineTo(12,-7);x.stroke();x.restore()};
  const max=(n)=>()=>{x.fillStyle='#fff';x.beginPath();x.roundRect(20,2,88,124,8);x.fill();x.strokeStyle='#111';x.lineWidth=4;x.beginPath();x.roundRect(25,7,78,114,6);x.stroke();txt('MAXIMUM',64,28,17,'#111',72);txt(n,64,78,62,'#111',72)};
  carre('sig1',demi(max('30'),abri(()=>{perso(46,86,1.0);perso(82,92,.82,-1);x.fillStyle='#111';x.fillRect(55,78,9,12)})));T.v30=[T.sig1[0],T.sig1[1],125,125];T.ecolier=[T.sig1[0]+128,T.sig1[1],123,125];
  carre('sig2',demi(abri(()=>{perso(64,78,1.05);x.fillStyle='#111';for(let i=0;i<5;i++)x.fillRect(20+i*19,107,11,8)}),()=>{}));T.traverse=[T.sig2[0],T.sig2[1],125,125]}
 carre('bienv',()=>{fond('#14502f','#f4ead2');txt(NOEL?'Joyeuses Fêtes':'Bienvenue',128,48,38,'#ffe9b8',222);txt(NOEL?'du monde du village':'chez nous, au village',128,90,20,'#f4ead2',222)});
 const vitrine=(f,b='#2b2118')=>()=>{const g=x.createLinearGradient(0,0,0,TH);g.addColorStop(0,'#fff0cb');g.addColorStop(1,'#e9b765');x.fillStyle=g;x.fillRect(0,0,TW,TH);f();x.strokeStyle=b;x.lineWidth=8;x.strokeRect(2,2,TW-4,TH-4);x.fillStyle=b;x.fillRect(TW/2-3,0,6,TH);x.fillStyle='rgba(255,255,255,.13)';x.beginPath();x.moveTo(20,0);x.lineTo(80,0);x.lineTo(20,TH);x.lineTo(-40,TH);x.fill()};
 const tablette=(y,L)=>{x.fillStyle='#7a5432';x.fillRect(0,y,TW,5);let X=12,i=0;while(X<TW-14){const w=9+(i*7)%9,h=16+(i*11)%15;x.fillStyle=L[i%L.length];x.fillRect(X,y-h,w,h);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X+1,y-h*.65,w-2,4);X+=w+3;i++}};
 carre('vepic',vitrine(()=>{tablette(46,['#c0392b','#f1c40f','#2e86c1','#27ae60','#f4f4f4']);tablette(86,['#8e44ad','#e67e22','#ecf0f1','#16a085']);for(let i=0;i<20;i++){x.fillStyle=['#e74c3c','#f39c12','#6ab04c'][i/7|0];x.beginPath();x.arc(14+i*12.4,110-(i%2)*7,7,0,7);x.fill()}}));
 carre('vmag',vitrine(()=>{x.fillStyle='#5b3b22';x.fillRect(0,104,TW,24);for(const [X,c] of[[40,'#b03a2e'],[92,'#1f618d'],[166,'#196f3d'],[214,'#b9770e']]){x.fillStyle=c;x.beginPath();x.roundRect(X-17,44,34,44,8);x.fill();x.fillRect(X-26,48,9,30);x.fillRect(X+17,48,9,30);x.fillStyle='#333';x.fillRect(X-2,88,4,16);x.fillStyle='#fff';x.fillRect(X-17,60,34,4)}x.fillStyle='#ddd';x.fillRect(120,30,4,74);x.fillRect(130,30,4,74)}));
 carre('vresto',vitrine(()=>{x.fillStyle='#6b4226';x.fillRect(0,92,TW,36);for(const X of[44,108,172,224]){x.fillStyle='#fff';x.fillRect(X-24,84,48,6);x.fillStyle='#c0392b';for(let i=0;i<4;i++)x.fillRect(X-24+i*12,84,6,6);x.strokeStyle='#443';x.lineWidth=2;x.beginPath();x.moveTo(X,0);x.lineTo(X,26);x.stroke();x.fillStyle='#fff3c0';x.beginPath();x.arc(X,34,10,0,7);x.fill();x.fillStyle='#5a4a42';x.beginPath();x.arc(X-13,68,7,0,7);x.arc(X+13,68,7,0,7);x.fill();x.fillRect(X-21,74,16,12);x.fillRect(X+5,74,16,12)}}));
 carre('vitrail',()=>{for(let i=0;i<10;i++)for(let j=0;j<5;j++){x.fillStyle=['#2456a5','#a52a35','#e0a52c','#2f8a55','#6d3f9c'][(i*3+j*2)%5];x.fillRect(i*26,j*26,24,24)}});
 carre('menu',()=>{fond('#20362a','#b98a4a');txt('Poutine · Soupe aux pois',128,40,20,'#fff7dd',220,'600');txt('Tourtière · Café',128,68,20,'#fff7dd',220,'600');txt('Tarte au sucre',128,96,20,'#ffd98a',220,'600')});
 carre('patin',()=>{fond('#1c4f8a','#fff');txt('⛸ PATINOIRE',128,46,32,'#fff',222);txt('Libre à tous · on se respecte',128,90,18,'#dfeeff',222,'600')});
 carre('sentier',()=>{fond('#5b3a20','#e8d3a5');txt('SENTIER DU RELAIS',128,42,25,'#ffeccb',222);txt('🥾 650 m · chocolat chaud 🔥',128,88,18,'#ffeccb',222,'600')});
 carre('poteaux',()=>{fond('#23324a','#ffb43b');txt('CHEMIN DES POTEAUX',128,42,24,'#ffd98a',222);txt('🛞 Hors-route vers Beauport',128,88,18,'#fff',222,'600')});
 carre('relais',()=>{fond('#5b3a20','#e8d3a5');txt('LE RELAIS',128,48,38,'#ffeccb',222);txt('Chauffe-toi, c’est gratis',128,94,18,'#ffeccb',222,'600')});
 carre('drapeau',()=>{x.fillStyle='#1b3f94';x.fillRect(0,0,TW,TH);x.fillStyle='#fff';x.fillRect(108,0,40,TH);x.fillRect(0,46,TW,36);for(const [X,Y] of[[54,23],[202,23],[54,105],[202,105]]){x.beginPath();x.ellipse(X,Y-3,5,14,0,0,7);x.fill();x.beginPath();x.ellipse(X-11,Y,4,10,-.5,0,7);x.ellipse(X+11,Y,4,10,.5,0,7);x.fill();x.fillRect(X-13,Y+6,26,4)}});
 carre('pharm',()=>{fond('#e9ecef','#c22a22');txt('À VENDRE',128,46,36,'#c22a22',222);txt('Chalet 4 saisons',128,92,20,'#333',222,'600')});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;ATLAS={t,T,W:c.width,H:c.height};return ATLAS}

/* une p'tite bulle au-dessus d'une tête */
export function bulle(t){const c=document.createElement('canvas'),x=c.getContext('2d'),f='700 34px system-ui,sans-serif';x.font=f;const l=[];let q='';for(const w of t.split(' ')){if(q&&x.measureText(q+' '+w).width>420){l.push(q);q=w}else q=q?q+' '+w:w}l.push(q);const w=Math.ceil(Math.max(...l.map(a=>x.measureText(a).width)))+40,h=l.length*42+22;c.width=w;c.height=h;x.font=f;x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.roundRect(0,0,w,h,20);x.fill();x.fillStyle='#17202e';x.textAlign='center';x.textBaseline='middle';l.forEach((a,i)=>x.fillText(a,w/2,32+i*42));const m=new THREE.CanvasTexture(c);m.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:m,depthTest:false,transparent:true,fog:false}));s.scale.set(w/190,h/190,1);s.renderOrder=20;return s}
export const formes=G;
/* un modèle de plus, fait ailleurs (le relais du sentier…) */
/* les chars stationnés : les vrais modèles, allégés, cuits dans le décor (le même que celui qui prend la place de proche) */
const SORTE_={berline:['rouge','blanche','verte','berline','familiale','hayon'],vus:['vus','quatre','vus','familiale'],pickup:['pickup','leve']};
const quel_=o=>{const L=SORTE_[o[0]];if(!L)return MOD[o[0]];return MOD['v_'+L[Math.abs(Math.floor(o[1]*7.3+o[3]*13.7))%L.length]]||MOD[o[0]]};
let loinP=null;export const chargerLoin=()=>loinP||(loinP=fetch('m/v/loin.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>{const M=modeles(),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),lin=Uint8Array.from({length:256},(_,i)=>{const v=i/255;return Math.round(255*(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)))});for(const e of H){let o=4+n+e.o;const q=new Int16Array(b,o,e.v*3);o+=e.v*6+(e.v%2?2:0);const c=new Uint8Array(b,o,e.v*4);o+=e.v*4;const no=new Int8Array(b,o,e.v*4);o+=e.v*4;const ix=new Uint16Array(b,o,e.i),P=new Float32Array(e.v*3),N=new Float32Array(e.v*3),C=new Uint8Array(e.v*4),T=new Uint8Array(e.v);for(let i=0;i<e.v;i++){for(let j=0;j<3;j++){P[i*3+j]=q[i*3+j]/2000;N[i*3+j]=no[i*4+j]/127;C[i*4+j]=lin[c[i*4+j]]}C[i*4+3]=255;T[i]=c[i*4+3]?1:0}M['v_'+e.n]=[{n:e.v,m:e.i,p:P,no:N,c:C,t:T,i:new Uint16Array(ix)},{n:0,m:0}]}}).catch(e=>console.warn('chars loin',e)));
export function nouveauModele(nom,P){modeles()[nom]=modele(P)}
/* la version légère d’un vrai char : { n, m, p, no, c, t, i } (t : là où c’est peinturé) */
export const modeleChar=n=>modeles()['v_'+n]?.[0]||null;

/* ====================================================================== */
export function village(k){
 const {groupe,petit}=k,CASES=new Map();let mat=null,matL=null,matA=null,matF=null;const uT={value:0};
 const caisse=(x,z)=>{const c=k.coin(x,z);let d=CASES.get(c);if(!d)CASES.set(c,d={c,det:[],aff:[],fils:[],cass:[],g:null,x:c.x,z:c.z});return d};
 const rnd=k.rnd,H=k.H,au=k.au;

 /* poser un modèle : dans le repère du monde, ou d'un bâtiment (l) */
 const PLEIN={berline:[.95,2.25],vus:[.97,2.3],pickup:[1,2.8],tempo:[1.7,3.1],bonhomme:[.45,.45],sapinlum:[.7,.7],corde:[1.05,.3],moto:[.5,1.3],banc:[.8,.25],borne:[.2,.2],mat:[.12,.12],basket:[.15,.15],renne:[.2,.6],bac:[.3,.35]},plein_=k.grille(8),cass_=k.grille(8);
 /* un paquet qui revole d'un bloc : ses morceaux dans la case, pis sa place dans la grille */
 const fragile_=(d,x,z,r,s,nom,det,aff=[],pl=null)=>{const c={x,z,r,s,nom,det,aff,pl,casse:false,d};for(const o of det)o.fr=1;for(const o of aff)o.fr=1;d.cass.push(c);cass_.mettre(x,z,x,z,c);return c};
 const solide=(x,z,ry,w,d,mm)=>{const o={x,z,s:Math.sin(ry),c:Math.cos(ry),w,d,mm};plein_.mettre(x,z,x,z,o);return o};
 const met=(nom,x,y,z,ry=0,sx=1,sy=1,sz=1,coul='#ffffff',cs=null)=>{if(!NOEL&&NOELS.has(nom))return null;if((nom==='berline'||nom==='vus'||nom==='pickup'||nom==='tempo')&&k.surTerrain?.(x,z))return null;if(nom==='sapinlum')k.noels?.push([x,z,3.22*sy,1.16*sx]);const e=PLEIN[nom],q=y<.5?CASSE[nom]:null,d=cs||caisse(x,z),o=[nom,x,y,z,ry,sx,sy,sz,coul];if(VRAIS.has(nom)){o.fr=1;(d.vrais||(d.vrais=[])).push(o)}const pl=e&&y<.5?solide(x,z,ry,e[0]*sx,e[1]*sz,q?.06:undefined):null;if(pl)pl.bas=nom==='banc'||nom==='borne';d.det.push(o);if(q)fragile_(d,x,z,q[0]*Math.max(sx,sz),q[1],nom,[o],[],pl);return o};
 const sur=(l,lx,lz)=>{const s=Math.sin(l.t),c=Math.cos(l.t);return[l.x+lx*c+lz*s,l.z-lx*s+lz*c]};
 const chez=(l,nom,lx,y,lz,ry=0,sx=1,sy=1,sz=1,coul)=>{const [x,z]=sur(l,lx,lz),o=met(nom,x,y,z,l.t+ry,sx,sy,sz,coul,caisse(l.x,l.z));/* ce qui tient après la maison reste de niveau avec elle */if(o&&l.niv!==undefined&&Math.abs(lx)<l.w/2+1&&Math.abs(lz)<l.d/2+1.9)o.niv=l.niv;return o};
 /* une affiche : centre, angle, grandeur ; deux = se lit des deux bords */
 const affiche=(nom,x,y,z,ry,w,h,deux=false,cs=null)=>{const L=(cs||caisse(x,z)).aff,n=L.length;L.push([nom,x+Math.sin(ry)*.02,y,z+Math.cos(ry)*.02,ry,w,h]);if(deux)L.push([nom,x-Math.sin(ry)*.02,y,z-Math.cos(ry)*.02,ry+PI,w,h]);return L.slice(n)};
 const afficheL=(l,nom,lx,y,lz,ry,w,h)=>{const [x,z]=sur(l,lx,lz);for(const q of affiche(nom,x,y,z,l.t+ry,w,h,false,caisse(l.x,l.z)))if(l.niv!==undefined)q.niv=l.niv};
 const fil=(x1,y1,z1,x2,y2,z2,mou=.6)=>{const L=caisse((x1+x2)/2,(z1+z2)/2).fils,n=6;let a=[x1,y1,z1];for(let i=1;i<=n;i++){const u=i/n,b=[x1+(x2-x1)*u,y1+(y2-y1)*u-mou*4*u*(1-u),z1+(z2-z1)*u];L.push(...a,...b);a=b}};

 /* ---------- la cuisson d'un morceau ---------- */
 const elan=[0,0,0,0];
 function cuire(d){const M=modeles(),g=d.g=new THREE.Group(),e=new THREE.Euler(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),m=new THREE.Matrix4();
  /* le gros se voit de loin ; le menu (bacs, boîtes, bibelots de Noël), par carrés de 100 m, juste quand t’es dans le coin */const TAS=new Map();for(const o of d.det){const w=MENU.has(o[0])?1+(o[1]>d.x?1:0)+(o[3]>d.z?2:0):0;let t=TAS.get(w);if(!t)TAS.set(w,t=[]);t.push(o)}
  for(const[qui,det]of TAS)for(const L of[0,1]){let n=0,ni=0;for(const o of det){const t=quel_(o)[L];n+=t.n;ni+=t.m}if(!n)continue;const P=new Float32Array(n*3),N=new Int8Array(n*4),C=new Uint8Array(n*4),I=new Uint32Array(ni),Fr=[];let a=0,b=0;
   for(const o of det){const t=quel_(o)[L];if(!t.n)continue;if(o.fr)Fr.push([o,a,t.n,b,t.m]);m.compose(p.set(o[1],o[2],o[3]),q.setFromEuler(e.set(0,o[4],0)),s.set(o[5],o[6],o[7]));const E=m.elements,sx=o[5],sy=o[6],sz=o[7],c=Math.cos(o[4]),si=Math.sin(o[4]);C_.set(o[8]);const r=C_.r,v=C_.g,bl=C_.b;
    for(let i=0;i<t.n;i++){const X=t.p[i*3],Y=t.p[i*3+1],Z=t.p[i*3+2],w=(a+i)*3,f=(a+i)*4;P[w]=E[0]*X+E[4]*Y+E[8]*Z+E[12];P[w+1]=E[1]*X+E[5]*Y+E[9]*Z+E[13];P[w+2]=E[2]*X+E[6]*Y+E[10]*Z+E[14];if(o.niv!==undefined)P[w+1]+=o.niv-hauteur(P[w],P[w+2]);
     let nx=t.no[i*3]/sx,ny=t.no[i*3+1]/sy,nz=t.no[i*3+2]/sz;const l=127/(Math.hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l;N[f]=nx*c+nz*si;N[f+1]=ny;N[f+2]=-nx*si+nz*c;
     if(t.t[i]){C[f]=r*255;C[f+1]=v*255;C[f+2]=bl*255}else{C[f]=t.c[i*4];C[f+1]=t.c[i*4+1];C[f+2]=t.c[i*4+2]}C[f+3]=t.c[i*4+3]}
    for(let i=0;i<t.m;i++)I[b++]=t.i[i]+a;a+=t.n}
   const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.BufferAttribute(P,3));G_.setAttribute('normal',new THREE.BufferAttribute(N,4,true));G_.setAttribute('color',new THREE.BufferAttribute(C,4,true));G_.setIndex(new THREE.BufferAttribute(I,1));for(const[q,...w]of Fr)(q.ou||(q.ou=[]))[L]=[G_,...w];const o=new THREE.Mesh(G_,L?matL:mat);o.castShadow=!L&&!petit;o.receiveShadow=!L;if(qui)(d.menu||(d.menu=[])).push([o,d.x+(qui-1&1?50:-50),d.z+(qui-1&2?50:-50)]);g.add(o)}
  if(d.aff.length){const A=atlas(),n=d.aff.length,P=[],N=[],U=[],I=[];d.aff.forEach((Q_,i)=>{const [nom,x,y,z,ry,w,h]=Q_;const [X,Y,W_,H_]=A.T[nom],c=Math.cos(ry)*w/2,s_=Math.sin(ry)*w/2;for(const [a,b] of[[-1,-1],[1,-1],[1,1],[-1,1]]){{const X_=x+a*c,Z_=z-a*s_;P.push(X_,y+b*h/2+(Q_.niv!==undefined?Q_.niv-hauteur(X_,Z_):0),Z_)}N.push(Math.sin(ry),0,Math.cos(ry));U.push((X+(a+1)/2*W_)/A.W,1-(Y+(1-b)/2*H_)/A.H)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
   const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G_.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G_.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G_.setIndex(I);d.aff.forEach((q,i)=>{if(q.fr)q.ou=[G_,i]});const o=new THREE.Mesh(G_,matA);g.add(o)}
  for(const c of d.cass){c.casse=false;if(c.pl)c.pl.mort=false}
  if(d.fils.length){const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.Float32BufferAttribute(d.fils,3));g.add(new THREE.LineSegments(G_,matF))}
  g.traverse(o=>{o.matrixAutoUpdate=false});groupe.add(g);/* ça bouge pas : placé une fois pour toutes */g.updateWorldMatrix(true,true);g.matrixWorldAutoUpdate=false}
 /* cacher un morceau cuit pendant que le vrai modèle prend sa place, pis le remettre après */
 function cacher(q,v){if(!q.ou||!!q.cache===v)return false;for(const L of[0,1]){const w=q.ou[L];if(!w)continue;const[G_,a,,b,m]=w,I=G_.index;if(v){(q.sauve||(q.sauve=[]))[L]=I.array.slice(b,b+m);I.array.fill(a,b,b+m)}else if(q.sauve?.[L])I.array.set(q.sauve[L],b);I.addUpdateRange?.(b,m);I.needsUpdate=true}q.cache=v;if(!v)q.sauve=null;return true}
 /* les bacs que le camion à vidanges peut vider */const partis=[];
 function prendreBac(c){if(c.casse||!c.d.g)return null;const v=k.vrai?.('bac',c.det[0]),o=arracher(c);let g=o;if(v){o.traverse(m=>m.geometry?.dispose());g=v}g.position.set(c.x+k.X,0,c.z);if(v)g.rotation.y=c.det[0][4];k.scene.add(g);partis.push({c,g,v});return{g}}
 /* arracher un paquet du décor : on copie ses points dans un objet à part, pis on écrase les originaux */
 function arracher(c){const o=new THREE.Group();c.casse=true;for(const q of c.det){cacher(q,false);q.pris=true}if(c.pl)c.pl.mort=true;const vide=(G_,a,n)=>{const p=G_.attributes.position;for(let i=a;i<a+n;i++)p.setXYZ(i,c.x,-6,c.z);p.addUpdateRange?.(a*3,n*3);p.needsUpdate=true};
  for(const q of c.det)for(const L of[0,1]){const w=q.ou?.[L];if(!w)continue;const[G_,a,n,b,m]=w,P=G_.attributes.position.array.slice(a*3,(a+n)*3);for(let i=0;i<n;i++){P[i*3]-=c.x;P[i*3+2]-=c.z}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(G_.attributes.normal.array.slice(a*4,(a+n)*4),4,true));g.setAttribute('color',new THREE.BufferAttribute(G_.attributes.color.array.slice(a*4,(a+n)*4),4,true));const I=G_.index.array.slice(b,b+m);for(let i=0;i<m;i++)I[i]-=a;g.setIndex(new THREE.BufferAttribute(I,1));const x=new THREE.Mesh(g,L?matL:mat);x.castShadow=!L;o.add(x);vide(G_,a,n)}
  for(const q of c.aff){if(!q.ou)continue;const[G_,i]=q.ou,P=G_.attributes.position.array.slice(i*12,i*12+12);for(let j=0;j<4;j++){P[j*3]-=c.x;P[j*3+2]-=c.z}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(G_.attributes.normal.array.slice(i*12,i*12+12),3));g.setAttribute('uv',new THREE.BufferAttribute(G_.attributes.uv.array.slice(i*8,i*8+8),2));g.setIndex([0,1,2,0,2,3]);o.add(new THREE.Mesh(g,matA));vide(G_,i*4,4)}
  return o}
 /* ce que le char vient de frapper : x,z,cap, demi-largeur, demi-longueur, pis un peu d'avance */
 function casser(x,z,cap,w,l,av){const S=Math.sin(cap),C=Math.cos(cap),R=[];for(const c of cass_.pres(x,z,8)){if(c.casse||!c.d.g)continue;const dx=c.x-x,dz=c.z-z,a=dx*C-dz*S,b=dx*S+dz*C;if(Math.abs(a)<w+c.r&&b<l+c.r+Math.max(0,av)&&b>-l-c.r+Math.min(0,av))R.push({nom:c.nom,s:c.s,x:c.x,z:c.z,coul:c.det[0]?.[8],e:c.det[0]?.[6]||1,o:c.s==='neige'?(arracher(c).traverse(m=>m.geometry?.dispose()),null):arracher(c)})}return R}
 function jeter(d){for(const q of d.vrais||[]){q.cache=false;q.sauve=null;q.pris=false;q.ou=null}for(let i=partis.length-1;i>=0;i--)if(partis[i].c.d===d){const p=partis[i];p.g.removeFromParent();if(!p.v)p.g.traverse(m=>m.geometry?.dispose());p.c.fait=false;partis.splice(i,1)}d.g.removeFromParent();d.g.traverse(o=>o.geometry?.dispose());d.g=d.menu=null}
 function matieres(){mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.04,side:THREE.FrontSide});
  matL=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});matL.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=color.a>.5?1.:.42+.75*smoothstep(-.3,.6,sin(uT*2.1+floor(dot(position,vec3(3.1,5.7,3.7))*1.3)*2.4));');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vF;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vF;')};
  const A=atlas();matA=new THREE.MeshStandardMaterial({map:A.t,alphaTest:.5,roughness:.6,emissive:'#ffffff',emissiveMap:A.t,emissiveIntensity:.32});matF=new THREE.LineBasicMaterial({color:'#2a2d33',transparent:true,opacity:.75})}

 /* ---------- les montagnes tout autour : trois crêtes, chacune un peu plus pâle ---------- */
 let monts=null;
 function montagnes(){monts=new THREE.Group();const t=new THREE.TextureLoader().load('m/monts.webp');t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;/* des Laurentides boisées, peintes arbre par arbre : un seul grand cylindre autour de toi */
  const g=new THREE.CylinderGeometry(186,186,44,96,1,true).translate(0,20.2,0),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,alphaTest:.42,fog:false,depthWrite:false,depthTest:false,side:THREE.BackSide,toneMapped:false}));m.renderOrder=-10;m.frustumCulled=false;m.userData.r=186;monts.add(m);
  monts.visible=false;k.scene.add(monts)}

 /* ---------- la fumée des cheminées ---------- */
 const chem=[];let fumee=null;const NF=petit?4:7,PF=9;
 function fumer(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.5,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  const G_=new THREE.BufferGeometry(),N=NF*PF;G_.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3).fill(-99),3));G_.setAttribute('aU',new THREE.BufferAttribute(new Float32Array(N),1));
  const m=new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),color:'#dfe5ee',size:2.1,transparent:true,depthWrite:false,opacity:.5});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aU;varying float vU;').replace('gl_PointSize = size;','vU=aU;gl_PointSize=size*(.35+aU*1.25);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vU;').replace('#include <map_particle_fragment>','#include <map_particle_fragment>\ndiffuseColor.a*=min(1.,vU*6.)*(1.-vU);')};
  fumee=new THREE.Points(G_,m);fumee.frustumCulled=false;fumee.visible=false;groupe.add(fumee);fumee.userData.L=[]}

 /* ---------- les places réservées : la patinoire pis le grand sapin (avant de semer les maisons) ---------- */
 const places={patin:null,sapin:null};
 const rect=(x,z,t,w,d,marge,sauf)=>{const s=Math.sin(t),c=Math.cos(t);for(let a=-1;a<=1.001;a+=.25)for(let b=-1;b<=1.001;b+=.34){const X=x+a*w/2*c+b*d/2*s,Z=z-a*w/2*s+b*d/2*c,p=k.proche(X,Z,30);if(p&&p.d<marge||k.mouille(X,Z))return false;if(k.maisons.pres(X,Z,40).some(l=>{const q=Math.sin(l.t),e=Math.cos(l.t),dx=X-l.x,dz=Z-l.z;return Math.abs(dx*e-dz*q)<l.w/2+2.6&&Math.abs(dx*q+dz*e)<l.d/2+2.6}))return false}return true};
 function reserver(){
  const V=k.voies.filter(v=>v.n==='Rue de la Patinoire');let m=null;
  for(const v of V)for(let i=1;i<v.p.length;i+=2){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l;for(const c of[1,-1])for(const e of[13,17,22,28,36]){const x=bx-uz*c*(v.hw+e),z=bz+ux*c*(v.hw+e),t=Math.atan2(uz*c,-ux*c);/* le long côté longe la rue */const T=Math.atan2(bx-x,bz-z);if(rect(x,z,T,32,19,2.6)){if(!m||e<m.e)m={x,z,t:T,e}}}}
  {const q=(k.places||[]).find(q=>q.s==='loisirs'&&q.p.some(p=>Math.hypot(p[0]-677,p[1]+2800)<90));if(q){const x=q.p.reduce((a,p)=>a+p[0],0)/q.p.length,z=q.p.reduce((a,p)=>a+p[1],0)/q.p.length;let b=null;for(let r=0;r<46;r+=4)for(let i=0;i<12;i++){const a=i/12*PI*2,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,p=k.proche(X,Z,90),t=p?Math.atan2(p.x-X,p.z-Z):0;if((!p||p.d>12)&&rect(X,Z,t,32,19,2.6)&&(!b||r<b.r))b={x:X,z:Z,t,r,e:r}}if(b)m=b}}
  if(m){places.patin=m;k.maisons.mettre(m.x,m.z,m.x,m.z,{x:m.x,z:m.z,w:30,d:17,t:m.t,r:18,libre:true})}
  /* le grand sapin illuminé, devant l'église */
  const E=k.lots.find(l=>l.sorte==='eglise');if(E){let s=null;for(let r=16;r<46;r+=3)for(let i=0;i<20;i++){const a=i/20*PI*2,x=E.x+Math.sin(a)*r,z=E.z+Math.cos(a)*r,p=k.proche(x,z,40);if(!p||p.d<5||p.d>16||!rect(x,z,0,7,7,4))continue;if(!s||r<s.r)s={x,z,r}}if(s){places.sapin=s;k.maisons.mettre(s.x,s.z,s.x,s.z,{x:s.x,z:s.z,w:4,d:4,t:0,r:3})}}}

 /* ---------- habiller une maison ---------- */
 const CHARS=['#b3b8be','#23262b','#f0f1f2','#7c1f1f','#1f3a5c','#5f666d','#3d4a3a','#8a6a3c','#2d2f33','#a12a22'];
 /* autour d’une vraie maison : les lumières de Noël, la couronne, le bonhomme, les chars, la boîte à malle, le bac */
 function autour(l){const{w,d,h}=l,f=d/2,E=l.ent,pe=l.pe||0,b=l.base||0;if(rnd()<.45)chez(l,'couronne',pe,b+1.55,f+.13);
  if(NOEL&&rnd()<.5){const q=au(['guirc','guirb','guirf','guirc']),n=Math.max(4,Math.round(w+.4));for(let i=0;i<n;i++)chez(l,q,(i-(n-1)/2)*(w+.4)/n,h-.12,f+.46,0,(w+.4)/n)}
  if(l.chem){const [x,z]=sur(l,l.chem[0],l.chem[2]);chem.push([x,l.chem[1]+(l.niv-hauteur(x,z)),z,rnd()*9])}
  const cote=E?(E.ox<0?1:-1):(rnd()<.5?1:-1),libre=(lx,lz,r=1)=>{const [x,z]=sur(l,lx,lz),p=k.proche(x,z,30);return(!p||p.d>r+1.6)&&!k.mouille(x,z)&&!k.maisons.pres(x,z,30).some(q=>q!==l&&Math.hypot(q.x-x,q.z-z)<q.r+r)},pose=(nom,lx,lz,ry=0,c,s=1)=>{if(!libre(lx,lz))return false;const [x,z]=sur(l,lx,lz);met(nom,x,0,z,l.t+ry,s,s,s,c,caisse(l.x,l.z));k.entrees.mettre(x,z,x,z,{x,z});return true};
  const R=rnd();if(NOEL&&R<.10)pose('bonhomme',cote*w*.34,f+H(3.6,5.2),H(-.4,.4),au(['#c0272d','#1f5fa8','#2a7a48','#e0a52c']),H(.9,1.12));else if(NOEL&&R<.22)pose('sapinlum',cote*w*.36,f+H(3.6,5.4),0,undefined,H(.8,1.15));else if(NOEL&&R<.30)pose('renne',cote*w*.24,f+4,H(-.8,.8));
  if(rnd()<.22)pose('corde',cote*(w/2+.75),-f*.2,PI/2);
  if(!E||E.L-E.hw<4)return;const dx=Math.sin(E.a),dz=Math.cos(E.a),au_=(e,cx=0)=>[E.x+dx*e+dz*cx,E.z+dz*e-dx*cx],C=caisse(l.x,l.z),ch=()=>au(['berline','berline','vus','vus','pickup']),long=E.L-E.hw;
  if(HIVER_&&rnd()<.16&&long>8){const [x,z]=au_(4.2);met('tempo',x,0,z,E.a,1,1,1,undefined,C);const [a,b_]=au_(3.6);met(ch(),a,0,b_,E.a+(rnd()<.5?PI:0),.98,.98,.98,au(CHARS),C)}
  else if(rnd()<.46&&long>5.8){const [x,z]=au_(H(3.0,4.0));met(ch(),x,0,z,E.a+(rnd()<.6?PI:0),1,1,1,au(CHARS),C);if(long>13&&rnd()<.2){const [a,b_]=au_(9.2);met(ch(),a,0,b_,E.a+(rnd()<.5?PI:0),1,1,1,au(CHARS),C)}}
  if(rnd()<.07&&long>7){const [x,z]=au_(1.4,1.95*(E.ox<0?1:-1));met('basket',x,0,z,E.a,1,1,1,undefined,C)}
  if(rnd()<.62){const [x,z]=au_(long-1.3,2.0);if((k.proche(x,z,20)?.d??9)>.35)met('boite',x,0,z,E.a,1,1,1,au(['#23262b','#7a2c22','#1f3a5c','#d9dcda']),C)}
  if(rnd()<.24){const [x,z]=au_(long-1.4,-2.0);if((k.proche(x,z,20)?.d??9)>.35)met('bac',x,0,z,E.a+H(-.2,.2),1,1,1,au(['#2563a8','#2f7d3a','#6b4a2c']),C)}}
 function maison(l){const {w,d,h}=l,f=d/2,pe=l.pe||0,blanc='#efefec',E=l.ent,ox=E?E.ox:99;
  for(const a of[1,-1])for(const b of[1,-1])chez(l,'b',a*w/2,0,b*f,0,.14,h,.14,blanc);chez(l,'b',0,0,0,0,w+.06,.34,d+.06,'#8a8f94');
  for(const s of[1,-1])chez(l,'b',0,h-.12,s*(f+.36),0,w+.5,.16,.06,blanc);
  /* la galerie, ou au moins une marche */
  const place=Math.min(w*.95,4.4),gal=rnd()<.5&&Math.abs(pe-ox)>1.5+place/2;
  if(gal){const g=Math.max(-w/2+place/2,Math.min(w/2-place/2,pe)),b=au(['#7b5535','#6a6e73','#8a6a48','#eeeeea']);chez(l,'b',g,0,f+.85,0,place,.17,1.7,b);chez(l,'b',pe,0,f+1.85,0,1.4,.09,.34,b);for(const s of[1,-1])chez(l,'b',g+s*(place/2-.1),.17,f+1.6,0,.11,2.2,.11,blanc);chez(l,'b',g,2.36,f+.9,0,place+.3,.12,2.0,'#4a4d52');chez(l,'b',g,2.48,f+.9,0,place+.2,.15,1.9,'#f2f5fa');
   for(const s of[1,-1]){const x1=pe+s*.75,x2=g+s*(place/2-.1),L=(x2-x1)*s;if(L>.4){chez(l,'b',(x1+x2)/2,.95,f+1.6,0,L,.07,.07,blanc);for(let i=0;i<L/.24;i++)chez(l,'b',x1+s*(i+.5)*.24,.17,f+1.6,0,.035,.8,.035,blanc)}}
   if(rnd()<.5)chez(l,'banc',g+(pe<g?1:-1)*place*.27,.17,f+.36,0,.7,.9,.8)}
  else chez(l,'b',pe,0,f+.5,0,1.5,.10,1.0,'#9a9ea3');
  if(rnd()<.55)chez(l,'couronne',pe,1.5,f+.12);
  if(rnd()<.34){const c=au(['#23262b','#6b2620','#2f4a3b','#1f3a5c']);const vw=Math.min(1.5,w*.17)/2+.27;for(const x of[-w*.3,w*.3])for(const s of[1,-1])chez(l,'volet',x+s*vw,1.45,f+.05,0,.34,1.12,1,c)}
  /* les lumières de Noël sous la corniche */
  if(rnd()<.6){const q=au(['guirc','guirb','guirf','guirc']),n=Math.max(4,Math.round((w+.4)/1.0));for(let i=0;i<n;i++)chez(l,q,(i-(n-1)/2)*(w+.4)/n,h-.06,f+.44,0,(w+.4)/n);if(rnd()<.4)for(const s of[1,-1]){const m=Math.max(3,Math.round(d));for(let i=0;i<m;i++)chez(l,q,s*(w/2+.12),h-.06,(i-(m-1)/2)*d/m,s*PI/2,d/m)}}
  if(l.chem){const [x,z]=sur(l,l.chem[0],l.chem[2]);chem.push([x,l.chem[1],z,rnd()*9])}
  /* sur le terrain */
  const cote=ox<0?1:-1,libre=(lx,lz,r=1)=>{const [x,z]=sur(l,lx,lz),p=k.proche(x,z,30);return(!p||p.d>r+1.6)&&!k.mouille(x,z)&&!k.maisons.pres(x,z,30).some(q=>q!==l&&Math.hypot(q.x-x,q.z-z)<q.r+r)},pose=(nom,lx,lz,ry=0,c,s=1)=>{if(!libre(lx,lz))return false;chez(l,nom,lx,0,lz,ry,s,s,s,c);const [x,z]=sur(l,lx,lz);k.entrees.mettre(x,z,x,z,{x,z});return true};
  const R=rnd();if(R<.17)pose('bonhomme',cote*w*.34,f+H(3.4,5),H(-.4,.4),au(['#c0272d','#1f5fa8','#2a7a48','#e0a52c']),H(.9,1.12));else if(R<.35)pose('sapinlum',cote*w*.36,f+H(3.4,5.2),0,undefined,H(.8,1.15));else if(R<.50){pose('renne',cote*w*.24,f+3.8,H(-.8,.8));if(rnd()<.6)pose('renne',cote*w*.24+1.4*cote,f+4.6,H(-.8,.8))}
  if(rnd()<.26)pose('corde',cote*(w/2+.55),-f*.2,PI/2);if(rnd()<.10)pose('moto',cote*(w/2+2.2),f*.4,H(-.5,.5),au(['#e0b21a','#c0272d','#2a2d33','#1f7a48']));
  if(!E||E.L-E.hw<4)return;
  const dx=Math.sin(E.a),dz=Math.cos(E.a),au_=(e,cx=0)=>[E.x+dx*e+dz*cx,E.z+dz*e-dx*cx],C=caisse(l.x,l.z),tempo=rnd()<.30&&E.L-E.hw>7.2;
  const ch=()=>au(['berline','berline','vus','vus','pickup']);
  if(tempo){const [x,z]=au_(3.5);met('tempo',x,0,z,E.a,1,1,1,undefined,C);const [a,b]=au_(2.9);met(ch(),a,0,b,E.a+(rnd()<.5?PI:0),.98,.98,.98,au(CHARS),C);if(E.L-E.hw>12.2&&rnd()<.5){const [a,b]=au_(9.4);met(ch(),a,0,b,E.a,1,1,1,au(CHARS),C)}}
  else if(rnd()<.72&&E.L-E.hw>5.6){const [x,z]=au_(3.1);met(ch(),x,0,z,E.a+(rnd()<.6?PI:0),1,1,1,au(CHARS),C);if(E.L-E.hw>12&&rnd()<.4){const [a,b]=au_(8.6);met(ch(),a,0,b,E.a+(rnd()<.5?PI:0),1,1,1,au(CHARS),C)}}
  if(rnd()<.10){const [x,z]=au_(1.2,1.9*(E.ox<0?1:-1));met('basket',x,0,z,E.a,1,1,1,undefined,C)}
  if(rnd()<.62){const [x,z]=au_(E.L-E.hw-1.3,1.95);met('boite',x,0,z,E.a,1,1,1,au(['#23262b','#7a2c22','#1f3a5c','#d9dcda']),C)}
  if(rnd()<.24){const [x,z]=au_(E.L-E.hw-1.4,-1.9);met('bac',x,0,z,E.a+H(-.2,.2),1,1,1,au(['#2563a8','#2f7d3a','#6b4a2c']),C)}}

 /* ---------- les commerces, l'église, l'école ---------- */
 function commerce(l){const {w,d,h}=l,f=d/2,s=l.sorte,blanc='#efefec';
  if(s==='eglise'){const W=Math.min(Math.max(w,11),16),P=Math.min(Math.max(d,20),30),z=P/2+4.1;for(let i=0;i<4;i++)chez(l,'b',0,0,z+.5+i*.34,0,4.4+i*.5,.56-i*.14,1.0,'#a7a9ab');for(const a of[1,-1]){for(let q=-P/2+.9;q<P/2-1;q+=4.2)chez(l,'b',a*(W/2+.22),0,q,0,.5,5.6,.8,'#b5afa1');chez(l,'couronne',a*1.7,2.3,z+.06,0,1.6,1.6,1.6);chez(l,'b',a*2.55,0,z-1.4,0,.22,15,.22,'#c4beb0')}
   afficheL(l,'vitrail',0,7.3,z+.08,0,1.6,2.1);for(const a of[1,-1])for(let q=-P/2+3;q<P/2-2;q+=4.2)afficheL(l,'vitrail',a*(W/2+.09),5,q,a*PI/2,1.15,3.1);for(const [y,r] of[[14.4,5.2]])for(let i=0;i<4;i++){const a=i*PI/2;chez(l,'guirb',Math.sin(a)*2.62,y,P/2+1.6+Math.cos(a)*2.62,a,5)}
   {const [x,z_]=sur(l,W/2+2.4,z+1);if((k.proche(x,z_,30)?.d??9)>1.2)affiche('bienv',x,1.5,z_,l.t,1.9,.95,true)}}
  else if(l.vrai){if(l.w>7&&!['caserne','garage'].includes(s)){const[bx,bz]=sur(l,l.w*.2,-l.d/2-1.35);solide(bx,bz,l.t,1.05,.66,.12)}if(s==='station'){l.zPompe=Math.max(7.2,2.3+l.prof*.5);const z=f+l.zPompe;for(const a of[1,-1]){const[px,pz]=sur(l,a*2.6,z);solide(px,pz,l.t,.62,2.0,.14)}l.pompes=[2.6,-2.6].map(a=>sur(l,a,z));l.tx=7.9;l.tz=Math.min(4.6,l.prof+2.3-l.zPompe-1);const[tx,tz]=sur(l,l.tx,z+l.tz);solide(tx,tz,l.t,1.1,.3,.12)}
   else if(s==='concession'){/* les chars à vendre, bien cordés, avec leur affiche sur le toit pis des fanions */const W=w+l.large-2,n=Math.floor(W/2.95),HT={berline:1.44,vus:1.74,pickup:1.80};for(const[r,lz]of[[0,f+2.3+3.0],[1,f+2.3+l.prof-3.2]])for(let i=0;i<n;i++){const lx=(i+.5-n/2)*2.95;if(Math.abs(lx-(r?4:l.pe||0))<(r?4.2:2.6))continue;const q=au(['berline','vus','berline','pickup','vus']);chez(l,q,lx,0,lz,r?0:PI+0,1,1,1,au(['#c9ccd1','#1c1f24','#f3f4f5','#a3181d','#1c4f9a','#6b7279','#2f5b3c','#d9861a','#e8e9ea']));if(!r||i%2)chez(l,'b',lx,HT[q],lz,0,.78,.26,.05,au(['#ffe14a','#ffffff','#ff5a3c']))}for(const s_ of[-1,0,1])chez(l,'b',s_*W/2,0,f+2.3+l.prof+.1,0,.09,5.2,.09,'#cfd4d9');const F=Math.round(W/.62);for(let i=0;i<F;i++){const u=(i+.5)/F,x=-W/2+u*W,d_=Math.abs((u*2)%1-.5)*2;chez(l,'fanion',x,5.05-.55*(1-d_*d_),f+2.3+l.prof+.1,0,1,1,1,['#d8262e','#ffffff','#1f5fb8','#ffd23b'][i%4])}}
   else if(s!=='caserne'&&s!=='garage'&&l.prof>6.4){const n=Math.floor((w+l.large-2)/2.8);for(let i=0;i<n;i++){const lx=(i+.5-n/2)*2.8;if(Math.abs(lx-(l.pe||0))<2.6||rnd()<(s==='epicerie'?.42:.5))continue;chez(l,au(['berline','vus','vus','pickup']),lx,0,f+2.3+2.7,rnd()<.7?PI:0,1,1,1,au(CHARS))}}
   {/* chez Lulu, le guichet est de ce bord-là : les bacs vont de l’autre */const b_=s==='casse'?-1:1;chez(l,'bac',b_*(w/2+.75),0,-f*.4,PI/2,1.1,1.1,1.1,'#2f7d3a');chez(l,'bac',b_*(w/2+.75),0,-f*.4+1,PI/2,1.1,1.1,1.1,'#2563a8')}}
  else{const v=s==='resto'?'vresto':s==='epicerie'?'vepic':s==='magasin'?'vmag':null;for(const a of[1,-1])for(const b of[1,-1])chez(l,'b',a*w/2,0,b*f,0,.2,h,.2,blanc);chez(l,'b',0,0,0,0,w+.06,.4,d+.06,'#85898e');
   if(v){for(const a of[1,-1]){const L=Math.min(5.2,w/2-1.4);if(L>1.2)afficheL(l,v,a*(L/2+1.05),1.55,f+.13,0,L,1.75)}const t=au(['#8c2a22','#1f4f3a','#24406e']);chez(l,'b',0,2.62,f+.62,0,w*.92,.10,1.25,t);chez(l,'b',0,2.72,f+.62,0,w*.9,.10,1.2,'#f2f5fa');chez(l,'b',0,2.42,f+1.22,0,w*.92,.22,.05,t);const n=Math.max(3,Math.round(w*.92/1.0));for(let i=0;i<n;i++)chez(l,'guirb',(i-(n-1)/2)*w*.92/n,2.42,f+1.26,0,w*.92/n);if(s==='resto')afficheL(l,'menu',Math.min(w/2-.9,2.6)+.6,1.0,f+1.4,0,1.2,.75),chez(l,'b',Math.min(w/2-.9,2.6)+.6,0,f+1.36,0,.08,1.2,.05,'#6a4c33');chez(l,'couronne',0,1.6,f+.12,0,1.3,1.3,1.3)}
   else if(s==='ecole'||s==='mairie'||s==='caserne'){const n=Math.max(4,Math.round(w));for(let i=0;i<n;i++)chez(l,'guirf',(i-(n-1)/2)*w/n,h-.05,f+.3,0,w/n);chez(l,'b',0,0,f+.8,0,3.4,.14,1.6,'#a4a7aa');
    const q=Math.min(w/2+1.6,16);const [x,z]=sur(l,q,f+3);if((k.proche(x,z,30)?.d??9)>1.4){met('mat',x,0,z,l.t);drapeaux.push([x,6.75,z])}}
   if(s==='station'){/* les pompes sous la marquise */const z=f+5.2;if(libreP(l,0,z,3)){for(const a of[1,-1]){chez(l,'b',a*2.6,0,z,0,.3,4.1,.3,'#e8e8e4');chez(l,'b',a*2.6,.16,z-.0,0,.62,1.5,.95,'#c22a22');chez(l,'b',a*2.6,1.15,z+.49,0,.4,.3,.02,'#dfe8ee');chez(l,'b',a*2.6,0,z,0,1.2,.16,2.2,'#9b9fa3');const[px,pz]=sur(l,a*2.6,z);solide(px,pz,l.t,.52,.98,.12)}l.pompes=[2.6,-2.6].map(a=>sur(l,a,z));chez(l,'b',0,4.1,z,0,8.4,.55,5.2,'#f0f0ec');chez(l,'b',0,4.2,z,0,8.5,.2,5.3,'#c22a22');chez(l,'b',0,4.65,z,0,8.2,.16,5.0,'#f2f5fa');for(const a of[-2.6,0,2.6])chez(l,'guirb',a,4.08,z+2.4,0,2.4)}}
   /* des chars stationnés devant */
   if(s!=='caserne'){const n=Math.min(7,Math.max(2,Math.floor(w/3.1)));for(let i=0;i<n;i++){if(rnd()<.42)continue;const lx=(i-(n-1)/2)*3.05;if(Math.abs(lx)<1.5||s==='station'&&Math.abs(lx)<5)continue;if(libreP(l,lx,f+6.0,2.9))chez(l,au(['berline','vus','vus','pickup']),lx,0,f+6.0,rnd()<.7?PI:0,1,1,1,au(CHARS))}}
   chez(l,'bac',w/2+.6,0,-f*.4,0,1.2,1.1,1.2,'#2f7d3a');chez(l,'bac',w/2+.6,0,-f*.4+1,0,1.2,1.1,1.2,'#2563a8')}}
 const libreP=(l,lx,lz,r)=>{const [x,z]=sur(l,lx,lz),p=k.proche(x,z,40);return(!p||p.d>r-.3)&&!k.maisons.pres(x,z,40).some(q=>q!==l&&Math.hypot(q.x-x,q.z-z)<q.r+r*.7)};
 const drapeaux=[];

 /* ---------- la rue : les poteaux, les fils, les lampadaires, les pancartes ---------- */
 let der=null,nP=0;const halos=[];let halo=null;
 function poteau(x,z,a,v){/* a : le sens de la rue */met('croix',x,8.1,z,a);const c=Math.cos(a),s=Math.sin(a),nx=c,nz=-s;nP++;
  if(nP%3===0)met('transfo',x,6.9,z,a+PI/2);
  const {x:rx,z:rz}=k.proche(x,z,30)||{x,z};if(nP%2===0){const a_=Math.atan2(rx-x,rz-z);met('lampe',x,6.3,z,a_-PI/2,1.15);halos.push([x+Math.sin(a_)*2.2,z+Math.cos(a_)*2.2,1])}
  if(der&&der.v===v&&Math.hypot(x-der.x,z-der.z)<62)for(const e of[-1.15,-.06,1.15])fil(der.x+der.nx*e,8.3,der.z+der.nz*e,x+nx*e,8.3,z+nz*e,.75);der={x,z,nx,nz,v}}
 /* l'arrêt au bout d'une p'tite rue : (px,pz) le coin, (dx,dz) vers le fond de la rue */
 function arret(x,z,dx,dz,noms=false){const D=caisse(x,z),a=met('b',x,0,z,0,.07,noms?3.22:2.6,.07,'#8d949b',D),q=affiche('arret',x+dx*.05,2.25,z+dz*.05,Math.atan2(dx,dz),.78,.78,false,D),b=met('octo',x-dx*.02,2.25,z-dz*.02,Math.atan2(dx,dz),.84,.84,1,'#ffffff',D);/* avec les noms de rues dessus, le poteau est solide : y tombe pas */if(!noms)fragile_(D,x,z,.14,'objet','panneau',[a,b],q)}
 function panneau(nom,x,z,a,w,h,y=1.9){const D=caisse(x,z),b=met('b',x,0,z,a,.07,y+h/2,.07,'#8d949b',D),q=affiche(nom,x+Math.sin(a)*.05,y,z+Math.cos(a)*.05,a,w,h,false,D);fragile_(D,x,z,.14,'objet','panneau',[b],q)}
 function pancartes(){/* les vitesses, l'orignal, la motoneige : à droite de la route, face à toi */const T=['v50','orignal','motoneige','v50'];let n=0;for(const v of k.voies)if(v.g==='secondary'||v.g==='tertiary'){let s=rnd()*200+60;for(let i=2;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1;s+=l;if(s<330)continue;s=0;for(const c of[1,-1]){const ux=(bx-ax)/l*c,uz=(bz-az)/l*c,x=bx-uz*(v.hw+2.1),z=bz+ux*(v.hw+2.1),p=k.proche(x,z,20);if(p&&p.d<1.2)continue;const t=T[n++%4];panneau(t,x,z,Math.atan2(-ux,-uz),t==='v50'?.72:.95,t==='v50'?.72:.95,2.1)}}}
  /* des bornes-fontaines : ça prend ça dans un village */for(const v of k.voies)if(v.g==='residential'&&rnd()<.6){const i=v.p.length>>1,[ax,az]=v.p[Math.max(0,i-1)],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1,x=bx-(bz-az)/l*(v.hw+1.9),z=bz+(bx-ax)/l*(v.hw+1.9);if((k.proche(x,z,20)?.d??9)>1.2)met('borne',x,0,z)}
  /* les guirlandes en travers de la grand-rue, au cœur du village */const E_=NOEL&&k.lots.find(l=>l.sorte==='eglise');if(E_)for(const v of k.voies)if(v.g==='secondary'||v.g==='tertiary'){let s=30;for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1;s+=l;if(s<44||Math.hypot(bx-E_.x,bz-E_.z)>330)continue;s=0;const nx=-(bz-az)/l,nz=(bx-ax)/l,e=v.hw+2.2;if([1,-1].some(c=>(k.proche(bx+nx*e*c,bz+nz*e*c,20)?.d??0)<1))continue;const a=Math.atan2(bx-ax,bz-az),n=11;for(const c of[1,-1])met('c',bx+nx*e*c,0,bz+nz*e*c,0,.07,6.2,.07,'#3a4047');for(let j=0;j<n;j++){const u=(j+.5)/n,w=(u-.5)*2*e;met(au(['guirc','guirc','guirb']),bx+nx*w,6.15-1.0*4*u*(1-u),bz+nz*w,a,2*e/n)}
    if(rnd()<.34)affiche('bienv',bx,4.75,bz,a,2.4,1.2,true)}}}

 /* ---------- on bâtit tout ça ---------- */
 function batir(){matieres();for(const l of k.lots){if(l.neuve)continue;if(l.sorte==='maison')maison(l);else if(l.sorte!=='remise'&&!['ecole','eglise'].includes(l.sorte))commerce(l)}pancartes();
  if(places.sapin&&HIVER_){const {x,z}=places.sapin;met('sapinlum',x,0,z,0,2.7,3.0,2.7);for(let i=0;i<3;i++){const a=i*2.1+.4;met('banc',x+Math.sin(a)*4.6,0,z+Math.cos(a)*4.6,a+PI)}}
  montagnes();fumer();
  /* un rond de lumière sous chaque lampadaire, quatre grands pour la patinoire, des doux devant les vitrines : un seul objet pour toute la carte */for(const l of k.lots)if(['resto','epicerie','magasin','station','eglise','mairie'].includes(l.sorte)){const [x,z]=sur(l,0,Math.min(l.d,30)/2+3.4);halos.push([x,z,l.sorte==='station'?1.5:.9])}if(places.sapin&&NOEL)halos.push([places.sapin.x,places.sapin.z,1.3]);if(places.patin){const p=places.patin;for(const a of[-8,8])for(const b of[-3.6,3.6])halos.push([...sur(p,a,b),1.9,1])}
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,'rgba(255,214,150,.95)');g.addColorStop(.35,'rgba(255,196,120,.52)');g.addColorStop(.7,'rgba(255,170,90,.15)');g.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;halo=new THREE.InstancedMesh(new THREE.PlaneGeometry(11,11).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),halos.length);const m=new THREE.Matrix4(),C=new THREE.Color();halos.forEach((h,i)=>{m.makeScale(h[2],1,h[2]).setPosition(h[0],.052+(i%5)*.002,h[1]);halo.setMatrixAt(i,m);halo.setColorAt(i,C.set(h[3]?'#cfe0ff':'#ffffff'))});halo.frustumCulled=false;halo.visible=false;halo.renderOrder=2;groupe.add(halo)}
 let drap=null;
 function lesDrapeaux(){if(!drapeaux.length)return;const A=atlas(),[X,Y,W,H_]=A.T.drapeau,g=new THREE.PlaneGeometry(1.8,1.2,8,1).translate(.95,0,0),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(X+u.getX(i)*W)/A.W,1-(Y+(1-u.getY(i))*H_)/A.H);const arr=g.clone();{const u2=arr.attributes.uv;for(let i=0;i<u2.count;i++)u2.setX(i,(X*2+W)/A.W-u2.getX(i))}
  const vent=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=sin(position.x*3.2-uT*5.)*.10*position.x;')};return m};
  const m1=vent(new THREE.MeshStandardMaterial({map:A.t,side:THREE.FrontSide})),m2=vent(new THREE.MeshStandardMaterial({map:A.t,side:THREE.BackSide}));m2.customProgramCacheKey=()=>'drapdos';m1.customProgramCacheKey=()=>'drapface';drap=new THREE.Group();for(const [x,y,z] of drapeaux)for(const [G_,m] of[[g,m1],[arr,m2]]){const o=new THREE.Mesh(G_,m);o.position.set(x,y,z);o.rotation.y=.5;drap.add(o)}groupe.add(drap)}

 /* n : 0 = jour, 1 = pleine nuit */function nuit(n,mo){if(monts)for(const m of monts.children)mo==='soir'?m.material.color.set('#a193a6'):m.material.color.setScalar(1).lerp(C_.set('#1c2740'),n*.93);if(halo){halo.visible=n>0;halo.material.opacity=.62*n}if(matA)matA.emissiveIntensity=.32+.28*n;if(fumee)fumee.material.color.set('#dfe5ee').lerp(C_.set('#5a6580'),n)}
 return{maison:autour,nuit,/* un rond de lumière de plus, avant de bâtir */halo:(x,z,s=1,froid=0)=>halos.push([x,z,s,froid]),casser,solide,cacher,prendreBac,bacs:(x,z)=>cass_.pres(x,z,16).filter(c=>c.nom==='bac'&&c.d.g&&!c.casse),/* les morceaux qui ont un vrai modèle, autour */vrais(x,z,r,f){for(const d of CASES.values()){if(!d.g||!d.vrais||Math.abs(d.x-x)>r+130||Math.abs(d.z-z)>r+130)continue;for(const q of d.vrais){if(q.pris||!q.ou)continue;const e=(q[1]-x)**2+(q[3]-z)**2;if(e<r*r)f(q,e)}}},cassables:()=>[...CASES.values()].flatMap(d=>d.cass),plein:(x,z,M=0,saute=false)=>plein_.pres(x,z,8).some(o=>{if(o.mort||saute&&o.bas)return false;const m=Math.min(M,o.mm??M),dx=x-o.x,dz=z-o.z;return Math.abs(dx*o.c-dz*o.s)<o.w+m&&Math.abs(dx*o.s+dz*o.c)<o.d+m}),reserver,batir(){batir();lesDrapeaux()},poteau,arret,met,affiche,panneau,caisse,sur,places,fil,rect,uT,
  /* à chaque image ; x,z dans le repère de la carte ; oeil = la caméra */
  maj(dt,x,z,oeil,la){if(monts)monts.visible=false;if(!la)return;uT.value+=dt;
   if(oeil){monts.position.set(oeil.position.x,0,oeil.position.z)}
   /* à 240, faut regarder plus loin en avant : on prépare les coins où t’es rendu dans deux secondes */if(dt>0&&Math.hypot(x-elan[0],z-elan[1])<8){const f=Math.min(1,dt*3);elan[2]+=((x-elan[0])/dt-elan[2])*f;elan[3]+=((z-elan[1])/dt-elan[3])*f}else elan[2]=elan[3]=0;elan[0]=x;elan[1]=z;const ax=x+elan[2]*2,az=z+elan[3]*2;let fait=false;const P=petit?105:150,loinMenu=petit?110:[210,190,165,140,130][k.niveau?.()??0]??165;for(const d of CASES.values()){if(!d.g&&d.c.etat<1)continue;const e0=Math.max(Math.abs(d.x-x),Math.abs(d.z-z))-100,e=Math.min(e0,Math.max(Math.abs(d.x-ax),Math.abs(d.z-az))-100+35);if(e<P){if(!d.g&&(!fait||e0<40)){cuire(d);fait=true}if(d.g){d.g.visible=true;if(d.menu)for(const[o,mx,mz]of d.menu)o.visible=Math.hypot(mx-x,mz-z)<loinMenu}}else if(d.g){d.g.visible=false;if(e>P+260)jeter(d)}}
   /* les sept cheminées les plus proches fument */
   const L=fumee.userData;if((L.t=(L.t||0)-dt)<0){L.t=1.2;const q=chem.filter(c=>Math.abs(c[0]-x)<130&&Math.abs(c[2]-z)<130).sort((a,b)=>Math.hypot(a[0]-x,a[2]-z)-Math.hypot(b[0]-x,b[2]-z)).slice(0,NF);L.L=q;fumee.visible=q.length>0}
   const p=fumee.geometry.attributes.position,a=fumee.geometry.attributes.aU,T=uT.value;for(let i=0;i<NF;i++)for(let j=0;j<PF;j++){const n=i*PF+j,c=L.L[i];if(!c){a.array[n]=0;p.array[n*3+1]=-99;continue}const u=((T*.13+c[3]+j/PF)%1+1)%1;a.array[n]=u;p.array[n*3]=c[0]+u*u*3.4+Math.sin(T*.7+j+c[3])*.35*u;p.array[n*3+1]=c[1]+u*5.2;p.array[n*3+2]=c[2]+u*1.1+Math.cos(T*.6+j*2)*.3*u}p.needsUpdate=a.needsUpdate=true},
  tris(){const M=modeles();return Object.fromEntries(Object.entries(M).map(([k_,m])=>[k_,(m[0].m+m[1].m)/3]))},parModele(){const M=modeles(),c={};for(const d of CASES.values())for(const o of d.det){c[o[0]]=(c[o[0]]||0)+(M[o[0]][0].m+M[o[0]][1].m)/3}return c},
  etat:()=>({cases:CASES.size,cuites:[...CASES.values()].filter(d=>d.g).length,det:[...CASES.values()].reduce((s,d)=>s+d.det.length,0)})}}
