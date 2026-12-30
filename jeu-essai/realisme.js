/* Rendu réaliste de « Chez moi » : lumière, matières, meubles et cour.
   Les modèles et textures du dossier m/ sont crédités dans CREDITS.txt */
import {cielCharge} from './lumieres.js?v=2612300420';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {silhouette} from './silhouette.js?v=2612300420';
import {SAISON} from './terrain.js?v=2612300420';
export const ARBRES=[]; /* chaque épinette posée : la caméra pis le bonhomme s'en servent */

export function realiser(k){
const {R,scenes,defs,A,mesh,flammes,fumee,ecran,oiseau}=k;
const TL=new THREE.TextureLoader(),GL=new GLTFLoader();
let graine=7;const rnd=()=>(graine=graine*16807%2147483647)/2147483647,H=(a,b)=>a+(b-a)*rnd();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const G=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
/* moins de choses à dessiner : dans chaque groupe, les morceaux de même matière n’en font plus qu’un */
function fusionner(groupe){const lots=new Map();
 for(const o of[...groupe.children]){if(o.children.length)fusionner(o);const m=o.material;
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||o.name||Array.isArray(m)||m.transparent&&!m.userData.lot||!m.visible||!o.visible||o.geometry.attributes.color||Object.keys(o.userData).length)continue;
  const k=m.uuid+(o.castShadow?'c':'')+(o.receiveShadow?'r':'');(lots.get(k)||lots.set(k,[]).get(k)).push(o)}
 for(const L of lots.values()){if(L.length<2)continue;const gs=L.map(o=>{o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.morphAttributes={};g.applyMatrix4(o.matrix);g.clearGroups();return g});
  const g=mergeGeometries(gs,false);if(!g)continue;const n=new THREE.Mesh(g,L[0].material);n.castShadow=L[0].castShadow;n.receiveShadow=L[0].receiveShadow;for(const o of L)groupe.remove(o);groupe.add(n)}}

/* ---------- rendu et lumière ---------- */
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.98;
const petit=Math.min(screen.width,screen.height)<700;
function eclairer(S,dedans){S.children.filter(o=>o.isLight).forEach(o=>S.remove(o));
 S.add(new THREE.HemisphereLight(dedans?'#fff0dc':'#d6e6ff',dedans?'#5b4a3c':'#8d93a0',dedans?.4:.7));
 const d=new THREE.DirectionalLight(dedans?'#ffe6c4':'#ffe2bc',dedans?1.25:2.3);if(!dedans)S.userData.soleil=d;d.position.set(dedans?5:-9,dedans?11:9,dedans?7:9);d.castShadow=true;d.shadow.mapSize.setScalar(petit?1024:2048);
 Object.assign(d.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:45});d.shadow.bias=-.0004;d.shadow.normalBias=.025;S.add(d)}
eclairer(scenes.dedans,true);eclairer(scenes.dehors,false);
/* le dedans de la maison attend son tour : les meubles pis le plancher se chargent une fois la rue affichée, ou dès que tu rentres */let ouvre_=null;const dedansVoulu=new Promise(r=>ouvre_=r),TARD=/^(divan|lampe|pouf|plante|chaise|tasse|poisson)/;
const pm=new THREE.PMREMGenerator(R);
dedansVoulu.then(()=>new RGBELoader().load('m/piece.hdr',t=>{scenes.dedans.environment=pm.fromEquirectangular(t).texture;t.dispose()}));
/* les reflets : une copie de 1024 de large suffit. Avec l’image pleine grandeur, la carte graphique gardait 200 Mo de reflets pour rien, pis elle gelait le temps de les flouter */
const poserCiel=t=>{t.colorSpace=THREE.SRGBColorSpace;t.mapping=THREE.EquirectangularReflectionMapping;let r=t;try{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(t.image,0,0,1024,512);r=new THREE.CanvasTexture(c);r.colorSpace=THREE.SRGBColorSpace;r.mapping=THREE.EquirectangularReflectionMapping}catch(e){r=t}cielCharge(scenes.dehors,t,pm.fromEquirectangular(r).texture);if(r!==t)r.dispose()};
/* passé l’hiver : un vrai ciel de saison (moitié haute en photo, le bas prend la couleur du sol) */
if(SAISON.value){const i=new Image();i.onload=()=>{const W=petit?2048:4096,H=W/2,h=Math.round(H*1664/3072),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(i,0,0,W,h);x.drawImage(i,0,i.height-2,i.width,2,0,h-1,W,H-h+1);const g=x.createLinearGradient(0,H*.5,0,H*.64),q=['','122,112,88','86,98,62','124,104,70'][SAISON.value];g.addColorStop(0,`rgba(${q},0)`);g.addColorStop(1,`rgba(${q},1)`);x.fillStyle=g;x.fillRect(0,H*.5,W,H*.5);poserCiel(new THREE.CanvasTexture(c))};i.src=`m/ciel_${SAISON.value}${petit?'p':''}.webp`}
else TL.load(petit?'m/ciel_p.jpg':'m/ciel_h.jpg',poserCiel);
scenes.dehors.background=new THREE.Color('#9fb6d4');scenes.dehors.fog=new THREE.Fog('#c3cedb',38,105);

/* ---------- textures ---------- */
function charger(f,rx=1,ry=1,couleur=true){const tard=/^(brique|plancher)/.test(f),t=tard?new THREE.Texture():TL.load('m/'+f);if(tard)dedansVoulu.then(()=>new THREE.ImageLoader().load('m/'+f,i=>{t.image=i;t.needsUpdate=true}));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(couleur)t.colorSpace=THREE.SRGBColorSpace;return t}
function toileT(n,f,couleur=true){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d',{willReadFrequently:true}),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(couleur)t.colorSpace=THREE.SRGBColorSpace;return t}
/* relief (normal map) tiré d'une fonction de hauteur */
function relief(n,h,force,rx=1,ry=1){const t=toileT(n,x=>{const im=x.createImageData(n,n),d=im.data,v=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)v[j*n+i]=h(i,j);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=(v[j*n+(i+1)%n]-v[j*n+(i+n-1)%n])*force,dy=(v[((j+1)%n)*n+i]-v[((j+n-1)%n)*n+i])*force,l=Math.hypot(dx,dy,1),o=(j*n+i)*4;d[o]=128-dx/l*127;d[o+1]=128+dy/l*127;d[o+2]=128+127/l;d[o+3]=255}x.putImageData(im,0,0)},false);t.repeat.set(rx,ry);return t}
const bruit=Array.from({length:4096},()=>rnd()),br=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,v=(p,q)=>bruit[((q&63)*64+(p&63))],u=a*a*(3-2*a),w=b*b*(3-2*b);return (v(i,j)*(1-u)+v(i+1,j)*u)*(1-w)+(v(i,j+1)*(1-u)+v(i+1,j+1)*u)*w};
const platre=relief(128,(i,j)=>br(i/2,j/2)*.6+br(i/8,j/8),.9,3,3);
const trame=relief(64,(i,j)=>(((i>>2)+(j>>2))%2?Math.sin((i%4+.5)/4*Math.PI):Math.sin((j%4+.5)/4*Math.PI))+rnd()*.35,.9,6,6);
const cuirN=relief(128,(i,j)=>br(i/3,j/3)+br(i/1.5,j/1.5)*.4,1.4,3,3);
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
const tissu=(c,o={})=>std(c,{normalMap:trame,roughness:.95,...o});
const boisT={};function bois(c,o={}){const t=boisT[c]||(boisT[c]=toileT(256,(x,n)=>{x.fillStyle=c;x.fillRect(0,0,n,n);for(let i=0;i<520;i++){const y=rnd()*n,cl=rnd()<.6;x.strokeStyle=cl?`rgba(40,20,6,${H(.05,.22)})`:`rgba(255,225,180,${H(.03,.12)})`;x.lineWidth=H(.5,2.2);x.beginPath();const a=rnd()*9;for(let X=-10;X<=n+10;X+=16)x.lineTo(X,y+Math.sin(X*.02+a)*H(1,4));x.stroke()}}));return std('#ffffff',{map:t,roughness:.45,...o})}
const inox=std('#c9ccd1',{metalness:.95,roughness:.34}),chrome=std('#e8eaee',{metalness:1,roughness:.14}),laiton=std('#c9a04a',{metalness:.95,roughness:.3}),noirMat=std('#17181b',{roughness:.55,metalness:.2}),
 verreNoir=std('#0b0d11',{roughness:.06,metalness:.6}),blanc=std('#f1efe9',{roughness:.35}),ceram=std('#f6f4ee',{roughness:.12}),
 verre=new THREE.MeshPhysicalMaterial({color:'#dfeef5',roughness:.05,transparent:true,opacity:.32});
const granite=std('#ffffff',{roughness:.18,map:toileT(256,(x,n)=>{x.fillStyle='#8d8a86';x.fillRect(0,0,n,n);for(let i=0;i<9000;i++){x.fillStyle=['#2b2a2c','#cfcac2','#6e6660','#e8e4dc','#4a474a'][i%5];x.beginPath();x.arc(rnd()*n,rnd()*n,H(.4,2),0,7);x.fill()}})});

