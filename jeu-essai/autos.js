/* les véhicules : on les choisit dans « Garage », on les place, on les peinture, pis on les conduit */
import {profil,pousse as tirer_,virer,extra,collant} from './dyna.js?v=2612271537';
import {surToit} from './toit.js?v=2612271537';
import {ouvrants,OUVRE} from './ouvrants.js?v=2612271537';
import {carrosse,NEUFS,engin,ENGINS,SIMPLES,siegeDe,chenillable} from './carrosses.js?v=2612271537';
export {SIMPLES,chenillable};
import * as THREE from 'three';
import {boite,partSon,reparerMoteur} from './boite.js?v=2612271537';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {fabriquer,KIT,CHARS,REGLES} from './glisse.js?v=2612271537';
import {CAMIONS,APTITUDE,COTES} from './trail.js?v=2612271537';

export const COULEURS=[null,'#b3141c','#1457c8','#eeeeec','#17171a','#9ca3aa','#1f5c33','#f2bd00','#e8620c','#5a1423','#22a7c9'];
export const NOMS_C=['D’origine','Rouge','Bleu','Blanc','Noir','Argent','Vert','Jaune','Orange','Bordeaux','Turquoise'];
/* clé, caisse dans le fichier, emoji, nom, longueur */
const LISTE=[['auto','sport','🏎️','Auto sport',3.9],['berline','sedan','🚗','Berline',4],['compacte','compact','🚙','Compacte',3.5],['hayon','hatchback','🚗','Hatchback',3.6],
 ['coupe','coupe','🚘','Coupé',3.9],['familiale','wagon','🚙','Familiale',4.1],['vus','suv','🚙','VUS',4.1],['toutterrain','offroad','🛞','Tout-terrain',3.8],
 ['fourgonnette','minivan','🚐','Fourgonnette',4.2],['camion','pickup','🚚','Pick-up',4.6],['gratte','pickup','🚜','Pick-up à gratte',4.6],['remorqueuse','pickup','🚛','Remorqueuse',4.6],...Object.keys(CAMIONS).map(c=>[c,'offroad','🛻',CAMIONS[c].nom,CAMIONS[c].L*.92])];
export const VEHICULES=new Set([...CHARS.map(x=>x[0]),...LISTE.map(x=>x[0]),'quad',...Object.keys(ENGINS)]);

const GL=new GLTFLoader();let chars;
function lesChars(){return chars||(chars=GL.loadAsync('m/autos.glb').then(g=>{const sc=g.scene;sc.updateMatrixWorld(true);const parts=[];
 sc.traverse(m=>{if(m.isMesh&&!/^Cylinder001/.test(m.material.name)&&!/^Cylinder001/.test(m.name)){const gm=m.geometry.clone().applyMatrix4(m.matrixWorld);gm.computeBoundingBox();parts.push({g:gm,m,c:gm.boundingBox.getCenter(new THREE.Vector3())})}});
 const caisses={};for(const p of parts){const n=(p.m.name.match(/^(.*?)_?Body/i)||[])[1];if(n&&p.m.material.name.startsWith('Body')&&!/^Wheel/i.test(p.m.name))caisses[n.replace(/_+$/,'').toLowerCase()]=p}
 /* chaque pièce va avec la caisse la plus proche */
 for(const p of parts){let d=1e9;for(const c in caisses){const e=p.c.distanceTo(caisses[c].c);if(e<d){d=e;p.auto=c}}}
 return{parts,caisses}}))}

/* la peinture : on garde les ombres de la texture, on change juste la couleur de la carrosserie */
const peintures={},ordreP=[];
function peinture(map,cle,hexa){const k=cle+hexa;if(peintures[k])return peintures[k];/* pas plus d’une douzaine de couleurs en mémoire */ordreP.push(k);if(ordreP.length>14){const v=ordreP.shift();peintures[v]?.dispose();delete peintures[v]}
 const im=map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
 const teinte=(r,g,b)=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),e=M-m;let h=0;if(e){h=M===r?((g-b)/e)%6:M===g?(b-r)/e+2:(r-g)/e+4;h=(h*60+360)%360}return[h,M?e/M:0,M]};
 const vifs={},tous={};let nv=0,nt=0;
 for(let i=0;i<p.length;i+=16){const [h,s,v]=teinte(p[i],p[i+1],p[i+2]);if(v<14)continue;nt++;const q=(p[i]>>4)+','+(p[i+1]>>4)+','+(p[i+2]>>4);tous[q]=(tous[q]||0)+1;if(s>.45&&v>35){nv++;vifs[q]=(vifs[q]||0)+1}}
 const coloree=nv>nt*.12,h_=coloree?vifs:tous,[q]=Object.entries(h_).sort((a,b)=>b[1]-a[1])[0]||['8,8,8'];
 const [hd,,vd]=teinte(...q.split(',').map(v=>v*16+8)),n=parseInt(hexa.slice(1),16),but=[n>>16,n>>8&255,n&255];
 for(let i=0;i<p.length;i+=4){const [h,s,v]=teinte(p[i],p[i+1],p[i+2]);
  const oui=coloree?s>.4&&v>12&&Math.min(Math.abs(h-hd),360-Math.abs(h-hd))<22:s<.2&&v>vd*.4&&v<vd*2.2;
  if(oui){const f=Math.pow(v/vd,coloree?.8:.6);for(let j=0;j<3;j++)p[i+j]=Math.min(255,but[j]*f)}}
 x.putImageData(d,0,0);const t=map.clone();t.source=new THREE.Source(c);t.needsUpdate=true;return peintures[k]=t}

/* ---------- ce que chacun a choisi pour ses véhicules ---------- */
export const reglages={};
/* la peinture au choix : pc = n’importe quelle couleur (+1), pf = le fini */
export function tordre(I,h,x,z,dt){const f=I.userData.articuler;if(!f)return;const p=-Math.tan(I.rotation.x)*z,r=Math.tan(I.rotation.z)*x,y=I.position.y;f([h[0]-y-p-r,h[1]-y-p+r,h[2]-y+p-r,h[3]-y+p+r],Math.min(1,dt*16))}
export const FINIS=['Lustré','Métallique','Mat','Satiné','Perle','Chrome'],teinteDe=c=>c?.pc?'#'+(c.pc-1).toString(16).padStart(6,'0'):COULEURS[c?.c||0];
export function finir(m,c){if(!m)return;const b=m.userData.fini0||(m.userData.fini0={r:m.roughness,k:m.metalness,e:m.envMapIntensity??1,c:m.clearcoat??0,s:m.sheen??0,rm:m.roughnessMap||null,mm:m.metalnessMap||null}),f=[null,[.30,.62,1.35,1],[.94,.02,.55,0],[.52,.22,.85,.2],[.22,.38,1.6,1],[.05,1,1.9,1]][c?.pf||0],a=!!m.roughnessMap;if(f){m.roughness=f[0];m.metalness=f[1];m.envMapIntensity=f[2];if('clearcoat'in m){m.clearcoat=f[3];m.clearcoatRoughness=.05}m.roughnessMap=m.metalnessMap=null;if('sheen'in m&&c.pf===4){m.sheen=1;m.sheenRoughness=.3;m.sheenColor?.set('#bfe0ff')}else if('sheen'in m)m.sheen=b.s}else{m.roughness=b.r;m.metalness=b.k;m.envMapIntensity=b.e;if('clearcoat'in m)m.clearcoat=b.c;if('sheen'in m)m.sheen=b.s;m.roughnessMap=b.rm;m.metalnessMap=b.mm}if(a!==!!m.roughnessMap)m.needsUpdate=true}
export const MAXI={ch:1,pc:16777216,pf:5,c:10,r:4,v:2,n:5,h:2,p:1,b:1,s:3,a:1,d:4,o:1,m:2,x:2,...Object.fromEntries([...KIT,...REGLES].map(([k,,v])=>[k,v?v.length-1:10]))};
export function nettoyer(o){const r={};if(o&&typeof o==='object')for(const cle of Object.keys(o)){if(!VEHICULES.has(cle)||!o[cle])continue;const c={};for(const k in MAXI){const v=o[cle][k];if(Number.isInteger(v)&&v>0&&v<=MAXI[k])c[k]=v}r[cle]=c}return r}
export function poserReglages(o){for(const k in reglages)delete reglages[k];Object.assign(reglages,nettoyer(o))}

const mat_=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.5,metalness:.2,...o});
const mettre=(w,g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;w.add(o);return o};
const bloc=(w,a,b,c,m,x,y,z)=>mettre(w,new THREE.BoxGeometry(a,b,c),m,x,y,z);

/* la lueur sous l’auto ; elle ne compte pas dans la grosseur du véhicule */
const NEONS=[null,'#1e90ff','#b23bff','#2bff6a','#ff2b3b','#ff9a10'],lueurs={};
export function neon(p,larg,long,i){const vieux=p.getObjectByName('neon');if(vieux)p.remove(vieux);if(!NEONS[i])return;
 if(!lueurs[i]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,NEONS[i]+'ee');g.addColorStop(.5,NEONS[i]+'99');g.addColorStop(1,NEONS[i]+'00');x.fillStyle=g;x.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;lueurs[i]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false})}
 const g=new THREE.PlaneGeometry(larg*1.9,long*1.35);g.rotateX(-Math.PI/2);g.boundingBox=new THREE.Box3();const o=new THREE.Mesh(g,lueurs[i]);o.name='neon';o.position.y=.045;p.add(o)}

/* les affaires de série : gyrophare, gratte, remorqueuse */
function ajouts(w,genre,L,H_,larg){const jaune=mat_('#f0b400',{roughness:.35,metalness:.4,side:THREE.DoubleSide}),noir=mat_('#15161a',{roughness:.6,metalness:.5});
 bloc(w,larg*.5,.07,.16,mat_('#ff9a10',{emissive:'#ff7a00',emissiveIntensity:1.4}),0,H_+.05,0);
 if(genre==='gratte'){/* la grande pelle courbée en avant */
  const r=.5,g=new THREE.CylinderGeometry(r,r,larg*1.22,24,1,true,-Math.PI*.33,Math.PI*.66);g.rotateZ(Math.PI/2);
  const pelle=mettre(w,g,jaune,0,.46,L/2+.32+r);pelle.scale.z=-1;
  bloc(w,larg*1.22,.08,.08,noir,0,.06,L/2+.45);/* les nervures en arrière de la lame, le cadre pis les deux cylindres */for(const i of[-.5,-.25,0,.25,.5])bloc(w,.035,.62,.10,jaune,i*larg*1.14,.42,L/2+.24);bloc(w,larg*.95,.07,.07,noir,0,.40,L/2+.17);
  for(const i of[-1,1]){const a=bloc(w,.09,.09,.62,noir,i*larg*.26,.36,L/2-.12);a.rotation.x=-.06;const v=mettre(w,new THREE.CylinderGeometry(.028,.028,.42,10),mat_('#c9ced4',{metalness:.9,roughness:.2}),i*larg*.15,.52,L/2+.03);v.rotation.x=1.15;/* les guides orange aux deux bouts */const g_=mettre(w,new THREE.CylinderGeometry(.012,.012,.62,6),mat_('#ff6a10',{emissive:'#ff5a00',emissiveIntensity:.5}),i*larg*.60,1.20,L/2+.30);g_.rotation.x=.05}}
 if(genre==='remorqueuse'){const bras=bloc(w,.14,.14,1.7,noir,0,H_*.95,-L*.33);bras.rotation.x=.45;bloc(w,.16,.85,.16,noir,0,H_*.62,-L*.22);
  mettre(w,new THREE.CylinderGeometry(.012,.012,.75,6),noir,0,H_*.86,-L*.33-.76);const cro=mettre(w,new THREE.TorusGeometry(.08,.022,8,20,Math.PI*1.5),jaune,0,H_*.86-.43,-L*.33-.76);cro.rotation.z=Math.PI/2}}

