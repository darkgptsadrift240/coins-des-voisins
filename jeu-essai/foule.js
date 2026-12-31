/* Les gens qui bougent : personnages Microsoft Rocketbox allégés (licence MIT, LICENCE_Rocketbox.txt). Chargés seulement quand on en a besoin. */
import * as THREE from 'three';
import {poing} from './prise.js?v=2612311719';
const D='m/gens/',modeles={};let gestes=null;
const lireTete=b=>{const n=new DataView(b).getUint32(0,true);return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]};
const al=n=>n+(-n&3);
const ouvrirGestes=b=>{const[h,o]=lireTete(b),r={};
  for(const n in h){const g=h[n];let p=o+g.o;const os={};for(const[k,m]of g.p){os[k]=new Int16Array(b,p,m*4);p+=m*8}r[n]={n:g.n,d:g.d,v:(g.v||0)/100,os,t:new Int16Array(b,p,g.n*3)}}return r};
const lireFichier=n=>fetch(D+n).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ouvrirGestes);
async function lireGestes(){if(!gestes)gestes=lireFichier('bouge.bin').catch(e=>{gestes=null;throw e});return gestes}
/* la marche, s’accroupir, travailler, jaser : un deuxième paquet, juste quand on en a besoin */
let gestes2=null;export async function plusDeGestes(){const a=await lireGestes();if(!gestes2)gestes2=Promise.all(['bouge2.bin','bouge3.bin','bouge4.bin'].map(lireFichier)).then(l=>Object.assign(a,...l)).catch(e=>{gestes2=null;throw e});return gestes2}
async function lireModele(n){if(!modeles[n])modeles[n]=fetch(D+n+'.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(async b=>{let[h,p]=lireTete(b);p=al(p);const v=h.n,pr=(T,c)=>{const a=new T(b,p,c);p+=al(a.byteLength);return a};
  const P=pr(Int16Array,v*3),U=pr(Uint16Array,v*2),N=pr(Int8Array,v*4),I=pr(Uint8Array,v*4),W=pr(Uint8Array,v*4),X=pr(Uint16Array,h.i),im=new Uint8Array(b,p,h.img);
  const g=new THREE.BufferGeometry(),pos=new Float32Array(v*3);for(let i=0;i<v*3;i++)pos[i]=P[i]/100;
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2,true));const n3=new Int8Array(v*3);for(let i=0;i<v;i++)for(let k=0;k<3;k++)n3[i*3+k]=N[i*4+k];g.setAttribute('normal',new THREE.BufferAttribute(n3,3,true));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4,true));g.setIndex(new THREE.BufferAttribute(X,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,90,0),130);
  const url=URL.createObjectURL(new Blob([im],{type:'image/webp'})),t=await new THREE.TextureLoader().loadAsync(url);URL.revokeObjectURL(url);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.8,alphaTest:.4,side:THREE.DoubleSide});
  const M=h.os.map(o=>new THREE.Matrix4().fromArray(o.w)),inv=M.map(x=>x.clone().invert()),loc=h.os.map((o,i)=>o.p<0?M[i]:inv[o.p].clone().multiply(M[i]));
  return{g,m,os:h.os,inv,loc,h:h.h}}).catch(e=>{delete modeles[n];throw e});return modeles[n]}
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
/* une personne ; jouer(geste, fondu), maj(dt), R_Hand / L_Hand pour tenir une affaire */
export async function personne(nom,{ombre=true}={}){const[M,G]=await Promise.all([lireModele(nom),lireGestes()]);
 const mesh=new THREE.SkinnedMesh(M.g,M.m),os={},liste=M.os.map((o,i)=>{const b=new THREE.Bone();b.name=o.n;M.loc[i].decompose(b.position,b.quaternion,b.scale);os[o.n]=b;if(o.p<0)mesh.add(b);return b});M.os.forEach((o,i)=>{if(o.p>=0)liste[o.p].add(liste[i])});
 mesh.bind(new THREE.Skeleton(liste,M.inv),new THREE.Matrix4());mesh.castShadow=ombre;mesh.receiveShadow=false;
 const racine=new THREE.Group();racine.scale.setScalar(.01);racine.add(mesh);const y0=os.racine.position.y;
 let g=null,t=0,vite=1,av=null,f=1,df=1,fini=null,attente=0;
 const poser=(a,temps,w)=>{const x=Math.min(a.n-1.001,temps/a.d*(a.n-1)),i=Math.floor(x),r=x-i;for(const k in a.os){const b=os[k];if(!b)continue;const q=a.os[k];if(q.length<8)qa.fromArray(q);else{qa.fromArray(q,i*4);qb.fromArray(q,i*4+4);qa.x+=(qb.x-qa.x)*r;qa.y+=(qb.y-qa.y)*r;qa.z+=(qb.z-qa.z)*r;qa.w+=(qb.w-qa.w)*r}
   qa.normalize();if(w>=1)b.quaternion.copy(qa);else b.quaternion.slerp(qa,w)}
  const T=a.t,l=k=>(T[i*3+k]+(T[i*3+3+k]-T[i*3+k])*r)/50,e=y0/92,p=os.racine.position;if(w>=1)p.set(l(0)*e,l(1)*e,l(2)*e);else{p.x+=(l(0)*e-p.x)*w;p.y+=(l(1)*e-p.y)*w;p.z+=(l(2)*e-p.z)*w}};
 const I={racine,mesh,os,nom,haut:M.h/100,
  jouer(n,{fondu=.45,depuis=null,vitesse=1,unefois=null}={}){const a=G[n];if(!a){console.warn('geste',n);return}if(g){av={g,t,vite};f=0;df=fondu}g=a;I.geste=n;I.pas=a.v;t=depuis??0;vite=vitesse;fini=unefois},
  /* pas=1 : à chaque image ; plus loin, on espace */
  maj(dt,pas=0){if(!g)return false;t+=dt*vite;attente+=dt;if(av){av.t=(av.t+dt*av.vite)%av.g.d;f=Math.min(1,f+dt/df)}
   if(t>=g.d){if(fini){const s=fini;fini=null;I.jouer(s,{depuis:Math.random()*3});return false}t%=g.d}
   if(attente<pas)return false;attente=0;if(av&&f<1){poser(av.g,av.t,1);poser(g,t,f*f*(3-2*f))}else{av=null;poser(g,t,1)}if(I.prise)for(const c in I.prise)poing(I,c,I.prise[c]);return true},
  enlever(){racine.removeFromParent();mesh.skeleton.dispose()}};
 return I}