/* ---------- formes ---------- */
const boite=(p,w,h,d,m,x=0,y=0,z=0,r=.02)=>mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),m,p,x,y,z);
const cyl=(p,r1,r2,h,m,x=0,y=0,z=0,n=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,n),m,p,x,y,z);
const boule=(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,24,16),m,p,x,y,z);o.scale.set(sx,sy,sz);return o};
const pieds=(p,w,d,h,m,r=.035)=>{for(const i of[-1,1])for(const j of[-1,1]){const o=cyl(p,r,r*.6,h,m,i*w/2,h/2,j*d/2,12);o.rotation.set(-j*.05,0,i*.05)}};
const tour=(p,pts,m,x=0,y=0,z=0)=>mesh(new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),32),m,p,x,y,z);

/* ---------- modèles photo-réalistes ---------- */
const cache={};const modele=f=>cache[f]||(cache[f]=(TARD.test(f)?dedansVoulu:Promise.resolve()).then(()=>GL.loadAsync('m/'+f+'.glb')).then(g=>{g.scene.updateMatrixWorld(true);/* une vitre « réfractante » force la carte graphique à dessiner toute la scène deux fois : une vitre ordinaire fait pareil à l’œil */g.scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.transmission>0){m.transmission=0;m.transparent=true;m.opacity=.28;m.depthWrite=false}});return g.scene}));
/* pose un modèle : largeur (ou hauteur) voulue, centré, le dessous à y */
function poser(p,f,{l,h,y=0,x=0,z=0,ry=0,dos=false,reserve}){const boiteR=reserve&&new THREE.Mesh(new THREE.BoxGeometry(...reserve),new THREE.MeshBasicMaterial({visible:false}));
 if(boiteR){boiteR.position.set(x,y+reserve[1]/2,z+(dos?reserve[2]/2:0));p.add(boiteR)}
 modele(f).then(src=>{const o=src.clone(true),g=new THREE.Group();g.add(o);g.rotation.y=ry;g.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(g),s=b.getSize(V()),c=b.getCenter(V()),e=l?l/s.x:h/s.y;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});
  const w=new THREE.Group();w.add(g);g.position.set(-c.x,dos?-c.y:-b.min.y,dos?-b.min.z:-c.z);w.scale.setScalar(e);w.position.set(x,y,z);p.add(w);boiteR&&p.remove(boiteR)}).catch(e=>console.warn(f,e))}
const remplace=(cle,fab,nom,emo)=>{if(!defs[cle])return;defs[cle].fab=fab;if(nom)defs[cle].nom=nom;if(emo)defs[cle].emo=emo};

const flT=toileT(128,(x,n)=>{const g=x.createRadialGradient(64,92,2,64,78,56);g.addColorStop(0,'rgba(255,250,210,1)');g.addColorStop(.25,'rgba(255,190,60,.95)');g.addColorStop(.6,'rgba(230,80,15,.55)');g.addColorStop(1,'rgba(160,20,0,0)');x.fillStyle=g;
 x.beginPath();x.moveTo(64,4);x.bezierCurveTo(78,44,110,68,100,100);x.bezierCurveTo(90,128,38,128,28,100);x.bezierCurveTo(18,68,54,50,64,4);x.fill()});
function feuVif(p,y,n,l,h,t){const L=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,blending:THREE.AdditiveBlending,depthWrite:false}));s.center.set(.5,.08);const a=i*2.4,r=i?l*.5*Math.sqrt(i/n):0;s.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.5);p.add(s);L.push(s)}
 t.push(q=>L.forEach((s,i)=>{const k=.72+.22*Math.sin(q*9+i*2.1)+.12*Math.sin(q*17+i*5);s.scale.set(h*.55*(1.1-k*.25),h*k*(i?.8:1.15),1);s.material.rotation=Math.sin(q*6+i)*.09}))}

/* ---------- salon ---------- */
remplace('divan',p=>poser(p,'divan_cuir',{l:2.3,reserve:[2.3,.95,.8]}),'Divan en cuir');
A('dedans','🎬 Salon','divanv','🛋️','Divan en velours',p=>poser(p,'divan_velours',{l:2.3,reserve:[2.3,.82,1.05]}));
remplace('fauteuil',p=>{const c=tissu('#7d3a30');boite(p,.62,.2,.66,c,0,.25,.04,.06);boite(p,.6,.14,.62,c,0,.4,.08,.07);const d=boite(p,.62,.66,.2,c,0,.73,-.3,.1);d.rotation.x=-.16;
 for(const i of[-1,1]){boite(p,.18,.34,.74,c,i*.4,.37,0,.08);cyl(p,.11,.11,.74,c,i*.4,.55,0).rotation.x=Math.PI/2}boite(p,.62,.12,.3,c,0,.2,.52,.06);pieds(p,.82,.6,.15,bois('#4a2c16'))});
A('dedans','🎬 Salon','chaiser','🪑','Chaise en velours',p=>poser(p,'chaise_velours',{l:.85,reserve:[.85,.71,.58]}));
A('dedans','🎬 Salon','chaised','🪑','Chaise damassée',p=>poser(p,'chaise_damas',{l:.85,reserve:[.85,.71,.58]}));
A('dedans','🎬 Salon','pouf','🟤','Pouf en soie',p=>poser(p,'pouf',{l:.66,reserve:[.66,.22,.66]}));
remplace('basse',p=>{const w=bois('#8a5a30');boite(p,1.05,.05,.58,w,0,.4,0,.018);boite(p,.9,.025,.46,w,0,.17,0,.01);pieds(p,.9,.44,.38,bois('#5a381c'));
 tour(p,[[0,0],[.032,0],[.045,.09],[.04,.092],[.03,.012],[0,.012]],ceram,.27,.425,.05);boite(p,.24,.028,.17,std('#2e4a63'),-.22,.44,0,.004).rotation.y=.3;boite(p,.22,.022,.16,std('#d8cdb8'),-.22,.466,0,.004).rotation.y=.12});
remplace('tele',(p,t)=>{const w=bois('#4a2f1c');boite(p,1.7,.36,.42,w,0,.3,0,.015);for(const i of[-1,0,1]){boite(p,.52,.28,.012,bois('#5c3a22'),i*.56,.3,.212,.006);cyl(p,.012,.012,.02,laiton,i*.56,.38,.228,10).rotation.x=Math.PI/2}pieds(p,1.55,.3,.13,noirMat,.022);
 const e=ecran();boite(p,.3,.02,.2,noirMat,0,.49,0,.006);cyl(p,.02,.02,.12,noirMat,0,.55,-.02,10);const g=G(p,0,.95,0);boite(g,1.34,.78,.035,noirMat,0,0,0,.008);const o=mesh(new THREE.PlaneGeometry(1.3,.74),new THREE.MeshBasicMaterial({map:e.t,toneMapped:false}),g,0,0,.02);o.castShadow=false;t.push(e.maj)});
