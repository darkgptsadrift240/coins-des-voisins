/* Les vrais véhicules du village : autos, camions de compagnie, police, ambulance, autobus, vidanges, pompiers…
   Modèles libres (voir CREDITS.txt), une seule image par véhicule : six ou sept dessins, pas plus. Chargés seulement quand on en a besoin. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const pris=new Map(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const PEINTURES=['#e9ebee','#aeb4bb','#2a2d33','#8e1b1f','#1f3f73','#365b46','#6d7379','#7a5a3a','#b8b19d','#14161a','#51657c','#a8461f'];
export const AUTOS=['hayon','quatre','vus','rouge','blanche','verte','familiale','berline','leve','pickup'];
/* les gyrophares : [couleur, x, y, z, temps] ; le miroir se fait tout seul quand x > 0 */
const R='#ff2418',B='#2f6bff',J='#ffae1c',W='#fff6e0';
export const FEUX={pompier:[[R,.62,3.12,3.3,0],[W,.25,3.12,3.3,.5],[R,1.0,2.55,-4.45,.25],[R,.75,1.35,4.55,.5]],echelle:[[R,.75,3.02,5.3,0],[W,.3,3.02,5.35,.5],[R,.95,1.35,6.5,.5],[R,1.1,2.3,-6.4,.25]],ambulance:[[R,.62,2.58,1.35,0],[W,.2,2.58,1.4,.5],[R,.9,2.35,-2.75,.25]],police:[[R,.55,1.60,.28,0],[B,.2,1.60,.28,.5]],service:[[J,.42,2.22,.75,0]],remorque:[[J,.45,2.72,2.55,0]],voirie:[[J,-.62,3.42,1.35,0]],vidanges:[[J,.5,2.72,3.9,0]],autobus:[[R,1.05,3.05,3.35,0],[R,1.05,3.0,-5.0,0]]};
let lueur=null;function rond(){if(lueur)return lueur;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.75)');g.addColorStop(.55,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return lueur=new THREE.CanvasTexture(c)}
export const halo=(coul,t)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:rond(),color:coul,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false}));s.scale.setScalar(t);return s};
function redresser(r){const P=[],v=V(),L=[];r.o.updateMatrixWorld(true);r.o.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position,I=[];for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).sub(r.c);I.push(v.x,v.y,v.z);P.push([v.x,v.z])}L.push([o,I])});
 const large=a=>{const c=Math.cos(a),s=Math.sin(a);let m=1e9,M_=-1e9;for(const[x,z]of P){const q=x*c+z*s;if(q<m)m=q;if(q>M_)M_=q}return M_-m};let b=0,l=large(0);for(let a=-.8;a<=.8;a+=.02){const q=large(a);if(q<l-1e-4){l=q;b=a}}for(let p=.01;p>.0005;p/=2)for(const d of[p,-p]){const q=large(b+d);if(q<l){l=q;b+=d}}
 r.large=l;if(Math.abs(b)<.02)return;/* on cuit la rotation dans la forme */const R_=new THREE.Matrix4().makeRotationY(b),T=new THREE.Matrix4().makeTranslation(r.c.x,r.c.y,r.c.z).multiply(R_).multiply(new THREE.Matrix4().makeTranslation(-r.c.x,-r.c.y,-r.c.z));for(const[o]of L){const inv=o.matrixWorld.clone().invert();o.geometry=enFlot(o.geometry).applyMatrix4(inv.multiply(T).multiply(o.matrixWorld))}
 const B=new THREE.Box3().setFromObject(r.o,true);B.getCenter(r.c)}
/* les attributs tassés (entiers, entrelacés) en vrais nombres, pour pouvoir les bouger */
export function enFlot(g){const q=new THREE.BufferGeometry(),G=['getX','getY','getZ','getW'];for(const n in g.attributes){const a=g.attributes[n],k=a.itemSize,f=new Float32Array(a.count*k);for(let i=0;i<a.count;i++)for(let c=0;c<k;c++)f[i*k+c]=a[G[c]](i);q.setAttribute(n,new THREE.BufferAttribute(f,k))}if(g.index)q.setIndex(new THREE.BufferAttribute(Uint32Array.from(g.index.array),1));return q}
export function charger(n){if(pris.has(n))return pris.get(n);const p=new GLTFLoader().loadAsync('m/v/'+n+'.glb').then(G=>{const s=G.scene;s.updateMatrixWorld(true);const M={nom:n,corps:new THREE.Group(),roues:[],tourne:[],peint:null},bt=new THREE.Box3();
  for(const o of [...s.children]){const b=new THREE.Box3().setFromObject(o,true);bt.union(b);if(/^roue/.test(o.name)){const c=b.getCenter(V());M.roues.push({o,c,r:(b.max.y-b.min.y)/2})}else if(/^(ski|guidon)/.test(o.name)){M.tourne.push({o,c:b.getCenter(V()),ski:/^ski/.test(o.name)})}else M.corps.add(o)}
  /* le modèle a les roues d’en avant tournées : on les remet droites, sinon elles dépassent des ailes */for(const r of M.roues)redresser(r);
  const t=bt.getSize(V());M.L=t.z;M.l=t.x;M.h=t.y;s.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.name==='peinture'){M.peint=m;m.roughness=.34;m.metalness=.12;m.roughnessMap=m.metalnessMap=null}if(m.name==='vitre'){m.depthWrite=true;o.renderOrder=1}else o.castShadow=true;o.receiveShadow=m.name!=='vitre'});
  /* les bords plats d’un camion, pour y poser le nom de la compagnie */if(/^cube|^panel/.test(n)){const v=V();let mx=0;M.corps.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i+=3){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.z<-.4&&v.z>-M.L/2+.5&&v.y>1.3&&v.y<M.h-.35)mx=Math.max(mx,Math.abs(v.x))}});M.flanc=mx}
  return M}).catch(e=>{pris.delete(n);throw e});pris.set(n,p);return p}
