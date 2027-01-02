/* Animaux, aquarium et petites décorations. Crédits dans CREDITS.txt */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

export function peupler(k,r){
const {A,defs,cats,mesh}=k,{poser,modele,remplace,roche,boite,cyl,boule,bois,std,noirMat}=r;
const GL=new GLTFLoader(),TL=new THREE.TextureLoader();
let graine=11;const rnd=()=>(graine=graine*16807%2147483647)/2147483647,H=(a,b)=>a+(b-a)*rnd();
const G=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const reserve=(p,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));o.position.y=h/2;p.add(o);return o};

/* ---------- chiens ---------- */
const gltf={},charge=f=>gltf[f]||(gltf[f]=GL.loadAsync('m/'+f+'.glb'));
const poils={},poil=f=>poils[f]||(poils[f]=(()=>{const t=TL.load('m/poil_'+f+'.jpg');t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})());
const PAUSES=[['idle',5],['queue',4],['idle',3],['assis',7],['halete',4],['dodo',9],['idle',4]];
function chien(p,t,corps,pelage,e){const r_=reserve(p,.3*e,.62*e,.75*e),etat=p.userData.chien={vit:0};
 charge(corps).then(g=>{const o=clone(g.scene),mats={};
  o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(pelage){const n=mats[m.material.uuid]||(mats[m.material.uuid]=m.material.clone());n.map=poil(pelage);m.material=n}});
  const w=G(p);w.scale.setScalar(e);w.add(o);p.remove(r_);
  const mix=new THREE.AnimationMixer(o),act={};for(const a of g.animations)act[a.name]=mix.clipAction(a);
  let i=Math.floor(Math.random()*PAUSES.length),fin=0,avant=null,cur=null;
  t.push(s=>{const dt=avant===null?0:Math.min(.1,Math.max(0,s-avant));avant=s;
   const passer=(n,d)=>{if(n&&n!==cur){n.reset().play();if(cur)n.crossFadeFrom(cur,d,false);cur=n}};
   if(etat.dort){passer(act.dodo,.8);fin=0}
   else if(etat.joie){passer(act.queue||act.idle,.3);if(cur)cur.timeScale=1.7;fin=0}
   else if(etat.vit>.05){passer(act.marche,.25);if(cur)cur.timeScale=Math.max(.8,etat.vit/1.1);fin=0}
   else if(s>=fin||etat.abord&&cur&&cur===act.dodo){let [nom,duree]=PAUSES[i++%PAUSES.length];/* en char, il reste réveillé, la langue au vent */if(etat.abord&&nom==='dodo'){nom='halete';duree=5}fin=s+duree;passer(act[nom]||act.idle,.7);if(cur)cur.timeScale=1}
   mix.update(dt)})}).catch(e_=>console.warn(corps,e_))}
const CHIENS=[['chien','Berger allemand','berger',null,1.3],['malamute','Malamute','malamute',null,1.38],['husky','Husky','berger','husky',1.22],
 ['chiendore','Chien doré','malamute','dore',1.25],['chiennoir','Chien noir','berger','noir',1.25],['chienchoco','Chien chocolat','malamute','chocolat',1.2],
 ['chiennb','Chien noir et blanc','malamute','noirblanc',1.12],['chienroux','Chien roux','berger','roux',1.15]];
function inscrire(mode,cat,suffixe){for(const [cle,nom,corps,pelage,e] of CHIENS){const c=cle+suffixe,fab=(p,t)=>chien(p,t,corps,pelage,e);
  if(defs[c]){defs[c].fab=fab;defs[c].nom=nom}else A(mode,cat,c,'🐕',nom,fab);
  const L=cats[mode][cat];L.splice(L.indexOf(c),1);L.splice(CHIENS.findIndex(x=>x[0]===cle),0,c)}}
inscrire('dehors','🐔 Animaux','');inscrire('dedans','🌿 Vie','i');