const tapisT=toileT(512,(x,n)=>{x.fillStyle='#6d2229';x.fillRect(0,0,n,n);const cadre=(m,c,l)=>{x.strokeStyle=c;x.lineWidth=l;x.strokeRect(m,m,n-2*m,n-2*m)};cadre(14,'#d8b77a',10);cadre(38,'#1f2f4a',26);cadre(60,'#d8b77a',5);
 const motif=(cx,cy,r,a,b)=>{for(let i=0;i<8;i++){const g=i*Math.PI/4;x.fillStyle=i%2?a:b;x.beginPath();x.ellipse(cx+Math.cos(g)*r*.6,cy+Math.sin(g)*r*.6,r*.45,r*.18,g,0,7);x.fill()}x.fillStyle='#d8b77a';x.beginPath();x.arc(cx,cy,r*.22,0,7);x.fill()};
 for(let i=0;i<13;i++){const u=40+i*36;motif(u,38,11,'#b44a3c','#d8b77a');motif(u,n-38,11,'#b44a3c','#d8b77a');motif(38,u,11,'#b44a3c','#d8b77a');motif(n-38,u,11,'#b44a3c','#d8b77a')}
 motif(n/2,n/2,120,'#d8b77a','#1f2f4a');motif(n/2,n/2,60,'#b44a3c','#e8dcc0');for(const i of[-1,1])for(const j of[-1,1])motif(n/2+i*140,n/2+j*140,44,'#1f2f4a','#d8b77a');
 for(let i=0;i<14000;i++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.14)':'rgba(255,240,220,.1)';x.fillRect(rnd()*n,rnd()*n,2,2)}});
remplace('tapis',p=>{const m=std('#ffffff',{map:tapisT,normalMap:trame,roughness:1});boite(p,2.2,.02,1.55,m,0,.012,0,.008);for(const i of[-1,1])for(let j=0;j<40;j++)boite(p,.09,.006,.012,std('#e6dcc4',{roughness:1}),i*1.14,.006,-.74+j*.038,.003)});
remplace('lampe',p=>{cyl(p,.17,.19,.03,laiton,0,.015,0);cyl(p,.014,.014,1.42,laiton,0,.73,0,10);const ab=mesh(new THREE.CylinderGeometry(.17,.27,.3,40,1,true),std('#f4e3bd',{emissive:'#ffc46e',emissiveIntensity:.85,side:THREE.DoubleSide,roughness:1,normalMap:trame}),p,0,1.52,0);ab.castShadow=false;
 const l=new THREE.PointLight('#ffc884',3.2,5.5,2);l.position.y=1.5;p.add(l)},'Lampe sur pied');
A('dedans','🎬 Salon','lampet','💡','Lampe de table',p=>{const w=bois('#6b4222');cyl(p,.26,.26,.03,w,0,.55,0);cyl(p,.025,.035,.52,w,0,.27,0,12);cyl(p,.17,.2,.025,w,0,.013,0);poser(p,'lampe_table',{h:.5,y:.565,reserve:[.3,.5,.3]});const l=new THREE.PointLight('#ffca8a',1.6,3.5,2);l.position.y=.95;p.add(l)});
A('dedans','🎬 Salon','vase','💐','Vase de fleurs',p=>{const w=bois('#8a5a30');boite(p,.5,.035,.34,w,0,.72,0,.012);pieds(p,.4,.24,.71,w,.022);poser(p,'vase',{h:.34,y:.737,reserve:[.3,.3,.2]})});
A('dedans','🎬 Salon','radiop','📻','Radio portative',p=>{const w=bois('#8a5a30');boite(p,.62,.035,.36,w,0,.55,0,.012);pieds(p,.52,.26,.54,w,.022);poser(p,'radio',{l:.42,y:.567,reserve:[.42,.4,.3]})});
remplace('foyer',(p,t)=>{const br_=charger('brique.jpg',1.4,1.1),bb=charger('brique_b.jpg',1.4,1.1,false),m=std('#d9c2b4',{map:br_,bumpMap:bb,bumpScale:3,roughness:.92});
 for(const i of[-1,1])boite(p,.42,1.1,.45,m,i*.56,.55,0,.012);boite(p,1.54,.36,.45,m,0,.93,0,.012);boite(p,1.5,1.1,.08,m,0,.55,-.2,.008);boite(p,.72,.75,.02,std('#0e0907',{roughness:1}),0,.375,-.15,.004);
 boite(p,1.8,.08,.6,bois('#5a381e'),0,1.15,.02,.02);boite(p,1.72,.06,.66,std('#6b625c',{roughness:.8}),0,.03,.08,.015);
 for(let i=0;i<3;i++){const o=cyl(p,.055,.055,.5,bois('#3c2413',{roughness:.9}),(i-1)*.07,.13+(i===1?.07:0),.05,12);o.rotation.set(0,(i-1)*.5,Math.PI/2)}feuVif(G(p,0,0,.05),.1,7,.34,.42,t);
 const l=new THREE.PointLight('#ff8a30',3,4.5,2);l.position.set(0,.5,.5);p.add(l);t.push(s=>l.intensity=3+Math.sin(s*9)*.6+Math.sin(s*23)*.3);tour(p,[[0,0],[.05,0],[.075,.07],[.03,.16],[.04,.2],[0,.2]],std('#2f5d62',{roughness:.2}),-.55,1.19,0)});

/* ---------- cuisine ---------- */
remplace('table',p=>{const w=bois('#9a6434');boite(p,1.5,.055,.92,w,0,.755,0,.018);boite(p,1.3,.08,.74,bois('#7a4c26'),0,.69,0,.008);pieds(p,1.34,.76,.69,bois('#7a4c26'),.045);
 for(const i of[-1,1]){tour(p,[[0,0],[.12,0],[.165,.022],[.155,.026],[.115,.008],[0,.008]],ceram,i*.45,.783,0);boite(p,.02,.006,.19,chrome,i*.45+i*.2,.787,0,.002)}poser(p,'vase',{h:.3,y:.783,reserve:[.2,.25,.15]})});
remplace('chaise',p=>{const w=bois('#8a5628');boite(p,.46,.05,.45,w,0,.46,0,.016);boite(p,.4,.035,.39,tissu('#c9bda4'),0,.497,.01,.016);
 for(const i of[-1,1]){cyl(p,.024,.018,.45,w,i*.19,.225,.18,10);const b=cyl(p,.022,.026,.98,w,i*.19,.49,-.2,10);b.rotation.x=-.05}for(const y of[.72,.86])boite(p,.4,.07,.025,w,0,y,-.212-(y-.6)*.05,.01);boite(p,.4,.02,.02,w,0,.18,.18,.006)});
remplace('frigo',p=>{boite(p,.84,1.82,.68,inox,0,.93,0,.03);boite(p,.82,1.16,.05,inox,0,1.19,.35,.022);boite(p,.82,.55,.05,inox,0,.31,.35,.022);for(const [y,h] of[[1.2,.7],[.45,.02]]){if(h>.1)cyl(p,.014,.014,h,chrome,-.33,y,.41,12);else cyl(p,.014,.014,.5,chrome,0,y+.08,.41,12).rotation.z=Math.PI/2}boite(p,.17,.24,.01,verreNoir,.14,1.34,.378,.004);boite(p,.8,.04,.6,noirMat,0,.02,0,.005)},'Frigo inox');
remplace('poele',(p,t)=>{boite(p,.84,.88,.66,inox,0,.45,0,.015);boite(p,.86,.035,.68,verreNoir,0,.91,0,.008);for(const [x,z,r] of[[-.2,-.15,.13],[.2,-.15,.095],[-.2,.16,.095],[.2,.16,.13]]){const o=mesh(new THREE.TorusGeometry(r,.005,6,40),x>0&&z>0?std('#ff5a2a',{emissive:'#ff3b10',emissiveIntensity:1.6}):std('#70747a',{roughness:.3}),p,x,.931,z);o.rotation.x=Math.PI/2}
 boite(p,.68,.4,.02,verreNoir,0,.44,.338,.01);cyl(p,.014,.014,.62,chrome,0,.68,.375,12).rotation.z=Math.PI/2;boite(p,.86,.14,.05,inox,0,1,-.31,.012);for(let i=0;i<5;i++)cyl(p,.022,.024,.03,chrome,-.26+i*.13,.8,.345,16).rotation.x=Math.PI/2;
 cyl(p,.1,.09,.12,chrome,.2,.99,.16);cyl(p,.102,.102,.012,chrome,.2,1.055,.16);boule(p,.018,noirMat,.2,1.07,.16);fumee(p,.2,1.12,.16,t)});
const caisson=(p,l,c,dessus,y=0)=>{const m=std(c,{roughness:.38});boite(p,l,.8,.6,m,0,y+.48,0,.008);boite(p,l-.06,.09,.52,noirMat,0,y+.045,-.02,.004);boite(p,l+.06,.05,.66,dessus,0,y+.905,.01,.012);
 const n=Math.round(l/.55),w=(l-.04)/n;for(let i=0;i<n;i++){const x=-l/2+.02+w*(i+.5);boite(p,w-.03,.55,.018,m,x,y+.39,.308,.006);boite(p,w-.12,.43,.004,std(c,{roughness:.55}),x,y+.39,.319,.002);boite(p,w-.03,.14,.018,m,x,y+.775,.308,.006);cyl(p,.009,.009,.13,chrome,x,y+.775,.338,10).rotation.z=Math.PI/2;cyl(p,.009,.009,.13,chrome,x+(i%2?-1:1)*(w/2-.07),y+.52,.338,10)}};
remplace('ilot',p=>{caisson(p,1.65,'#2f4a5c',granite);tour(p,[[0,0],[.07,0],[.17,.08],[.16,.085],[.065,.012],[0,.012]],bois('#a8743f'),.45,.93,0);for(let i=0;i<4;i++)boule(p,.048,std(['#b3261e','#e8901a','#7a9e22','#c43d2a'][i],{roughness:.3}),.4+(i%2)*.09,.99+(i>2?.05:0),-.04+(i>>1)*.08)});
remplace('armoire',p=>{caisson(p,1.8,'#ece8df',granite);boite(p,.46,.012,.34,inox,-.4,.932,0,.003);boite(p,.4,.008,.28,std('#6d7177',{metalness:.9,roughness:.45}),-.4,.938,0,.002);cyl(p,.018,.022,.28,chrome,-.4,1.07,-.22,12);const c=mesh(new THREE.TorusGeometry(.09,.016,10,24,Math.PI),chrome,p,-.4,1.21,-.13);c.rotation.y=Math.PI/2});

/* ---------- chambre ---------- */
/* couette : nappe qui retombe de chaque côté, avec des plis */
function couette(p,m,w,l,y,z,pied=true){const g=new THREE.PlaneGeometry(1,1,70,70),q=g.attributes.position,demi=w/2,bord=.26;for(let i=0;i<q.count;i++){const u=q.getX(i)*(w+2*bord),v=-q.getY(i)*(l+bord),a=Math.abs(u),s=Math.sign(u);
  const px=a<demi?u:s*(demi+.02+Math.min(a-demi,.04)),tomb=Math.max(0,a-demi),fin=pied?Math.max(0,v-l/2+bord/2):0,pli=br(u*7+3,v*5)*.035+br(u*17,v*13)*.012;
  q.setXYZ(i,px+s*(tomb>0?br(v*9,2)*.035:0),y+pli-tomb-fin+(a<demi?.03*Math.cos(u/demi*1.45):0),pied?Math.min(v+bord/2,l/2+.03+(fin>0?br(u*9,5)*.03:0)):v*l/(l+bord))}
 g.computeVertexNormals();const o=mesh(g,m,p,0,0,z);o.material.side=THREE.DoubleSide;return o}
remplace('lit',p=>{const w=bois('#4f321d'),drap=tissu('#f3f1ec');boite(p,1.62,.26,2.08,w,0,.2,0,.03);pieds(p,1.5,1.94,.1,w,.05);boite(p,1.52,.2,1.98,drap,0,.42,0,.07);
 boite(p,1.7,1.02,.12,tissu('#5d6a7c'),0,.68,-1.07,.06);for(let i=-3;i<=3;i++)for(const y of[.78,.98])boule(p,.016,tissu('#46505e'),i*.22,y,-1.005,1,1,.5);
 couette(p,tissu('#3f5c8a'),1.54,1.42,.545,.3);couette(p,drap,1.57,.3,.578,-.37,false);
 for(const i of[-1,1]){const o=boite(p,.62,.17,.38,tissu('#fbfaf6'),i*.37,.6,-.74,.085);o.rotation.set(.16,i*.04,0)}couette(p,tissu('#c7b79a'),1.585,.46,.585,.68,false)});
remplace('commode',p=>{const w=bois('#a06c3a');boite(p,1.02,.82,.48,w,0,.53,0,.015);boite(p,1.1,.045,.54,bois('#8a5a30'),0,.96,0,.012);pieds(p,.9,.36,.13,w,.03);for(const y of[.27,.53,.79]){boite(p,.92,.22,.018,bois('#b57f48'),0,y,.248,.006);for(const i of[-1,1])boule(p,.022,laiton,i*.23,y,.272)}});
remplace('bureau',(p,t)=>{const w=bois('#c9a57a');boite(p,1.3,.04,.64,w,0,.75,0,.012);for(const i of[-1,1])for(const j of[-1,1])boite(p,.04,.74,.04,noirMat,i*.6,.37,j*.27,.008);boite(p,.34,.55,.55,bois('#b08c62'),.43,.45,0,.012);
 const e=ecran(0,0,0,true);boite(p,.24,.012,.17,chrome,-.15,.776,-.16,.004);cyl(p,.014,.014,.2,chrome,-.15,.87,-.18,8);const g=G(p,-.15,1.1,-.17);boite(g,.7,.42,.025,noirMat,0,0,0,.006);mesh(new THREE.PlaneGeometry(.67,.385),new THREE.MeshBasicMaterial({map:e.t,toneMapped:false}),g,0,0,.015).castShadow=false;t.push(e.maj);
 boite(p,.44,.018,.15,std('#d7d9de',{roughness:.3,metalness:.6}),-.15,.779,.12,.005);boite(p,.06,.024,.1,noirMat,.18,.782,.13,.012);tour(p,[[0,0],[.035,0],[.04,.1],[.035,.102],[.03,.01],[0,.01]],std('#8c2f2a',{roughness:.15}),-.5,.772,.08)});
remplace('biblio',p=>{const w=bois('#6b4222');for(const i of[-1,1])boite(p,.04,1.78,.32,w,i*.51,.89,0,.006);boite(p,1.06,.04,.32,w,0,1.77,0,.008);boite(p,1,.02,1.74,w,0,.89,-.15,.004).scale.set(1,87,.011);
 const c=['#7a2a22','#1f4d70','#9a7a1e','#1f5c38','#553069','#94521a','#2a2e36','#c9bfa8'];for(let e=0;e<5;e++){const y=.06+e*.34;boite(p,1,.025,.3,w,0,y,0,.004);if(e===4)continue;let x=-.46;while(x<.42){const l=H(.028,.065),h=H(.19,.28),penche=rnd()<.07;const o=boite(p,l,h,H(.18,.23),std(c[rnd()*c.length|0],{roughness:.75}),x+l/2+(penche?.03:0),y+.013+h/2,.02,.004);if(penche){o.rotation.z=-.22;x+=.08}else boite(p,l*.9,.012,.004,laiton,x+l/2,y+h*.78,.02+.116,.001).visible=rnd()<.5;x+=l+.004;if(rnd()<.05)x+=.1}}});

/* ---------- au mur et plantes ---------- */
remplace('plante',p=>poser(p,'plante',{h:1.05,reserve:[.8,1,.8]}),'Grande plante');
A('dedans','🖼️ Au mur','applique','🏮','Applique en cuivre',p=>{poser(p,'lampe_grange',{h:.34,dos:true,reserve:[.25,.34,.28]});const l=new THREE.PointLight('#ffca86',1.4,3,2);l.position.set(0,-.1,.25);p.add(l)},1);

/* ---------- la maison en dedans : plancher et murs ---------- */
function decorDedans(S){const mat=new THREE.MeshStandardMaterial({map:charger('plancher.jpg',7,12),bumpMap:charger('plancher_b.jpg',7,12,false),bumpScale:.8,roughnessMap:charger('plancher_r.jpg',7,12,false),roughness:1,color:'#d9ccbc',envMapIntensity:.6});
 const f=mesh(new THREE.PlaneGeometry(14,12),mat,S,0,0,0);f.rotation.x=-Math.PI/2;f.castShadow=false;S.userData.plancher=f;S.background=new THREE.Color('#10151f')}
for(const cle of['mur2','mur4','porte','fenetrem','demi']){const fab=defs[cle]?.fab;if(!fab)continue;defs[cle].fab=(p,t)=>{fab(p,t);const m=p.userData.mats[0];m.color.set('#e8e2d5');m.normalMap=platre;m.normalScale.set(.14,.14);m.roughness=.93;m.color.set('#ddd8cc');m.envMapIntensity=.6;
 p.traverse(o=>{if(!o.isMesh||o.material===m)return;const c=o.material.color?.getHexString();if(c==='8a5a2e')o.material=bois('#8a5a2e');else if(c==='f4f1ea')o.material=blanc;else if(o.material.emissiveIntensity<1&&o.material.emissive?.getHex()){o.material=vitre}})}}
const vueHiver=toileT(256,(x,n)=>{const g=x.createLinearGradient(0,0,0,n);const V_=SAISON.value>.5?['#5f95d6','#dcebf5',SAISON.value>2.5?'#8d8442':'#6f9440',SAISON.value>2.5?'#74682f':'#4f7a30']:['#6f93c4','#d9e4ee','#eef3f8','#cfdbe8'];g.addColorStop(0,V_[0]);g.addColorStop(.62,V_[1]);g.addColorStop(.63,V_[2]);g.addColorStop(1,V_[3]);x.fillStyle=g;x.fillRect(0,0,n,n);
 for(let i=0;i<34;i++){const cx=rnd()*n,b=H(.6,.72)*n,h=H(30,90);for(let j=0;j<9;j++){const y=b-h+j*h/9,w=(j+1)*h/30;x.fillStyle=j%2?'#23382f':'#2b4438';x.beginPath();x.moveTo(cx,y-7);x.lineTo(cx-w,y+9);x.lineTo(cx+w,y+9);x.fill()}}});
const vitre=new THREE.MeshStandardMaterial({color:'#222',emissive:'#ffffff',emissiveMap:vueHiver,emissiveIntensity:.85,roughness:.05,metalness:.4});

/* ---------- dehors : la neige, la maison blanche et les épinettes ---------- */
/* hors de l’hiver : du gazon à la place de la neige, pus de glaçons, pus de bancs */const ETE=SAISON.value>.5,SA_=Math.round(SAISON.value);
const neigeT=charger(ETE?'sol/gazon.webp':'neige.jpg',1,1),neigeN=charger('neige_n.jpg',1,1,false);
const neige=new THREE.MeshStandardMaterial({color:'#eef3fa',roughness:.82,map:neigeT,normalMap:neigeN,normalScale:new THREE.Vector2(.45,.45)});
if(ETE){neige.color.set(['','#efdcb0','#e6f0cf','#f0d2a4'][SA_]);neige.normalScale.set(.18,.18);neige.roughness=.95}const neige2=neige.clone();neige2.side=THREE.DoubleSide;if(ETE)neige2.visible=false;
function tas(p,x,y,z,sx,sy,sz){if(ETE){const o=new THREE.Object3D();p.add(o);return o}const g=new THREE.IcosahedronGeometry(1,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),q=1+.12*Math.sin(X*5+x)*Math.sin(Z*6+z+Y*3);a.setXYZ(i,X*sx*q,Y*sy*q,Z*sz*q)}g.computeVertexNormals();return mesh(g,neige,p,x,y,z)}
const clins=toileT(256,x=>{for(let y=0;y<256;y+=32){const gr=x.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,'#f4f5f6');gr.addColorStop(.76,'#dfe3e6');gr.addColorStop(.87,'#959ca3');gr.addColorStop(1,'#c3c8cd');x.fillStyle=gr;x.fillRect(0,y,256,32)}for(let i=0;i<5000;i++){x.fillStyle=`rgba(90,95,100,${rnd()*.08})`;x.fillRect(rnd()*256,rnd()*256,1+rnd()*9,1)}});
const clinsB=toileT(256,x=>{for(let y=0;y<256;y+=32){const gr=x.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,'#333');gr.addColorStop(.9,'#fff');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,y,256,32)}},false);
const revet=(rx,ry)=>{const t=clins.clone(),b=clinsB.clone();for(const u of[t,b]){u.needsUpdate=true;u.repeat.set(rx,ry)}return std('#ffffff',{map:t,bumpMap:b,bumpScale:2.5,roughness:.7})};
const garniture=std('#f6f7f8',{roughness:.45}),toitM=std('#4a4e56',{roughness:.85}),glacon=new THREE.MeshStandardMaterial({color:'#d8ecfc',roughness:.08,metalness:.3,transparent:true,opacity:.75});/* une rangée de glaçons = un seul morceau */glacon.userData.lot=true;if(ETE)glacon.visible=false;
const interieur=toileT(256,(x,n)=>{const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'#ffd9a0');g.addColorStop(1,'#b8722f');x.fillStyle=g;x.fillRect(0,0,n,n);x.fillStyle='#6d4526';x.fillRect(0,n*.74,n,n*.26);x.fillStyle='#fff0cc';x.beginPath();x.arc(n*.68,n*.4,26,0,7);x.fill();x.fillStyle='#5a3418';x.fillRect(n*.68-3,n*.42,6,90);
 for(const [a,s] of[[0,1],[n,-1]]){x.fillStyle='#8c2f2a';x.beginPath();x.moveTo(a,0);x.lineTo(a+s*72,0);x.quadraticCurveTo(a+s*20,n*.55,a+s*46,n);x.lineTo(a,n);x.fill()}});
