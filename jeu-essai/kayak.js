/* L’été sur la rivière : une course de kayak entre les bouées. Contre le chrono, pis contre les voisins qui rament en même temps. */
import * as THREE from 'three';

const CLE='chezmoi_kayak',LARGE=7.2;
export function kayak(k){
const {$,dire,touches}=k;
const memoire=()=>{try{return +JSON.parse(localStorage.getItem(CLE)).record||0}catch(e){return 0}};
const retenir=t=>{try{localStorage.setItem(CLE,JSON.stringify({record:t}))}catch(e){}};

/* ---------- le parcours : toujours le même, pour comparer les temps ---------- */
const PTS=[[0,0],[0,30],[9,58],[2,86],[-14,108],[-12,140],[6,164],[16,192],[4,220],[-6,246],[0,276],[0,300]].map(([x,z])=>new THREE.Vector3(x,0,z));
const courbe=new THREE.CatmullRomCurve3(PTS,false,'centripetal'),LONG=courbe.getLength(),N=300,axe=courbe.getSpacedPoints(N),dirs=axe.map((p,i)=>axe[Math.min(N,i+1)].clone().sub(axe[Math.max(0,i-1)]).normalize());
const cote=(i,l)=>{const p=axe[i],d=dirs[i];return new THREE.Vector3(p.x-d.z*l,0,p.z+d.x*l)};
let scene=null,cam=null,eau=null,moi=null,bouees=[],rochers=[],fantomes=new Map(),etat=null,temps=0,dernierEnvoi=0;
let g=12345;const alea=()=>(g=(g*16807)%2147483647)/2147483647;
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
const mesh=(geo,m,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
function ruban(l1,l2,y1,y2,m,extra=0){const P=[],I=[],U=[];for(let i=-extra;i<=N+extra;i++){const j=Math.max(0,Math.min(N,i)),a=cote(j,l1),b=cote(j,l2),dz=(i-j)*LONG/N;P.push(a.x,y1,a.z+dz,b.x,y2,b.z+dz);U.push(0,i*.22,1,i*.22)}
  for(let i=0;i<N+2*extra;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setIndex(I);geo.computeVertexNormals();
  m.side=THREE.DoubleSide;const o=new THREE.Mesh(geo,m);scene.add(o);return o}
function vagues(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2e6f93';x.fillRect(0,0,256,256);
  for(let i=0;i<520;i++){const px=alea()*256,py=alea()*256,w=8+alea()*26;x.strokeStyle=alea()<.5?'rgba(190,230,255,.28)':'rgba(10,50,80,.32)';x.lineWidth=1+alea()*2;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+w/2,py-3-alea()*3,px+w,py);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);t.colorSpace=THREE.SRGBColorSpace;return t}
function coque(couleur){const g=new THREE.Group(),f=new THREE.Shape();f.moveTo(0,1.7);f.quadraticCurveTo(.46,.7,.42,-.3);f.quadraticCurveTo(.36,-1.2,0,-1.6);f.quadraticCurveTo(-.36,-1.2,-.42,-.3);f.quadraticCurveTo(-.46,.7,0,1.7);
  const geo=new THREE.ExtrudeGeometry(f,{depth:.26,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:2});geo.rotateX(Math.PI/2);mesh(geo,mat(couleur,{roughness:.4}),g,0,.34,0);
  mesh(new THREE.TorusGeometry(.3,.05,6,18),mat('#14171c'),g,0,.43,-.15).rotation.x=Math.PI/2;
  const corps=new THREE.Group();corps.position.set(0,.42,-.18);g.add(corps);mesh(new THREE.CapsuleGeometry(.19,.32,4,10),mat('#26354a'),corps,0,.3,0);
  mesh(new THREE.BoxGeometry(.42,.34,.3),mat('#e8631c'),corps,0,.34,0);mesh(new THREE.SphereGeometry(.14,14,10),mat('#d9a47c'),corps,0,.76,0);mesh(new THREE.SphereGeometry(.155,14,8,0,6.3,0,1.3),mat('#f4f4f2',{roughness:.4}),corps,0,.79,0);
  const rame=new THREE.Group();rame.position.set(0,.42,.3);corps.add(rame);mesh(new THREE.CylinderGeometry(.022,.022,2.1,6),mat('#2b2b30'),rame).rotation.z=Math.PI/2;
  for(const i of[-1,1])mesh(new THREE.BoxGeometry(.38,.2,.03),mat('#f2c200'),rame,i*1.18,0,0);
  for(const i of[-1,1]){const b=mesh(new THREE.CapsuleGeometry(.055,.36,3,8),mat('#26354a'),corps,i*.24,.4,.14);b.rotation.set(-1,0,i*.35)}
  g.userData={rame,corps,phase:0};return g}
function animer(o,dt,v){const u=o.userData;u.phase+=dt*v*3.2;u.rame.rotation.z=Math.sin(u.phase)*.55;u.rame.rotation.y=Math.cos(u.phase)*.4;u.corps.rotation.y=Math.cos(u.phase)*.16}

function batir(){scene=new THREE.Scene();scene.background=new THREE.Color('#a8d4f2');scene.fog=new THREE.Fog('#b9dcf3',60,190);cam=new THREE.PerspectiveCamera(58,1,.2,260);
  scene.add(new THREE.HemisphereLight('#eaf6ff','#4f6b3a',1.7));const s=new THREE.DirectionalLight('#fff1d0',1.8);s.position.set(20,30,-10);scene.add(s);
  eau=vagues();ruban(-LARGE-.4,LARGE+.4,0,0,mat('#ffffff',{map:eau,roughness:.25,metalness:.15}),20);
  for(const c of[-1,1]){ruban(c*(LARGE+.2),c*(LARGE+2.2),-.05,.75,mat('#a8936a'),20);ruban(c*(LARGE+2.2),c*(LARGE+32),.75,2.2,mat('#4c8a3c'),20)}
  /* la forêt : deux formes, dessinées en lot */
  const n=900,tronc=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.2,1.4,5),mat('#5a3d26'),n),feuil=new THREE.InstancedMesh(new THREE.ConeGeometry(1.25,3.4,7),mat('#ffffff'),n),d=new THREE.Object3D(),col=new THREE.Color(),verts=['#1f5f34','#2b7040','#357d3c','#4f8f3a','#245a45'];
  for(let i=0;i<n;i++){const j=Math.floor(alea()*(N+1)),c=alea()<.5?-1:1,l=LARGE+2.6+alea()*alea()*24,p=cote(j,c*l),e=.7+alea()*.9,y=.8+(l-LARGE-2.2)/30*1.45;
    if(PTS.length&&Math.abs(distance(p.x,p.z).l)<LARGE+2.3){d.scale.set(0,0,0)}else d.scale.setScalar(e);d.position.set(p.x,y+.6*e,p.z);d.updateMatrix();tronc.setMatrixAt(i,d.matrix);d.position.y=y+2.6*e;d.updateMatrix();feuil.setMatrixAt(i,d.matrix);feuil.setColorAt(i,col.setStyle(verts[Math.floor(alea()*verts.length)]))}
  scene.add(tronc,feuil);
  for(let i=0;i<70;i++){const j=Math.floor(alea()*N),c=alea()<.5?-1:1,p=cote(j,c*(LARGE+.3+alea()));const r=mesh(new THREE.IcosahedronGeometry(.4+alea()*.5,0),mat('#8b8d90',{flatShading:true}),scene,p.x,.15,p.z);r.scale.y=.6}
  rochers=[];for(const [u,l] of[[.2,-3],[.34,3.5],[.5,0],[.66,-3.5],[.81,3]]){const p=cote(Math.round(u*N),l);const r=mesh(new THREE.IcosahedronGeometry(.95,1),mat('#777a7e',{flatShading:true}),scene,p.x,.1,p.z);r.scale.y=.65;rochers.push(p)}
  /* les portes : passe entre les deux bouées */
  bouees=[];for(const [u,l] of[[.1,2.5],[.18,1],[.27,-2.8],[.4,1.5],[.45,-2],[.58,3],[.72,.5],[.77,-2.6],[.9,0]]){const i=Math.round(u*N),paire=[];for(const c of[-1,1]){const p=cote(i,l+c*1.9),b=new THREE.Group();b.position.set(p.x,0,p.z);scene.add(b);mesh(new THREE.ConeGeometry(.3,1,10),mat(c<0?'#e8322a':'#19b45a',{emissive:c<0?'#5a0d0a':'#063c1d'}),b,0,.55,0);mesh(new THREE.CylinderGeometry(.34,.34,.18,12),mat('#f4f4f2'),b,0,.09,0);paire.push(b)}bouees.push({i,l,paire,vu:false,ok:false})}
  for(const [u,txt,c] of[[.025,'DÉPART','#1f6b45'],[.97,'ARRIVÉE','#b3261e']]){const i=Math.round(u*N),a=new THREE.Group(),p=axe[i],dr=dirs[i];a.position.set(p.x,0,p.z);a.rotation.y=Math.atan2(dr.x,dr.z);scene.add(a);
    for(const s2 of[-1,1])mesh(new THREE.CylinderGeometry(.14,.14,4.2,8),mat('#6b4a2c'),a,s2*(LARGE+.6),2.1,0);const cv=document.createElement('canvas');cv.width=1024;cv.height=96;const x=cv.getContext('2d');x.fillStyle=c;x.fillRect(0,0,1024,96);x.fillStyle='#fff';x.font='bold 64px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,512,50);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
    const ban=mesh(new THREE.PlaneGeometry(2*LARGE+1.2,1.1),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}),a,0,3.6,0);ban.rotation.y=Math.PI}
  moi=coque(k.couleur());scene.add(moi)}
