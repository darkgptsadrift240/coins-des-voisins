/* La signalisation du village : un stop à chaque coin de rue, deux feux qui marchent, pis la zone de l'école : traverse, écoliers, 30 km/h. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {ecoliers} from './ecoliers.js?v=2701020643';
const PI=Math.PI;
/* où sont les feux (le centre du village, pis le coin d'avant) */
const FEUX=[[515.6,-2911.0],[374.4,-2755.4]];
export function signaler(k){
 const {brut,demi,proche,vil,coin,lots,troncs,dire,groupe}=k;
 const poly=(nom,...p)=>{const x=(p[0][0]+p[2][0])/2,z=(p[0][1]+p[2][1])/2,t=coin(x,z).tas,L=t.get(nom)||t.set(nom,[]).get(nom),y=.046;for(const i of[0,1,2,0,2,3])L.push(p[i][0],y,p[i][1])};
 /* ---------- les coins de rue ---------- */
 const N=new Map(),grand=g=>g==='secondary'||g==='tertiary';
 for(const r of brut){if(r.g==='service')continue;r.p.forEach(([x,z],i)=>{const c=x.toFixed(1)+','+z.toFixed(1),n=N.get(c)||N.set(c,{x,z,b:[]}).get(c);for(const j of[i-1,i+1])if(r.p[j]){/* la direction prise un peu plus loin, pour les rues qui courbent */let q=r.p[j],m=j;while(Math.hypot(q[0]-x,q[1]-z)<9&&r.p[m+(j-i)]){m+=j-i;q=r.p[m]}const dx=q[0]-x,dz=q[1]-z,l=Math.hypot(dx,dz)||1;n.b.push({dx:dx/l,dz:dz/l,hw:demi(r.g),g:r.g,l,n:r.n||''})}})}
 const plaques=[];const coins=[...N.values()].filter(n=>n.b.length>=3),feux=[];let stops=0;
 const place=(n,b,e,la)=>[n.x+b.dx*e+b.dz*la,n.z+b.dz*e-b.dx*la];
 for(const n of coins){const F=FEUX.some(f=>Math.hypot(f[0]-n.x,f[1]-n.z)<3),majeur=n.b.some(b=>grand(b.g));
  /* qui passe tout droit ? la grande rue ; sinon les deux bouts de la même rue, ou les plus alignés. Eux autres ont pas d’arrêt. */const droit=new Set();if(!majeur&&!F){let m=null;for(let i=0;i<n.b.length;i++)for(let j=i+1;j<n.b.length;j++){const p=n.b[i],q=n.b[j],a=-(p.dx*q.dx+p.dz*q.dz)+(p.n&&p.n===q.n?.9:0);if(!m||a>m.a)m={a,p,q}}if(m){droit.add(m.p);droit.add(m.q)}}
  /* un coin collé sur la grande rue (une rue décalée de l’autre bord) : l’arrêt est à la grande rue, pas ici */const colle=!majeur&&coins.some(q=>q!==n&&Math.hypot(q.x-n.x,q.z-n.z)<16&&q.b.some(b=>grand(b.g)));
  for(const b of n.b){const autre=Math.max(...n.b.filter(q=>q!==b).map(q=>q.hw));let e=autre+2.8;if(b.l<e+2)continue;b.e=e;
   if(F||majeur&&grand(b.g)||droit.has(b)||colle)continue;
   /* le poteau va à droite du chauffeur, hors des deux rues */let pos=null;for(let a=0;a<9&&!pos;a+=1.2)for(const la of[b.hw+1.35,b.hw+1.9]){const[x,z]=place(n,b,e+a,la),p=proche(x,z,20);if(p&&p.d>.75){pos=[x,z];b.e=e+a;break}}
   if(!pos)continue;stops++;/* un seul poteau : l’arrêt, pis les noms de rues en haut (un par coin) */const noms_=(n.pl=(n.pl||0)+1)<=1&&n.b.some(q=>q.n);vil.arret(pos[0],pos[1],b.dx,b.dz,noms_);if(noms_){const no=[];for(const q of n.b)if(q.n&&!no.some(o=>o.n===q.n))no.push(q);no.sort((q,r)=>(r===b)-(q===b)||r.hw-q.hw);if(no.length){const X=pos[0],Z=pos[1];vil.solide(X,Z,0,.07,.07,.05);troncs.mettre(X,Z,X,Z,{x:X,z:Z});no.slice(0,2).forEach((q,i)=>plaques.push([X,Z,Math.atan2(q.dx,q.dz),q.n,2.88+i*.21]))}}/* la ligne blanche */const s=Math.max(autre+1.6,b.e-1.1);poly('blanc',place(n,b,s,.12),place(n,b,s,b.hw-.25),place(n,b,s+.42,b.hw-.25),place(n,b,s+.42,.12))}
  if(F)feux.push(n)}
 /* les plaques : tous les noms sur une seule image, toutes les plaques dans un seul dessin */
 if(plaques.length){const noms=[...new Set(plaques.map(p=>p[3]))],CO=4,LI=Math.ceil(noms.length/CO),W=k.petit?256:384,H=k.petit?34:50,c=document.createElement('canvas');c.width=W*CO;c.height=H*LI;const x=c.getContext('2d');x.textBaseline='middle';noms.forEach((n,i)=>{const X=(i%CO)*W,Y=Math.floor(i/CO)*H;x.fillStyle='#0c5a3c';x.fillRect(X,Y,W,H);x.strokeStyle='#eef4f0';x.lineWidth=H*.055;x.strokeRect(X+H*.09,Y+H*.09,W-H*.18,H-H*.18);
   /* le p’tit mot en p’tit, le nom en gros, comme en vrai */const m=n.match(/^(Rue|Avenue|Chemin|Boulevard|Côte|Traverse|Place|Impasse|Montée)\s+((?:de la |de l['’]|des |du |de |d['’])?)(.*)$/i);const pt=m?m[1]+(m[2]?' '+m[2].trim():''):'',gr=m?m[3]:n;x.fillStyle='#fff';const f1=H*.30;let f2=H*.62,l1,l2;x.font=`600 ${f1}px system-ui,sans-serif`;l1=pt?x.measureText(pt).width+H*.18:0;do{x.font=`700 ${f2}px system-ui,sans-serif`;l2=x.measureText(gr).width;f2-=.5}while(l1+l2>W-H*.6&&f2>8);const d=X+(W-l1-l2)/2;x.textAlign='left';if(pt){x.font=`600 ${f1}px system-ui,sans-serif`;x.fillText(pt,d,Y+H*.62)}x.font=`700 ${f2}px system-ui,sans-serif`;x.fillText(gr,d+l1,Y+H*.53)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const P=[],U=[],Nn=[],I=[],L_=.98,h=L_*H/W;for(const[X,Z,a,n,y]of plaques){const i=noms.indexOf(n),u0=(i%CO)/CO,v1=1-Math.floor(i/CO)/LI,u1=u0+1/CO,v0=v1-1/LI,s=Math.sin(a),q=Math.cos(a);for(const f of[1,-1]){const o=P.length/3,nx=q*f,nz=-s*f,e=.022;for(const[r,w,u,v]of[[-1,0,u0,v0],[1,0,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]]){/* lisible des deux bords */P.push(X-s*r*f*L_/2+nx*e,y+w*h,Z-q*r*f*L_/2+nz*e);U.push(u,v);Nn.push(nx,0,nz)}I.push(o,o+1,o+2,o,o+2,o+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.45,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.10,side:THREE.DoubleSide}));o.name='noms-de-rues';o.frustumCulled=false;o.matrixAutoUpdate=false;groupe.add(o)}
 /* ---------- les feux de circulation ---------- */
 const L=[[[],[],[]],[[],[],[]]],lentille=(x,y,z,a,o,i)=>{for(const[dx,dy]of[[0,0]]){const g=new THREE.CircleGeometry(.155,14);g.rotateY(a);g.translate(x+Math.sin(a)*.205+dx,y+dy,z+Math.cos(a)*.205);L[o][i].push(g)}};
 for(const n of feux){const A=n.b.find(b=>grand(b.g))||n.b[0];for(const b of n.b){b.phase=Math.abs(b.dx*A.dx+b.dz*A.dz)>.62?0:1;b.e=Math.max(...n.b.filter(q=>q!==b).map(q=>q.hw))+2.4;
   const s=b.e;poly('blanc',place(n,b,s,.12),place(n,b,s,b.hw-.2),place(n,b,s+.5,b.hw-.2),place(n,b,s+.5,.12));
   /* le poteau de l'autre bord du coin, face à toi, avec son bras au-dessus de ta voie */let pos=null;for(let a=0;a<8&&!pos;a+=.8)for(const la of[b.hw+1.5,b.hw+2.3,b.hw+3.2]){const[x,z]=place(n,b,-(b.e-.4+a),la),p=proche(x,z,20);if(p&&p.d>.7){pos=[x,z,la];break}}
   if(!pos){for(const la of[b.hw+1.5,b.hw+2.4]){const[x,z]=place(n,b,b.e+1,la);if((proche(x,z,20)?.d??9)>.7){pos=[x,z,la];break}}}if(!pos)continue;
   const a=Math.atan2(b.dx,b.dz),[x,z,la]=pos,bras=Math.min(4.6,la-b.hw*.5),S=Math.sin(a),C=Math.cos(a);/* à gauche du chauffeur = +x du poteau tourné face à lui */
   vil.met('feup',x,0,z,a);vil.met('b',x-C*bras/2,5.55,z+S*bras/2,a,bras,.10,.10,'#7d848c');troncs.mettre(x,z,x,z,{x,z});vil.solide(x,z,a,.13,.13,.08);
   for(const[hx,hy]of[[-bras,5.0],[0,3.0]]){const X=x+C*hx,Z=z-S*hx,Zf=hx?0:.16,Xb=X+S*Zf,Zb=Z+C*Zf;vil.met('feut',Xb,hy,Zb,a);[.36,0,-.36].forEach((dy,i)=>lentille(Xb,hy+dy,Zb,a,b.phase,i))}}}
 const COUL=[['#ff2a1c','#3a0d0a'],['#ffb52a','#3b2a0a'],['#2bf07a','#0a3018']],mats=L.map(P=>P.map((g,i)=>{const m=new THREE.MeshBasicMaterial({color:COUL[i][1],toneMapped:false,fog:false});if(g.length){const o=new THREE.Mesh(mergeGeometries(g),m);o.name='feux';o.matrixAutoUpdate=false;groupe.add(o)}return m}));
 /* 0 = l'avenue, 1 = les petites rues : verte, jaune, toutes rouges, pis l'autre bord */
 const CYCLE=[[12,2,0],[3,1,0],[1.4,0,0],[8,0,2],[3,0,1],[1.4,0,0]],DUREE=CYCLE.reduce((s,c)=>s+c[0],0);let T=0,etat=[2,0],dern='';
 const phase=()=>{let t=T%DUREE;for(const c of CYCLE){if(t<c[0])return[c[1],c[2]];t-=c[0]}return[0,0]};
 /* ---------- l'école ---------- */
 /* la rue la plus proche, pas l'entrée du stationnement */const vraieRue=(x,z)=>{let m=null;for(const v of k.voies)if(v.g!=='service')for(let i=1;i<v.p.length;i++){const[ax,az]=v.p[i-1],[bx,bz]=v.p[i],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)),X=ax+dx*u,Z=az+dz*u,d=Math.hypot(X-x,Z-z);/* loin des coins de rue */if((!m||d<m.d)&&!coins.some(n=>Math.hypot(n.x-X,n.z-Z)<16))m={d,x:X,z:Z,s:{ax,az,bx,bz,hw:v.hw},n:v.n}}return m};
 let ecole=null;{const l=lots.find(l=>l.sorte==='ecole'),p=l&&vraieRue(l.x,l.z);if(p){const s=p.s,q=Math.hypot(s.bx-s.ax,s.bz-s.az)||1,ux=(s.bx-s.ax)/q,uz=(s.bz-s.az)/q,hw=s.hw;ecole={x:p.x,z:p.z,ux,uz,hw};
   /* la traverse : des grosses barres jaunes */for(let e=-hw+.35;e<hw-.2;e+=.95){const c=(a,b)=>[p.x+ux*a-uz*b,p.z+uz*a+ux*b];poly('jaune',c(-1.5,e),c(1.5,e),c(1.5,e+.5),c(-1.5,e+.5))}
   const planter=(nom,d,c,w,h,y=2.0,cl=false)=>{/* à droite du chauffeur qui roule dans le sens c */const vx=ux*c,vz=uz*c;for(const la of[1.5,2.1,2.8]){const x=p.x-vx*d-vz*(hw+la),z=p.z-vz*d+vx*(hw+la),r=proche(x,z,20);if(r&&r.d>.7&&r.d<4){vil.panneau(nom,x,z,Math.atan2(-vx,-vz),w,h,y);if(cl)vil.met('clign',x,y+h/2+.18,z,Math.atan2(-vx,-vz));return true}}return false};
   for(const c of[1,-1]){planter('traverse',2.4,c,.86,.86,2.1,true);planter('ecolier',34,c,.86,.86,2.1);planter('ecole',52,c,1.5,.75,2.2,true);planter('v30',66,c,.72,.72,2.1);planter('v30',20,c,.72,.72,2.1)}}}
 /* le coin de la patinoire aussi : 30 */{const P=vil.places.patin,p=P&&proche(P.x,P.z,60);if(p){const s=p.s,q=Math.hypot(s.bx-s.ax,s.bz-s.az)||1,ux=(s.bx-s.ax)/q,uz=(s.bz-s.az)/q;for(const c of[1,-1])for(const d of[30,22,38]){const vx=ux*c,vz=uz*c,x=p.x-vx*d-vz*(s.hw+1.5),z=p.z-vz*d+vx*(s.hw+1.5),r=proche(x,z,20);if(r&&r.d>.7&&r.d<4){vil.panneau('v30',x,z,Math.atan2(-vx,-vz),.72,.72,2.1);break}}}}
 /* ---------- à chaque image ---------- */
 const kids=ecole?ecoliers({E:ecole,groupe,petit:k.petit,sol:k.solN}):null;let tK=-99;
 let av=new Map(),tE=-99,tF=-99,tM=-99;
 return{kids:()=>kids,/* les enfants d'abord : le char ralentit pis il arrête tout seul avant eux autres */frein(x,z,vx,vz,demi){if(!kids||Math.hypot(ecole.x-x,ecole.z-z)>115)return 99;const m=kids.limite(x,z,vx,vz,demi);if(m<Math.hypot(vx,vz)-1.5&&T-tK>9){tK=T;dire('🛑 Des écoliers ! Ton char a freiné tout seul',2800)}return m},stops:()=>stops,feux:()=>feux,plaques:()=>plaques,ecole:()=>ecole,coins:()=>coins.length,etat:()=>etat,regler(t){T=t},
  maj(dt,x,z,c){T+=dt;etat=phase();const s=etat.join();if(s!==dern){dern=s;for(const o of[0,1])for(const i of[0,1,2])mats[o][i].color.set(COUL[i][etat[o]===i?0:1])}
   kids?.maj(dt,x,z,c?{x,z,v:c.v}:null);
   if(!c){if(av.size)av.clear();return}const v=Math.abs(c.v),hx=Math.sin(c.cap)*Math.sign(c.v||1),hz=Math.cos(c.cap)*Math.sign(c.v||1);
   for(const n of feux){if(Math.hypot(n.x-x,n.z-z)>60)continue;for(const b of n.b){const dx=x-n.x,dz=z-n.z,al=dx*b.dx+dz*b.dz,la=dx*b.dz-dz*b.dx,vers=-(hx*b.dx+hz*b.dz),a=av.get(b)||{al:99,att:false};
     if(etat[b.phase]===0&&v<.6&&al>b.e&&al<b.e+16&&Math.abs(la)<b.hw+1)a.att=true;
     if(a.al>b.e+.4&&al<=b.e+.4&&al>0&&Math.abs(la)<b.hw+1.2&&vers>.5&&v>1){if(etat[b.phase]===0){if(T-tF>6){tF=T;k.mal?.(3,'🚦 T’as brûlé la lumière rouge !')}}else if(a.att&&T-tM>60){tM=T;k.bon?.(1,'Merci d’avoir attendu la verte')}a.att=false}
     a.al=al;av.set(b,a)}}
   if(ecole){const d=Math.hypot(ecole.x-x,ecole.z-z),km=v*6.2;if(d<75&&km>40&&T-tE>14){tE=T;if(km>58)k.mal?.(2,'🚸 Zone scolaire : 30 ! Y a des enfants, icitte');else dire('🚸 Zone scolaire : 30 km/h. On ralentit pour les enfants',3200)}}}}}