const lumiereFen=new THREE.MeshStandardMaterial({color:'#000',emissive:'#ffffff',emissiveMap:interieur,emissiveIntensity:.95,roughness:.05,metalness:.6});
function fenetreExt(p,x,y,z,w,h){boite(p,w+.16,h+.16,.06,garniture,x,y,z,.012);mesh(new THREE.PlaneGeometry(w,h),lumiereFen,p,x,y,z+.032).castShadow=false;boite(p,.035,h,.03,garniture,x,y,z+.042,.006);boite(p,w,.035,.03,garniture,x,y,z+.042,.006);
 boite(p,w+.22,.05,.12,garniture,x,y-h/2-.095,z+.04,.01);tas(p,x,y-h/2-.055,z+.075,w/2+.08,.045,.07);for(const i of[-1,1])boite(p,.16,h+.1,.035,std('#2c3f55',{roughness:.6}),x+i*(w/2+.17),y,z,.008)}
/* la maison d’après ses photos : bungalow blanc, petit garage collé à gauche, abri en toile à droite.
   La porte reste à la même place (x=-2.2, devant à z=-4.9) pour que le reste du jeu ne change pas. */
function maison(S){const w=6.6,d=3.4,h=2.3,rise=1.3,M_=G(S,-2.2,0,-6.6),zf=d/2+.01;
 const mur=revet(2.6,h*.62*2);
 boite(M_,w,h,d,mur,0,h/2,0,.004);boite(M_,w+.06,.3,d+.06,std('#7d7a70',{roughness:.95}),0,.15,0,.02);for(const x of[-1,1])for(const z of[-1,1])boite(M_,.12,h,.12,garniture,x*w/2,h/2,z*d/2,.015);
 /* toit à deux pans, avec sa neige */
 function toit(P,long,demi,monte,base){const rg=G(P,0,base,0);rg.rotation.y=Math.PI/2;
  const tri=new THREE.Shape();tri.moveTo(-demi,0);tri.lineTo(demi,0);tri.lineTo(0,monte);
  for(const s of[1,-1]){const o=mesh(new THREE.ShapeGeometry(tri),revet(.8,1.25),rg,0,0,s*(long/2+.001));if(s<0)o.rotation.y=Math.PI;o.material.side=THREE.DoubleSide}
  const e=demi+.3,sl=Math.hypot(e,monte),an=Math.atan2(monte,e);
  for(const s of[-1,1]){const a=mesh(new THREE.BoxGeometry(sl+.06,.1,long+.45),toitM,rg,s*e/2,monte/2,0);a.rotation.z=-s*an;
   const NU=22,NV=Math.ceil((long+.55)*12),g=new THREE.PlaneGeometry(1,1,NU,NV),q=g.attributes.position,ph=rnd()*9;
   for(let i=0;i<q.count;i++){const u0=q.getX(i)+.5,v=q.getY(i)*(long+.52),U=1.035+.022*Math.sin(v*5.1+ph),u=u0*U,dd=Math.min((U-u)*e,(long+.52)/2-Math.abs(v)),kk=Math.max(0,Math.min(1,dd/.22)),th=.17*Math.sqrt(1-(1-kk)*(1-kk))*(1+.16*Math.sin(v*2.3+ph+u*3));
    q.setXYZ(i,s*u*e,monte*(1-u)+.06+th-(u>1?(u-1)*.6:0),v)}
   if(s>0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t_=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t_}}g.computeVertexNormals();mesh(g,neige2,rg,0,0,0);
   mesh(new THREE.BoxGeometry(.07,.13,long+.47),std('#4a3428',{roughness:.7}),rg,s*e,-.02,0);
   for(let z=-long/2;z<long/2;z+=.2+rnd()*.35){const l=.05+rnd()*.14,o=mesh(new THREE.ConeGeometry(.014,l,6),glacon,rg,s*(e-.01),-.09-l/2,z);o.rotation.x=Math.PI;o.castShadow=false}}}
 toit(M_,w,d/2,rise,h);
 fenetreExt(M_,-2.15,1.3,zf,1.12,.84);fenetreExt(M_,1.45,1.3,zf,.76,.8);
 /* la porte blanche, avec son carreau */
 boite(M_,.92,1.72,.03,garniture,0,.92,zf-.025,.008);for(const x of[-.42,.42])boite(M_,.08,1.72,.09,garniture,x,.92,zf,.01);boite(M_,.92,.08,.09,garniture,0,1.74,zf,.01);
 mesh(new THREE.PlaneGeometry(.76,1.6),std('#3a2414',{emissive:'#c98a42',emissiveIntensity:.55,roughness:1}),M_,0,.87,zf-.005).castShadow=false;
 const bp=std('#eef0ee',{roughness:.45}),battant=G(M_,-.38,0,zf+.02);S.userData.porte=battant;boite(battant,.76,1.6,.07,bp,.38,.87,0,.012);for(const x of[-.17,.17])boite(battant,.24,.46,.02,bp,x+.38,.45,.04,.008);
 boite(battant,.34,.34,.02,lumiereFen,.38,1.25,.032,.006);boule(battant,.038,laiton,.65,.85,.075);
 boite(M_,1.3,.1,.5,std('#8a8d92',{roughness:.9}),0,.05,zf+.26,.02);
 poser(G(M_,.66,1.5,zf-.01),'lampe_grange',{h:.32,dos:true});const l=new THREE.PointLight('#ffb866',3,4.5,2);l.position.set(.62,1.45,zf+.45);M_.add(l);
 /* boîtier électrique, coupole, cheminées */
 const metal=std('#aab0b6',{roughness:.35,metalness:.85}),noirM=std('#17181b',{roughness:.6,metalness:.3});
 boite(M_,.28,.42,.14,metal,w/2-.22,1.35,zf+.06,.01);boite(M_,.035,h-1.5,.035,noirM,w/2-.22,(h+1.55)/2,zf+.02,.004);
 mesh(new THREE.CylinderGeometry(.022,.022,.6,8),noirM,M_,-w/2+.3,h+.3,d/2+.05);const cp=mesh(new THREE.SphereGeometry(.34,24,10,0,6.3,0,.75),std('#8a8f96',{roughness:.5,metalness:.5,side:THREE.DoubleSide}),M_,-w/2+.3,h+.82,d/2+.05);cp.rotation.x=-2.2;
 mesh(new THREE.CylinderGeometry(.14,.14,1.15,18),metal,M_,.15,h+1.25,.72);mesh(new THREE.CylinderGeometry(.2,.2,.11,18),metal,M_,.15,h+1.86,.72);
 boite(M_,.4,.5,.4,noirM,1.55,h+1.02,.3,.01);boite(M_,.5,.08,.5,std('#3b2c26',{roughness:.7}),1.55,h+1.31,.3,.01);tas(M_,1.55,h+1.38,.3,.24,.06,.24);
 const t=[];fumee(M_,.15,h+1.95,.72,t);
 /* petit garage collé à gauche */
 {const gw=2.4,gd=2.6,gh=1.85,gr=.75,g=G(M_,-w/2-gw/2,0,-.2);
  boite(g,gw,gh,gd,revet(1,gh*.62*2),0,gh/2,0,.004);toit(g,gw,gd/2,gr,gh);
  boite(g,1.75,1.5,.06,std('#8e9499',{roughness:.55,metalness:.3}),-.1,.75,gd/2+.02,.008);for(let y=.3;y<1.45;y+=.3)boite(g,1.75,.018,.02,noirM,-.1,y,gd/2+.06,.002)}
 /* abri d’auto en toile, à côté pour ne pas boucher la cour */
 {const abri=G(S,2.85,0,-6.65),lw=1.2,z0=1.6,z1=-1.6,prof=[];
  for(let i=0;i<=4;i++)prof.push([-lw,i/4*1.55]);
  for(let i=1;i<20;i++){const a=Math.PI-i/20*Math.PI,c=Math.cos(a),s=Math.sin(a);prof.push([lw*Math.sign(c)*Math.pow(Math.abs(c),.75),1.55+.7*Math.pow(s,.8)])}
  for(let i=4;i>=0;i--)prof.push([lw,i/4*1.55]);
  const nappe=(off,de,a,mat)=>{const NZ=18,pos=[],idx=[],P=prof.slice(de,a),m=P.length;
   for(let j=0;j<=NZ;j++){const z=z0+(z1-z0)*j/NZ;for(const [x,y] of P)pos.push(x*(1+off/lw),y+(y>1.55?off*(1+.25*Math.sin(z*5+x*3)):0),z)}
   for(let j=0;j<NZ;j++)for(let i=0;i<m-1;i++){const p=j*m+i,q=p+m;idx.push(p,p+1,q,q,p+1,q+1)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();mesh(g,mat,abri,0,0,0)};
  nappe(0,0,prof.length,std('#c9c8c2',{roughness:.8,side:THREE.DoubleSide}));
  nappe(.05,8,prof.length-8,neige2);
  const forme=new THREE.Shape();prof.forEach(([x,y],i)=>i?forme.lineTo(x,y):forme.moveTo(x,y));mesh(new THREE.ShapeGeometry(forme),std('#a9a8a2',{roughness:.85,side:THREE.DoubleSide}),abri,0,0,z1);
  for(const z of[z0,0,z1+.03]){const c=new THREE.CatmullRomCurve3(prof.map(([x,y])=>V(x*.98,y*.985,z)),false,'catmullrom',.15);mesh(new THREE.TubeGeometry(c,40,.028,6),metal,abri,0,0,0)}
  for(let z=z0-.2;z>z1;z-=.5){tas(abri,lw+.08,0,z,.18,.1+rnd()*.12,.34);tas(abri,-lw-.08,0,z,.18,.1+rnd()*.12,.34)}}
 for(let x=-w/2;x<=w/2;x+=.45){if(Math.abs(x)>.62)tas(M_,x+rnd()*.15,0,zf+.08,.34+rnd()*.2,.12+rnd()*.14,.2+rnd()*.12)}
 for(let z=-d/2;z<=d/2;z+=.5)tas(M_,w/2+.08,0,z,.22,.14+rnd()*.12,.34);
 S.userData.anime=t}