export const GENS=['fs2','fflam','f4','fchef','bucheron','m1','m18','m20','f2','f13','f17','f1','f3','f5','f8','f12','fp','m2','m5','m8','m12','m16','jardin','chantier'];
export const estFemme=n=>n[0]==='f';

/* un manteau d'hiver (pis une tuque) par-dessus le linge d'un personnage : on peint le tronc pis les manches, d'après les os */
/* froid : le linge d'hiver au complet ; la peau nue des jambes devient des bas chauds, pis les mains des mitaines */
function froidir(I,M,mit){const g=I.mesh.geometry;if(!g.attributes.fr){const n=g.attributes.position.count,m=new Float32Array(n*2),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=I.mesh.skeleton.bones.map(b=>/Thigh|Calf|Shin|Leg(?!_?End)/i.test(b.name)?1:/Hand|Finger|Thumb/i.test(b.name)?2:0);for(let i=0;i<n;i++){let j=0,h=0,t=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k),b=B[si.getComponent(i,k)];t+=w;if(b===1)j+=w;else if(b===2)h+=w}if(t){m[i*2]=j/t;m[i*2+1]=h/t}}g.setAttribute('fr',new THREE.BufferAttribute(m,2))}
 const av=M.onBeforeCompile,c=new THREE.Color(mit||'#2a2d35');M.onBeforeCompile=s=>{av(s);s.uniforms.mi={value:c};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 fr;varying vec2 vFr;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFr=fr;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vFr;uniform vec3 mi;').replace('#include <map_fragment>','#include <map_fragment>\n{vec3 d=diffuseColor.rgb;float l=dot(d,vec3(.3,.59,.11)),pe=step(d.g*1.18,d.r)*step(d.b*1.05,d.g)*smoothstep(.10,.16,d.r),q=smoothstep(.40,.55,vFr.x)*pe;diffuseColor.rgb=mix(d,vec3(.013,.016,.026)*(.8+1.1*l),q);diffuseColor.rgb=mix(diffuseColor.rgb,mi*(.75+.6*l),smoothstep(.45,.62,vFr.y));}')};M.customProgramCacheKey=()=>'manteau-froid'}
export function manteau(I,coul,tuque=null,pompon='#ffffff',froid=false){const g=I.mesh.geometry;if(!g.attributes.mo){const n=g.attributes.position.count,m=new Float32Array(n),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=I.mesh.skeleton.bones.map(b=>/Spine|Clavicle|UpperArm|Forearm/i.test(b.name)?1:/Pelvis/i.test(b.name)?.75:0);for(let i=0;i<n;i++){let s=0,t=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);t+=w;s+=w*(B[si.getComponent(i,k)]||0)}m[i]=t?s/t:0}g.setAttribute('mo',new THREE.BufferAttribute(m,1))}
 const M=I.mesh.material.clone(),c=new THREE.Color(coul);M.onBeforeCompile=s=>{s.uniforms.mc={value:c};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mo;varying float vMo;varying vec3 vRe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMo=mo;vRe=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMo;varying vec3 vRe;uniform vec3 mc;').replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),q=smoothstep(.42,.58,vMo),b=.88+.12*smoothstep(.10,.32,abs(fract(vRe.y*.115)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,mc*(.72+.42*l)*b,q);}')};M.customProgramCacheKey=()=>'manteau';if(froid)froidir(I,M,tuque);I.mesh.material=M;
 if(tuque&&I.os.Head){I.racine.updateMatrixWorld(true);const H=I.os.Head,s=I.racine.getWorldScale(new THREE.Vector3()).x*100,p=H.getWorldPosition(new THREE.Vector3()),e=H.getWorldScale(new THREE.Vector3()).x*100/s,t=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.95}),a=(g,c,y)=>{const o=new THREE.Mesh(g,m(c));o.position.y=y;o.castShadow=true;t.add(o)};a(new THREE.SphereGeometry(.112,18,12,0,6.3,0,1.62).scale(1,1.12,1.10),tuque,0);a(new THREE.CylinderGeometry(.116,.116,.05,18).scale(1,1,1.10),pompon,.004);a(new THREE.SphereGeometry(.032,10,8),pompon,.14);const W=new THREE.Matrix4().compose(p.add(new THREE.Vector3(0,.158*s*e,0).add(new THREE.Vector3(0,0,.010*s*e).applyQuaternion(I.racine.quaternion))),I.racine.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-.13)),new THREE.Vector3().setScalar(s*e));H.updateWorldMatrix(true,false);t.matrix.copy(H.matrixWorld.clone().invert().multiply(W));t.matrix.decompose(t.position,t.quaternion,t.scale);H.add(t)}return I}