/* ---------- poules et coqs ---------- */
function plumes(base,fonce,clair,barre=false){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let j=-1;j<20;j++)for(let i=-1;i<18;i++){const u=i*15+(j%2)*7+H(-2,2),v=j*13+H(-2,2),l=H(17,23);x.fillStyle=rnd()<.5?fonce:clair;x.globalAlpha=H(.25,.6);x.beginPath();x.moveTo(u-8,v);x.quadraticCurveTo(u-7,v+l*.8,u,v+l);x.quadraticCurveTo(u+7,v+l*.8,u+8,v);x.fill();
  x.globalAlpha=.5;x.strokeStyle=clair;x.lineWidth=.8;x.beginPath();x.moveTo(u,v);x.lineTo(u,v+l*.85);x.stroke();if(barre){x.globalAlpha=.75;x.fillStyle='#e8e6df';x.fillRect(u-7,v+l*.35,14,3.5)}}
 x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const robes={};const robe=n=>robes[n]||(robes[n]=(()=>{const [b,f,cl,barre,q]={rousse:['#9a4f22','#5e2a10','#d08a48',false,'#4a220f'],chantecler:['#ece8dd','#c6c0b0','#ffffff',false,'#e4dfd2'],barree:['#34343a','#121216','#6a6a72',true,'#1c1c20'],coq:['#8a2e12','#4a1406','#e07a24',false,'#0d2a22']}[n];
  const m=std('#ffffff',{map:plumes(b,f,cl,barre),roughness:.82});m.bumpMap=m.map;m.bumpScale=2;return{m,cou:std(n==='coq'?'#e08a22':b,{map:n==='coq'?null:m.map,roughness:.6}),queue:std(q,{roughness:n==='coq'?.3:.8,metalness:n==='coq'?.35:0,side:THREE.DoubleSide})}})());
const rouge=std('#b51f1c',{roughness:.55}),corne=std('#d9a441',{roughness:.45}),oeil=std('#0c0806',{roughness:.08}),iris=std('#c96a14',{roughness:.2});
/* solide de révolution profilé le long d'une courbe */
function fuseau(p,m,pts,rayons,n=22){const c=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),N=28,pos=[],uv=[],idx=[],ax=new THREE.Vector3(1,0,0);
 for(let i=0;i<=N;i++){const u=i/N,o=c.getPointAt(u),d=c.getTangentAt(u),v=new THREE.Vector3().crossVectors(d,ax).normalize(),q=u*(rayons.length-1),a=Math.min(rayons.length-2,Math.floor(q)),f=q-a,R_=rayons[a]*(1-f)+rayons[a+1]*f;
  for(let j=0;j<=n;j++){const th=j/n*Math.PI*2,P=o.clone().addScaledVector(ax,Math.cos(th)*R_*.82).addScaledVector(v,Math.sin(th)*R_);pos.push(P.x,P.y,P.z);uv.push(j/n*2,u*1.6)}}
 for(let i=0;i<N;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,p,0,0,0)}
function faucille(p,m,pts,large){const c=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a))),N=18,pos=[],idx=[];
 for(let i=0;i<=N;i++){const u=i/N,o=c.getPointAt(u),l=large*Math.sin(Math.PI*Math.min(1,u*.85+.1));pos.push(o.x,o.y+l,o.z,o.x+.004,o.y-l,o.z)}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,p,0,0,0)}
function volatile_(p,t,nom,coq,e=1){const R=robe(nom),g=G(p);g.scale.setScalar(e*(coq?1.15:1));const corps=G(g);
 fuseau(corps,R.m,[[0,.34,-.23],[0,.29,-.1],[0,.265,.04],[0,.3,.15],[0,.35,.2]],[.035,.125,.145,.11,.045]);
 for(const i of[-1,1]){const a=G(corps,i*.105,.31,-.01);const o=boule(a,.1,R.m,0,0,0,.28,.62,1.25);o.rotation.x=.28;for(let j=0;j<4;j++)faucille(a,R.queue,[[i*.012,.02-j*.022,-.03],[i*.01,.005-j*.022,-.12],[i*-.01,.0-j*.015,-.2]],.012)}
 const tete=G(corps,0,.36,.13);
 fuseau(tete,R.cou,[[0,-.03,-.01],[0,.07,.055],[0,.15,.07]],[.092,.052,.036],18);boule(tete,.045,R.cou,0,.165,.08,.9,1,1.05);
 const b=mesh(new THREE.ConeGeometry(.017,.055,10),corne,tete,0,.158,.142);b.rotation.x=Math.PI/2+.18;b.scale.x=.75;
 for(let i=0;i<(coq?6:4);i++)boule(tete,(coq?.022:.014)*(1-Math.abs(i-2)*.13),rouge,0,.21+(coq?.016:.006)-Math.abs(i-2)*.006,.11-i*.017,.3,1,.8);
 boule(tete,coq?.024:.016,rouge,0,coq?.115:.132,.118,.45,1.5,.7);for(const i of[-1,1]){boule(tete,.015,rouge,i*.033,.165,.1,.4,1,1.2);boule(tete,.0085,iris,i*.039,.176,.099,.6,1,1);boule(tete,.0048,oeil,i*.0435,.176,.101)}
 if(coq){for(let i=0;i<9;i++){const d=(i-4)*.008,h=H(.0,.09);faucille(corps,R.queue,[[d,.33,-.2],[d*2,.46+h,-.29],[d*3,.47+h,-.4],[d*4,.33+h*.6,-.47]],.022)}
   for(let i=0;i<14;i++){const a=i/14*6.28;faucille(corps,R.cou,[[Math.cos(a)*.03,.44,.16],[Math.cos(a)*.065,.39,.14+Math.sin(a)*.03],[Math.cos(a)*.085,.33,.12+Math.sin(a)*.04]],.011)}}
 else for(let i=0;i<7;i++){const d=(i-3)*.011;faucille(corps,R.queue,[[d,.33,-.2],[d*1.8,.4,-.27],[d*2.4,.46-Math.abs(i-3)*.012,-.31]],.022)}
 for(const i of[-1,1]){cyl(g,.011,.013,.15,corne,i*.055,.09,.01,8);for(const [a,l] of[[-.55,.07],[0,.082],[.55,.07],[Math.PI,.035]]){const o=cyl(g,.004,.008,l,corne,i*.055+Math.sin(a)*l/2,.014,.01+Math.cos(a)*l/2,6);o.rotation.set(Math.PI/2,0,-a,'YXZ')}}
 const ph=Math.random()*20,etat=p.userData.poule={vit:0};t.push(s=>{const q=(s+ph)%7,pic=!etat.vit&&q<2.4?Math.max(0,Math.sin(q*7.8)):0;g.position.y=etat.vit?Math.abs(Math.sin(s*(5+etat.vit*5)+ph))*.025:0;corps.rotation.z=etat.vit?Math.sin(s*(5+etat.vit*5)+ph)*.09:0;tete.rotation.x=pic*1.15;corps.rotation.x=pic*.22;tete.position.z=.13+pic*.02;tete.rotation.y=pic?0:Math.sin((s+ph)*1.7)>.6?.45:Math.sin((s+ph)*.9)<-.7?-.4:0})}
