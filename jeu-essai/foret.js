/* Une forêt de vrais conifères pour un coin déjà bâti (ta rue, ta cour) : la même espèce que partout ailleurs.
   De proche, branche par branche ; de loin, son portrait. Un seul coup de pinceau pour toute la forêt. */
import * as THREE from 'three';
import {chargerArbres} from './arbres.js?v=2612281157';
import {coniferes} from './conifere.js?v=2612281157';
import {SAISON} from './terrain.js?v=2612281157';
import {HAUT} from './haut.js?v=2612281157';
import {ARBRES} from './realisme.js?v=2612281157';
const Y=new THREE.Vector3(0,1,0);
/* arbres : [x, z, hauteur, rayon, y, espèce] dans le repère du groupe ; sans espèce, c’est un conifère ; 0 pis 1 = feuillus, 2 = bouleau */
export async function foret(groupe,arbres,{petit=false,niveau=()=>0}={}){
 const AR=await chargerArbres(SAISON.value,petit),CO=coniferes(AR),V=new THREE.Vector3(),S=new THREE.Vector3(),q=new THREE.Quaternion(),M=new THREE.Matrix4();
 const L=arbres.map(([x,z,h,r,y=0,esp=-1])=>{if(esp>=0){const a=[x,z,h,r];a.y=y-.05;a.w=r;a.a=x*3.1+z*1.7;a.e=esp;return a}const u=Math.floor(Math.abs(x*2.3+z*4.1))%5,a=[x,z,h*1.03,r];a.y=y-.04;a.w=r*(.98+.10*Math.abs(Math.sin(x*3.1+z)));a.a=x*3.1+z*1.7;a.e=3+(h>11&&u<2?2:u<4?0:1);return a});
 const poser=(a,m)=>m.compose(V.set(a[0],a.y,a[1]),q.setFromAxisAngle(Y,a.a),S.set(a.w,a[2],a.w));
 const o=AR.portraits(L,a=>a.e,(a,i,m)=>{a.n=i;poser(a,m)});o.matrixAutoUpdate=false;groupe.add(o);/* la caméra pis le bonhomme les évitent */for(const a of arbres)ARBRES.push([groupe,a]);
 const NB=petit?[18,15,12,10,8]:[64,52,40,30,22],PR=petit?[26,23,20,18,16]:[52,44,38,32,26],MAX=petit?NB[0]:170,P3=[0,1,2,3,4,5].map(e=>{const v=e%3;return(e<3?arbres.some(a=>a[5]===e)?[[AR.F[v].bois,AR.matBois[v]],[AR.F[v].feuilles,AR.matF]]:[]:[[CO.A[v].g,CO.mat],[CO.A[v].t,CO.matT]]).map(([g,m])=>{const i=new THREE.InstancedMesh(g,m,MAX);i.count=0;i.name='arbre-pres';i.frustumCulled=false;i.castShadow=false;i.receiveShadow=true;i.matrixAutoUpdate=false;groupe.add(i);return i})});
 let ax=1e9,az=0,nv=-1,vus=new Set();const ca=o.geometry.attributes.cache;
 return{L,maj(x,z){const n=HAUT.on&&!petit?-1:niveau()|0;if(n===nv&&Math.hypot(x-ax,z-az)<2)return;ax=x;az=z;nv=n;const p=n<0?96:PR[n]??24,C=[];for(const a of L){const d=Math.hypot(a[0]-x,a[1]-z);if(d<p){a.d=d;C.push(a)}}C.sort((a,b)=>a.d-b.d);C.length=Math.min(C.length,n<0?MAX:NB[n]??20);
  const k=[0,0,0,0,0,0],N=new Set();for(const a of C){const e=a.e;poser(a,M);for(const i of P3[e])i.setMatrixAt(k[e],M);k[e]++;N.add(a)}P3.forEach((I,e)=>I.forEach(i=>{i.count=k[e];i.visible=k[e]>0;i.instanceMatrix.needsUpdate=true}));
  for(const a of vus)if(!N.has(a))ca.array[a.n]=0;for(const a of N)ca.array[a.n]=1;ca.needsUpdate=true;vus=N}}}
