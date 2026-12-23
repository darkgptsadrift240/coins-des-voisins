/* Les vrais intérieurs de char, tirés des modèles d’origine (« Toyota AE86 Sprinter Trueno Zenki » de Martin Trafas, « 1985 Mazda RX-7 MK2 (FC) Coupe » de Res1n, CC BY 4.0), allégés, le volant à gauche.
   De proche : une version légère derrière la vitre. Assis dedans : la complète, avec le volant qui tourne pis le vrai cadran. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* v : la vitre du char d’origine ; r : centre du volant ; p : son angle ; c : où va le cadran [y, z, largeur] */
const SORTES={a:{v:[[-.748,.752,-1.774],[.748,1.218,.765]],r:[-.367,.756,.331],p:.40,c:[.822,.505,.205],oeil:[1.03,-.30]},r:{v:[[-.769,.842,-1.895],[.769,1.241,.688]],r:[-.372,.732,.198],p:.415,c:[.815,.325,.19],oeil:[1.035,-.40]}};
export const TISSUS=[null,'#b08a5c','#8e1a20','#2a4f8f','#d6d2c8','#7a4a26'];
const pris={},lire=n=>pris[n]||(pris[n]=new GLTFLoader().loadAsync('m/hab_'+n+'.glb').then(g=>g.scene).catch(e=>{delete pris[n];throw e}));
const TOUS=new Set();
function tissu(m,uT){m.onBeforeCompile=q=>{Object.assign(q.uniforms,uT);q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 tis;uniform float tk,tm;').replace('#include <map_fragment>',`#include <map_fragment>
 {float M=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),m=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float g=tk*(1.-smoothstep(.10,.17,M))*(1.-smoothstep(.02,.05,M-m));diffuseColor.rgb=mix(diffuseColor.rgb*tm,tis*clamp(M*11.+.18,.25,1.25),g);}`)};m.customProgramCacheKey=()=>'tissu';return m}
/* parent : le groupe de la caisse ; boite : la vitre du char (Box3, dans ce repère) */
export function monter(parent,boite,sorte,{couleur=()=>0,montrer=()=>{},cacher=()=>{}}={}){const S=SORTES[sorte],G=new THREE.Group(),uT={tis:{value:new THREE.Color('#888')},tk:{value:0},tm:{value:sorte==='r'?1.7:2.4}};
 const a=V(...S.v[0]),b=V(...S.v[1]),sx=Math.min(1.12,(boite.max.x-boite.min.x)/(b.x-a.x)),lz=(boite.max.z-boite.min.z)/(b.z-a.z),sz=Math.max(.86,Math.min(1.14,lz)),sy=Math.max(.92,Math.min(1.3,(boite.max.y-.3)/(b.y-.3)));
 G.scale.set(-sx,sy,sz);G.position.set((boite.max.x+boite.min.x)/2,boite.max.y-b.y*sy-.012,boite.max.z-b.z*sz);G.name='habitacle';let niv=null,roue=null,ec=null,plan=null,veut=null;const axe=V(0,Math.sin(S.p),-Math.cos(S.p));
 async function mettre(n){if(niv===n)return;veut=n;const src=await lire(sorte+(n?'':'0'));if(veut!==n)return;niv=n;G.clear();const s=src.clone(true);roue=null;s.traverse(o=>{if(!o.isMesh)return;const m=o.material.clone();o.material=/^Interior|interior$/.test(m.name)&&m.name!=='InteriorPlastic2'?tissu(m,/^InteriorPlastic/.test(m.name)?{tis:uT.tis,tk:{value:0},tm:uT.tm}:uT):m;if(!m.map)m.color.multiplyScalar(sorte==='r'?1.2:3.4);m.side=THREE.DoubleSide;o.castShadow=false;o.receiveShadow=!!n;if(o.name==='volant'||o.parent?.name==='volant'){}});roue=s.getObjectByName('volant');G.add(s);
  if(roue){/* le moyeu : un rond uni par-dessus l’écusson */const c=new THREE.Mesh(new THREE.CylinderGeometry(.034,.036,.012,24),new THREE.MeshStandardMaterial({color:'#0f1013',roughness:.5}));c.quaternion.setFromUnitVectors(V(0,1,0),axe);c.position.copy(axe).multiplyScalar(sorte==='a'?.012:.0);roue.userData.q=roue.quaternion.clone();roue.add(c)}
  if(!G.parent)parent.add(G);montrer(H);teindre()}
 function teindre(){const c=TISSUS[couleur()||0];uT.tk.value=c?1:0;if(c)uT.tis.value.set(c)}
 const H={G,get niveau(){return niv},get vu(){return!!G.parent},dedans:false,teindre,
  voir(n){return mettre(n).catch(()=>{})},ote(){veut=null;if(G.parent){G.removeFromParent();cacher(H)}niv=null;G.clear();roue=null;plan=null},
  /* le volant tourne sur son axe */tourner(d){if(!roue)return;roue.quaternion.setFromAxisAngle(axe,-d*2.3)},
  cadran(canvas){if(!canvas||!niv)return;if(!plan){ec=new THREE.CanvasTexture(canvas);ec.colorSpace=THREE.SRGBColorSpace;plan=new THREE.Mesh(new THREE.PlaneGeometry(1,.74),new THREE.MeshBasicMaterial({map:ec,transparent:true,toneMapped:false,depthWrite:false}));plan.renderOrder=2;plan.position.set(S.r[0],S.c[0],S.c[1]);plan.scale.set(-S.c[2],S.c[2],1);plan.rotation.set(-.22,Math.PI,0,'YXZ');G.add(plan)}ec.needsUpdate=true},
  oeil(cam,tg){G.updateWorldMatrix(true,false);cam.position.set(S.r[0],S.oeil[0],S.oeil[1]).applyMatrix4(G.matrixWorld);void tg},
  /* où s’assoit le chauffeur, dans le monde */siege(v){G.updateWorldMatrix(true,false);return v.set(S.r[0],0,S.oeil[1]).applyMatrix4(G.matrixWorld)},libre(){return!parent.parent}};
 H.pos=v=>parent.getWorldPosition(v);TOUS.add(new WeakRef(H));H.racine=()=>{let o=parent;while(o.parent)o=o.parent;return o};return H}
/* deux fois par seconde : les chars proches montrent leur intérieur, les autres le rangent */
let attente=0;const P=V();
export function regler(dt,scene,oeil,{max=4,loin=13}={}){if((attente-=dt)>0)return;attente=.5;const L=[];for(const w of TOUS){const H=w.deref();if(!H){TOUS.delete(w);continue}if(H.dedans)continue;if(H.racine()!==scene){if(H.vu)H.ote();continue}H.pos(P);const d=P.distanceTo(oeil);L.push([d,H])}L.sort((a,b)=>a[0]-b[0]);L.forEach(([d,H],i)=>{if(i<max&&d<loin){if(H.niveau===null)H.voir(0);else if(H.niveau===1)H.voir(0)}else if(H.vu&&(d>loin+2||i>=max+1))H.ote()})}