/* épinettes enneigées : des branches en étages */
let branche,coeur;
function preparerSapin(){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),sp=t=>[t*500,108+Math.sin(t*2.6)*26];
 for(let i=0;i<2300;i++){const t=rnd(),[x,y]=sp(t),len=(1-t*.75)*H(20,62),a=(rnd()<.5?-1:1)*H(.5,1.25),l=rnd();g.strokeStyle=ETE?`rgb(${30+l*42|0},${58+l*54|0},${26+l*30|0})`:`rgb(${22+l*30|0},${40+l*38|0},${36+l*30|0})`;g.lineWidth=H(1.8,3.6);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);g.stroke()}
 if(!ETE)for(let i=0;i<380;i++){const t=rnd()*.97,[x,y]=sp(t),r=H(5,16)*(1-t*.6),v=H(220,250)|0;g.fillStyle=`rgba(${v},${v+3},255,${H(.65,1)})`;g.beginPath();g.ellipse(x+H(-14,14),y+H(-22,12)*(1-t*.6),r*1.5,r*.62,0,0,7);g.fill()}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
 const m=new THREE.MeshStandardMaterial({map:tx,alphaTest:.45,side:THREE.DoubleSide,roughness:.9,emissive:'#222a33',emissiveMap:tx,emissiveIntensity:.45});
 const geo=new THREE.PlaneGeometry(1,1,6,2);geo.translate(.5,0,0);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,-.32*x*x-Math.abs(p.getZ(i))*.35)}geo.computeVertexNormals();
 branche=[geo,m];coeur=std('#1b2b29',{roughness:1})}