/* les accessoires qu’on ajoute soi-même, posés sur la vraie forme du véhicule */
const BANDES=[null,'#f4f4f2','#17171a','#c4141c','#f2bd00'];
function accessoires(a,c,I){const {L,H_,larg,toitY,toitZ,profil,nez,genre}=I,noir=mat_('#15161a',{metalness:.5});
 const toit=genre==='gratte'||genre==='remorqueuse'?toitY+.08:toitY;
 if(c.d){const m=mat_(BANDES[c.d],{roughness:.3,metalness:.35,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  for(const {x,pts} of profil){const pos=[],idx=[];let prec=null;pts.forEach(pt=>{if(!pt){prec=null;return}const n=pos.length/3;pos.push(x-.07,pt[1]+.012,pt[0],x+.07,pt[1]+.012,pt[0]);if(prec!==null&&Math.abs(prec.y-pt[1])<.2)idx.push(prec.n,n,prec.n+1,prec.n+1,n,n+1);prec={n,y:pt[1]}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mettre(a,g,m,0,0,0)}}
 if(c.b){bloc(a,larg*.62,.06,.12,noir,0,toit+.09,toitZ+L*.07);const feu=mat_('#ffffff',{emissive:'#fff6d8',emissiveIntensity:2});for(let i=0;i<5;i++)bloc(a,larg*.09,.07,.05,feu,(i-2)*larg*.12,toit+.13,toitZ+L*.07+.05)}
 if(c.s){const g=surToit(c.s,{larg,y:toit+.005,z:toitZ-.05});a.add(g)}
 if(c.a){const vert=mat_('#1f5c33',{roughness:.95}),y=toit+(c.s===3?1.28:c.s?.50:.22);for(const [r,h,z] of[[.3,.55,.32],[.25,.5,0],[.18,.45,-.3]]){const o=mettre(a,new THREE.ConeGeometry(r,h,11),vert,0,y,toitZ-.1-z);o.rotation.x=-Math.PI/2}
  const tronc=mettre(a,new THREE.CylinderGeometry(.05,.05,.3,8),mat_('#5a3d26'),0,y,toitZ-.1-.72);tronc.rotation.x=Math.PI/2;bloc(a,larg*.8,.015,.03,mat_('#d8b26a'),0,y+.17,toitZ-.1)}
 if(c.o){const bois=mat_('#6b4526',{roughness:.9});for(const i of[-1,1]){const base=new THREE.Vector3(i*larg*.5,toitY*.86,toitZ+L*.1),bout=(p,q,r)=>{const d=q.clone().sub(p),o=mettre(a,new THREE.CylinderGeometry(r*.6,r,d.length(),7),bois,0,0,0);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};
   const h=base.clone().add(new THREE.Vector3(i*.22,.45,-.05));bout(base,h,.04);bout(h,h.clone().add(new THREE.Vector3(i*.2,.22,.02)),.028);bout(h,h.clone().add(new THREE.Vector3(-i*.02,.3,0)),.028);bout(base.clone().lerp(h,.55),base.clone().lerp(h,.55).add(new THREE.Vector3(i*.05,.14,.2)),.022)}
  mettre(a,new THREE.SphereGeometry(.14,18,14),mat_('#e01b1b',{emissive:'#b00000',emissiveIntensity:.8,roughness:.3}),0,nez[0],nez[1]+.06)}}

/* on mesure le véhicule : le toit, le nez, le dessus au complet */
function mesurer(w,cibles,L,H_,larg,genre){w.updateMatrixWorld(true);const r=new THREE.Raycaster(),bas=new THREE.Vector3(0,-1,0),dessus=(x,z)=>{r.set(new THREE.Vector3(x,9,z),bas);const h=r.intersectObjects(cibles,false)[0];return h?h.point.y:null};
 const profil=[-.17,.17].map(x=>({x,pts:Array.from({length:Math.floor(L/.07)},(_,i)=>{const z=-L/2+.05+i*.07,y=dessus(x,z);return y===null?null:[z,y]})}));
 let toitY=0;const hauts=[];for(let z=-L*.32;z<=L*.32;z+=.08){const y=dessus(0,z);if(y===null)continue;hauts.push([z,y]);toitY=Math.max(toitY,y)}
 const pres=hauts.filter(h=>h[1]>toitY-.07),toitZ=pres.reduce((t,h)=>t+h[0],0)/(pres.length||1);
 r.set(new THREE.Vector3(0,H_*.42,L),new THREE.Vector3(0,0,-1));const f=r.intersectObjects(cibles,false)[0];
 return{L,H_,larg,toitY:toitY||H_,toitZ,profil,nez:[H_*.42,f?f.point.z:L/2],genre}}

const MAGS=[null,['#ffffff',.85,.18],['#3a3b40',.6,.35],['#ffc23d',.75,.25],['#ff4b3b',.4,.35]],VITRES=[null,'#5d6b7c','#161a20'];
function construire(p,cle,caisse,long){const reserve=new THREE.Mesh(new THREE.BoxGeometry(long*.45,1.2,long),new THREE.MeshBasicMaterial({visible:false}));reserve.position.y=.6;reserve.name='reserve';p.add(reserve);
 let pret=null;
 const habiller=()=>{if(!pret)return;const c=p.userData.fixe||reglages[cle]||{},{corps,vitres,roues,haut,acc,I,e}=pret;
  for(const o of corps){const {map0}=o.userData;if(!map0)continue;{const T=teinteDe(c);o.material.map=T?peinture(map0,caisse,T):map0;finir(o.material,c)}o.material.needsUpdate=true}
  for(const o of vitres){const m=o.material,{c0}=o.userData;m.color.set(VITRES[c.v||0]||c0)}
  const gros=c.p?1.3:1,monte=[0,.17,-.07][c.h||0];let rayon=0;
  for(const {o,y0,r,m0} of roues){o.scale.setScalar(gros);o.position.y=y0+r*(gros-1);rayon=Math.max(rayon,r*e);const m=o.material,g=MAGS[c.r||0];m.color.set(g?g[0]:m0.color);m.metalness=g?g[1]:m0.metalness;m.roughness=g?g[2]:m0.roughness}
  const dy=monte+rayon*(gros-1);haut.position.y=dy/e;acc.position.y=dy;pret.cab.position.y=dy;pret.ou?.vitres();
  for(const o of[...acc.children]){acc.remove(o);o.traverse(m=>m.geometry?.dispose())}
  accessoires(acc,c,I);neon(p,I.larg,I.L,c.n||0)};
 p.userData.habiller=habiller;
 lesChars().then(({parts,caisses})=>{const moi=caisses[caisse]||Object.values(caisses)[0],miens=parts.filter(x=>caisses[x.auto]===moi);
  /* l’axe de l’auto : d’après le centre des roues */
  const centres=miens.filter(x=>/^Wheel/i.test(x.m.name)).map(x=>x.c);let mx=0,mz=0;for(const r of centres){mx+=r.x/centres.length;mz+=r.z/centres.length}
  let xx=0,zz=0,xz=0;for(const r of centres){xx+=(r.x-mx)**2;zz+=(r.z-mz)**2;xz+=(r.x-mx)*(r.z-mz)}
  const ang=.5*Math.atan2(2*xz,xx-zz),dedans_=new THREE.Group(),haut=new THREE.Group(),tourne=new THREE.Group(),w=new THREE.Group();dedans_.rotation.y=ang;
  const bb=new THREE.Box3();miens.forEach(x=>bb.union(x.g.boundingBox));const c=bb.getCenter(new THREE.Vector3());
  const corps=[],vitres=[],roues=[],cibles=[];dedans_.add(haut);
  for(const x of miens){const estCaisse=x===moi,roue=/^Wheel/i.test(x.m.name),vitre=/^Glass/i.test(x.m.material.name),mat=estCaisse||roue||vitre?x.m.material.clone():x.m.material,g=x.g.clone().translate(-c.x,-bb.min.y,-c.z),o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=true;
   if(estCaisse){o.userData.map0=mat.map;corps.push(o)}if(vitre){o.userData.c0=mat.color.getHex();vitres.push(o)}
   if(roue){g.computeBoundingBox();const m=g.boundingBox.getCenter(new THREE.Vector3()),r=(g.boundingBox.max.y-g.boundingBox.min.y)/2;g.translate(-m.x,-m.y,-m.z);o.position.copy(m);dedans_.add(o);roues.push({o,y0:m.y,r,m0:{color:mat.color.getHex(),metalness:mat.metalness,roughness:mat.roughness}})}
   else{haut.add(o);cibles.push(o)}}
  tourne.add(dedans_);tourne.rotation.y=-Math.PI/2+(['sport','wagon','suv','offroad'].includes(caisse)?Math.PI:0);w.add(tourne);w.updateMatrixWorld(true);
  const s=new THREE.Box3().setFromObject(w,true).getSize(new THREE.Vector3()),e=long/s.z;w.scale.setScalar(e);
  const I=mesurer(w,cibles,long,s.y*e,s.x*e,cle),acc=new THREE.Group();p.add(w,acc);p.remove(reserve);
  if(cle==='gratte'||cle==='remorqueuse'){const serie=new THREE.Group();p.add(serie);ajouts(serie,cle,long,s.y*e,s.x*e)}
  /* la caisse pis les vitres passent en vraies mesures, dans un groupe à part : on peut découper les portes */const cab=new THREE.Group();p.add(cab);{const inv=new THREE.Matrix4();w.updateMatrixWorld(true);p.updateWorldMatrix(true,false);inv.copy(p.matrixWorld).invert();for(const o of[...corps,...vitres]){o.updateWorldMatrix(true,false);const g=o.geometry.clone();for(const n in g.attributes){const a=g.attributes[n];if(a.isInterleavedBufferAttribute||a.normalized||!(a.array instanceof Float32Array)){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent(i,c);g.setAttribute(n,new THREE.BufferAttribute(f,a.itemSize))}}g.applyMatrix4(inv.clone().multiply(o.matrixWorld));o.geometry=g;o.removeFromParent();o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);cab.add(o)}}
  let ou=null;try{ou=ouvrants(p,cab,[corps[0]],vitres[0],OUVRE[caisse],{couleur:()=>(p.userData.fixe||reglages[cle]||{}).in??0,teinte:()=>(p.userData.fixe||reglages[cle]||{}).v||0})}catch(e){console.warn('ouvrants',cle,e)}
  pret={corps,vitres,roues,haut,acc,I,e,cab,ou};habiller()}).catch(e=>console.warn('autos',e))}

export function declarer({A,defs,cats}){
 /* le 4 roues pis la motoneige : juste les néons pour l’apparence */
 {const d=defs.quad;if(d){const f=d.fab;d.fab=(p,t)=>{f(p,t);p.userData.habiller=()=>neon(p,1.1,1.8,reglages.quad?.n||0);p.userData.habiller()}}}
 for(const cle in ENGINS){const{emo,nom}=ENGINS[cle],fab=p=>engin(p,cle,{reglage:()=>p.userData.fixe||reglages[cle],teinteDe,finir,neon});if(defs[cle])Object.assign(defs[cle],{emo,nom,fab});else A('dehors','🚚 Garage',cle,emo,nom,fab)}
 for(const ch of CHARS)A('dehors','🚚 Garage',ch[0],ch[1],ch[2],p=>fabriquer(p,ch,()=>p.userData.fixe||reglages[ch[0]],{COULEURS,VITRES,neon,finir}));
 for(const [cle,caisse,emo,nom,long] of LISTE){const fab=p=>NEUFS[cle]?carrosse(p,cle,{reglage:()=>p.userData.fixe||reglages[cle],teinteDe,finir,mags:MAGS,vitres:VITRES,mesurer,accessoires,neon,ajouts}):construire(p,cle,caisse,long);
  if(defs[cle])Object.assign(defs[cle],{emo,nom,fab});else A('dehors','🚚 Garage',cle,emo,nom,fab)}}

/* chaque char a son tempérament, en balade (les courses ont leurs propres réglages) : a = accélération, v = pointe, d = tenue dans les courbes, b = freins, r = roulis */
/* quelles roues poussent : av = traction, ar = propulsion, 4 = les quatre */
const TRAC={compacte:'av',berline:'av',hayon:'av',fourgonnette:'av',vus:'4',toutterrain:'4',gratte:'4',quad:'4',vtt:'4',vttsport:'ar',vttcourse:'ar',motoneige:'4'};export const traction=c=>TRAC[c]||(/^(trail|cote)/.test(c)?'4':'ar');
export const TEMPER={auto:{a:1.38,v:1.16,d:1.12,b:1.12,r:.7},berline:{a:.96,v:1,d:.94,b:.96,r:1.25},compacte:{a:1.02,v:.98,d:1.05,b:1.02,r:.95},hayon:{a:.98,v:.93,d:1.06,b:1.02,r:1},coupe:{a:1.24,v:1.10,d:1.05,b:1.06,r:.85},familiale:{a:.88,v:.95,d:.90,b:.92,r:1.35},vus:{a:.94,v:.96,d:.88,b:.94,r:1.45},toutterrain:{a:.86,v:.80,d:.84,b:.88,r:1.7},fourgonnette:{a:.74,v:.84,d:.78,b:.82,r:1.8},camion:{a:1.04,v:.96,d:.86,b:.90,r:1.45},gratte:{a:.80,v:.74,d:.80,b:.82,r:1.4},remorqueuse:{a:.60,v:.72,d:.70,b:.74,r:1.6},quad:{a:1.10,v:.64,d:1.08,b:1,r:1},vtt:{a:.95,v:.58,d:1,b:.95,r:1.2},vttsport:{a:1.25,v:.72,d:1.14,b:1.02,r:1},vttcourse:{a:1.34,v:.78,d:1.16,b:1.04,r:.9},motoneige:{a:1.02,v:.74,d:.92,b:.86,r:1.1},motosport:{a:1.42,v:1.04,d:1.02,b:.95,r:.9},glisse:{a:1.12,v:1.06,d:1.06,b:1.06,r:.85},panda:{a:.98,v:.97,d:1.10,b:1.04,r:.95},rotor:{a:1.16,v:1.09,d:1.08,b:1.08,r:.8},turbo:{a:1.30,v:1.17,d:1.02,b:1.10,r:.8}};for(const c in APTITUDE)TEMPER[c]=APTITUDE[c].t;for(const c in COTES)TEMPER[c]=COTES[c].t;const NEUTRE={a:1,v:1,d:1,b:1,r:1};/* les chenilles : elles flottent sur la neige, mais ça roule pas vite */const CHEN={};export const temper=c=>{const T=TEMPER[c]||NEUTRE;return chenillable(c)&&reglages[c]?.ch?CHEN[c]||(CHEN[c]={...T,a:T.a*.92,v:T.v*.70,d:T.d*.92,r:T.r*1.05}):T};
/* ---------- conduire ---------- */
const doigt=matchMedia('(pointer: coarse)').matches,siege_=new THREE.Vector3();
export function conduite(k){
 const {$,items,persos,dire,choisi,sauver,marche,mode}=k;
 let facil=null,tenue=0,auto=null,v=0,feux=false,eclat=0,vers=null,coup=null,B_=boite(),brule_=0,elan_=0,elan0=0,force_=false,place_=false,lat=0,rot=0,volant=0,glisse=false,choc=false,boites=[],dim=[1,2],zmAvant=1;
 let solR_=1,axs=0,souffle_=0,nit=1,nitOn=false,plonge=0,penche=0,vpenche=0,FI=null,FIc='';/* la fiche physique du char, refaite juste quand ses pièces changent */const fichePhys=(c,T_,R_,pf,kit)=>{const q=c+'|'+[R_.ch,R_.m,R_.pu,R_.rp,R_.po,R_.ap,R_.pn,R_.fr,...'taliekwgfuqzn'.split('').map(q=>pf[q]||0)].join();if(q!==FIc){FIc=q;FI=profil(c,T_,R_,pf,kit,traction(c))}return FI};
 let rouleA=-1e9;const barre=document.createElement('div');barre.style.cssText='position:fixed;left:0;right:0;bottom:250px;display:flex;justify-content:center;gap:8px;pointer-events:none;z-index:3';barre.className='bauto';document.body.append(barre);{const c=document.createElement('style');/* en char, rien au milieu de la vue : les boutons pis les messages se rangent à gauche, en p’tit, pis s’effacent quand ça roule */c.textContent='body.auto .bauto,body.auto .bprom{left:8px!important;right:auto!important;bottom:auto!important;flex-direction:column;align-items:flex-start!important;justify-content:flex-start!important;padding:0!important;gap:5px!important;transition:opacity .45s;top:calc(146px + env(safe-area-inset-top,0px))}body.auto .bprom{top:calc(228px + env(safe-area-inset-top,0px))!important}body.auto .bauto button,body.auto .bprom button{font-size:12px!important;padding:6px 10px!important;min-height:0!important;background:#0f1726b8;box-shadow:none}body.auto .bauto .bdeb{width:34px;height:34px;padding:0!important;border-radius:50%!important;font-size:16px!important;line-height:32px;text-align:center;opacity:.72;overflow:hidden}body.auto .bauto .bdeb:hover{opacity:1}body.auto.roule .bauto{opacity:0;pointer-events:none}body.auto.roule .bauto button{pointer-events:none!important}#haut{transition:opacity .5s}body.auto.roule:not(.touche) #haut:not(:hover):not(.ouvert){opacity:0}body.auto #toast{left:8px!important;transform:none!important;top:calc(304px + env(safe-area-inset-top,0px))!important;max-width:min(236px,42vw)!important;font-size:13px!important;padding:7px 11px!important;text-align:left!important;background:rgba(13,20,34,.72)!important;border-color:#ffffff14!important}@media(max-height:560px){body.auto .bauto{top:96px}body.auto .bprom{top:150px!important}body.auto #toast{top:206px!important}}';document.head.append(c)}
 const bouton=id=>{const b=document.createElement('button');b.id=id;b.style.pointerEvents='auto';b.hidden=true;barre.append(b);return b};
 /* au doigt : le bouton du nitro, juste si ton char en a */const bNit=document.createElement('button');bNit.id='bnitro';bNit.textContent='💨';bNit.setAttribute('aria-label','Nitro');bNit.hidden=true;bNit.style.cssText='position:fixed;right:calc(18px + env(safe-area-inset-right,0px));bottom:calc(262px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;font-size:26px;z-index:4;background:#123c7acc;border:2px solid #6fb7ff;touch-action:none';for(const[e,v]of[['pointerdown',1],['pointerup',0],['pointercancel',0],['pointerleave',0]])bNit.addEventListener(e,q=>{q.preventDefault();k.touches.nitro=v});document.body.append(bNit);
 const bAuto=bouton('bauto'),bDeb=bouton('bdebarquer'),bRoute=bouton('broute'),bCoul=bouton('bcouleur');bCoul.style.marginBottom='0';
 /* la vraie grosseur d’un char, au sommet près (la boîte rapide de three se trompait du double sur les chars dont les morceaux sont penchés). Mesurée une fois, pis gardée. */
 const mesures=new Map(),taille=g=>{let n=0;g.traverse(o=>{if(o.isMesh&&o.visible)n+=1+(o.geometry.attributes.position?.count||0)});const c=g.userData.cle+'|'+g.scale.x.toFixed(2)+'|'+n;let m=mesures.get(c);if(!m){const r=g.rotation.y;g.rotation.y=0;g.updateMatrixWorld(true);/* l’ombre, le néon pis la lueur des phares font pas partie du char */const caches=[];g.traverse(o=>{if(o.name==='ombre'||o.name==='neon'||o.isSprite||o.isMesh&&o.material?.blending===THREE.AdditiveBlending)caches.push([o,o.parent])});for(const[o]of caches)o.removeFromParent();const s=new THREE.Box3().setFromObject(g,true).getSize(new THREE.Vector3());for(const[o,q]of caches)q.add(o);g.rotation.y=r;g.updateMatrixWorld(true);m=[s.x/2,s.z/2];if(mesures.size>60)mesures.clear();mesures.set(c,m)}return[m[0],m[1]]};
 const boiteDe=o=>{const b=new THREE.Box3().setFromObject(o);if(!k.vehicule(o.userData.cle))return b;const[w,l]=taille(o),c=Math.abs(Math.cos(o.rotation.y)),s=Math.abs(Math.sin(o.rotation.y)),hx=c*w+s*l,hz=s*w+c*l,p=o.position;b.min.x=p.x-hx;b.max.x=p.x+hx;b.min.z=p.z-hz;b.max.z=p.z+hz;return b};
 /* jusqu’où chaque sorte peut aller : 0 = la rue pis son bord, 1 = les 4x4, un peu dans le champ, 2 = motoneiges, 4 roues et côte à côte : partout autour des maisons */
 const TOUT={toutterrain:2,vus:2,camion:2,gratte:1},FLOTTE={motoneige:.12,motosport:.10,quad:.45,vtt:.40,vttsport:.50,vttcourse:.55,toutterrain:.62,vus:.85,camion:.80,gratte:.45,cote_carcajou:.42,cote_castor:.40,trail_eclaireur:.55,trail_quatrevents:.34,trail_sauterelle:.45,trail_tetu:.40,trail_grandduc:.46,trail_maringouin:.44};let tt_=0,flotte=1;const niveauTT=c=>TOUT[c]??(SIMPLES.has(c)||/^cote/.test(c)?2:/^trail/.test(c)?2:0);
 const dansTerrain=(x,z)=>(k.permisAuto||k.permis)(x,z,tt_);
 function cogne(x,z,cap){const [we,l]=dim,w=x<-400?Math.min(we,.75):we,s=Math.sin(cap),c=Math.cos(cap);/* sur ma rue, la lame passe par-dessus les poteaux du bord */
  for(const [a,b] of[[-1,1],[0,1],[1,1],[-1,0],[1,0],[-1,-1],[0,-1],[1,-1]]){const px=x+a*w*.9*c+b*l*.94*s,pz=z-a*w*.9*s+b*l*.94*c;coup=[a,b];
   if(!dansTerrain(px,pz)||k.bloqueVillage(px,pz))return true;if(Math.abs(px+2.2)<2.35&&Math.abs(pz+6.2)<1.35)return true;
   for(const bx of boites)if(px>bx.min.x&&px<bx.max.x&&pz>bx.min.z&&pz<bx.max.z)return true}
  return false}
 /* tout le dessous du char, serré : combien de petits carreaux durs il chevauche (une clôture entre les roues, un poteau) */
 let nRef=0;function pris(x,z,cap){const [we,l]=dim,w=x<-400?Math.min(we,.75):we,s=Math.sin(cap),c=Math.cos(cap);let n=0;for(let i=-3;i<4;i++)for(let j=-9;j<10;j++){const a=i*.3*w,b=j*l*.94/9,px=x+a*c+b*s,pz=z-a*s+b*c;if(!dansTerrain(px,pz)||k.bloqueVillage(px,pz)||Math.abs(px+2.2)<2.35&&Math.abs(pz+6.2)<1.35||boites.some(q=>px>q.min.x&&px<q.max.x&&pz>q.min.z&&pz<q.max.z))n++}return n}
 /* un char dans le chemin : on le tasse. Il recule, il tourne un peu, pis ça ralentit celui qui pousse */
 const mods=(R_,pf,d)=>[1,1.25,1.55][R_.m||0]*(1+.1*(pf.t||0))*(d?(1+.09*(R_.pu||0))*[1,.9,1.12][R_.rp||0]*(1-.022*(R_.ap||0)):1),/* sur la rue, au village pis sur les pistes : de 167 à 240 km/h d’origine. Dans la cour, ça reste tranquille */vmax=(R_,pf,d)=>{const z=k.vite&&auto?k.vite(auto.position.x):1;return Math.min(z>2.5?52:99,(z>=2||k.court()?13.5:11)*mods(R_,pf,d)*z)*(k.gaz?.()??1)},/* la vraie pointe du char, peu importe où on roule : les rapports partent de là */POINTE=13.5*2.87;
 let dc=0,gazDit=0,freinDit=0,sous=0,mainDit=false;
 let bosseA=0;const conduire_={};function tasser(x,z,cap,dx,dz,dt){const [we,l]=dim,s=Math.sin(cap),c=Math.cos(cap),f=Math.hypot(dx,dz);if(f<1e-5)return;
  for(const b of boites){const g=b.char;if(!g)continue;let touche=null;for(const [a,e] of[[-1,1],[-.5,1],[0,1],[.5,1],[1,1],[-1,0],[1,0],[-1,-1],[0,-1],[1,-1],[-1,.5],[1,.5]]){const px=x+a*we*.9*c+e*l*.94*s,pz=z-a*we*.9*s+e*l*.94*c;if(px>b.min.x&&px<b.max.x&&pz>b.min.z&&pz<b.max.z){touche=[px,pz,a,e];break}}
   if(!touche)continue;const vit=f/dt,mx=dx*1.04,mz=dz*1.04,qx=(b.max.x-b.min.x)/2+.05,qz=(b.max.z-b.min.z)/2+.05,cx=(b.min.x+b.max.x)/2+mx,cz=(b.min.z+b.max.z)/2+mz;
   if([[0,0],[.5*Math.sign(mx)*(Math.abs(mx)>Math.abs(mz)),.5*Math.sign(mz)*(Math.abs(mz)>=Math.abs(mx))]].some(([i,j])=>!dansTerrain(cx+i*qx,cz+j*qz)||k.bloqueVillage(cx+i*qx,cz+j*qz))||boites.some(o=>o!==b&&cx+qx>o.min.x&&cx-qx<o.max.x&&cz+qz>o.min.z&&cz-qz<o.max.z))continue; /* coincé : ça bloque comme un mur */
   g.position.x+=mx;g.position.z+=mz;const bras=(touche[0]-g.position.x)*mz-(touche[1]-g.position.z)*mx;g.rotation.y-=THREE.MathUtils.clamp(bras*.5,-.03,.03);b.copy(new THREE.Box3().setFromObject(g));
   /* en tournant il prend plus de place : on l’éloigne jusqu’à ce que les tôles se touchent plus */
   const dedans=()=>[[-1,1],[-.5,1],[0,1],[.5,1],[1,1],[-1,0],[1,0],[-1,-1],[0,-1],[1,-1],[-1,.5],[1,.5]].some(([a,e])=>{const px=x+a*we*.9*c+e*l*.94*s,pz=z-a*we*.9*s+e*l*.94*c;return px>b.min.x&&px<b.max.x&&pz>b.min.z&&pz<b.max.z}),ux=dx/f*.05,uz=dz/f*.05;
   for(let i=0;i<14&&dedans();i++){const X=(b.min.x+b.max.x)/2+ux,Z=(b.min.z+b.max.z)/2+uz;if(!dansTerrain(X,Z))break;g.position.x+=ux;g.position.z+=uz;b.min.x+=ux;b.max.x+=ux;b.min.z+=uz;b.max.z+=uz}
   if(vit>2.2&&bosseA<=0){dc=Math.max(dc,Math.min(1,vit/13));bosseA=.5;const q=Math.min(1,vit/13);auto.userData.int?.userData.usure?.cogner(touche[2],touche[3],q);if(vit>2.8)secouer(touche[2],touche[3],vit);const lx=(touche[0]-g.position.x),lz=(touche[1]-g.position.z),S=Math.sin(g.rotation.y),C=Math.cos(g.rotation.y),[w2,l2]=taille(g);g.userData.int?.userData.usure?.cogner(THREE.MathUtils.clamp((lx*C-lz*S)/w2,-1,1),THREE.MathUtils.clamp((lx*S+lz*C)/l2,-1,1),q*.8)}
   v*=Math.max(0,1-dt*2.6);lat*=Math.max(0,1-dt*2.6);if(vit>4)v*=.82;return}}

 /* ---------- avancer sans rester pogné : on glisse le long de l’obstacle, pis si on est coincé pour vrai, on se fait dégager ---------- */
 /* le coup : la caisse saute, penche, pis le char vire de bord selon où ça a cogné (pas en course) */
 const SEC={y:0,vy:0,x:0,wx:0,z:0,wz:0,vr:0,t:0};let coupDu=0;const secouer=(a,b,fc)=>{if(k.course?.()||coupDu>performance.now())return;coupDu=performance.now()+260;const f=Math.min(1,fc/16);SEC.vy=Math.max(SEC.vy,.35+2.3*f);SEC.wx+=-b*(1.1+3.4*f);SEC.wz+=a*(.8+2.6*f);SEC.vr+=-a*b*(.25+1.9*f);SEC.t=1.6;const A=auto.position,c=auto.rotation.y,s=Math.sin(c),q=Math.cos(c);k.fracas?.({g:auto,a,b,f:fc,x:A.x+a*dim[0]*.9*q+b*dim[1]*.94*s,z:A.z-a*dim[0]*.9*s+b*dim[1]*.94*q,vx:s*v+q*lat,vz:q*v-s*lat,cap:c})};
 const ressort=(dt,I)=>{if(SEC.t<=0)return;SEC.t-=dt;SEC.vy-=9.8*dt;SEC.y+=SEC.vy*dt;if(SEC.y<0){SEC.y=0;SEC.vy=SEC.vy<-.7?-SEC.vy*.32:0}for(const[p,w]of[['x','wx'],['z','wz']]){SEC[w]+=(-SEC[p]*170-SEC[w]*9)*dt;SEC[p]+=SEC[w]*dt;SEC[p]=Math.max(-.16,Math.min(.16,SEC[p]))}SEC.vr*=Math.exp(-dt*2.6);if(SEC.t<=0)SEC.y=SEC.vy=SEC.x=SEC.wx=SEC.z=SEC.wz=SEC.vr=0;I.position.y+=SEC.y;I.rotation.x+=SEC.x;I.rotation.z+=SEC.z};
 let coince=0,neige=0,repere=null;const essais=[.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4];
 function avancer(x,z,cap,dt,usure){const A=auto.position,c0=auto.rotation.y;
  const bord=k.pousser?.(x,z);if(bord){A.x=bord[0];A.z=bord[1];auto.rotation.y=cap;v*=Math.max(0,1-dt*2.4);return true}
  /* vite : on regarde aussi entre les deux images, sinon on passe au travers des clôtures pis des poteaux */{const L=Math.hypot(x-A.x,z-A.z),n=Math.min(12,Math.ceil(L/.17));if(n>1&&L<3){const x0=A.x,z0=A.z,xf=x,zf=z,cf=cap;let e=cf-c0;e=Math.atan2(Math.sin(e),Math.cos(e));for(let i=1;i<n;i++){const u=i/n,X=x0+(xf-x0)*u,Z=z0+(zf-z0)*u;if(cogne(X,Z,c0+e*u)){x=X;z=Z;cap=c0+e*u;break}}}}
  if(!cogne(x,z,cap)){A.x=x;A.z=z;auto.rotation.y=cap;return true}
  const touche=coup&&[...coup],fc=Math.hypot(v,lat),dx=x-A.x,dz=z-A.z,l=Math.hypot(dx,dz);if(fc>2.5){const s=Math.sin(cap),c=Math.cos(cap),a=touche?.[0]||0,b=touche?.[1]??Math.sign(v||1);k.frappe?.(A.x,A.z,cap,fc,v,A.x+a*dim[0]*c+b*dim[1]*s,A.z-a*dim[0]*s+b*dim[1]*c)}
  /* à cheval sur une clôture ou un poteau : tout ce qui rentre pas plus creux est permis, à reculons comme en avant */
  {const n0=pris(A.x,A.z,c0);if(!n0)nRef=0;else{nRef=nRef?Math.min(nRef,n0):n0;const n1=pris(x,z,cap);if(n1<=nRef*1.4+2){A.x=x;A.z=z;auto.rotation.y=cap;const q=Math.hypot(v,lat);if(q>2.6){v*=2.6/q;lat*=2.6/q}return true}}}
  /* déjà collé : on laisse sortir */
  if(cogne(A.x,A.z,c0)&&dansTerrain(x,z)&&coince>.15){A.x=x;A.z=z;auto.rotation.y=cap;return true}
  if(l>1e-5)for(const e of essais){const s=Math.sin(e),c=Math.cos(e),nx=A.x+(dx*c+dz*s)*c,nz=A.z+(dz*c-dx*s)*c;for(const cc of[cap,c0,c0+Math.sign(e)*Math.min(.05,l*.35)*(v<0?-1:1)])if(!cogne(nx,nz,cc)){A.x=nx;A.z=nz;auto.rotation.y=cc;
    /* frotter : on perd de la vitesse selon l’angle */const perte=Math.sin(Math.abs(e));if(fc>4&&perte>.45)dc=Math.max(dc,Math.min(1,fc*perte/19));if(fc>3.5&&perte>.5&&touche){usure?.cogner(touche[0],touche[1],Math.min(1,fc*perte/15));if(fc*perte>3)secouer(touche[0],touche[1],fc*perte)}else if(fc>1.5)usure?.frotter?.(dt*fc*.12);const f=Math.max(0,1-perte*perte*dt*(3+fc*1.1));v*=f;lat*=f;return true}}
  if(!cogne(A.x,A.z,cap))auto.rotation.y=cap;
  if(touche&&fc>1.2)usure?.cogner(touche[0],touche[1],Math.min(1,fc/13));if(touche&&fc>2.8)secouer(touche[0],touche[1],fc);if(fc>2.5)choc=true;if(fc>1.2)dc=Math.max(dc,Math.min(1,fc/15));/* on rebondit pour vrai, pis on repart */v*=fc>2?(k.course?.()?-.12:-.32):0;lat=0;rot*=.3;glisse=false;return false}
 function degager(dt){/* gaz ou recul pesé, mais ça bouge pas : on trouve la place libre la plus proche */coince+=dt;if(coince<.8||!auto)return;const A=auto.position,c0=auto.rotation.y;
  if(coince<1.1||coince>1.3)for(let r=.45;r<4.2;r+=.15)for(let i=0;i<16;i++){const a=i/16*6.283+c0,x=A.x+Math.sin(a)*r,z=A.z+Math.cos(a)*r;for(const q of[0,.15,-.15,.35,-.35])if(dansTerrain(x,z)&&!cogne(x,z,c0+q)){A.x=x;A.z=z;auto.rotation.y=c0+q;coince=0;repere=null;v=0;return}}
  /* rien trouvé autour : on te remet sur la rue */if(coince>1.6)remettre()}
 /* « Me remettre sur la route » : le milieu de ta voie, dans le sens où tu regardais */
 let aideT=0;function remettre(){if(!auto||k.repare?.())return false;const A=auto.position,c0=auto.rotation.y;let bon=null;
  for(const e of[0,3,-3,7,-7,12,-12,18,-18,26,-26]){const q=k.surLaRoute?.(A.x+Math.sin(c0)*e,A.z+Math.cos(c0)*e,c0);if(q&&!cogne(q.x,q.z,q.cap)){bon=q;break}}
  if(!bon)for(let r=1;r<26&&!bon;r+=.7)for(let i=0;i<20&&!bon;i++){const a=i/20*6.283+c0,x=A.x+Math.sin(a)*r,z=A.z+Math.cos(a)*r;if(!dansTerrain(x,z))continue;for(let q=0;q<6;q++)if(!cogne(x,z,c0+q*Math.PI/6)){bon={x,z,cap:c0+q*Math.PI/6};break}}
  if(!bon)return false;v=0;redresser();A.x=bon.x;A.z=bon.z;auto.rotation.y=bon.cap;coince=0;repere=null;aideT=0;persos.dehors.g.position.set(A.x,0,A.z);persos.dehors.cap=bon.cap;aplat();dire('↩️ T’es remis sur la route',1800);return true}
 bRoute.onclick=()=>{bRoute.blur();remettre()};
 /* la neige sous le char : sa hauteur en avant, en arrière pis de chaque bord */
 let lev=0,tang=0,roul=0;
  function assiette(dt,roulis){const I=auto.userData.int;if(!I)return;const TT=k.tout?.(auto.position.x);if(TT){neige=0;TT.poser(auto,dim,dt,roulis,v);return}const A=auto.position,s=Math.sin(auto.rotation.y),c=Math.cos(auto.rotation.y),[w,l]=dim,F=(a,b)=>k.fond?.(A.x+a*w*.75*c+b*l*.7*s,A.z-a*w*.75*s+b*l*.7*c)||0,h=(a,b)=>Math.min(1.1,k.neige?.(A.x+a*w*.75*c+b*l*.7*s,A.z-a*w*.75*s+b*l*.7*c)||0),f1=F(1,1),f2=F(-1,1),f3=F(1,-1),f4=F(-1,-1),av=(h(-1,1)+h(1,1))/2,ar=(h(-1,-1)+h(1,-1))/2,g=(h(1,1)+h(1,-1))/2,d=(h(-1,1)+h(-1,-1))/2,m=(av+ar)/2;
  neige=Math.max(m,h(0,0))*flotte;const u=Math.min(1,dt*13);lev+=(m*.8+(f1+f2+f3+f4)/4-lev)*u;tang+=(-Math.atan2((av-ar)*.8+(f1+f2-f3-f4)/2,l*1.4)-tang)*u;roul+=(Math.atan2((g-d)*.8+(f1+f3-f2-f4)/2,w*1.5)+roulis-roul)*u;I.position.y=lev;I.rotation.x=tang+plonge;I.rotation.z=roul+(neige>.1?Math.sin(performance.now()*.021)*.006*Math.min(1,Math.abs(v)/3):0);ressort(dt,I);tordre(I,[f1+h(1,1)*.8,f2+h(-1,1)*.8,f3+h(1,-1)*.8,f4+h(-1,-1)*.8],w*.75,l*.7,dt)}
 /* chaque roue reste collée à son bout de terrain pendant que la caisse penche : i = avant gauche, avant droite, arrière gauche, arrière droite */

 const aplat=()=>{const I=auto?.userData.int;lev=tang=roul=neige=0;if(I){I.position.y=0;I.rotation.x=I.rotation.z=0;I.userData.articuler?.([0,0,0,0])}};
 const proche=p=>items.dehors.filter(g=>k.vehicule(g.userData.cle)).map(g=>[g,Math.hypot(g.position.x-p.x,g.position.z-p.z)]).filter(([g,d])=>d<taille(g)[1]+2.6).sort((a,b)=>a[1]-b[1])[0]?.[0]||null;
 const redresser=()=>{lat=rot=0;facil=null;glisse=false;};
 const penture=g=>g?.userData.int?.userData.pentures;
 function embarquer(g){const pe=penture(g);if(pe){/* la porte du chauffeur ouvre, pis se referme */pe.capot(0);pe.portes(0,1);pe.portes(1,0);setTimeout(()=>pe.portes(0,0),620)}auto=g;v=0;B_.debut(g.userData.cle);redresser();tt_=niveauTT(g.userData.cle);flotte=chenillable(g.userData.cle)&&reglages[g.userData.cle]?.ch?.08:FLOTTE[g.userData.cle]??(tt_===2?.35:tt_?.6:1);if(B_.mort())setTimeout(()=>{if(auto===g)dire('💥 Ce moteur-là est mort. Répare-le, pis tu repars.',5000)},400);dim=taille(g);boites=[];for(const o of items.dehors){if(o===g||o.userData.int?.userData.chien||o.userData.int?.userData.poule)continue;const b=boiteDe(o);if(b.max.y>.3&&b.min.y<1.2){if(k.vehicule(o.userData.cle))b.char=o;else b.item=o;if(!o.userData.revole)boites.push(b)}}
  const P=persos.dehors;P.g.position.set(g.position.x,0,g.position.z);P.cap=g.rotation.y;zmAvant=k.zoom();k.zoom(1.9);k.vueAuto();k.touches.a=k.touches.r=k.touches.g=k.touches.d=k.touches.frein=0;dire(k.auDoigt?.()?'Pouce gauche : le volant. Pouce droit : gaz, pis monte-le pour ajouter le frein à bras':'▲ gaz · ▼ frein · ◀ ▶ tourner · Espace + une flèche : drift · E : débarquer',5000)}
 function debarquer(){if(!auto||k.repare?.())return;const g=auto,P=persos.dehors,[w,l]=dim,c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);
  let place=null;auto=null;/* à pied asteure : les règles du terrain changent */const L=[];for(const m of[.55,.95,1.6])for(const e of[1,-1])for(const b of[0,-.8,.8,-1.6])L.push([e*(w+m),b]);L.push([0,-l-.7],[0,l+.7]);for(let r=l+1.4;r<11;r+=1)for(let q=0;q<12;q++)L.push([Math.sin(q*.5236)*r,Math.cos(q*.5236)*r]);for(const [a,b] of L){const x=g.position.x+a*c+b*s,z=g.position.z-a*s+b*c;
   if(dansTerrain(x,z)&&!(Math.abs(x+2.2)<2.6&&Math.abs(z+6.2)<1.6)&&!boites.some(q=>x>q.min.x&&x<q.max.x&&z>q.min.z&&z<q.max.z)){place=[x,z];break}}
  if(place){P.g.position.set(place[0],0,place[1]);P.cap=Math.atan2(place[0]-g.position.x,place[1]-g.position.z)}g.userData.int?.userData.lumieres?.(0,false,false);{const pe=penture(g);if(pe){pe.portes(1,0);setTimeout(()=>{if(auto!==g)pe.portes(0,0)},1100)}}feux=false;eclat=0;auto=g;redresser();aplat();auto=null;v=0;P.g.visible=true;P.monte=null;P.g.position.y=0;P.g.rotation.x=P.g.rotation.z=0;k.zoom(zmAvant);sauver();if(marche()&&mode()==='dehors')k.refaireObstacles()}
 /* on marche jusqu’à la porte du chauffeur, pis on embarque ; si le chemin est bouché, on embarque quand même */
 function monter(g){if(k.tropBu?.()){k.dire('🍺 T’as pris un verre : ton char reste ici. Le 📱 te trouve un lift',4500);return}const [w]=taille(g),c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),p=persos.dehors.g.position;let m=null;for(const a of[w+.5,-w-.5]){const x=g.position.x+a*c,z=g.position.z-a*s;if(!dansTerrain(x,z))continue;const d=Math.hypot(x-p.x,z-p.z);if(!m||d<m[2]-.8)m=[x,z,d]}
  const entrer=()=>{if(vers!==g)return;vers=null;if(auto||!items.dehors.includes(g))return;persos.dehors.cap=Math.atan2(g.position.x-p.x,g.position.z-p.z);k.clac?.();embarquer(g)};vers=g;
  if(!m||m[2]<.9||!k.marcherVers?.(m[0],m[1],entrer))entrer();else setTimeout(()=>{if(vers===g)entrer()},1300)}
 bDeb.textContent='🚪';bDeb.title='Débarquer (E)';bDeb.setAttribute('aria-label','Débarquer');bDeb.classList.add('bdeb');bDeb.onclick=()=>{if(auto&&!k.repare?.()){debarquer();k.clac?.()}};
 bAuto.onclick=()=>{if(auto){if(k.repare?.())return;if(B_.mort()&&Math.abs(v)<.9){v=0;k.reparer?.();return}debarquer();k.clac?.()}else{const g=proche(persos.dehors.g.position);if(g)monter(g)}};
 bCoul.onclick=()=>{const g=choisi();if(g)k.ouvrirGarage(g.userData.cle)};
 return{remettre,pris:()=>{const q=pris(auto.position.x,auto.position.z,auto.rotation.y);return q+" "+coince.toFixed(2)+" "+neige.toFixed(2)+" "+aideT.toFixed(1)},monter:g=>{if(!auto)monter(g)},surPoint(x,z){if(auto)return null;for(const g of items.dehors){if(!k.vehicule(g.userData.cle))continue;const[w,l]=taille(g),c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),dx=x-g.position.x,dz=z-g.position.z;if(Math.abs(dx*c-dz*s)<w+.35&&Math.abs(dx*s+dz*c)<l+.35)return g}return null},neige:()=>neige,/* un autre char te frotte */tasse(dx,dz,f){if(!auto)return;const A=auto.position;if(!cogne(A.x+dx,A.z+dz,auto.rotation.y)){A.x+=dx;A.z+=dz;persos.dehors.g.position.set(A.x,0,A.z)}v*=f;if(facil)facil.th=auto.rotation.y-facil.s*facil.b},prendre:g=>{if(auto&&auto!==g)debarquer();if(auto!==g)embarquer(g)},actif:()=>!!auto,quel:()=>auto?auto.userData.cle:null,objet:()=>auto,pot:()=>auto&&reglages[auto.userData.cle]?.x||0,vitesse:()=>v,phares(){if(auto)feux=!feux;return!!auto},flasher(){if(auto)eclat=.32;return!!auto},pharesOn:()=>feux,boite(d){if(!auto||!k.char?.(auto.userData.cle)||!reglages[auto.userData.cle]?.bt||k.auDoigt?.())return false;B_.passer(d);return true},get moteur(){return B_},dim:()=>dim,surPlace:()=>place_,tableau(){if(!auto)return null;return{kmh:Math.hypot(v,lat)*6.2,rapport:v<-.1?0:B_.cvt?'D':B_.rapport,tours:B_.tours,manuelle:B_.manuelle,passe:B_.passe,gaz:gazDit,frein:freinDit,main:mainDit,feux,nitro:k.pieces?.(auto.userData.cle)?.n?nit:null,nitOn,chaud:B_.chaud,mort:B_.mort()}},son(){if(!auto)return null;const c=auto.userData.cle,att=k.attendre?.(),g=att?(k.touches.a?1:k.manette?.etat?.actif?k.manette.etat.gaz:k.volant?.etat?.actif?k.volant.etat.gaz:0):gazDit,fl=Math.hypot(v,lat);return{char:c,pot:reglages[c]?.x||0,turbo:!!k.pieces?.(c)?.t,mort:B_.mort(),part:partSon(B_.tours),/* à vitesse stable, le moteur force pas : il ronronne */gaz:att||place_?g:g*(.40+.60*B_.pousse),passe:B_.passe>0,coupe:B_.coupe,vit:v,glisse:place_?.55+.35*brule_:elan_>.1?.75:glisse?Math.min(1,Math.abs(Math.atan2(lat,Math.max(.5,Math.abs(v))))*1.5+(mainDit?.35:0))*Math.min(1,fl/5):mainDit&&fl>3?.7:0,sous:Math.max(sous,freinDit>.85&&fl>9?.35:0),surface:k.herbe?.(auto.position.x,auto.position.z)?'herbe':neige>.06?'neige':k.glace?.(auto.position.x)?'glace':k.sol_?.(auto.position.x)||'asphalte',vit2:place_||elan_>.1?7:fl}},effort:()=>({gaz:gazDit,frein:freinDit,sous,rot,v,glisse,lat}),debarquer,poser(x,z,cap){if(!auto)return;v=0;lat=rot=0;facil=null;glisse=false;auto.position.set(x,0,z);auto.rotation.y=cap;persos.dehors.g.position.set(x,0,z);persos.dehors.cap=cap},coupRecu(){const f=dc;dc=0;return f},corps(){if(!auto)return null;const c=auto.rotation.y,s=Math.sin(c),q=Math.cos(c);return{cle:'moi',actif:glisse,beta:Math.atan2(lat,Math.max(.5,Math.abs(v))),x:auto.position.x,z:auto.position.z,y:auto.position.y,cap:c,vx:s*v+q*lat,vz:q*v-s*lat,vit:Math.hypot(v,lat),long:dim[1],obj:auto,lev,dir:volant,recule:v<-.3,herbe:k.herbe?.(auto.position.x,auto.position.z)||0}},derive:()=>{if(!auto)return null;const c=auto.rotation.y,s=Math.sin(c),q=Math.cos(c),e={actif:glisse,beta:Math.atan2(lat,Math.max(.5,Math.abs(v))),vit:Math.hypot(v,lat),x:auto.position.x,z:auto.position.z,cap:c,vx:s*v+q*lat,vz:q*v-s*lat,demi:dim,choc,neige,herbe:k.herbe?.(auto.position.x,auto.position.z)||0,recule:v<0,brule:place_?.35+.65*brule_:0,elan:elan_>0&&v>.2?Math.min(1,.35+.65*elan_/Math.max(.1,elan0)):0,axe:traction(auto.userData.cle)};choc=false;return e},
  /* le winch : on tire le char, peu importe la bouette */tirer(dx,dz,cap,dt){if(!auto)return;const A=auto.position;A.x+=dx;A.z+=dz;let e=cap-auto.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));auto.rotation.y+=e*Math.min(1,dt*.7);persos.dehors.g.position.set(A.x,0,A.z);persos.dehors.cap=auto.rotation.y},
  placer(x,z,cap){if(!auto)return;v=0;redresser();auto.position.set(x,0,z);auto.rotation.y=cap;persos.dehors.g.position.set(x,0,z)},
  /* avance le véhicule ; vrai s’il roule */
  conduire(dt){if(!auto)return false;if(k.repare?.()){v=lat=rot=0;glisse=false;facil=null;gazDit=freinDit=0;mainDit=place_=force_=false;elan_=brule_=0;return false}const mort_=B_.mort(),vol=!!k.volant?.etat?.actif,man=!vol&&!!k.manette?.etat?.actif,ana=vol||man,V_=vol?k.volant.etat:man?k.manette.etat:null,att=!!k.attendre?.(),q_=att?{g:k.touches.g,d:k.touches.d}:k.touches,t=ana?{a:q_.a||!att&&V_.gaz>.02,r:q_.r||!att&&V_.frein>.02,g:q_.g,d:q_.d,frein:!att&&(q_.frein||V_.main)}:{a:q_.a,r:q_.r,g:q_.g,d:q_.d,frein:q_.frein},G0=ana&&!q_.a?V_.gaz:1,GAZ=mort_?0:G0,FR=ana&&!q_.r?V_.frein:1,dir=q_.g||q_.d||!ana?(t.g?1:0)-(t.d?1:0):V_.dir,C_=k.course?.()||null,T_=C_?NEUTRE:temper(auto.userData.cle),P=persos.dehors,pf=k.pieces?.(auto.userData.cle)||{},R_=reglages[auto.userData.cle]||{},drift_=k.char?.(auto.userData.cle),rp=drift_?[1,.9,1.12][R_.rp||0]:1,leger=drift_?1+.08*(R_.po||0):1,force=[1,1.25,1.55][R_.m||0]*(1+.1*(pf.t||0))*(drift_?1+.09*(R_.pu||0):1)*(C_?C_.p*extra(pf):T_.a),Dy=C_?null:fichePhys(auto.userData.cle,T_,R_,pf,!!drift_),zo_=Dy&&k.vite?k.vite(auto.position.x):1,max0=Dy&&zo_>=2?Math.min(zo_>2.5?52:99,Dy.V*(nitOn?1.12:1)*zo_/2.87)*(k.gaz?.()??1):vmax(R_,pf,drift_)*(C_?C_.vm*(1+(C_.p-1)*.55):T_.v),sd=Math.abs(dir)>.25?Math.sign(dir):0,herbe=k.herbe?.(auto.position.x,auto.position.z)||0,max=herbe?max0*(C_?.55:.42):neige>.06?Math.max(2.6,max0*(1-1.35*Math.min(.62,neige))):max0;
   /* le moteur mort : les gaz répondent plus, pis on peut pas reculer non plus */if(mort_){t.a=0;if(v<=.3)t.r=0}
   /* la boîte : en manuelle, c’est toi qui passes ; au doigt, toujours automatique */
   const manu=!!drift_&&!!R_.bt&&!k.auDoigt?.(),ref=Dy?Dy.V:POINTE*mods(R_,pf,drift_),beta0=glisse?Math.abs(Math.atan2(lat,Math.max(.5,Math.abs(v)))):0;
   /* gaz + frein, arrêté : les roues motrices patinent pis boucanent ; un 4 roues motrices, lui, force mais ça lève pas.
      Tu lâches le frein : ça part en patinant, avec les deux traces derrière */{const axe_=traction(auto.userData.cle),veut_=!!(t.a&&(t.frein||t.r)&&GAZ>.3&&Math.abs(v)<1&&!glisse&&!att);force_=veut_&&axe_==='4';const av_=place_;place_=veut_&&axe_!=='4';
    if(place_){brule_=Math.min(1,brule_+dt/1.5);elan_=0}else{if(av_&&t.a&&!t.r&&!t.frein&&brule_>.18){elan0=elan_=.75+1.15*brule_}else if(!t.a||t.r)elan_=0;brule_=Math.max(0,brule_-dt*(elan_>0?.45:1.6));elan_=Math.max(0,elan_-dt)}
    const sp=place_?6+16*brule_:elan_>0?Math.max(0,(7+14*elan_/Math.max(.1,elan0))-v*.5):0;if(sp>0)auto.userData.int?.userData.patiner?.(sp*dt,axe_==='av');
    /* en propulsion, tu tournes les roues pis le derrière fait le tour */if(place_&&axe_==='ar'&&Math.abs(dir)>.1&&brule_>.3){const w=dir*(.55+.75*brule_)*dt,c0=auto.rotation.y,c1=c0+w,b=dim[1]*.62,nx=auto.position.x+b*(Math.sin(c0)-Math.sin(c1)),nz=auto.position.z+b*(Math.cos(c0)-Math.cos(c1));if(!cogne(nx,nz,c1)&&!k.pousser?.(nx,nz)){auto.position.x=nx;auto.position.z=nz;auto.rotation.y=c1;volant+=(-dir*.8-volant)*Math.min(1,dt*6)}}}
   const gAtt=att?(k.touches.a?1:ana?V_.gaz:0):t.a?GAZ:0;B_.maj(dt,{v,ref,max,gaz:gAtt,frein:t.r&&v>.5?FR:0,man:manu,sport:!!C_,gl:beta0,surPlace:place_||elan_>.12,attend:att,variateur:/^moto/.test(auto.userData.cle)});
   /* ce qui revole : le bonhomme de neige, les bacs, les boîtes à malle */if(Math.hypot(v,lat)>1.8&&k.briser){const q=k.briser(auto,dim,v,lat,dt,boites);if(q){v*=q;lat*=q}}
   /* des enfants proches : rien à faire, le char arrête */if(k.freinAuto){const S=Math.sin(auto.rotation.y),C=Math.cos(auto.rotation.y),f=Math.hypot(v,lat);if(f>.02||t.a||t.r){const sg=f>.02?Math.sign(v)||1:t.r&&!t.a?-1:1,m=k.freinAuto(auto.position.x,auto.position.z,f>.02?S*v+C*lat:S*sg,f>.02?C*v-S*lat:C*sg,dim[1]);if(m<98){if(f>m){const q=m<.05?0:m/f;v*=q;lat*=q}if(m<.6){if(sg>0)t.a=0;else t.r=0;if(m<.05){v=0;lat=0;rot=0;glisse=false;facil=null}}}}}
   const couple=manu&&v>=0?B_.couple(v,ref):1;if(manu&&v>0)v=Math.max(0,v-B_.retient(v,ref)*dt);if(place_||force_)v=0;
   mainDit=!!t.frein;sous*=1-Math.min(1,dt*2);eclat=Math.max(0,eclat-dt);auto.userData.int?.userData.lumieres?.(feux?1:0,eclat>0,!!(t.r&&v>.2||t.frein));
   const usure=auto.userData.int?.userData.usure;usure?.salir(Math.abs(v)*dt*(k.sale?.(auto.position.x)??.0007));
   /* le turbo prend le temps de souffler ; le nitro pousse fort, pis il se remplit tranquillement */const nitV=!!(!C_&&Dy?.nitro&&t.a&&(k.touches.nitro||V_?.nitro)&&nit>.02&&!att&&v>1);nitOn=nitV&&(nitOn||nit>.12);nit=Math.max(0,Math.min(1,nit+(nitOn?-dt/(2.4+.9*(Dy?.nitro||0)):dt/26)));souffle_+=((t.a?GAZ:0)-souffle_)*Math.min(1,dt/(t.a&&Dy?Dy.tau:.35));const sup_=(Dy?1-Dy.lag*(1-souffle_):1)*(nitOn?1.30+.17*Dy.nitro:1);if(nitOn&&Dy)k.nitro?.(auto,dim,dt);
   gazDit=t.a?GAZ:0;freinDit=t.r&&v>.5?FR:0;if(place_||force_);else if(t.a&&!(t.r&&(ana||!C_))&&!(C_?.aide&&v>C_.aide))v=v>max*GAZ&&GAZ<1?v-1.2*dt:Math.min(max,v+(v<0?11:Dy?Math.max(-2,(manu?Math.min(Dy.a0*Math.min(1.25,sup_),Dy.P*sup_*B_.tire(v,ref))-Dy.D*v*v:tirer_(Dy,v,1,sup_)*(B_.passe>0?.6:1))):4.5*force*force*couple*leger/rp)*(Dy&&v>=0?1:GAZ)*(Dy&&v>=0?GAZ:1)*dt*(elan_>0?.62+.5*(1-elan_/Math.max(.1,elan0)):1));else if(t.r||C_?.aide&&v>C_.aide)v=Math.max(t.r?-3:0,v-(v>0?(C_?15.5+1.8*(R_.fr||0)+1.2*(pf.f||0)+.12*v:/* en balade, ça mord : plus tu vas vite, plus ça freine */(Dy?Dy.fr/T_.b:19+1.6*(R_.fr||0))+.42*v)*(C_?Math.min(1.1,C_.av):T_.b):3)*(t.r?FR:.85)*dt);else v-=Math.sign(v)*Math.min(Math.abs(v),(Dy?2.3+Dy.D*v*v:2.5)*dt);
   /* trop de moteur pour les pneus : ça patine en partant, avec les traces */if(Dy&&t.a&&!t.r&&GAZ>.9&&v>=0&&v<4.5&&Dy.veut>Dy.a0*1.12&&elan_<=0&&!place_&&!force_&&neige<.06&&!att){elan0=.5;elan_=.16}
   {const g=dt>0?(v-(conduire_.v??v))/dt:0;conduire_.v=v;axs+=(THREE.MathUtils.clamp(g,-26,14)-axs)*Math.min(1,dt*9);/* le nez plonge au frein, lève au gaz */plonge+=(THREE.MathUtils.clamp(-axs*.0021,-.022,.046)*Math.min(1.5,T_.r)-plonge)*Math.min(1,dt*8)}
   /* l’off-road : la pente, la bouette, le ruisseau */const TT=k.tout?.(auto.position.x);const HR=Dy&&!TT&&k.terre?k.terre(auto.position.x,auto.position.z,auto.rotation.y,auto.userData.cle,v,{a:t.a&&!place_?GAZ:0,r:!!t.r},dt,dim[1]):null;if(HR)v=HR.v;solR_=HR?HR.adh:1;if(TT)v=TT.effet(v,{a:t.a?GAZ:0,r:!!t.r,cap:auto.rotation.y,x:auto.position.x,z:auto.position.z,cle:auto.userData.cle,l:dim[1],w:dim[0]},dt);if(place_||force_)v=0;if(v>max)v=Math.max(max,v-(herbe?9:neige>.06?5+neige*16:6)*dt);if(C_?.lim&&v>C_.lim)v=Math.max(C_.lim,v-16*dt);if(v<-2&&neige>.06)v=Math.min(-1.6,v+4*neige*dt);
   aideT=Math.max(0,aideT-dt);if(!att&&!mort_&&!place_&&!force_&&(coince>.35||(t.a||t.r)&&Math.abs(v)<.5&&neige>.2))aideT=6;if(aideT>0&&t.frein&&!t.a&&Math.abs(v)<.8&&!att){if(remettre())return true}
   if((t.a||t.r)&&!place_&&!force_&&!k.tout?.(auto.position.x)?.pris&&!k.attendre?.()){const A=auto.position;if(!repere||Math.hypot(A.x-repere[0],A.z-repere[1])>.45){repere=[A.x,A.z];coince=0}else degager(dt)}else{repere=null;coince=0}
   /* le drift : frein à main en roulant, l’arrière décroche ; les gaz le gardent en glisse, le contre-volant le replace */
   if(t.frein&&!(k.facile?.()&&!vol&&sd)){if(v>3.2&&!glisse&&!(k.facile?.()&&!vol)){glisse=true;rot=0}else if(!glisse)v-=Math.sign(v)*Math.min(Math.abs(v),7*dt)}
   /* drift facile : tu tiens la flèche du bord où tu veux aller, le char contre-braque pis se tient tout seul */
   if(k.facile?.()&&!vol){const V=Math.hypot(v,lat),glace=k.glace?.(auto.position.x);tenue=sd?tenue+dt:0;
    if(!facil&&V>(t.frein?2.6:5.2)&&(t.frein&&sd||glace&&t.a&&tenue>.22)){facil={s:sd,b:Math.max(0,-Math.atan2(lat,Math.max(.5,v))*sd)};glisse=true}
    if(facil){const f=facil,avec=sd===f.s,contre=sd===-f.s,cible=(avec?(t.frein?.92:.68)*(.55+.45*Math.abs(dir)):contre?0:0)*(R_.br&&drift_?1.12:1)*(C_?1.18-.18*Math.min(1.1,C_.ar)/1:1);f.b+=(cible-f.b)*Math.min(1,dt*(avec?(t.frein?4.6:3.1):contre?4.6:t.a?1.5:2.4));
     if(contre&&f.b<.14){f.s=-f.s;f.b=.02}
     const om=f.s*(avec?.34+1.12*Math.min(1,f.b/.62):contre?.05:.10+.75*f.b)*Math.min(1,V/5.5)*(V>10.5?10.5/V:1),beta=-f.s*f.b,cible_v=(t.frein?.62:t.a?.9:0)*max;
     let V2=V;if(V>cible_v)V2=Math.max(cible_v,V-(t.a&&!t.frein?1.6:t.r?17:3.4)*dt);else V2=Math.min(cible_v,V+4.2*force*dt);if(neige>.1)V2*=Math.max(0,1-dt*neige*3.2);
     const theta=(f.th??auto.rotation.y+Math.atan2(lat,Math.max(.5,v)))+om*dt;f.th=theta;const cap2=theta+f.s*f.b;v=V2*Math.cos(beta);lat=V2*Math.sin(beta);volant+=((contre?-f.s:-f.s*f.b*.9)-volant)*Math.min(1,dt*7);rot=om;
     const x=auto.position.x+Math.sin(theta)*V2*dt,z=auto.position.z+Math.cos(theta)*V2*dt;bosseA-=dt;tasser(x,z,cap2,x-auto.position.x,z-auto.position.z,dt);const bord=k.pousser?.(x,z);
     if(bord){auto.position.x=bord[0];auto.position.z=bord[1];auto.rotation.y=cap2;const q=Math.max(0,1-dt*2.6);v*=q;lat*=q;usure?.frotter(dt*V*.2)}else if(!avancer(x,z,cap2,dt,usure))facil=null;
     if(facil){glisse=f.b>.1;if(f.b<.05&&!avec||V2<1.6){facil=null;glisse=false;lat=0;rot=om}}
     auto.userData.int?.userData.rouler?.(v*dt,-f.s*f.b*1.1);assiette(dt,THREE.MathUtils.clamp(lat*.011,-.07,.07));P.g.position.set(auto.position.x,0,auto.position.z);P.cap=auto.rotation.y;return true}}else facil=null;
   if(glisse){volant+=(dir-volant)*Math.min(1,dt*(vol?22:man?14:7));const beta=Math.atan2(lat,Math.max(.5,v)),veut=volant*(t.frein?2.7:2.15)*(drift_&&R_.br?1.14:1)*Math.min(1,Math.max(0,v)/4.5)+beta*(t.a?1.15:2.2)+volant*.22*(pf.s||0);
    rot+=(veut-rot)*Math.min(1,dt*(t.frein?6.5:4.5));if(Math.abs(beta)>1.05&&rot*beta<0)rot*=Math.max(0,1-dt*9);
    const dh=rot*dt,c=Math.cos(dh),s=Math.sin(dh),v0=v;v=v0*c+lat*s;lat=lat*c-v0*s;if(t.frein)v-=Math.sign(v)*Math.min(Math.abs(v),1.9*dt);
    const tient=t.frein?.5:(C_?.45+.55*C_.ar:1)*(t.a&&Math.abs(beta)>.12?.95:2.7)*(1+.16*(pf.c||0))*(drift_?[1,1.18,.82][R_.pn||0]*[1.12,1,.86][R_.df||0]/Math.sqrt(leger):1),perdu=lat*(1-Math.exp(-tient*dt));lat-=perdu;if(t.a)v=Math.min(max,v+Math.abs(perdu)*.55);
    const cap=auto.rotation.y+dh,S=Math.sin(cap),C=Math.cos(cap),x=auto.position.x+(S*v+C*lat)*dt,z=auto.position.z+(C*v-S*lat)*dt,bord=k.pousser?.(x,z);bosseA-=dt;tasser(x,z,cap,x-auto.position.x,z-auto.position.z,dt);
    if(bord){usure?.frotter(dt*Math.hypot(v,lat)*.25);auto.position.x=bord[0];auto.position.z=bord[1];auto.rotation.y=cap;const f=Math.max(0,1-dt*3.2);v*=f;lat*=f}else avancer(x,z,cap,dt,usure);
    auto.userData.int?.userData.rouler?.(v*dt,volant*.6-THREE.MathUtils.clamp(beta,-1,1)*-1);
    assiette(dt,THREE.MathUtils.clamp(lat*.011,-.07,.07));if(neige>.1){const f=Math.max(0,1-dt*neige*3.4);v*=f;lat*=f}
    if(!t.frein&&Math.abs(lat)<.35||Math.hypot(v,lat)<1.2){const r0=rot,l0=lat;redresser();if(Dy&&v>3){rot=r0;lat=l0}}
    P.g.position.set(auto.position.x,0,auto.position.z);P.cap=auto.rotation.y;return Math.hypot(v,lat)>.05}
   /* ---------- la conduite normale ---------- */
   {const L_=dim[1]*1.02,vite=Math.abs(v),
     /* le volant : aux flèches il tourne en douceur pis revient tout seul ; moins de braquage quand ça roule vite */
     vise=vol?dir:dir,cran=vol?22:man?13:dir&&Math.sign(dir)===Math.sign(volant||dir)?5.2:9;volant+=(vise-volant)*Math.min(1,dt*cran);if(!dir&&Math.abs(volant)<.004)volant=0;
     const braque=volant*(.74-.44*Math.min(1,vite/14)),limite=(neige>.05?7:herbe?6.5:C_?14.6*C_.av*collant(pf)*(1+(R_.ap||0)*.035*Math.min(1.3,vite/18)):10.5)*T_.d/Math.max(1.2,vite);if(Dy){/* en balade : les vrais pneus */const adh=(neige>.05?.52:herbe?.6:k.adherence?.(auto.position.x)??1)*solR_,g_=t.a?GAZ:t.r&&v>.5?FR*.8:0,q=virer({v,lat,rot,volant,L:L_,G:Dy.G*adh*(1+Dy.appui*v*v*.12),ax:axs,fx:Math.min(1,g_*(t.a?Math.min(Dy.a0,Dy.P/Math.max(1,vite))/(Dy.G*adh*.62):.7)),direct:vol,aide:k.facile?.()||k.auDoigt?.()?1:.5},Dy,dt);lat=q.lat;rot=q.rot;v-=Math.sign(v)*Math.min(vite,q.perte*.55);sous+=(Math.max(q.sous*.8,q.sur)*(vite>6?1:0)-sous)*Math.min(1,dt*9);
     /* trop de gaz en propulsion, sans l’aide : le derrière décroche pour vrai */if(!k.facile?.()&&q.derive>.36&&t.a&&v>5&&Dy.trac==='ar'){glisse=true}
     if(elan_>0&&v>.6&&Dy.trac==='ar'&&place_)rot+=Math.sin(elan_*9)*.20*(elan_/Math.max(.1,elan0));
     const dh=(rot+SEC.vr)*dt,cap0=auto.rotation.y,cap=cap0+dh,ar=dim[1]*.5,x=auto.position.x+ar*(Math.sin(cap)-Math.sin(cap0))+(Math.sin(cap)*v+Math.cos(cap)*lat)*dt,z=auto.position.z+ar*(Math.cos(cap)-Math.cos(cap0))+(Math.cos(cap)*v-Math.sin(cap)*lat)*dt;
     bosseA-=dt;tasser(x,z,cap,x-auto.position.x,z-auto.position.z,dt);avancer(x,z,cap,dt,usure);auto.userData.int?.userData.rouler?.(v*dt,volant*(1-.45*Math.min(1,vite/22)));
     /* la caisse se penche avec un ressort pis un amortisseur : elle prend une seconde à se placer, comme pour vrai */const but=THREE.MathUtils.clamp(rot*v*.0040*T_.r*Dy.roulis,-.052*T_.r,.052*T_.r);vpenche+=((but-penche)*95-vpenche*13)*Math.min(.033,dt);penche+=vpenche*Math.min(.033,dt);
     assiette(dt,penche);P.g.position.set(auto.position.x,0,auto.position.z);P.cap=auto.rotation.y;return Math.abs(v)>.05}
     let veut=v/L_*Math.tan(braque)*.92;/* aux flèches pis à la manette, on braque pas plus que ce que les pneus prennent */if(!vol&&C_&&vite>4)veut=THREE.MathUtils.clamp(veut,-limite*(man?1.3:1.17),limite*(man?1.3:1.17));const dep_=vite>5?Math.max(0,Math.min(1,(Math.abs(veut)-limite)/limite*1.1)):0;sous+=(dep_-sous)*Math.min(1,dt*9);if(C_&&dep_>.05)v-=Math.sign(v)*dep_*2.1*dt;veut=THREE.MathUtils.clamp(veut,-limite,limite);
     /* simulation : trop de gaz avec des pneus arrière finis, pis le derrière part */if(C_&&!k.facile?.()&&t.a&&GAZ>.75&&vite>7&&Math.abs(veut)*vite>13.6*C_.ar*(1.06-.05*(force-1))&&!herbe){glisse=true;rot=veut}
     
     if(elan_>0&&v>.6&&traction(auto.userData.cle)==='ar')veut+=Math.sin(elan_*9)*.20*(elan_/Math.max(.1,elan0));rot+=(veut-rot)*Math.min(1,dt*11);const dh=(rot+(C_?0:SEC.vr))*dt,cap0=auto.rotation.y,cap=cap0+dh,ar=dim[1]*.5,
     /* ça pivote autour des roues d’en arrière, comme un vrai char */
     x=auto.position.x+ar*(Math.sin(cap)-Math.sin(cap0))+Math.sin(cap)*v*dt,z=auto.position.z+ar*(Math.cos(cap)-Math.cos(cap0))+Math.cos(cap)*v*dt;
     bosseA-=dt;tasser(x,z,cap,x-auto.position.x,z-auto.position.z,dt);avancer(x,z,cap,dt,usure);
     auto.userData.int?.userData.rouler?.(v*dt,volant);
     /* la caisse penche un peu dans les courbes, pis monte sur la neige */
     assiette(dt,THREE.MathUtils.clamp(rot*v*.0042*T_.r,-.045*T_.r,.045*T_.r));
     P.g.position.set(auto.position.x,0,auto.position.z);P.cap=auto.rotation.y;return Math.abs(v)>.05}},
  maj(){{const h=!(auto&&k.auDoigt?.()&&k.pieces?.(auto.userData.cle)?.n);if(bNit.hidden!==h){bNit.hidden=h;if(h)k.touches.nitro=0}}{const n=performance.now();if(auto&&Math.abs(v)>1.2)rouleA=n;document.body.classList.toggle('roule',!!auto&&n-rouleA<900)}if(auto&&(!marche()||mode()!=='dehors'||!items.dehors.includes(auto)))debarquer();
   {const h=!(auto&&aideT>0)||!!k.repare?.();if(bRoute.hidden!==h){bRoute.hidden=h;bRoute.textContent=doigt?'↩️ Me remettre sur la route':'↩️ Me remettre sur la route (Espace)'}}
   if(auto){const rp=k.repare?.(),mo=B_.mort()&&Math.abs(v)<.9;{const P=persos.dehors,q=rp?null:siegeDe(auto.userData.cle);P.g.visible=!!rp||!!q;P.monte=q;if(q){const c=auto.rotation.y;/* il penche avec son char */const I=auto.userData.int,z_=siege_.set(q[3]||0,q[0]-.84,q[1]);if(I)z_.applyEuler(I.rotation);P.g.position.set(auto.position.x+Math.cos(c)*z_.x+Math.sin(c)*z_.z,auto.position.y+(I?.position.y||0)+z_.y,auto.position.z-Math.sin(c)*z_.x+Math.cos(c)*z_.z);P.g.rotation.order='YXZ';P.g.rotation.set(I?.rotation.x||0,c,I?.rotation.z||0)}}bAuto.hidden=false;bDeb.hidden=!mo||!!rp;const t=rp?k.motRep?.()||'…':mo?(doigt?'🔧 Réparer le moteur':'🔧 Réparer le moteur (E)'):'🚪';if(bAuto.textContent!==t){bAuto.textContent=t;const c=t==='🚪';bAuto.classList.toggle('bdeb',c);bAuto.title=c?'Débarquer (E)':'';if(c)bAuto.setAttribute('aria-label','Débarquer');else bAuto.removeAttribute('aria-label')}}
   else{bDeb.hidden=true;const g=marche()&&mode()==='dehors'?proche(persos.dehors.g.position):null;bAuto.hidden=!g;bAuto.classList.remove('bdeb');bAuto.removeAttribute('aria-label');bAuto.title='';if(g)bAuto.textContent=doigt?'🚗 Embarquer':'🚗 Embarquer (E)'}
   const s=choisi();bCoul.hidden=!(s&&!marche()&&k.vehicule(s.userData.cle)&&!k.garageOuvert());if(!bCoul.hidden)bCoul.textContent='🔧 Modifier'}};
}