/* où on est par rapport au milieu de la rivière */
function distance(x,z){let bi=0,bd=1e9;for(let i=0;i<=N;i++){const dx=x-axe[i].x,dz=z-axe[i].z,q=dx*dx+dz*dz;if(q<bd){bd=q;bi=i}}const d=dirs[bi],dx=x-axe[bi].x,dz=z-axe[bi].z;return{i:bi,l:dz*d.x-dx*d.z}}

/* ---------- l’écran ---------- */
const style=document.createElement('style');style.textContent=`#kay[hidden],#kfin[hidden]{display:none!important}
#kay{position:fixed;left:8px;top:8px;z-index:6;background:#0f1726e8;border:1px solid #ffffff30;border-radius:12px;padding:8px 11px;color:#eef3ff;font-size:15px}
#kay button{margin-left:8px;font-size:12px;padding:3px 8px}
#kfin{position:fixed;left:12px;right:12px;top:22%;max-width:420px;margin:0 auto;z-index:8;background:#0f1726fa;border:1px solid #ffffff40;border-radius:14px;padding:14px;color:#eef3ff;text-align:center}#kfin button{margin:4px}
body.kayak #bauto,body.kayak #bcouleur,body.kayak #haut,body.kayak #bas,body.kayak #zoom,body.kayak #mini,body.kayak #minirue,body.kayak #bvisite,body.kayak #brue,body.kayak #bcogner,body.kayak #bcourir,body.kayak #neige,body.kayak #liens,body.kayak #sel{display:none!important}body.visite #bkayak{display:none!important}`;document.head.append(style);
const hud=document.createElement('div');hud.id='kay';hud.hidden=true;const txt=document.createElement('span'),bq=document.createElement('button');bq.id='kquitter';bq.textContent='✖ Sortir de l’eau';hud.append(txt,bq);document.body.append(hud);
const fin=document.createElement('div');fin.id='kfin';fin.hidden=true;document.body.append(fin);
const ligne=(t,gros)=>{const d=document.createElement('div');d.textContent=t;if(gros)d.style.cssText='font-size:20px;font-weight:700;margin-bottom:6px';fin.append(d)};
const bouton=(t,id,f)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.onclick=f;fin.append(b)};
const chrono=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
function accueil(){fin.innerHTML='';ligne('🛶 Course de kayak',true);ligne('L’été sur la rivière. Passe entre les bouées rouge et verte : une porte manquée coûte 3 secondes.');ligne('▲ ramer · ▼ freiner · ◀ ▶ tourner');const r=memoire();if(r)ligne('Ton record : '+chrono(r));
  bouton('🏁 Partir','kpartir',partir);bouton('Fermer','knon',()=>fin.hidden=true);fin.hidden=false}