/* les sapins : tout en copies (instances), groupés par coin de carte pour ne dessiner que ce qu’on voit */
/* une forêt : proche, des vrais sapins ; plus loin, leur portrait (12 triangles au lieu de 2300). Ça se décide par bosquets de 30 m. */
const LOD=[];const v0=new THREE.Vector3();
function epinettes(S,liste,ombre=true,leger=false,vrai=false){const F=leger&&!vrai&&liste.length>8?silhouette(R,sapins):null;if(!F)return sapins(S,liste,ombre,leger);for(const a of liste)ARBRES.push([S,a]);const B=new Map();for(const a of liste){const c=Math.floor(a[0]/30)+','+Math.floor(a[1]/30);(B.get(c)||B.set(c,[]).get(c)).push(a)}const m=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),e=new THREE.Vector3();
 for(const L of B.values()){const o=new THREE.InstancedMesh(F.geo,F.mat,L.length);let x=0,z=0,r=0;L.forEach((a,i)=>{o.setMatrixAt(i,m.compose(p.set(a[0],a[4]||0,a[1]),q.setFromAxisAngle(Y,i*1.7+a[0]),e.set(a[3],a[2],a[3])));x+=a[0]/L.length;z+=a[1]/L.length});for(const a of L)r=Math.max(r,Math.hypot(a[0]-x,a[1]-z));o.computeBoundingSphere();S.add(o);LOD.push({S,L,x,z,r,o,g:null,ombre})}}
/* à chaque image : qui est assez proche pour être un vrai sapin ? (un bosquet bâti à la fois) */
/* ce qui change avec la qualité, dans la cour : le grain du sol, le nombre de branches */const ALLEGE=[];let nvA_=-1;
function majSapins(oeil,petit,nv=0){if(nv!==nvA_){nvA_=nv;for(const f of ALLEGE)f(nv)}const D=petit?20:nv>2?17:40;let bati=false;for(const b of LOD){if(!b.S.visible||b.S.parent&&!b.S.parent.visible)continue;b.S.getWorldPosition(v0);const d=Math.hypot(v0.x+b.x-oeil.x,v0.z+b.z-oeil.z)-b.r,pr=d<D+(b.g&&b.g.visible?5:0);if(pr&&!b.g){if(bati)continue;bati=true;b.g=new THREE.Group();b.S.add(b.g);sapins(b.g,b.L,b.ombre,true,false)}if(b.g){b.g.visible=pr;b.o.visible=!pr}}}
function sapins(S,liste,ombre=true,leger=false,noter_=true){if(noter_&&liste.length>1)for(const a of liste)ARBRES.push([S,a]);if(!branche)preparerSapin();const d=new THREE.Object3D(),coins=new Map();
 for(const a of liste){const k=Math.round(a[0]/45)+','+Math.round(a[1]/45);(coins.get(k)||coins.set(k,[]).get(k)).push(a)}
 const gCone=new THREE.ConeGeometry(1,1,10),gTronc=new THREE.CylinderGeometry(.6,1,1,7),tronc=bois('#3c2816',{roughness:1});
 for(const groupe of coins.values()){const br_=[],co=[],tr=[];
  const noter=(L,x,y,z,sx,sy,sz)=>{d.position.set(x,y,z);d.rotation.set(0,0,0);d.scale.set(sx,sy,sz);d.updateMatrix();L.push(d.matrix.clone())};
  for(const [x,z,h,r,y0=0] of groupe){const bas=.1;noter(co,x,y0+h*(bas+(.9-bas)/2+.02),z,r*.4,h*(.9-bas),r*.4);noter(tr,x,y0+h*.1,z,.05*h/3,h*.2,.05*h/3);
   const tiers=Math.round(leger?Math.min(14,h*1.6+4):Math.min(34,h*3.4*(1-bas)/.9+4));
   for(let t=0;t<tiers;t++){const f=t/tiers,len=r*(1-f*.93)*H(.85,1.12)*(leger?1.08:1),n=leger?7:f>.75?7:11;for(let j=0;j<n;j++){d.position.set(x,y0+h*bas+f*h*(1-bas)+H(-.04,.04)*h/3,z);d.rotation.set(0,j/n*6.283+t*1.7+H(-.25,.25),H(-.12,.1));d.scale.set(len,len*(leger?1.6:1),len*(leger?1.5:.95));d.updateMatrix();br_.push(d.matrix.clone())}}}
  const faire=(g,m,L,ombre_)=>{if(g===branche[0]&&!leger&&L.length>400)for(let i=L.length-1,h=7;i>0;i--){h=(h*16807)%2147483647;const j=h%(i+1),t=L[i];L[i]=L[j];L[j]=t}const im=new THREE.InstancedMesh(g,m,L.length);L.forEach((x,i)=>im.setMatrixAt(i,x));im.castShadow=ombre_;im.receiveShadow=true;im.computeBoundingSphere();S.add(im);if(g===branche[0]&&!leger&&L.length>400){/* branches brassées une fois : en enlever le tiers se voit pas */ALLEGE.push(nv=>{im.count=nv>2?Math.round(L.length*.68):L.length})}};
  faire(gCone,coeur,co,false);faire(gTronc,tronc,tr,ombre);faire(branche[0],branche[1],br_,ombre)}}
