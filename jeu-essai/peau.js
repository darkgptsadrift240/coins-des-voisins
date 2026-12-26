/* Tes tatous à toi : gardés sur ton appareil, dessinés sur la peau de ton personnage (l’été pis dans la maison, en t-shirt). */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MOTIFS,motif,manche,zone,decalquer,encrer,encreImages,enImage,encrePrete} from './encre.js?v=2612261646';
const CLE='chezmoi_tatou',V=(x,y,z)=>new THREE.Vector3(x,y,z),T_={p:.9,m:1.22,g:1.6};
export const ZONES={R:['Avant-bras droit','R_Forearm','R_Hand'],L:['Avant-bras gauche','L_Forearm','L_Hand'],r:['Mollet droit','R_Calf','R_Foot'],l:['Mollet gauche','L_Calf','L_Foot']};
export function peau(k){let liste=[];const bon=t=>t&&ZONES[t.z]&&(t.m==='manche'||MOTIFS.some(m=>m.id===t.m))&&T_[t.t];
const lire=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));liste=Array.isArray(d)?d.filter(bon).slice(0,12).map(t=>({m:t.m,z:t.z,f:t.f?1:0,t:t.t,c:t.c?1:0,mot:typeof t.mot==='string'?t.mot.slice(0,14):''})):[]}catch(e){liste=[]}};lire();
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(liste))}catch(e){}};
const zones={},attente={},textures={};
/* où est la peau : on ouvre le personnage au repos une seule fois */
async function preparer(genre){if(zones[genre])return zones[genre];return attente[genre]||(attente[genre]=(async()=>{const b=k.glb(genre);if(!b)throw 0;const s=(await new GLTFLoader().parseAsync(b.slice(0),'')).scene;s.updateMatrixWorld(true);const os={},M=[];s.traverse(n=>{if(n.isBone)os[n.name.replace(/^Bip01_?/,'')]=n;if(n.isSkinnedMesh&&n.material.name==='body')M.push(n)});
  const P=n=>os[n].getWorldPosition(V(0,0,0)),haut_=P('Head').y-Math.min(P('L_Foot').y,P('R_Foot').y),cm=146/haut_,R={os:{}};
  for(const z in ZONES){const[,a,b2]=ZONES[z],tri=[];for(const m of M){const g=m.geometry,I=g.index,S=g.attributes.skinIndex,W=g.attributes.skinWeight,U=g.attributes.uv,B=m.skeleton.bones,q=V(0,0,0),nom=v=>{let n='',w=0;for(let i=0;i<4;i++)if(W.getComponent(v,i)>w){w=W.getComponent(v,i);n=B[S.getComponent(v,i)].name}return n.replace(/^Bip01_?/,'')};
     const n=I?I.count:g.attributes.position.count,ok=x=>x===a||x.startsWith(a.slice(0,2)+'ForeTwist')&&a.includes('Forearm');for(let i=0;i<n;i+=3){const v=[0,1,2].map(j=>I?I.getX(i+j):i+j);if(v.filter(x=>ok(nom(x))).length<2)continue;tri.push({uv:v.map(x=>[U.getX(x),1-U.getY(x)]),p:v.map(x=>{q.fromBufferAttribute(g.attributes.position,x);m.applyBoneTransform(x,q);return q.clone().applyMatrix4(m.matrixWorld).multiplyScalar(cm)})})}}
   if(!tri.length)continue;const A=P(a).multiplyScalar(cm),C=P(b2).multiplyScalar(cm),cote=Math.sign(A.x-P('Spine2').x*cm)||1,dev=a.includes('Calf')?V(cote,0,0):V(0,1,0);R[z]=zone(tri,A,C,dev);/* pour tourner le bras du bon bord pendant la séance */const ab=C.clone().sub(A).normalize(),e=dev.clone().addScaledVector(ab,-dev.dot(ab)).normalize();R[z].dev=e.applyQuaternion(os[a].getWorldQuaternion(new THREE.Quaternion()).invert())}
  return zones[genre]=R})().finally(()=>delete attente[genre]))}
const manches={};
function dessiner(y,S,Z,L,part={}){for(const t of L){const z=Z[t.z];if(!z)continue;const p=t.encours??1,c=t.f?Math.PI:0;if(t.m==='manche'){const im=manches[t.z]||(manches[t.z]=manche(t.z.charCodeAt(0)));decalquer(y,S,z,im,{w:Math.PI*2*z.r*1.02,h:z.L*1.02,s:z.L*.5,part:p});continue}
  const m=MOTIFS.find(q=>q.id===t.m),im=motif(t.m,t.c,t.mot);if(m.tour)decalquer(y,S,z,im,{w:Math.PI*2*z.r*.98,h:m.l*T_[t.t],s:z.L*(t.z==='R'||t.z==='L'?.80:.72),part:p});else{const l=m.l*T_[t.t]*(t.z==='r'||t.z==='l'?1.25:1);decalquer(y,S,z,im,{w:l,h:l,c,s:z.L*(t.z==='R'||t.z==='L'?.42:.36),part:p})}}}
let der={};
function texture(genre,base,{taille=0}={}){if(!liste.length)return null;const Z=zones[genre];if(!Z){preparer(genre).then(()=>k.change()).catch(()=>{});return null}if(!encrePrete()&&liste.some(t=>enImage(t.m))&&!texture.rate){encreImages().then(()=>{for(const q in manches)delete manches[q];k.change()}).catch(()=>{texture.rate=1;k.change()});return null}const n=taille||(k.petit?1024:2048),c=genre+n+JSON.stringify(liste);if(der.c===c)return der.t;const cv=encrer(base,[n,n],(y,S)=>dessiner(y,S,Z,liste));der.t?.dispose();const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;der={c,t};return t}
const slot=t=>t.m==='manche'?t.z+'*':MOTIFS.find(m=>m.id===t.m)?.tour?t.z+'t':t.z+t.f;
return{preparer,texture,MOTIFS,ZONES,get liste(){return liste},existe:(genre,z)=>!!zones[genre]?.[z],zone:(g,z)=>zones[g]?.[z],
 /* un nouveau tatou prend la place de celui qui était là */
 ajouter(t){liste=liste.filter(q=>q.z!==t.z||(t.m!=='manche'&&q.m!=='manche'&&slot(q)!==slot(t)));liste.push(t);return t},avancer(t,p){if(p>=1)delete t.encours;else t.encours=p;k.change()},garder(){for(const t of liste)delete t.encours;garder();k.change()},
 enlever(i){liste.splice(i,1);garder();k.change()},vider(){liste=[];garder();k.change()},relire(){lire();k.change()}}}