/* l’ombre douce en dessous : sans ça, un char a l’air de flotter */
let omb=null;export function matOmbre(){if(omb)return omb;const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.filter='blur(7px)';x.fillStyle='#000';x.beginPath();x.roundRect(13,14,38,100,8);x.fill();x.fill();const t=new THREE.CanvasTexture(c);omb=new THREE.MeshBasicMaterial({map:t,color:'#0a0e16',transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});omb.name='ombre';return omb}
export const geoOmbre=(L,l)=>new THREE.PlaneGeometry(l*1.62,L*1.26).rotateX(-Math.PI/2).translate(0,.025,0);
const affiches=new Map();
/* le nom de la compagnie, peint sur les deux bords */
function affiche([nom,sous,fond,encre]){const c0=nom+fond;if(affiches.has(c0))return affiches.get(c0);const c=document.createElement('canvas');c.width=512;c.height=224;const x=c.getContext('2d');x.clearRect(0,0,512,224);x.fillStyle=fond;x.beginPath();x.roundRect(6,150,500,20,10);x.fill();x.textAlign='center';x.textBaseline='middle';let p=78;do{x.font=`italic 900 ${p}px system-ui,sans-serif`;p-=2}while(x.measureText(nom).width>490);x.fillStyle=encre;x.fillText(nom,256,84);x.font='700 30px system-ui,sans-serif';x.fillText(sous,256,200,490);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});affiches.set(c0,m);return m}
export const COMPAGNIES=[['Plomberie Tremblée','Ça coule ? On arrive.','#1f63b5','#123c70'],['Déménagement Ti-Bras','On lève tout, sauf le coude','#d8752a','#5a2a0c'],['Boulangerie du Rang','Pain chaud à tous les matins','#b98a3a','#4a2f14'],['Électro Survolté','Maître électricien','#e0b21a','#23262b'],['Colis Pressés','Rendu avant ton café','#b3221c','#5c0f0c'],['Meubles Chez Gérard','Le divan, c’est nous','#2f7d4a','#143d22']];
/* un exemplaire : { g, tourner(distance), braquer(angle), feux(actif), phares(nuit), L, l, h } */
export async function vehicule(n,{coul=null,compagnie=null,ombre=true}={}){const M=await charger(n),g=new THREE.Group(),corps=M.corps.clone(),roues=[];g.name='vehicule-'+n;g.add(corps);
 for(const r of M.roues){const p=new THREE.Group(),q=new THREE.Group(),m=r.o.clone();p.position.copy(r.c);m.position.sub(r.c);q.add(m);p.add(q);g.add(p);roues.push({p,q,r:r.r,av:r.c.z>0})}
 {const o=new THREE.Mesh(M.gOmb||(M.gOmb=geoOmbre(M.L,M.l)),matOmbre());o.renderOrder=-1;g.add(o)}
 let pe=null;if(M.peint&&coul){pe=M.peint.clone();pe.color.set(coul);g.traverse(o=>{if(o.isMesh&&o.material===M.peint)o.material=pe})}
 if(!ombre)g.traverse(o=>{if(o.isMesh)o.castShadow=false});
 if(compagnie&&M.flanc){const m=affiche(compagnie),bas=n==='panel',w=bas?2.0:Math.min(3.4,M.L*.5),h=w*224/512;for(const s of[1,-1]){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(s*(M.flanc+.012),bas?1.28:M.h*.56,bas?-M.L*.2:-M.L*.18);o.rotation.y=s*Math.PI/2;o.renderOrder=2;g.add(o)}}
 const F=[];for(const[c,x,y,z,t]of FEUX[n]||[])for(const s of x>0?[1,-1]:[1]){const o=halo(c,n==='police'?.95:1.25);o.position.set(x*s,y,z);o.visible=false;g.add(o);F.push([o,(t+(s<0?.5:0))%1])}
 const P=[];for(const s of[1,-1]){const a=halo('#fff2cf',1.15);a.position.set(s*M.l*.34,M.h>2.4?1.0:.68,M.L/2+.04);const b=halo('#ff2a1c',.7);b.position.set(s*M.l*.36,M.h>2.4?1.05:.8,-M.L/2-.04);a.visible=b.visible=false;g.add(a,b);P.push([a,b])}
 let ang=0,gyro=false,T=Math.random(),frein=false,nuit=0;
 return{nom:n,g,L:M.L,l:M.l,h:M.h,roues,
  tourner(d){ang+=d;for(const r of roues)r.q.rotation.x=ang/r.r%6.2831853},braquer(a){for(const r of roues)if(r.av)r.p.rotation.y=a},
  feux(v){gyro=v;if(!v)for(const[o]of F)o.visible=false},gyro:()=>gyro,
  phares(n_,f=false){if(n_===nuit&&f===frein)return;nuit=n_;frein=f;for(const[a,b]of P){a.visible=n_>.25;b.visible=n_>.25||f;a.material.opacity=Math.min(1,n_);b.material.opacity=f?1:.55;b.scale.setScalar(f?1.05:.7)}},
  maj(dt){if(!gyro)return;T+=dt*(n==='autobus'?1.1:2.1);const u=T%1;for(const[o,t]of F){const w=(u-t+1)%1;o.visible=w<.42;o.material.opacity=w<.42?1-w*1.1:0}},
  ote(){g.removeFromParent();pe?.dispose();for(const[o]of F)o.material.dispose();for(const p of P)for(const o of p)o.material.dispose()}}}