function decorDehors(S){const deja=new Set(S.children);
 const g=new THREE.PlaneGeometry(150,150,220,220),q=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),route=x>48||Math.abs(-y-12)<2.5||(Math.abs(x)<9.5&&-y>8&&-y<12),loin=route?0:Math.max(0,Math.max(Math.abs(x)-9.5,Math.abs(y)-8.5));
  q.setZ(i,(ETE?.28:1)*Math.min(1,loin/2)*(br(x*.45+9,y*.45+4)*.7+br(x*1.3,y*1.3)*.16)+br(x*2.6,y*2.6)*.018);uv.setXY(i,x/5,y/5)}g.computeVertexNormals();
 const sol=mesh(g,neige,S,0,-.02,0);sol.rotation.x=-Math.PI/2;sol.castShadow=false;
 /* la même bosse de neige avec quatre fois moins de triangles, pour les p’tites cartes : un point sur deux, les mêmes places */{const N=221,I=[];for(let y=0;y<N-1;y+=2)for(let x=0;x<N-1;x+=2){const a=y*N+x,b=a+2*N,c=b+2,d=a+2;I.push(a,b,d,b,c,d)}const fin=g.index,gros=new THREE.BufferAttribute(new Uint16Array(I),1);ALLEGE.push(nv=>{const i=nv>1?gros:fin;if(g.index!==i)g.setIndex(i)})}
 /* la rue devant : neige tapée pis traces de roues */
 {const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');if(ETE){/* de l’asphalte usée, le bord en gravier */x.fillStyle='#6f6e6b';x.fillRect(0,0,512,512);for(let i=0;i<16000;i++){const v=70+rnd()*85|0;x.fillStyle=`rgba(${v},${v},${v-3},.5)`;x.fillRect(rnd()*512,rnd()*512,1+rnd()*2.4,1+rnd()*2)}for(const h of[120,200,312,392]){x.fillStyle='rgba(40,40,42,.14)';x.fillRect(0,h-14,512,28)}x.strokeStyle='rgba(30,30,32,.55)';for(let i=0;i<5;i++){x.lineWidth=1+rnd()*2;x.beginPath();let X=rnd()*512,Y=rnd()*512;x.moveTo(X,Y);for(let j=0;j<12;j++){X+=rnd()*46-23;Y+=rnd()*34-10;x.lineTo(X,Y)}x.stroke()}for(let i=0;i<5200;i++){const y=rnd()<.5?rnd()*rnd()*40:512-rnd()*rnd()*40,v=120+rnd()*70|0;x.fillStyle=`rgba(${v},${v-10},${v-28},.8)`;x.fillRect(rnd()*512,y,2,2)}}else{x.fillStyle='#9aa3ad';x.fillRect(0,0,512,512);
  for(let i=0;i<9000;i++){const v=130+rnd()*90|0;x.fillStyle=`rgba(${v},${v+5},${v+12},.35)`;x.fillRect(rnd()*512,rnd()*512,2+rnd()*9,1+rnd()*3)}
  for(const h of[120,200,312,392]){x.fillStyle='rgba(62,66,72,.5)';x.fillRect(0,h-13,512,26);for(let i=0;i<512;i+=11){x.fillStyle='rgba(215,222,230,.35)';x.fillRect(i,h-11,5,22)}}
  for(const h of[0,480]){const gr=x.createLinearGradient(0,h,0,h+32);gr.addColorStop(h?0:1,'rgba(235,240,246,0)');gr.addColorStop(h?1:0,'#eef2f7');x.fillStyle=gr;x.fillRect(0,h,512,32)}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.set(24,1);t.anisotropy=8;
  const r=mesh(new THREE.PlaneGeometry(130,4.8),std('#ffffff',{map:t,roughness:.9}),S,0,.004,12);r.rotation.x=-Math.PI/2;r.castShadow=false}
 maison(S);
 /* clôture du fond */
 const pl=bois('#7a5636',{roughness:.85});for(let x=-9;x<=9;x+=.42){const hh=.82+rnd()*.06;boite(S,.13,hh,.035,pl,x,hh/2,-8.4,.008);tas(S,x,hh+.015,-8.4,.08,.035,.04)}for(const y of[.28,.62])boite(S,18.2,.07,.04,pl,0,y,-8.43,.008);
 const pres=[[-8.6,-6.6,4.6,1.25],[8.6,-7.2,5.2,1.4],[9.8,-2.4,4,1.15],[-10.2,.8,3.6,1.05],[3.6,-10,5.6,1.5],[6.4,-9.6,4.4,1.2],[-7,-10.4,6,1.6],[-10.6,-3.4,5,1.35],[11,3,5,1.4],[1,-11.2,6.4,1.7]];epinettes(S,pres);
 const foret=[];for(let i=0;i<120;i++){const a=rnd()*6.283,d=H(16,40),x=Math.cos(a)*d,z=Math.sin(a)*d-2;if(z>14&&Math.abs(x)<22||Math.abs(z-12)<4.2)continue;foret.push([x,z,H(4.5,9),H(1.3,2.1)])}epinettes(S,foret,false,true);
 /* poteau et fils */
 cyl(S,.09,.13,7,bois('#4a3826',{roughness:1}),11.5,3.5,-9,10);boite(S,1.3,.09,.1,bois('#4a3826'),11.5,6.5,-9,.01);for(const o of[-.5,0,.5]){const pts=[];for(let j=0;j<=16;j++){const t=j/16;pts.push(V(11.5-33*t+o,6.6-.7*Math.sin(Math.PI*t),-9-3*t))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.008,3),noirMat,S,0,0,0).castShadow=false}
 /* tout ce qui ne bouge pas : fusionné */
 const fixe=new THREE.Group();for(const o of[...S.children])if(!deja.has(o)&&o.isMesh&&!o.isInstancedMesh&&o!==sol)fixe.add(o);else if(!deja.has(o)&&o.isGroup)fusionner(o);S.add(fixe);fusionner(fixe);
}

/* ---------- dans la cour ---------- */
remplace('sapin',(p,t)=>{epinettes(p,[[0,0,2.3,.82]]);const cl=['#ff3b3b','#ffd23b','#3bd1ff','#66ff6a'].map(c=>std(c,{emissive:c,emissiveIntensity:2})),boules=[];
 for(let i=0;i<60;i++){const f=i/60,y=.3+f*1.85,r=.82*(1-f*.93)*.86+.03,a=i*2.4;boules.push(boule(p,.028,cl[i%4],Math.cos(a)*r,y-.32*r*.3,Math.sin(a)*r))}boule(p,.09,std('#ffd257',{emissive:'#ffb020',emissiveIntensity:1.6}),0,2.33,0);t.push(s=>boules.forEach((b,i)=>b.visible=Math.sin(s*2.2+i*1.9)>-.75))});
remplace('arbre',p=>epinettes(p,[[0,0,3.4,.95]]));
remplace('bbq',(p,t)=>{for(const i of[-1,1])for(const j of[-1,1])cyl(p,.022,.022,.68,inox,i*.46,.36,j*.22,10);for(const i of[-1,1])cyl(p,.07,.07,.05,noirMat,i*.46,.07,-.22,20).rotation.z=Math.PI/2;boite(p,.98,.34,.46,noirMat,0,.55,0,.02);for(const i of[-1,1])boite(p,.44,.27,.015,inox,i*.235,.55,.237,.008);
 boite(p,1.02,.2,.52,noirMat,0,.8,0,.05);const c=mesh(new THREE.CylinderGeometry(.26,.26,1.02,32,1,false,0,Math.PI),std('#8f1d18',{metalness:.55,roughness:.28,side:THREE.DoubleSide}),p,0,.9,0);c.rotation.z=Math.PI/2;cyl(p,.018,.018,.7,chrome,0,1,.29,12).rotation.z=Math.PI/2;
 for(const i of[-1,1])boite(p,.34,.035,.46,inox,i*.69,.83,0,.012);for(let i=0;i<4;i++)cyl(p,.03,.032,.035,chrome,-.3+i*.2,.72,.265,18).rotation.x=Math.PI/2;tas(p,.1,1.17,-.03,.4,.04,.17);fumee(p,.3,1.2,-.1,t)});
remplace('bonhomme',p=>{/* l’été, y reste juste sa flaque, son chapeau, son foulard pis son nez */if(ETE){const e_=mesh(new THREE.CircleGeometry(.62,40).rotateX(-Math.PI/2).scale(1,1,.8),std('#7f98a8',{roughness:.06,metalness:.1,transparent:true,opacity:.72}),p,0,.012,0);e_.castShadow=false;const f=tissu('#a3241e');const a=mesh(new THREE.TorusGeometry(.19,.04,8,30,4.4),f,p,.08,.045,.05);a.rotation.x=Math.PI/2;cyl(p,.15,.155,.19,noirMat,-.2,.12,-.1).rotation.z=.35;cyl(p,.24,.24,.018,noirMat,-.17,.04,-.1).rotation.z=.12;mesh(new THREE.ConeGeometry(.034,.2,12),std('#e8701a'),p,.3,.04,.22).rotation.set(Math.PI/2,0,.7);for(let i=0;i<4;i++)boule(p,.026,noirMat,-.1+i*.13,.03,.3-(i%2)*.16);for(const s of[-1,1]){const b=cyl(p,.009,.014,.55,bois('#3c2816'),s*.42,.03,-.12,6);b.rotation.set(0,s*.6,Math.PI/2)}return}for(const [r,y] of[[.42,.36],[.3,.93],[.21,1.37]]){const g=new THREE.IcosahedronGeometry(r,4),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=V().fromBufferAttribute(a,i),q=1+.05*br(v.x*14+5,v.y*14+v.z*9);v.multiplyScalar(q);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();mesh(g,neige,p,0,y,0)}
 mesh(new THREE.ConeGeometry(.038,.22,12),std('#e8701a'),p,0,1.37,.3).rotation.x=Math.PI/2;for(const i of[-1,1])boule(p,.028,noirMat,i*.075,1.45,.19);for(let i=0;i<3;i++)boule(p,.03,noirMat,0,.82+i*.13,.29-Math.abs(i-1)*.01);
 const f=tissu('#a3241e');const e=mesh(new THREE.TorusGeometry(.17,.055,10,32),f,p,0,1.18,0);e.rotation.x=Math.PI/2;boite(p,.09,.32,.035,f,.1,1.02,.2,.015).rotation.z=.15;cyl(p,.15,.155,.19,noirMat,0,1.62,0);cyl(p,.24,.24,.018,noirMat,0,1.535,0);
 for(const i of[-1,1]){const b=cyl(p,.009,.016,.55,bois('#3c2816'),i*.47,1.04,0,6);b.rotation.z=-i*1.05}});

/* véhicules réalistes (crédits dans CREDITS.txt) */
remplace('quad',p=>poser(p,'quad',{h:1.15,ry:-Math.PI/2,reserve:[1,1.1,1.8]}));