function partir(){fin.hidden=true;if(!scene)batir();k.entrer();document.body.classList.add('kayak');hud.hidden=false;
  const p=axe[2],d=dirs[2];etat={x:p.x,z:p.z,cap:Math.atan2(d.x,d.z),v:0,attente:3,t:0,portes:0,manquees:0,choc:0};temps=0;for(const b of bouees){b.vu=b.ok=false;b.paire.forEach(o=>o.scale.setScalar(1))}
  touches.a=touches.r=touches.g=touches.d=0;k.annoncer()}
function sortir(){etat=null;fin.hidden=true;hud.hidden=true;document.body.classList.remove('kayak');for(const f of fantomes.values())f.o.removeFromParent();fantomes.clear();touches.a=touches.r=touches.g=touches.d=0;k.sortir()}
bq.onclick=sortir;
function terminer(){const e=etat,total=e.t+e.manquees*3,gain=k.gagner?.(400+e.portes*30)||0,r=memoire(),neuf=!r||total<r;if(neuf)retenir(+total.toFixed(1));etat={...e,fini:true,v:e.v};k.partager();
  fin.innerHTML='';ligne('🏁 Arrivé !',true);ligne(`${chrono(total)} · ${e.portes} portes sur ${bouees.length}`+(e.manquees?` (+${e.manquees*3} s)`:'')+(gain?` · +${gain} points`:''));if(neuf)ligne('🏆 Nouveau record !');
  bouton('🔁 Encore','kencore',partir);bouton('Sortir de l’eau','ksortir',sortir);fin.hidden=false}

