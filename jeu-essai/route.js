/* La route jusqu'au village : les vraies rues pis la rivière (© les contributeurs d'OpenStreetMap),
   avec des maisons inventées. Bâtie seulement quand on y va. 1 unité = 1 mètre. */
import * as THREE from 'three';

export const RX=5000; /* dans le jeu : x = x de la carte + RX */
export const surRoute=x=>x>3000&&x<8000;/* après 8000, c’est le chemin des poteaux */
const BOITE={x1:-700,x2:1700,z1:-3800,z2:450};
const J=[-153.4,-122.6]; /* le coin de la rue de l'Écart pis de l'avenue */
const DIR=(()=>{const x=87.5,z=-82.6,l=Math.hypot(x,z);return[x/l,z/l]})();
export const DEPART={x:RX+J[0]+DIR[0]*18+1.6,z:J[1]+DIR[1]*18+1.7,cap:Math.atan2(DIR[0],DIR[1])};

let graine=97;const rnd=()=>(graine=(graine*16807)%2147483647)/2147483647,H=(a,b)=>a+rnd()*(b-a),au=L=>L[rnd()*L.length|0];
const demi=g=>g==='secondary'||g==='tertiary'?4.6:g==='service'?2.3:3.4;

/* grille pour trouver vite ce qui est proche */
function grille(c=30){const M=new Map(),cle=(i,j)=>i*100003+j;
 return{mettre(x1,z1,x2,z2,o){for(let i=Math.floor(Math.min(x1,x2)/c);i<=Math.floor(Math.max(x1,x2)/c);i++)for(let j=Math.floor(Math.min(z1,z2)/c);j<=Math.floor(Math.max(z1,z2)/c);j++){const k=cle(i,j);(M.get(k)||M.set(k,[]).get(k)).push(o)}},
  pres(x,z,r=c){const R=Math.ceil(r/c),I=Math.floor(x/c),J_=Math.floor(z/c),L=[];for(let i=I-R;i<=I+R;i++)for(let j=J_-R;j<=J_+R;j++){const t=M.get(cle(i,j));if(t)L.push(...t)}return L}}}
function surSeg(x,z,s){const dx=s.bx-s.ax,dz=s.bz-s.az,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-s.ax)*dx+(z-s.az)*dz)/l2)),px=s.ax+dx*t,pz=s.az+dz*t;return{d:Math.hypot(x-px,z-pz),x:px,z:pz}}
function dans(p,x,z){let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,e]=p[j];if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)d=!d}return d}