/* ---------- petites choses encore « jouet » ---------- */
const bruitN=relief(128,(i,j)=>br(i/5,j/5)+br(i/2,j/2)*.5,2.2,2,2);
const pierre=std('#77736c',{roughness:.95,normalMap:bruitN,flatShading:false});
const roche=(p,r,x,y,z)=>{const g=new THREE.IcosahedronGeometry(r,3),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=V().fromBufferAttribute(a,i),q=1+.45*(br(v.x*16+x*9+3,v.y*16+v.z*11+z*7)-.5);v.multiplyScalar(q);a.setXYZ(i,v.x,v.y*.75,v.z)}g.computeVertexNormals();return mesh(g,pierre,p,x,y,z)};
const ecorce=std('#ffffff',{roughness:1,bumpScale:4,map:toileT(128,(x,n)=>{x.fillStyle='#4a3527';x.fillRect(0,0,n,n);for(let i=0;i<700;i++){x.fillStyle=rnd()<.6?'rgba(25,15,8,.5)':'rgba(150,120,95,.35)';x.fillRect(rnd()*n,rnd()*n,H(1,4),H(4,18))}})});ecorce.bumpMap=ecorce.map;
const bout=std('#ffffff',{roughness:.85,map:toileT(128,(x,n)=>{x.fillStyle='#d0a572';x.fillRect(0,0,n,n);for(let r=58;r>3;r-=H(3,6)){x.strokeStyle=`rgba(110,70,35,${H(.3,.7)})`;x.lineWidth=H(.8,2);x.beginPath();for(let a=0;a<=6.4;a+=.3){const q=r*(1+.04*Math.sin(a*3+r));a?x.lineTo(64+Math.cos(a)*q,64+Math.sin(a)*q):x.moveTo(64+q,64)}x.stroke()}
 x.strokeStyle='rgba(60,35,15,.7)';x.lineWidth=1.5;for(let i=0;i<3;i++){const a=rnd()*6.3;x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*H(20,55),64+Math.sin(a)*H(20,55));x.stroke()}x.strokeStyle='#3a281c';x.lineWidth=9;x.beginPath();x.arc(64,64,61,0,7);x.stroke()})});
const buche=(p,r,l,x,y,z,ry=0)=>{const o=mesh(new THREE.CylinderGeometry(r,r*1.04,l,16),[ecorce,bout,bout],p,x,y,z);o.rotation.set(Math.PI/2,0,ry,'YXZ');return o};
remplace('corde',p=>{for(let y=0;y<4;y++)for(let i=0;i<7-(y%2);i++){const o=buche(p,H(.085,.105),H(.66,.74),-.6+i*.2+(y%2)*.1,.1+y*.17,H(-.02,.02));o.rotation.z=H(0,6)}
 for(const i of[-1,1])boite(p,.07,.9,.07,bois('#5a4028',{roughness:.9}),i*.74,.45,0,.01);tas(p,0,.76,0,.66,.07,.36)});
remplace('feu',(p,t)=>{for(let i=0;i<11;i++){const a=i*.571;roche(p,H(.12,.17),Math.cos(a)*.52,.08,Math.sin(a)*.52)}for(let i=0;i<5;i++){const a=i*1.257,o=mesh(new THREE.CylinderGeometry(.045,.065,.62,10),[ecorce,bout,bout],p,Math.cos(a)*.16,.22,Math.sin(a)*.16);o.rotation.set(0,-a,.95,'YXZ')}
 cyl(p,.34,.36,.03,std('#181210',{emissive:'#ff4a10',emissiveIntensity:.55,roughness:1,normalMap:bruitN}),0,.02,0,20);feuVif(p,.08,11,.5,.85,t);fumee(p,0,.9,0,t,'#8b8f96');const l=new THREE.PointLight('#ff8426',5,5.5,2);l.position.y=.6;p.add(l);t.push(s=>l.intensity=5+Math.sin(s*8)*1.1+Math.sin(s*21)*.6)});
remplace('pique',p=>{const w=bois('#9a6a3c',{roughness:.8});for(let i=0;i<5;i++)boite(p,1.6,.05,.135,w,0,.74,-.29+i*.145,.012);for(const i of[-1,1]){for(let j=0;j<2;j++)boite(p,1.6,.045,.12,w,0,.46,i*(.56+j*.128),.012);
 for(const x of[-.58,.58]){const j=boite(p,.09,.86,.045,w,x,.37,i*.36,.008);j.rotation.x=-i*.42}}for(const x of[-.58,.58]){boite(p,.06,.06,1.5,w,x,.42,0,.008);boite(p,.06,.07,.72,w,x,.69,0,.008)}
 tas(p,.45,.785,.1,.2,.035,.15);tas(p,-.6,.78,-.15,.14,.03,.12)});
remplace('adirondack',p=>{const w=std('#9e2b22',{roughness:.55,normalMap:bruitN,normalScale:new THREE.Vector2(.15,.15)});for(let i=0;i<5;i++){const a=boite(p,.105,.92-Math.abs(i-2)*.07,.026,w,-.24+i*.12,.66-Math.abs(i-2)*.03,-.38,.012);a.rotation.x=-.36}
 for(let i=0;i<5;i++){const a=boite(p,.58,.025,.105,w,0,.36-i*.028,-.2+i*.12,.01);a.rotation.x=.23}for(const i of[-1,1]){boite(p,.14,.03,.74,w,i*.37,.58,-.02,.013);boite(p,.04,.58,.09,w,i*.33,.29,.26,.01);const d=boite(p,.04,.09,.95,w,i*.3,.22,-.1,.01);d.rotation.x=.25}
 boite(p,.72,.07,.03,w,0,.66,-.4,.01).rotation.x=-.36;tas(p,0,.34,.02,.16,.03,.13)});
remplace('radio',(p,t)=>{const w=bois('#6b4222',{roughness:.3});boite(p,.8,.46,.42,bois('#4a2c16'),0,.23,0,.02);pieds(p,.7,.34,.06,noirMat,.025);boite(p,.6,.3,.26,w,0,.62,0,.04);const c=mesh(new THREE.CylinderGeometry(.3,.3,.26,40,1,false,Math.PI/2,Math.PI),w,p,0,.76,0);c.rotation.x=-Math.PI/2;c.scale.z=.55;
 const toileHP=std('#c9b48a',{roughness:1,normalMap:trame});const g_=mesh(new THREE.CircleGeometry(.14,36),toileHP,p,0,.76,.133);for(let i=-2;i<=2;i++)boite(p,.012,.24-Math.abs(i)*.05,.008,laiton,i*.045,.76,.138,.003);mesh(new THREE.TorusGeometry(.145,.012,10,40),laiton,p,0,.76,.134);
 boite(p,.34,.1,.012,std('#f3dfae',{emissive:'#ffb84a',emissiveIntensity:.7}),0,.55,.132,.004);const a=boite(p,.006,.085,.004,std('#b3261e'),0,.55,.142,.002);for(const i of[-1,1])cyl(p,.032,.034,.035,noirMat,i*.23,.55,.14,20).rotation.x=Math.PI/2;
 t.push(s=>a.position.x=Math.sin(s*.3)*.13);k.notes(p,t,.95)});
remplace('speaker',(p,t)=>{boite(p,.42,1.1,.36,std('#141519',{roughness:.35,metalness:.3}),0,.55,0,.04);const L=[];for(const [y,r] of[[.4,.14],[.82,.075]]){mesh(new THREE.TorusGeometry(r,.012,10,40),chrome,p,0,y,.184);const c=mesh(new THREE.ConeGeometry(r*.92,r*.45,36,1,true),std('#23252b',{roughness:.6,side:THREE.DoubleSide}),p,0,y,.155);c.rotation.x=-Math.PI/2;L.push(boule(p,r*.28,std('#3a3f4a',{roughness:.3,metalness:.5}),0,y,.15,1,1,.6))}
 const an=mesh(new THREE.TorusGeometry(.17,.006,8,48),std('#3fd4ff',{emissive:'#3fd4ff',emissiveIntensity:1.6}),p,0,.4,.183);t.push(s=>{an.visible=k.radioOn();L[0].position.z=.15+(an.visible?Math.abs(Math.sin(s*9))*.012:0)})});
/* tout le reste du catalogue : le bois a du grain, les surfaces ont un peu de relief */
const faits=new Set(['divan','divanv','fauteuil','chaiser','chaised','pouf','basse','tele','tapis','lampe','lampet','vase','radiop','foyer','table','chaise','frigo','poele','ilot','armoire','lit','commode','bureau','biblio','plante','applique','sapin','arbre','bbq','bonhomme','corde','feu','pique','adirondack','radio','speaker','aquarium','auto','camion','quad','poule','poule2','chien','chieni','mur2','mur4','porte','fenetrem','demi']);
const hsl={},couleurs={};
function etoffer(o){const m=o.material;if(!m?.isMeshStandardMaterial||m.map||m.normalMap||m.transparent||m.emissive.getHex()||m.metalness>.3)return;const cle=m.color.getHexString();
 if(!couleurs[cle]){m.color.getHSL(hsl,THREE.SRGBColorSpace);const brun=hsl.h>.04&&hsl.h<.12&&hsl.s>.25&&hsl.l>.15&&hsl.l<.56;if(brun)couleurs[cle]=bois('#'+cle,{roughness:.65});else{const n=m.clone();n.normalMap=bruitN;n.normalScale.set(.12,.12);couleurs[cle]=n}}o.material=couleurs[cle]}
for(const cle in defs){if(faits.has(cle))continue;const fab=defs[cle].fab;if(!fab)continue;defs[cle].fab=(p,t)=>{fab(p,t);p.traverse(o=>{if(o.isMesh)etoffer(o)})}}

return{laisserDedans:()=>ouvre_(),majSapins,sapinsLOD:LOD,fusionner,epinettes,decorDehors,decorDedans,petit,poser,modele,remplace,roche,boite,cyl,boule,bois,std,noirMat}}
