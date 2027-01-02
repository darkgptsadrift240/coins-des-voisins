/* Les néons en dessous du char. Sur le dur : une lueur à terre, qui s’allume tranquillement comme un vrai tube. Dans l’eau : la lueur est au fond, vue à travers l’eau (terrain.js la dessine) :
   elle danse avec les vagues, elle s’étale pis elle pâlit quand c’est creux. */
import * as THREE from 'three';
import {REL} from './relief.js?v=2701020515';
import {eauA,SAISON} from './terrain.js?v=2701020515';
import {profond} from './gue.js?v=2701020515';
import {NEO} from './neo.js?v=2701020515';
const bo=(v,a=0,b=1)=>v<a?a:v>b?b:v,dx_=(a,b,x)=>{x=bo((x-a)/(b-a));return x*x*(3-2*x)},NX=7,NZ=11;
export const NEONS=[null,'#1e90ff','#b23bff','#2bff6a','#ff2b3b','#ff9a10'],lueurs={};
/* toutes les lueurs du jeu, sans empêcher un char de s’en aller */let L=[];
export function neon(p,larg,long,i){const vieux=p.getObjectByName('neon');if(vieux)p.remove(vieux);if(!NEONS[i])return;
 if(!lueurs[i]){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,NEONS[i]+'ee');g.addColorStop(.5,NEONS[i]+'99');g.addColorStop(1,NEONS[i]+'00');x.fillStyle=g;x.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;lueurs[i]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,vertexColors:true,/* (collée au sol, même quand y fait des bosses entre les points) */polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-60})}
 const g=new THREE.PlaneGeometry(larg*1.9,long*1.35,NX-1,NZ-1);g.rotateX(-Math.PI/2);const n=NX*NZ,A=new Float32Array(n*4).fill(1);for(let q=0;q<n;q++)A[q*4+3]=0;g.setAttribute('color',new THREE.BufferAttribute(A,4));g.boundingBox=new THREE.Box3();const o=new THREE.Mesh(g,lueurs[i]);o.name='neon';o.position.y=.045;o.userData.n_={f:0,t:0,co:new THREE.Color(NEONS[i]),l:long*.5,w:larg*.5,eau:0,t2:0};p.add(o);L.push(new WeakRef(o))}
/* vu : où est le joueur ; nuit : de 0 à 1 */
export function majNeons(dt,px,pz,nuit=0){let k=0;const U=NEO.uNe.value,C=NEO.uNc.value;for(let i=L.length-1;i>=0;i--){const o=L[i].deref(),u=o?.userData.n_;if(!o||!o.parent&&(u.t2+=dt)>90){L.splice(i,1);continue}if(!o.parent)continue;let r=o;while(r.parent)r=r.parent;if(r.type!=='Scene')continue;u.t2=0;
  /* y s’allume : deux p’tits clignotements, pis ça monte */if(u.f<1){u.t+=dt;const t=u.t;u.f=t<.10?.55:t<.18?.08:t<.26?.6:t<.36?.18:bo(.25+(t-.36)*.95);u.sale=1}
  const e=o.parent.matrixWorld.elements,X=e[12],Z=e[14],x=X-REL.X,pres=REL.on&&X>3000&&Math.hypot(X-px,Z-pz)<90;let eau=0;const A=o.geometry.attributes.color,P=o.geometry.attributes.position;
  if(pres&&eauA(x,Z)<4.5){/* ce qui est au-dessus de l’eau s’éteint ici : c’est le fond qui s’éclaire à la place */const l=Math.hypot(e[8],e[10])||1,s=e[8]/l,c=e[10]/l;let m=0;for(let q=0;q<P.count;q++){const a=P.getX(q),b=P.getZ(q),wx=x+a*c+b*s,wz=Z-a*s+b*c,d=eauA(wx,wz),gele=SAISON.value<.5&&profond(wx,wz)<.05,w=gele?0:1-dx_(-.45,.25,d);m+=w;A.setW(q,u.f*(1-w))}A.needsUpdate=true;u.sale=1;eau=m/P.count;
   if(eau>.02&&k<3){const g=(.85+1.25*nuit)*u.f;U[k].set(x,Z,c,s);C[k].set(u.co.r*g,u.co.g*g,u.co.b*g,u.l);k++}}
  else if(u.sale){u.sale=0;for(let q=0;q<P.count;q++)A.setW(q,u.f);A.needsUpdate=true}u.eau=eau}
 NEO.uNk.value=k}