/* prendre de l'âge : les cheveux grisonnent, pis une barbe si on veut. gris, barbe : 0 à 1 */
export function vieux(I,{gris=.8,barbe=0}={}){const g=I.mesh.geometry,H=I.os.Head;if(!H)return I;const ih=I.mesh.skeleton.bones.indexOf(H);if(!g.attributes.mt){const n=g.attributes.position.count,m=new Float32Array(n),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,B=I.mesh.skeleton.bones.map(b=>{for(let p=b;p;p=p.parent)if(p===H)return 1;return 0});for(let i=0;i<n;i++){let s=0,t=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);t+=w;s+=w*(B[si.getComponent(i,k)]||0)}m[i]=t?s/t:0}g.setAttribute('mt',new THREE.BufferAttribute(m,1))}
 const p=new THREE.Vector3().setFromMatrixPosition(I.mesh.skeleton.boneInverses[ih].clone().invert()),M=I.mesh.material.clone(),av=I.mesh.material.onBeforeCompile,cle=I.mesh.material.customProgramCacheKey?.()||'';M.onBeforeCompile=(s,r)=>{av?.call(M,s,r);s.uniforms.vtT={value:p};s.uniforms.vtG={value:new THREE.Vector2(gris,barbe)};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mt;varying float vMt;varying vec3 vPt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=mt;vPt=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMt;varying vec3 vPt;uniform vec3 vtT;uniform vec2 vtG;').replace('#include <map_fragment>',`#include <map_fragment>
{vec3 q=vPt-vtT;float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),t=smoothstep(.5,.9,vMt),yeux=smoothstep(4.,6.,q.z)*(1.-smoothstep(2.2,3.4,abs(q.y-7.5)))*(1.-smoothstep(4.6,5.6,abs(q.x))),br=fract(sin(dot(floor(vPt.xy*9.),vec2(12.9,78.2)))*43758.5),ch=(1.-smoothstep(.05,.16,l))*(1.-yeux);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.41,.40)*(.55+3.2*l+.25*br),t*ch*vtG.x);
 float ba=smoothstep(2.2,.6,q.y)*smoothstep(-6.5,-4.,q.y)*smoothstep(.5,3.,q.z)*(1.-smoothstep(1.4,2.2,abs(q.x))*step(-.6,q.y)*0.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.43,.41)*(.5+.9*br),t*ba*vtG.y);}`)};M.customProgramCacheKey=()=>cle+'vieux';I.mesh.material=M;return I}
/* les mêmes gestes, mais pour ton personnage à toi */
export async function gestesPour(){const a=await lireGestes();return{a,appliquer(g,os,temps,w,repos){if(!g)return;const t=temps%g.d,x=Math.min(g.n-1.001,t/g.d*(g.n-1)),i=Math.floor(x),r=x-i;for(const k in g.os){const b=os[k];if(!b)continue;const q=g.os[k];
  if(q.length<8)qa.fromArray(q);else{qa.fromArray(q,i*4);qb.fromArray(q,i*4+4);qa.x+=(qb.x-qa.x)*r;qa.y+=(qb.y-qa.y)*r;qa.z+=(qb.z-qa.z)*r;qa.w+=(qb.w-qa.w)*r}qa.normalize();b.quaternion.slerp(qa,w)}
 const T=g.t,l=k=>(T[i*3+k]+(T[i*3+3+k]-T[i*3+k])*r)/50,e=repos.y/92,p=os.racine.position;p.set(repos.x+l(0)*e*w,repos.y+(l(1)*e-repos.y)*w,repos.z+l(2)*e*w)}}}

/* ---------- tendre un bras ou une jambe vers un point du monde ---------- */
const qx=new THREE.Quaternion(),qy=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),v4=new THREE.Vector3(),v5=new THREE.Vector3();
/* tourne un os pour qu’il pointe vers une cible (en coordonnées du monde) */
export function viser(os,enfant,cible){os.updateWorldMatrix(true,false);const a=os.getWorldPosition(v1),b=enfant.getWorldPosition(v2).sub(a).normalize(),c=v3.copy(cible).sub(a).normalize();qx.setFromUnitVectors(b,c);os.getWorldQuaternion(qy);qx.multiply(qy);os.parent.getWorldQuaternion(qy).invert();os.quaternion.copy(qy.multiply(qx));os.updateMatrixWorld(true)}
/* le bras se rend jusqu’à la pagaie : épaule, coude, main */
export const jambe=(I,c,cible,genou)=>membre(I.os[c+'_Thigh'],I.os[c+'_Calf'],I.os[c+'_Foot'],cible,genou);
export const bras=(I,c,cible,bas)=>membre(I.os[c+'_UpperArm'],I.os[c+'_Forearm'],I.os[c+'_Hand'],cible,bas);
/* deux os pis une cible : l’épaule pis le coude, ou la hanche pis le genou */function membre(E,A,M,cible,bas){E.updateWorldMatrix(true,true);const S=E.getWorldPosition(new THREE.Vector3()),L1=S.distanceTo(A.getWorldPosition(v4)),L2=v4.distanceTo(M.getWorldPosition(v5)),d=cible.clone().sub(S),l=Math.min(d.length(),(L1+L2)*.995);d.normalize();const a=(L1*L1-L2*L2+l*l)/(2*l),h=Math.sqrt(Math.max(0,L1*L1-a*a)),p=bas.clone().addScaledVector(d,-bas.dot(d)).normalize(),coude=S.clone().addScaledVector(d,a).addScaledVector(p,h);viser(E,A,coude);viser(A,M,S.clone().addScaledVector(d,l))}
