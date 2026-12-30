/* La caméra pis les branches : on ne passe plus à travers les maisons ni les arbres. */
import * as THREE from 'three';
import {OX} from './quartier.js?v=2612301726';
import {ARBRES} from './realisme.js?v=2612301726';
import {obstacles} from './ville.js?v=2612301726';

export function solides({boites,lots,pente=()=>0,RX=7000}){
/* les maisons de la rue : des cases pleines calculées d'avance */
let rueVox=null,demande=false;const GX=-75,GZ=-70,C=.4,W=413,H=775;
function charger(){if(demande)return;demande=true;fetch('q/vox.bin').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{const d=new DataView(b),m=new Map();for(let i=0;i+6<=b.byteLength;i+=6)m.set(d.getUint32(i,true),d.getUint16(i+4,true));rueVox=m}).catch(e=>{demande=false;console.warn('volumes',e)})}
/* les arbres, rangés par carreau de 6 m */
const PAS=6,carreaux=new Map();let vus=0;
/* juste les bâtisses d’à côté, gardées tant qu’on change pas de carreau */let kx=1e9,kz=1e9,KL=[];const autour=(x,z)=>{const a=Math.floor(x/8),b=Math.floor(z/8);if(a!==kx||b!==kz){kx=a;kz=b;KL=lots((a+.5)*8,(b+.5)*8)}return KL};
function ranger(){let der=null;for(;vus<ARBRES.length;vus++){const [S,a]=ARBRES[vus];if(S!==der){der=S;S.updateWorldMatrix(true,false)}const e=S.matrixWorld.elements,x=a[0]+e[12],z=a[1]+e[14],o={x,z,h:a[2],r:a[3]};
    const k=Math.floor(x/PAS)*100003+Math.floor(z/PAS);(carreaux.get(k)||carreaux.set(k,[]).get(k)).push(o)}}
function arbres(x,z){ranger();const i=Math.floor(x/PAS),j=Math.floor(z/PAS),l=[];for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const c=carreaux.get(a*100003+b);if(c)l.push(...c)}return l}
/* les arbres qu'on touche en marchant (le bas des branches) */
const branches=(x,z,k=.6)=>x<OX+200&&x>OX-200?[]:arbres(x,z).filter(o=>(x-o.x)**2+(z-o.z)**2<Math.max(.3,o.r*k)**2); /* sur ta rue, les troncs sont déjà dans la grille des murs */
/* les maisons de la cour (le bungalow, le garage collé, l’abri) : x1,x2,z1,z2,hauteur */
const COUR=[[-5.6,1.2,-8.4,-4.8,3.7],[-8,-5.5,-8.2,-5.4,2.8],[1.55,4.15,-8.3,-5,2.3]];
const dans=(l,x,y,z)=>l.some(([x1,x2,z1,z2,h])=>x>x1&&x<x2&&z>z1&&z<z2&&y<h);
/* est-ce plein à ce point ? y = hauteur au-dessus du sol */
function plein(x,y,z){
  if(x<OX+200)y-=pente(x,z); /* sur ta rue, le terrain monte pis descend */
  ranger();const ci=Math.floor(x/PAS),cj=Math.floor(z/PAS);
  for(let a=ci-1;a<=ci+1;a++)for(let q=cj-1;q<=cj+1;q++){const c=carreaux.get(a*100003+q);if(c)for(const o of c)if(y<o.h){const r=o.r*.85*(1-y/o.h)+.12,dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz<r*r)return true}}
  if(x<OX+200){charger();if(!rueVox)return false;const i=Math.floor((x-OX-GX)/C),j=Math.floor((z-GZ)/C),n=Math.floor(y/.5);return i>=0&&j>=0&&i<W&&j<H&&n>=0&&n<16&&!!((rueVox.get(j*W+i)||0)&1<<n)}
  if(x>3000){for(const l of autour(x-RX,z)){if(l.libre)continue;const dx=x-RX-l.x,dz=z-l.z;const m=Math.max(12,(l.r||0)+1);if(Math.abs(dx)>m||Math.abs(dz)>m||y>Math.max(4.6,(l.h||0)+.6))continue;const s=Math.sin(l.t),c=Math.cos(l.t);if(Math.abs(dx*c-dz*s)<l.w/2&&Math.abs(dx*s+dz*c)<l.d/2)return true}return false}
  if(x>50)return y<4.5&&obstacles.some(o=>o.x2-o.x1>1&&x>o.x1&&x<o.x2&&z>o.z1&&z<o.z2);
  if(dans(COUR,x,y,z))return true;
  return boites().some(b=>b.max.y>y&&b.min.y<y&&x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z)}
/* jusqu'où on voit sans rien traverser (0 à 1), de la tête vers la caméra */
const P=new THREE.Vector3();
function libre(de,a){const d=P.copy(a).sub(de).length(),n=Math.max(1,Math.ceil(d/.18)),lx=-(a.z-de.z),lz=a.x-de.x,ll=Math.hypot(lx,lz)||1,ex=lx/ll*.2,ez=lz/ll*.2;
  for(let i=1;i<=n;i++){const t=i/n;if(t*d<.45)continue;const x=de.x+(a.x-de.x)*t,y=de.y+(a.y-de.y)*t,z=de.z+(a.z-de.z)*t;if(plein(x,y,z)||plein(x+ex,y,z+ez)||plein(x-ex,y,z-ez))return Math.max(0,(i-1)/n-.25/d)}return 1}
/* place la caméra : la vue voulue, sinon plus haut, sinon plus près. En douceur quand ça se dégage. */
const tete=new THREE.Vector3(),essai=new THREE.Vector3(),voulu=new THREE.Vector3();let avant=0,h=1,plus=0;
/* on adoucit seulement le rapprochement pis la hauteur : la direction suit la caméra tout de suite */
function placer(cam,pos){tete.set(pos.x,1.55,pos.z);const dx=cam.position.x-pos.x,dy=cam.position.y-tete.y,dz=cam.position.z-pos.z;
  if(plein(tete.x,tete.y,tete.z)){h=1;plus=0;return} /* sous un abri : on garde la vue normale */
  let meilleur=-1,bh=1,bplus=0;
  /* on se rapproche par-dessus l’épaule avant de monter dans les airs */for(const [k,monte] of[[1,0],[.8,.25],[.6,.4],[.45,.5],[.32,.5],[.5,1.5],[.3,2.2]]){essai.set(pos.x+dx*k,tete.y+dy*Math.min(1,k+.35)+monte,pos.z+dz*k);const f=libre(tete,essai),loin=f*essai.distanceTo(tete),note=loin-monte*.75;
    if(note>meilleur){meilleur=note;voulu.lerpVectors(tete,essai,f);bh=k*f;bplus=voulu.y-tete.y-dy}if(f===1&&loin>1.25||loin>2.6)break}
  const t=performance.now(),dt=Math.min(.1,(t-avant)/1000);avant=t;
  if(dt>=.1){h=bh;plus=bplus}else{const v=Math.min(1,dt*(bh<h?14:4));h+=(bh-h)*v;plus+=(bplus-plus)*v}
  essai.set(pos.x+dx*h,tete.y+dy+plus,pos.z+dz*h);
  if(libre(tete,essai)<.999){h=bh;plus=bplus;essai.set(pos.x+dx*h,tete.y+dy+plus,pos.z+dz*h)}
  if(h<.995||Math.abs(plus)>.02){cam.position.copy(essai);cam.lookAt(pos.x,1.05,pos.z)}}
return{plein,libre,placer,branches,pret:()=>!!rueVox,charger};
}