const P='🐔 Animaux';
remplace('poule',(p,t)=>volatile_(p,t,'rousse',false),'Poule rousse');
remplace('poule2',(p,t)=>volatile_(p,t,'coq',true),'Coq');
A('dehors',P,'chantecler','🐔','Poule Chantecler',(p,t)=>volatile_(p,t,'chantecler',false));
A('dehors',P,'poulebarree','🐔','Poule barrée',(p,t)=>volatile_(p,t,'barree',false));
{const L=cats.dehors[P];for(const c of['chantecler','poulebarree']){L.splice(L.indexOf(c),1);L.splice(L.indexOf('poule2')+1,0,c)}}

/* ---------- aquarium ---------- */
remplace('aquarium',(p,t)=>{const w=bois('#3a2416');boite(p,1.32,.6,.5,w,0,.3,0,.015);for(const i of[-1,1])boite(p,.6,.48,.012,bois('#4a2f1c'),i*.315,.3,.252,.004);
 const Y=.62,Hb=.64;
 const eau=new THREE.MeshPhysicalMaterial({color:'#7fd0e6',roughness:.02,transparent:true,opacity:.16,depthWrite:false,emissive:'#0b4560',emissiveIntensity:.55});
 boite(p,1.24,Hb-.06,.44,eau,0,Y+Hb/2-.02,0,.006).castShadow=false;
 boite(p,1.24,Hb,.008,std('#0d3348',{roughness:.9,emissive:'#0a2c40',emissiveIntensity:.8}),0,Y+Hb/2,-.228,.002);
 for(const i of[-1,1])for(const j of[-1,1])boite(p,.012,Hb,.012,noirMat,i*.625,Y+Hb/2,j*.228,.003);
 boite(p,1.3,.05,.48,noirMat,0,Y+Hb+.02,0,.012);boite(p,1.28,.04,.47,noirMat,0,Y,0,.008);
 boite(p,1.1,.012,.1,std('#ffffff',{emissive:'#cfefff',emissiveIntensity:2}),0,Y+Hb-.01,0,.004).castShadow=false;
 const grains=['#8a7a62','#c9b68e','#5d5448','#a8957a'].map(c=>std(c,{roughness:1})),gr=new THREE.IcosahedronGeometry(1,0),m4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E_=new THREE.Euler();
 for(const g_ of grains){const I=new THREE.InstancedMesh(gr,g_,230);for(let i=0;i<230;i++){const s=H(.008,.017);m4.compose(new THREE.Vector3(H(-.6,.6),Y+.025+H(0,.022),H(-.21,.21)),Q.setFromEuler(E_.set(H(0,3),H(0,3),H(0,3))),new THREE.Vector3(s,s*.7,s));I.setMatrixAt(i,m4)}I.receiveShadow=true;p.add(I)}
 for(const [x,y,z,s] of[[-.36,.07,-.07,.085],[-.24,.055,.02,.05],[.33,.065,-.1,.075],[.42,.05,.03,.04]])roche(p,s,x,Y+y,z);
 const souche=bois('#5a3a20',{roughness:.9});for(const pts of[[[-.08,0,0],[0,.1,-.02],[.14,.14,-.06],[.24,.24,-.08]],[[0,.09,-.02],[-.06,.2,-.08],[-.04,.28,-.1]]]){mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(a[0],Y+.03+a[1],a[2]))),16,.017,7),souche,p,0,0,0)}
 const verts=['#2f8a46','#4aa13a','#1f6e4e','#7a9a2e'].map(c=>std(c,{side:THREE.DoubleSide,roughness:.7,emissive:c,emissiveIntensity:.12})),herbes=[];
 for(let n=0;n<9;n++){const x=(n%2?-1:1)*H(.18,.56),z=H(-.18,.04),m=verts[n%4],large=n%3===0;for(let i=0;i<(large?7:12);i++){const h=H(.14,large?.3:.42),g=new THREE.PlaneGeometry(large?.075:.022,h,2,8);g.translate(0,h/2,0);const a=g.attributes.position,c=H(-.1,.1);for(let j=0;j<a.count;j++){const v=a.getY(j)/h;a.setX(j,a.getX(j)*(large?Math.sin(Math.PI*Math.min(.97,v*.9+.07)):1-v*.85)+c*v*v);a.setZ(j,Math.sin(v*4+i)*.015)}g.computeVertexNormals();const o=mesh(g,m,p,x+H(-.035,.035),Y+.03,z+H(-.03,.03));o.rotation.y=H(0,6.3);o.castShadow=false;herbes.push(o)}}
 const bulle=new THREE.MeshStandardMaterial({color:'#e8fbff',transparent:true,opacity:.55,roughness:.05,metalness:.3}),bulles=[];for(let i=0;i<26;i++){const o=boule(p,H(.004,.009),bulle,.52,Y,-.14);o.castShadow=false;bulles.push(o)}
 const bancs=['#ff9a3a','#ffe06a','#6ab8ff','#ff6a5a','#e8e8e8','#ffb03a','#9ad8ff'],nage=bancs.map((c,i)=>({g:G(p),c,y:H(Y+.14,Y+.52),v:H(.25,.6)*(i%2?1:-1),ph:rnd()*9,z:H(-.12,.13),l:i<2?.17:H(.09,.13)}));
 modele('poisson').then(src=>{for(const f of nage){const o=src.clone(true),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());o.position.sub(c);
   o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(f.c);m.material.emissive.set(f.c);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=.55;m.castShadow=false}});const w=G(f.g);w.add(o);w.scale.setScalar(f.l/s.z)}}).catch(e=>console.warn('poisson',e));
 t.push(s=>{for(const f of nage){const a=s*f.v+f.ph,x=Math.sin(a)*.47;f.g.position.set(x,f.y+Math.sin(a*2.3)*.035,f.z+Math.cos(a)*.05);const d=Math.cos(a)*Math.sign(f.v);f.g.rotation.y=Math.PI/2*Math.tanh(d*6)+Math.sin(s*7+f.ph)*.09}
  herbes.forEach((o,i)=>o.rotation.z=Math.sin(s*1.1+i)*.05);bulles.forEach((o,i)=>{const v=(s*.22+i/26)%1;o.position.set(.52+Math.sin(v*18+i)*.012,Y+.05+v*.54,-.14)})})},'Aquarium');


/* ---------- décorations ---------- */
const deco=(mode,cat,cle,emo,nom,f,o,extra)=>A(mode,cat,cle,emo,nom,(p,t)=>{poser(p,f,o);extra&&extra(p,t)});
deco('dehors','🔥 Cour','lampadaire','🏮','Lampadaire',"lampadaire",{h:2.6,reserve:[1.4,2.6,.45]},p=>{const l=new THREE.PointLight('#ffb45a',5,5,2);l.position.set(.45,1.9,0);p.add(l)});
deco('dedans','🎬 Salon','tasse','☕','Tasse de thé sur guéridon','tasse',{l:.2,y:.56,reserve:[.2,.09,.2]},(p,t)=>{const w=bois('#4a2c16',{roughness:.3});cyl(p,.25,.25,.035,w,0,.54,0,32);cyl(p,.025,.035,.5,w,0,.28,0,12);cyl(p,.17,.2,.04,w,0,.02,0,24);k.fumee(p,0,.65,0,t,'#eef2f6')});
return{volaille:volatile_}}
