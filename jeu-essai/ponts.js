/* Les p’tits ponts : la passerelle en bois, le pont de rue avec ses glissières, pis le ponceau (le tuyau en tôle ondulée dans son mur de pierre).
   Photos de matières : Poly Haven (CC0). */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SAISON} from './terrain.js?v=2612272212';
import {hauteur} from './relief.js?v=2612272212';
const TX=new THREE.TextureLoader(),MA={};
/* la neige se couche sur ce qui est à plat */
export function neiger(m,cle,k=1){m.onBeforeCompile=s=>{s.uniforms.uSa=SAISON;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vNo;varying vec3 vPo;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vNo=normalize(mat3(instanceMatrix)*objectNormal);vPo=(instanceMatrix*vec4(position,1.)).xyz;
#else
vNo=objectNormal;vPo=(modelMatrix*vec4(position,1.)).xyz;
#endif`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSa;varying vec3 vNo;varying vec3 vPo;float hn(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hn(i),hn(i+vec2(1,0)),f.x),mix(hn(i+vec2(0,1)),hn(i+vec2(1,1)),f.x),f.y);}').replace('#include <roughnessmap_fragment>',`float ng=uSa<.5?smoothstep(.55,.80,vNo.y+(bn(vPo.xz*3.1)-.5)*.35+(bn(vPo.xz*11.)-.5)*.15)*${k.toFixed(2)}:0.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.96),ng);
#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.92,ng);`)};m.customProgramCacheKey=()=>'neiger'+cle+k;return m}
const photo=(f,n,r,c,ru=1,me=0)=>{const t=u=>{const q=TX.load(u);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.repeat.set(r,r);q.anisotropy=8;return q},d=t(f);d.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshStandardMaterial({map:d,normalMap:n?t(n):null,color:c,roughness:ru,metalness:me});return m};
export function matieres(){if(MA.bois)return MA;MA.bois=neiger(photo('m/mur/bois.webp','m/mur/bois_n.webp',.55,'#cdbfa9',.9),'b');MA.bois.name='pont-bois';MA.beton=neiger(photo('m/sol/beton.jpg','m/sol/beton_n.jpg',.4,'#c9c7c1',.95),'c');MA.beton.name='pont-beton';MA.pierre=neiger(photo('m/mur/pierre.webp','m/mur/pierre_n.webp',.5,'#cfc9bf',.95),'p');MA.pierre.name='pont-pierre';MA.galva=neiger(new THREE.MeshStandardMaterial({color:'#9aa1a6',roughness:.42,metalness:.75}),'g',.8);MA.galva.name='pont-galva';MA.noir=new THREE.MeshBasicMaterial({color:'#07090a'});MA.noir.name='pont-noir';return MA}
/* une boîte dont le grain suit le long côté, en mètres */
export function boite(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0){const g=new THREE.BoxGeometry(w,h,d).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,L=w>=h&&w>=d?0:h>=d?1:2,o=(x*.37+z*.61+y*.23)%1;for(let i=0;i<p.count;i++){const P=[p.getX(i),p.getY(i),p.getZ(i)],N=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],f=N.indexOf(Math.max(...N)),r=[0,1,2].filter(q=>q!==f);let a=r[0],b=r[1];if(a===L){const t=a;a=b;b=t}u.setXY(i,P[a]+o,P[b]+o)}if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));return g.translate(x,y,z)}
/* la même, avec ses points partagés */export function boiteI(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0){const g=new THREE.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,L=w>=h&&w>=d?0:h>=d?1:2,o=(x*.37+z*.61+y*.23)%1;for(let i=0;i<p.count;i++){const P=[p.getX(i),p.getY(i),p.getZ(i)],N=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],f=N.indexOf(Math.max(...N)),r=[0,1,2].filter(q=>q!==f);let a=r[0],b=r[1];if(a===L){const t=a;a=b;b=t}u.setXY(i,P[a]+o,P[b]+o)}if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));return g.translate(x,y,z)}
const cyl=(r,h,n,x,y,z)=>new THREE.CylinderGeometry(r,r,h,n).toNonIndexed().translate(x,y,z);
const colle=L=>mergeGeometries(L);const G=new Map();
const FAIRE={/* la passerelle, long sur z, le dessus à zéro */
 p(L){const b=[],n=Math.round(L/.30),W=1.72;for(const s of[-1,1])b.push(boite(.16,.30,L,s*.60,-.20,0));for(let i=0;i<n;i++)b.push(boite(W,.045,L/n-.018,0,.008,-L/2+(i+.5)*L/n));const np=Math.max(2,Math.round(L/1.9));for(let i=0;i<=np;i++)for(const s of[-1,1]){const z=-L/2+.08+(L-.16)*i/np;b.push(boite(.09,1.42,.09,s*(W/2-.02),.42,z))}
  for(const s of[-1,1]){b.push(boite(.15,.04,L+.1,s*(W/2-.02),1.15,0),boite(.035,.13,L,s*(W/2-.085),.94,0),boite(.035,.13,L,s*(W/2-.085),.55,0),boite(.035,.10,L,s*(W/2-.085),.16,0))}const nq=Math.max(0,Math.round(L/6)-1);for(let i=1;i<=nq;i++)for(const s of[-1,1])b.push(cyl(.11,2.6,8,s*.6,-1.6,-L/2+L*i/(nq+1)));
  for(const s of[-1,1])b.push(boite(1.9,.34,.42,0,-.20,s*(L/2+.05)));return[['bois',colle(b)]]},
 /* un côté du pont de rue : le dehors est vers +x, la rue vers −x */
 r(w){const L=w*2+5.5,b=[],m=[],k=[];b.push(boite(.42,.92,L,0,-.24,0));b.push(boite(.62,.12,L+.1,0,.27,0));/* le tablier : du béton jusque sous le bord de la rue, pour pas voir le vide entre les deux */b.push(boite(1.75,.20,L-.2,-1.02,-.115,0));for(const s of[-1,1])b.push(boite(1.7,3.4,1.5,-.62,-2.35,s*(w+1.55)),boite(.40,2.9,3.6,.75,-2.0,s*(w+3.6),0,-s*.62,0));k.push(new THREE.PlaneGeometry(w*2+1.8,3.6).toNonIndexed().rotateY(Math.PI/2).translate(-1.25,-2.4,0),new THREE.PlaneGeometry(1.3,w*2+1.8).toNonIndexed().rotateX(Math.PI/2).translate(-.62,-.71,0));
  const Lr=L+7,n=Math.round(Lr/1.9);for(let i=0;i<=n;i++)m.push(boite(.10,1.0,.14,-.52,.38,-Lr/2+i*Lr/n));for(const[y,e]of[[.80,.05],[.70,.085],[.60,.05]])m.push(boite(e,.105,Lr,-.60-e/2,y,0));for(const s of[-1,1])m.push(boite(.10,.34,.30,-.62,.70,s*(Lr/2+.12),0,s*.5,0));return[['beton',colle(b)],['galva',colle(m)],['noir',colle(k)]]},
 /* le ponceau : l’eau sort vers +z */
 t(){const b=[boite(3.3,1.15,.45,0,.28,-.35),boite(3.5,.14,.6,0,.90,-.35)],m=[],k=[];for(const s of[-1,1])b.push(boite(.42,.85,1.5,s*1.72,.08,.25,0,s*.42,0));const P=[];for(let i=0;i<=16;i++)P.push(new THREE.Vector2(.50+.022*(i%2),-.35+i*.06));const l=new THREE.LatheGeometry(P,20).toNonIndexed().rotateX(Math.PI/2).translate(0,.34,.02),l2=new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(q.x-.03,q.y)).reverse(),20).toNonIndexed().rotateX(Math.PI/2).translate(0,.34,.02);m.push(l,l2);k.push(new THREE.CircleGeometry(.5,20).toNonIndexed().translate(0,.34,-.05));return[['pierre',colle(b)],['galva',colle(m)],['noir',colle(k)]]}};