/* ---------- à chaque image ---------- */
function maj(dt,largeur,hauteur){if(!etat)return false;const e=etat;temps+=dt;
  if(Math.abs(cam.aspect-largeur/hauteur)>.001){cam.aspect=largeur/hauteur;cam.updateProjectionMatrix()}
  eau.offset.y=-temps*.12;eau.offset.x=Math.sin(temps*.4)*.02;
  if(e.attente>0){e.attente-=dt;txt.textContent=e.attente>0?'Prêt… '+Math.ceil(e.attente):'GO !'}
  else{if(!e.fini)e.t+=dt;
    if(touches.a&&!e.fini)e.v+=3.2*dt;if(touches.r)e.v-=4*dt;e.v-=e.v*.45*dt;e.v=Math.max(-1.2,Math.min(6.4,e.v));
    e.cap+=((touches.g?1:0)-(touches.d?1:0))*dt*(1.2+Math.min(1,Math.abs(e.v)/3));
    const i0=distance(e.x,e.z).i,c=e.fini?0:.55;let x=e.x+(Math.sin(e.cap)*e.v+dirs[i0].x*c)*dt,z=e.z+(Math.cos(e.cap)*e.v+dirs[i0].z*c)*dt;
    let d=distance(x,z);if(Math.abs(d.l)>LARGE-.5){const p=cote(d.i,Math.sign(d.l)*(LARGE-.5));x=p.x;z=p.z;e.v*=1-2.2*dt;if(e.choc<=0){e.choc=.6}}
    for(const r of rochers){const dx=x-r.x,dz=z-r.z,q=Math.hypot(dx,dz);if(q<1.35&&q>0){x=r.x+dx/q*1.35;z=r.z+dz/q*1.35;e.v*=.55}}
    e.choc-=dt;e.x=x;e.z=z;d=distance(x,z);
    for(const b of bouees)if(!b.vu&&d.i>=b.i){b.vu=true;b.ok=Math.abs(d.l-b.l)<1.9;if(b.ok)e.portes++;else e.manquees++;b.paire.forEach(o=>o.scale.setScalar(b.ok?1.35:.6))}
    if(!e.fini){txt.textContent=`🛶 ${chrono(e.t)} · portes ${e.portes}/${bouees.length}`+(e.manquees?` · +${e.manquees*3} s`:'');if(d.i>=Math.round(.97*N))terminer()}
    else if(d.i>=N-2)e.v=0}
  const s=Math.sin(e.cap),co=Math.cos(e.cap),y=Math.sin(temps*2.1)*.035;moi.position.set(e.x,y,e.z);moi.rotation.set(0,e.cap,Math.sin(temps*1.7)*.02);animer(moi,dt,touches.a&&e.attente<=0?2:.25);
  const recul=largeur<hauteur?6.6:5;cam.position.set(e.x-s*recul,3.3,e.z-co*recul);cam.lookAt(e.x+s*4,.5,e.z+co*4);
  for(const [id,f] of fantomes){if(performance.now()-f.quand>6000){f.o.removeFromParent();fantomes.delete(id);continue}const a=Math.min(1,dt*6);f.o.position.x+=(f.x-f.o.position.x)*a;f.o.position.z+=(f.z-f.o.position.z)*a;let dc=f.c-f.o.rotation.y;f.o.rotation.y+=Math.atan2(Math.sin(dc),Math.cos(dc))*a;animer(f.o,dt,1.4)}
  if(!e.fini&&performance.now()-dernierEnvoi>330){dernierEnvoi=performance.now();k.envoyer({x:+e.x.toFixed(2),z:+e.z.toFixed(2),c:+e.cap.toFixed(2)})}
  return true}
/* un voisin qui rame en même temps */
function voisin(id,nom,p){if(!etat||![p.x,p.z,p.c].every(Number.isFinite))return;let f=fantomes.get(id);if(!f){const o=coque('#2f66c4');const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 36px system-ui,sans-serif';x.fillStyle='#0f1726e0';x.fillRect(0,0,256,64);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(String(nom).slice(0,12),128,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false}));sp.scale.set(1.6,.4,1);sp.position.y=1.85;o.add(sp);o.position.set(p.x,0,p.z);scene.add(o);f={o};fantomes.set(id,f)}f.x=p.x;f.z=p.z;f.c=p.c;f.quand=performance.now()}

const bk=document.createElement('button');bk.id='bkayak';bk.textContent='🛶 Course de kayak (été)';bk.onclick=()=>{k.menu.fermer();accueil()};k.menu.ajouter(bk);
return{maj,accueil,voisin,sortir,axe,portes:()=>bouees.map(b=>({i:b.i,l:b.l})),actif:()=>!!etat,stat:()=>memoire(),get scene(){return scene},get cam(){return cam},etat:()=>etat&&{...etat,fantomes:fantomes.size,i:distance(etat.x,etat.z).i,l:distance(etat.x,etat.z).l}};
}