export function route(k){
 const {scene,epinettes,dire}=k;
 const groupe=new THREE.Group();groupe.position.x=RX;groupe.visible=false;scene.add(groupe);
 let voiesD=null,pret=null,fini=false,horsRue=()=>false,vuX=1e9,vuZ=1e9;
 const lots=[],rues=grille(30),maisons=grille(30),entrees=grille(12),troncs=grille(12),coins=[],TC=200,parCase=new Map();
 const coin=(x,z)=>{const i=Math.floor(x/TC),j=Math.floor(z/TC),key=i+','+j;let c=parCase.get(key);
  if(!c){c={x:(i+.5)*TC,z:(j+.5)*TC,g:new THREE.Group(),tas:new Map(),inst:new Map(),sapins:[]};parCase.set(key,c);coins.push(c);groupe.add(c.g)}return c};

 /* la rue la plus proche : { d : distance au bord (négatif = dessus), s : le bout de rue, x, z } */
 function proche(x,z,r=30,sauf=null){let m=null;for(const s of rues.pres(x,z,r)){if(s.id===sauf)continue;const p=surSeg(x,z,s),d=p.d-s.hw;if(!m||d<m.d)m={d,s,x:p.x,z:p.z}}return m}

 async function lire(){
  const D=await fetch('q/carte.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
  const inb=([x,z])=>x>BOITE.x1&&x<BOITE.x2&&z>BOITE.z1&&z<BOITE.z2;
  const eau=D.eau.filter(p=>p.some(inb)),mouille=(x,z)=>eau.some(p=>dans(p,x,z));

  /* ---------- les matières ---------- */
  const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
  const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
  const bruit=(fond,a,b,n)=>toile(256,256,g=>{g.fillStyle=fond;g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?a:b;g.fillRect(rnd()*256,rnd()*256,1+rnd()*4,1+rnd()*3)}});
  const tNeige=bruit('#e9eef5','rgba(150,165,190,.22)','rgba(255,255,255,.55)',2600),tChemin=bruit('#a3a8af','rgba(80,84,92,.14)','rgba(228,233,240,.22)',5200);
  const mats={route:M('#ffffff',{map:tChemin,roughness:.95}),trace:M('#8b9098',{roughness:.95}),jaune:M('#d6a438'),banc:M('#eef2f8',{roughness:.95}),entree:M('#c3cad4',{roughness:.95})};

  /* ---------- le sol pis la rivière ---------- */
  {const L=BOITE.x2-BOITE.x1+500,P=BOITE.z2-BOITE.z1+500,t=tNeige.clone();t.repeat.set(L/9,P/9);const s=new THREE.Mesh(new THREE.PlaneGeometry(L,P),M('#ffffff',{map:t,roughness:.95}));s.rotation.x=-Math.PI/2;s.position.set((BOITE.x1+BOITE.x2)/2,-.02,(BOITE.z1+BOITE.z2)/2);s.receiveShadow=true;groupe.add(s)}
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
  for(const b of D.bat){const p=b.p;if(!p.every(inb))continue;let L=0,a=0;for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],l=Math.hypot(dx,dz);if(l>L){L=l;a=Math.atan2(-dz,dx)}}
   const c=Math.cos(a),s=Math.sin(a);let u1=1e9,u2=-1e9,v1=1e9,v2=-1e9;for(const [x,z] of p){const u=x*c-z*s,v=x*s+z*c;u1=Math.min(u1,u);u2=Math.max(u2,u);v1=Math.min(v1,v);v2=Math.max(v2,v)}
   const um=(u1+u2)/2,vm=(v1+v2)/2,x=um*c+vm*s,z=-um*s+vm*c;let w=u2-u1,d=v2-v1;if(w<2.5||d<2.5)continue;
   const sorte=b.g==='church'||b.a==='place_of_worship'?'eglise':b.g==='school'?'ecole':b.a==='fire_station'?'caserne':b.a==='restaurant'?'resto':b.g==='retail'||b.g==='commercial'?'magasin':b.g==='garage'||b.g==='shed'||w*d<42?'remise':'maison';
   if(sorte==='maison'){w=Math.min(w,18);d=Math.min(d,12)}const o=tourner(x,z,a,w,d),pr=proche(x,z,60);if(pr&&pr.d<Math.min(o.w,o.d)/2+.4&&sorte==='maison')continue;
   if(sorte==='maison'&&!libreLot(x,z,3))continue;garder({x,z,w:o.w,d:o.d,t:o.t,sorte})}
  for(const v of voies){if(v.g==='service'||v.n==='Rue de l\'Écart'||v.n==='Rue Drouin')continue;let s=rnd()*30;
   for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az);s+=l;if(s<34)continue;s=0;const nx=-(bz-az)/l,nz=(bx-ax)/l;
    for(const c of[1,-1]){if(rnd()<.3)continue;const e=v.hw+H(11,17),x=bx+nx*c*e,z=bz+nz*c*e,w=H(7,11),d=H(6,8.5),pr=proche(x,z,40);if(!pr||pr.d<7.5||mouille(x,z)||!libreLot(x,z,Math.hypot(w,d)/2+4)||!inb([x,z]))continue;
     garder({x,z,w,d,t:Math.atan2(bx-x,bz-z),sorte:'maison'})}}}

  /* ---------- les maisons en copies (léger sur le téléphone) ---------- */
  const boite=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),plan=new THREE.PlaneGeometry(1,1);
  const prisme=(()=>{const g=new THREE.BufferGeometry(),a=[-.5,0,.5],b=[.5,0,.5],c=[.5,1,0],d=[-.5,1,0],e=[-.5,0,-.5],f=[.5,0,-.5],v=[a,b,c,a,c,d, f,e,d,f,d,c, b,f,c, e,a,d];g.setAttribute('position',new THREE.Float32BufferAttribute(v.flat(),3));g.computeVertexNormals();return g})();
  const im={mur:[boite,M('#ffffff',{roughness:.8})],toit:[prisme,M('#ffffff',{roughness:.7,side:THREE.DoubleSide})],neige:[prisme,M('#eef2f8',{roughness:.95,side:THREE.DoubleSide})],
   cadre:[plan,M('#f4f4f1')],vitre:[plan,M('#1d2933',{roughness:.1,metalness:.7})],chaud:[plan,M('#ffdc9a',{emissive:'#ffb955',emissiveIntensity:.8})],porte:[plan,M('#ffffff')],bloc:[boite,M('#ffffff')]};
  const q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3();
  const noter=(c,nom,l,lx,y,lz,sx,sy,sz,coul,ry=0)=>{const s=Math.sin(l.t),co=Math.cos(l.t);V.set(l.x+lx*co+lz*s,y,l.z-lx*s+lz*co);q.setFromAxisAngle(Y,l.t+ry);S.set(sx,sy,sz);const m=new THREE.Matrix4().compose(V,q,S);(c.inst.get(nom)||c.inst.set(nom,[]).get(nom)).push([m,coul])};
  const MURS=['#e9e7e0','#d8cdb4','#b9c6cc','#8f9e8a','#9a4a37','#c98a3c','#6e5644','#aab1b5','#cfc3a6','#57718a','#f1efe9','#7d8a93'],TOITS=['#2a2c31','#3a2c26','#6b2620','#2f4a3b','#35445a'],PORTES=['#f2f2ee','#7a2c22','#2f4a3b','#2d3f5c','#4a2f1c'];
  const fenetre=(c,l,lx,y,lz,w,h,ry)=>{const n=[Math.sin(ry),Math.cos(ry)];noter(c,'cadre',l,lx+n[0]*.03,y,lz+n[1]*.03,w+.16,h+.16,1,null,ry);noter(c,rnd()<.22?'chaud':'vitre',l,lx+n[0]*.06,y,lz+n[1]*.06,w,h,1,null,ry)};
  const enseigne=(c,l,texte,y,large,fond='#23324a')=>{const t=toile(512,96,(g,w,h)=>{g.fillStyle=fond;g.fillRect(0,0,w,h);g.strokeStyle='#f4ead2';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#f4ead2';let p=50;do{g.font=`bold ${p}px system-ui,sans-serif`;p-=2}while(g.measureText(texte).width>w-44);g.textAlign='center';g.textBaseline='middle';g.fillText(texte,w/2,h/2+2)});
   const o=new THREE.Mesh(new THREE.PlaneGeometry(large,large*96/512),new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.15}));const s=Math.sin(l.t),co=Math.cos(l.t),lz=l.d/2+.12;o.position.set(l.x+lz*s,y,l.z+lz*co);o.rotation.y=l.t;c.g.add(o)};
  for(const l of lots){const c=coin(l.x,l.z),{w,d}=l,f=d/2;
   if(l.sorte==='remise'){const h=2.2,col=au(MURS);noter(c,'mur',l,0,0,0,w,h,d,col);noter(c,'toit',l,0,h,0,w+.4,.8,d+.4,au(TOITS));noter(c,'neige',l,0,h+.12,0,w+.45,.8,d+.25);noter(c,'porte',l,0,.95,f+.03,Math.min(2.4,w*.7),1.9,1,'#d9dcda');continue}
   if(l.sorte==='eglise'){const h=7,W=Math.min(Math.max(w,11),16),P=Math.min(Math.max(d,20),30),e={...l,w:W,d:P};
    noter(c,'mur',e,0,0,0,W,h,P,'#cfc9bb');noter(c,'toit',{...e,t:e.t+Math.PI/2},0,h,0,P+.6,4.6,W+.8,'#3a3f47');noter(c,'neige',{...e,t:e.t+Math.PI/2},0,h+.25,0,P+.7,4.6,W+.5);
    noter(c,'mur',e,0,0,P/2+1.6,5,15,5,'#d8d2c4');{const g=new THREE.ConeGeometry(3.6,9,4).translate(0,4.5,0),o=new THREE.Mesh(g,M('#4b525c',{metalness:.4,roughness:.45}));const s=Math.sin(e.t),co=Math.cos(e.t),lz=P/2+1.6;o.position.set(e.x+lz*s,15,e.z+lz*co);o.rotation.y=e.t+Math.PI/4;o.castShadow=true;c.g.add(o);
     for(const [a,b,y] of[[.22,2.4,24.6],[1.2,.22,25.1]]){const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,.22),M('#e8c56a',{metalness:.8,roughness:.3}));m.position.set(o.position.x,y,o.position.z);m.rotation.y=e.t;c.g.add(m)}}
    noter(c,'porte',e,0,1.6,P/2+4.13,2.4,3.2,1,'#5a3320');fenetre(c,e,0,7.2,P/2+4.11,1.5,2,0);fenetre(c,e,0,12,P/2+4.11,1,1.8,0);
    for(const s of[1,-1])for(let z=-P/2+3;z<P/2-2;z+=4.2)fenetre(c,e,s*W/2,3.4,z,1.2,3.2,s*Math.PI/2);enseigne(c,{...e,d:P+8.2},'Église',4,3.6);continue}
   if(l.sorte==='ecole'||l.sorte==='caserne'||l.sorte==='magasin'||l.sorte==='resto'){const ec=l.sorte==='ecole',ca=l.sorte==='caserne',h=ec?7:ca?5.2:3.8,col=ec?'#a5573f':ca?'#9c3027':au(['#d8cdb4','#57718a','#c98a3c','#8f9e8a']);
    noter(c,'mur',l,0,0,0,w,h,d,col);noter(c,'bloc',l,0,h,0,w+.5,.25,d+.5,'#44474d');noter(c,'bloc',l,0,h+.25,0,w-.4,.22,d-.4,'#eef2f8');
    if(ca){const n=Math.max(2,Math.min(4,w/5|0));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w-1.5)/n;noter(c,'cadre',l,x,1.75,f+.04,3.4,3.5,1);noter(c,'porte',l,x,1.7,f+.07,3.1,3.3,1,'#b8bdc2')}enseigne(c,l,'Caserne',4.3,Math.min(7,w*.6),'#7d1d16')}
    else{for(let e=0;e<(ec?2:1);e++)for(let x=-w/2+1.8;x<w/2-1.2;x+=ec?2.6:3){if(e===0&&Math.abs(x)<1.6)continue;fenetre(c,l,x,1.6+e*3.2,f,ec?1.5:2.1,1.5,0)}
     noter(c,'porte',l,0,1.15,f+.05,ec?2:1.4,2.3,1,ec?'#2d3f5c':'#e9eef2');enseigne(c,l,ec?'École':l.sorte==='resto'?'Resto du village':'Magasin général',h-.55,Math.min(8,w*.7))}
    for(const s of[1,-1])for(let z=-d/2+2;z<d/2-1.5;z+=3.4)fenetre(c,l,s*w/2,1.6,z,1.2,1.2,s*Math.PI/2);continue}
   const etages=rnd()<.28?2:1,h=etages*2.6+.2,col=au(MURS),toit=au(TOITS),rise=H(1.1,2.1),dessus=1.45;
   noter(c,'mur',l,0,0,0,w,h,d,col);noter(c,'toit',l,0,h,0,w+.5,rise,d+.8,toit);noter(c,'neige',l,0,h+.16,0,w+.6,rise,d+.5);
   const pe=rnd()<.5?0:H(-.12,.12)*w;noter(c,'cadre',l,pe,1.06,f+.02,1.12,2.14,1);noter(c,'porte',l,pe,1.02,f+.05,.95,2.02,1,au(PORTES));
   for(let e=0;e<etages;e++)for(const x of[-w*.3,w*.3]){fenetre(c,l,x,dessus+e*2.6,f,Math.min(1.5,w*.17),1,0);fenetre(c,l,x,dessus+e*2.6,-f,1,1,Math.PI)}
   for(const s of[1,-1])fenetre(c,l,s*w/2,dessus,0,1,1,s*Math.PI/2);
   if(rnd()<.55)noter(c,'bloc',l,H(-.3,.3)*w,h+rise*.35,-d*.18,.55,rise*.9,.55,'#4a4038');
   const pr=proche(l.x,l.z,45);if(pr&&pr.d<22){const s=Math.sin(l.t),co=Math.cos(l.t),ox=w*.32*(rnd()<.5?1:-1),x0=l.x+ox*co+f*s,z0=l.z-ox*s+f*co,p2=proche(x0,z0,45);if(p2){const n=Math.ceil(Math.hypot(p2.x-x0,p2.z-z0)/2.5);for(let i=0;i<n;i++){const x=x0+(p2.x-x0)*(i+.5)/n,z=z0+(p2.z-z0)*(i+.5)/n;entrees.mettre(x,z,x,z,{x,z})}
       const L=Math.hypot(p2.x-x0,p2.z-z0),m=new THREE.Matrix4(),ang=Math.atan2(p2.x-x0,p2.z-z0);if(L>1){const t=coin(l.x,l.z),nx=Math.cos(ang)*1.4,nz=-Math.sin(ang)*1.4;(t.tas.get('entree')||t.tas.set('entree',[]).get('entree')).push(x0-nx,.012,z0-nz,p2.x+nx,.012,p2.z+nz,p2.x-nx,.012,p2.z-nz, x0-nx,.012,z0-nz,x0+nx,.012,z0+nz,p2.x+nx,.012,p2.z+nz)}}}}

  /* ---------- le pavé, les traces pis les bancs de neige ---------- */
  const tri=(c,nom,a,b,d)=>{(c.tas.get(nom)||c.tas.set(nom,[]).get(nom)).push(...a,...b,...d)};
  const carre=(c,nom,a,b,cc,dd)=>{tri(c,nom,a,b,cc);tri(c,nom,a,cc,dd)};
  for(const v of voies){const p=v.p,n=p.length,N=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
   const y=.016+(v.g==='secondary'?.008:v.g==='tertiary'?.006:v.g==='service'?0:.003)+(v.id%7)*.0004,pt=(i,e,h)=>[p[i][0]+N[i][0]*e,h,p[i][1]+N[i][1]*e];
   const haut=[1,-1].map(c=>p.map((_,i)=>{const x=p[i][0]+N[i][0]*c*(v.hw+.75),z=p[i][1]+N[i][1]*c*(v.hw+.75),a=proche(x,z,24,v.id);if(a&&a.d<1.3)return 0;if(entrees.pres(x,z,5).some(e=>Math.hypot(e.x-x,e.z-z)<2.2))return 0;if(mouille(x,z))return 0;return .34+.2*Math.abs(Math.sin(i*1.7+c*2+v.id))}));
   for(let i=1;i<n;i++){const c=coin((p[i][0]+p[i-1][0])/2,(p[i][1]+p[i-1][1])/2),h=v.hw;
    carre(c,'route',pt(i-1,h,y),pt(i,h,y),pt(i,-h,y),pt(i-1,-h,y));
    if(v.g!=='service')for(const e of[h*.3,h*.7,-h*.3,-h*.7])carre(c,'trace',pt(i-1,e+.16,y+.004),pt(i,e+.16,y+.004),pt(i,e-.16,y+.004),pt(i-1,e-.16,y+.004));
    if((v.g==='secondary'||v.g==='tertiary')&&i%3)carre(c,'jaune',pt(i-1,.09,y+.008),pt(i,.09,y+.008),pt(i,-.09,y+.008),pt(i-1,-.09,y+.008));
    for(const [k_,s] of[[0,1],[1,-1]]){const a=haut[k_][i-1],b=haut[k_][i];if(!a&&!b)continue;const A=[pt(i-1,s*(h+.1),.01),pt(i-1,s*(h+.75),a),pt(i-1,s*(h+1.7),.01)],B=[pt(i,s*(h+.1),.01),pt(i,s*(h+.75),b),pt(i,s*(h+1.7),.01)];
     for(let j=0;j<2;j++)if(s>0)carre(c,'banc',A[j],A[j+1],B[j+1],B[j]);else carre(c,'banc',A[j],B[j],B[j+1],A[j+1])}}}

  /* ---------- les sapins : détaillés au bord, simples au loin ---------- */
  const libre=(x,z,a,b)=>{const p=proche(x,z,30);return(!p||p.d>a)&&!mouille(x,z)&&!maisons.pres(x,z,30).some(l=>Math.hypot(x-l.x,z-l.z)<l.r+b)&&!entrees.pres(x,z,6).some(e=>Math.hypot(e.x-x,e.z-z)<2.6)};
  for(const v of voies){let s=rnd()*20;for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1;s+=l;if(s<22)continue;s=0;const nx=-(bz-az)/l,nz=(bx-ax)/l;
    for(const c of[1,-1]){const e=v.hw+H(4,22),x=bx+nx*c*e+H(-6,6),z=bz+nz*c*e+H(-6,6);const r=H(1.4,2.4);if(rnd()<.35||!libre(x,z,r*1.6+2.5,r))continue;coin(x,z).sapins.push([x,z,H(6,12),r,0]);troncs.mettre(x,z,x,z,{x,z})}}}
  const loin=[];for(let x=BOITE.x1;x<BOITE.x2;x+=15)for(let z=BOITE.z1;z<BOITE.z2;z+=15){const a=x+H(-6,6),b=z+H(-6,6);if(rnd()<.45)continue;const p=proche(a,b,60);if(!p||p.d>130||p.d<20||!libre(a,b,20,7))continue;loin.push([a,b,H(6,13),H(1.6,3)])}
  const cone=(()=>{const parts=[[1,.55,.12,'#1f332e'],[.8,.45,.38,'#2a4139'],[.55,.34,.62,'#41584f'],[.3,.24,.82,'#8fa2a2']],pos=[],col=[],C=new THREE.Color();for(const [r,h,y,c] of parts){const g=new THREE.ConeGeometry(r,h,7,1,true).translate(0,y+h/2-.05,0).toNonIndexed();pos.push(...g.attributes.position.array);C.set(c);for(let i=0;i<g.attributes.position.count;i++)col.push(C.r,C.g,C.b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g})();
  im.loin=[cone,M('#ffffff',{vertexColors:true,side:THREE.DoubleSide,roughness:.95})];
  for(const [x,z,h,r] of loin){const c=coin(x,z);(c.inst.get('loin')||c.inst.set('loin',[]).get('loin')).push([new THREE.Matrix4().compose(V.set(x,0,z),q.identity(),S.set(r,h,r)),null])}

  /* ---------- les pancartes de rue, les poteaux pis la bienvenue ---------- */
  const poteau=(c,x,z,h,r=.09)=>(c.inst.get('poteau')||c.inst.set('poteau',[]).get('poteau')).push([new THREE.Matrix4().compose(V.set(x,0,z),q.identity(),S.set(r*2,h,r*2)),null]);
  im.poteau=[boite,M('#5a4636')];
  const pancarte=(x,z,a,texte,fond,large,y)=>{const t=toile(512,96,(g,w,h)=>{g.fillStyle=fond;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';let p=54;do{g.font=`bold ${p}px system-ui,sans-serif`;p-=2}while(g.measureText(texte).width>w-36);g.textAlign='center';g.textBaseline='middle';g.fillText(texte,w/2,h/2+2)});
   const c=coin(x,z),m=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.2});for(const s of[0,Math.PI]){const o=new THREE.Mesh(new THREE.PlaneGeometry(large,large*96/512),m);o.position.set(x+Math.sin(a+s)*.06,y,z+Math.cos(a+s)*.06);o.rotation.y=a+s;c.g.add(o)}poteau(c,x,z,y)};
  const grandes=voies.filter(v=>v.g==='secondary'||v.g==='tertiary');
  {const vus=new Set();for(const v of voies){if(!v.n||v.g==='secondary'||v.g==='tertiary'||vus.has(v.n))continue;for(const bout of[0,v.p.length-1]){const [x,z]=v.p[bout],a=proche(x,z,12,v.id);if(!a||a.d>1.5||!grandes.some(g=>g.id===a.s.id))continue;
     const j=bout?Math.max(0,bout-3):Math.min(v.p.length-1,3),dx=v.p[j][0]-x,dz=v.p[j][1]-z,l=Math.hypot(dx,dz)||1,px=x+dx/l*7-dz/l*(v.hw+2),pz=z+dz/l*7+dx/l*(v.hw+2);if(proche(px,pz,20)?.d<.8)continue;vus.add(v.n);pancarte(px,pz,Math.atan2(dx,dz)+Math.PI/2,v.n,'#1f6b45',2.6,2.5);break}}}
  for(const v of grandes){let s=0;for(let i=1;i<v.p.length;i++){const [ax,az]=v.p[i-1],[bx,bz]=v.p[i],l=Math.hypot(bx-ax,bz-az)||1;s+=l;if(s<36)continue;s=0;const x=bx-(bz-az)/l*(v.hw+2.6),z=bz+(bx-ax)/l*(v.hw+2.6);if(proche(x,z,20)?.d>.6){poteau(coin(x,z),x,z,8.5,.13);troncs.mettre(x,z,x,z,{x,z})}}}
  {const vers=(zz)=>{let m=null;for(const v of grandes)for(let i=1;i<v.p.length;i++){const d=Math.abs(v.p[i][1]-zz);if(v.n==='Avenue Sainte-Brigitte'&&(!m||d<m.d))m={d,v,i}}return m};
   const m=vers(-2350);if(m){const [ax,az]=m.v.p[m.i-1],[bx,bz]=m.v.p[m.i],l=Math.hypot(bx-ax,bz-az)||1,s=(bz<az)?1:-1,tx=(bx-ax)/l*s,tz=(bz-az)/l*s,x=bx-tz*(m.v.hw+4),z=bz+tx*(m.v.hw+4),a=Math.atan2(-tx,-tz);
    pancarte(x,z,a,'Bienvenue à Sainte-Brigitte-de-Laval','#23324a',6.4,3)}}

  /* ---------- on fabrique les morceaux ---------- */
  for(const c of coins){
   for(const [nom,a] of c.tas){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const nb=a.length/3,no=new Float32Array(a.length),uv=new Float32Array(nb*2);for(let i=0;i<nb;i++){uv[i*2]=a[i*3]/2.6;uv[i*2+1]=a[i*3+2]/2.6}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    if(nom==='banc'){g.computeVertexNormals();const t=g.attributes.normal.array;for(let i=1;i<t.length;i+=3)if(t[i]<0){t[i-1]*=-1;t[i]*=-1;t[i+1]*=-1}}else{for(let i=1;i<no.length;i+=3)no[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(no,3))}
    const m=mats[nom];m.side=THREE.DoubleSide;const o=new THREE.Mesh(g,m);o.receiveShadow=true;c.g.add(o)}
   for(const [nom,L] of c.inst){const [g,m]=im[nom],o=new THREE.InstancedMesh(g,m,L.length),C=new THREE.Color();L.forEach(([mx,coul],i)=>{o.setMatrixAt(i,mx);if(coul)o.setColorAt(i,C.set(coul))});
    o.castShadow=nom==='mur'||nom==='toit';o.receiveShadow=nom!=='loin';o.computeBoundingSphere();c.g.add(o)}
   if(c.sapins.length)epinettes(c.g,c.sapins,false,true);
   c.tas=c.inst=c.sapins=null;c.g.visible=false;c.g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()})}
  horsRue=(x,z)=>!mouille(x,z)&&!maisons.pres(x,z,24).some(l=>Math.hypot(x-l.x,z-l.z)<l.r*.82)&&!troncs.pres(x,z,3).some(l=>Math.hypot(x-l.x,z-l.z)<.55);
  fini=true}

 return{
  charger(){return pret||(pret=lire().catch(e=>{pret=null;console.warn('route',e);dire('La route n’a pas pu se charger. Vérifie ta connexion.');throw e}))},
  pret:()=>fini,
  /* on reste sur les rues pis leurs accotements */
  permis(x,z){if(!fini)return false;const p=proche(x-RX,z,30);return!!p&&p.d<1.9},
  /* en char, on peut monter dans le banc de neige pis un peu dans le champ */
  permisAuto(x,z){if(!fini)return false;const lx=x-RX,p=proche(lx,z,30);return!!p&&(p.d<1.2||p.d<11&&horsRue(lx,z))},
  neige(x,z){if(!fini)return 0;const p=proche(x-RX,z,30);if(!p||p.d<.1)return 0;const b=Math.max(0,1-Math.abs(p.d-.8)/.9);return Math.max(.42*b,p.d>.9?.3:0)},
  nom(x,z){const p=fini&&proche(x-RX,z,30);return p&&p.s.n?p.s.n:'Sainte-Brigitte'},
  /* rendu au coin de chez vous, en prenant votre rue */
  versChezMoi(x,z){const lx=x-RX,d=Math.hypot(lx-J[0],z-J[1]);if(!fini||d<12||d>70)return false;const p=proche(lx,z,30);return!!p&&p.s.n==='Rue de l\'Écart'&&p.d<0},
  /* on n'affiche que ce qui est proche */
  maj(joueur){const la=surRoute(joueur.x);groupe.visible=la&&fini;if(!groupe.visible){vuX=1e9;return}const x=joueur.x-RX,z=joueur.z;if(Math.hypot(x-vuX,z-vuZ)<20)return;vuX=x;vuZ=z;
   for(const c of coins)c.g.visible=Math.hypot(c.x-x,c.z-z)<370},
  lots:()=>lots,voies:()=>fini?voiesD:null,X:RX,
  etat:()=>({coins:coins.length,vus:coins.filter(c=>c.g.visible).length})}}