const forme=(t,a)=>{const k=t+a;return G.get(k)||G.set(k,FAIRE[t](a)).get(k)};
export function ranger(D,coin){for(const o of D.ponts||[]){const c=coin(o[1],o[2]);(c.ponts||(c.ponts=[])).push(o)}}
export function batirPonts(c,{ombre=true}={}){if(!c.ponts)return;const M=matieres(),T=new Map(),E=new THREE.Euler(0,0,0,'YXZ'),met=(f,x,z,ry,rx=0)=>{(T.get(f)||T.set(f,[]).get(f)).push(new THREE.Matrix4().makeRotationFromEuler(E.set(rx,ry,0,'YXZ')).setPosition(x,.0,z))};
 for(const o of c.ponts){const[t,x,z,r]=o;if(t==='p'){const L=Math.round(o[7]||o[5]*2+3.4);met(forme('p',L),x,z,r)}
  else if(t==='r'){const w=o[5],f=forme('r',w),dx=Math.sin(r),dz=Math.cos(r);for(const s of[1,-1]){/* la piste cyclable passe sur le pont aussi */const e=o[6]+1.35+(o.velo===s?3.75:0),X=x+Math.cos(r)*e*s,Z=z-Math.sin(r)*e*s,p=-Math.atan2(hauteur(x+dx*6,z+dz*6)-hauteur(x-dx*6,z-dz*6),12);met(f,X,Z,s>0?r:r+Math.PI,s>0?p:-p)}}
  else met(forme('t',0),x,z,r)}
 for(const[f,L]of T)for(const[m,g]of f){const o=new THREE.InstancedMesh(g,M[m],L.length);L.forEach((q,i)=>o.setMatrixAt(i,q));o.computeBoundingSphere();o.castShadow=ombre&&m!=='noir';o.receiveShadow=m!=='noir';o.name='pont-'+m;c.g.add(o)}}
