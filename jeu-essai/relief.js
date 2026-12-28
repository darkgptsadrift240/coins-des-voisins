/* Le vrai relief de Sainte-Brigitte. Le jeu, lui, continue de penser « à plat » : c’est la carte graphique qui monte pis descend tout ce qui se dessine,
   par rapport à la hauteur où tu te trouves. Les montagnes, les côtes, les chars, le monde, les maisons : tout suit pareil.
   Hauteurs : tuiles libres d’AWS Terrain Tiles (données ouvertes), rues adoucies pis rivière mise à niveau par nous. */
import * as THREE from 'three';
import {inscrire} from './leger.js?v=2612281157';
import {uClarte} from './clarte.js?v=2612281157';
export const REL={on:false,h0:0,X:0,pret:false,NX:0,NZ:0,x0:0,z0:0,pas:10,H:null,creux:null,tex:null,normales:null,bord:4000};
const U={uRel:{value:null},uRelA:{value:new THREE.Vector4(0,0,0,0)},uRelB:{value:new THREE.Vector4(0,0,.1,0)}};
export const relU=U;
/* hauteur en mètres, dans le repère de la carte */
export function hauteur(x,z){const R=REL;if(!R.H)return 0;let u=(x-R.x0)/R.pas,v=(z-R.z0)/R.pas;u=u<0?0:u>R.NX-1.001?R.NX-1.001:u;v=v<0?0:v>R.NZ-1.001?R.NZ-1.001:v;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*R.NX+i,H=R.H;return(H[k]*(1-f)+H[k+1]*f)*(1-g)+(H[k+R.NX]*(1-f)+H[k+R.NX+1]*f)*g}
/* autour des ponts, le terrain est creusé pour laisser passer l’eau : de combien, en mètres */
export function trou(x,z){const R=REL,K=R.creux;if(!K)return 0;const u=(x-R.x0)/R.pas,v=(z-R.z0)/R.pas,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>R.NX-3||j>R.NZ-3)return 0;const n=R.NX,k=(j-1)*n+i-1;let q=0;for(let b=0;b<4;b++){const o=k+b*n;q|=K[o]|K[o+1]|K[o+2]|K[o+3]}if(!q)return 0;/* le vrai fond, en courbe douce : la même que la carte graphique */const B=t=>[(1-t)**3/6,(4-6*t*t+3*t*t*t)/6,(1+3*t+3*t*t-3*t*t*t)/6,t*t*t/6],a=B(u-i),c=B(v-j),H=R.H;let s=0;for(let b=0;b<4;b++)for(let d=0;d<4;d++){const o=k+b*n+d;s+=c[b]*a[d]*(H[o]-K[o]/10)}return Math.max(0,hauteur(x,z)-s)}
/* de combien c’est plus haut que toi ; x dans le repère du jeu */
export const dy=(x,z)=>REL.on&&x>3000?hauteur(x-REL.X,z)-REL.h0:0;
export const pente=(x,z,dx,dz,l=2)=>REL.H?(hauteur(x+dx*l,z+dz*l)-hauteur(x-dx*l,z-dz*l))/(2*l):0;
/* à chaque image, avant de dessiner */
export function suivre(la,x,z){const on=la&&REL.pret&&x-REL.X<REL.bord;REL.on=on;if(on)REL.h0=hauteur(x-REL.X,z);U.uRelA.value.set(on?1:0,REL.h0,REL.X,0)}
let lisse_=false;export const lisse=v=>{lisse_=v};
export const DECL={toString(){return(lisse_?'\n#define REL_LISSE\n':'')+DECL_}};
const DECL_=`
uniform highp sampler2D uRel;uniform highp vec4 uRelA;uniform highp vec4 uRelB;
#ifdef REL_LISSE
float relH(vec2 p){return textureLod(uRel,((p-vec2(uRelA.z,0.)-uRelB.xy)*uRelB.z+.5)/vec2(textureSize(uRel,0)),0.).r;}
#else
float relH(vec2 p){ivec2 n=textureSize(uRel,0);vec2 g=clamp((p-vec2(uRelA.z,0.)-uRelB.xy)*uRelB.z,vec2(0.),vec2(n)-1.001),f=floor(g),t=g-f;ivec2 i=ivec2(f);
return mix(mix(texelFetch(uRel,i,0).r,texelFetch(uRel,i+ivec2(1,0),0).r,t.x),mix(texelFetch(uRel,i+ivec2(0,1),0).r,texelFetch(uRel,i+ivec2(1,1),0).r,t.x),t.y);}
#endif
`;
const PROJ=v=>`vec4 mvPosition=vec4(transformed,1.);float relDy=0.;
#ifdef USE_BATCHING
mvPosition=batchingMatrix*mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
if(uRelA.x>.5){vec2 rR=(modelMatrix*mvPosition).xz;
#ifdef USE_INSTANCING
${v?'':'rR=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xz;'}
#endif
if(rR.x>3000.)relDy=relH(rR)-uRelA.y;}
mvPosition=modelViewMatrix*mvPosition;mvPosition.xyz+=viewMatrix[1].xyz*relDy;
gl_Position=projectionMatrix*mvPosition;
`;
function retoucher(s,m){if(!m||m.plat||/^Background/.test(m.name)||s.vertexShader.includes('float relH('))return;/* pas deux fois *//* le ciel, lui, monte pas avec les côtes */let v=s.vertexShader,ok=false;
 if(v.includes('#include <project_vertex>')){v=v.replace('#include <project_vertex>',PROJ(m.relV));ok=true;if(v.includes('#include <worldpos_vertex>'))v=v.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nworldPosition.y+=relDy;\n#endif')}
 else if(v.includes('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );')){/* les images qui font face */v=v.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );','vec4 mvPosition=modelViewMatrix*vec4(0.,0.,0.,1.);if(uRelA.x>.5&&modelMatrix[3].x>3000.)mvPosition.xyz+=viewMatrix[1].xyz*(relH(modelMatrix[3].xz)-uRelA.y);');ok=true}
 if(!ok)return;s.vertexShader=DECL+v;s.uniforms.uRel=U.uRel;s.uniforms.uRelA=U.uRelA;s.uniforms.uRelB=U.uRelB}
/* toutes les matières passent par ici, celles d’hier comme celles de demain */
let branche=false;
export function brancher(){if(branche)return;branche=true;const P=THREE.Material.prototype,rien=function(){},vide=enrober(rien);function enrober(f){const w=function(s,r){inscrire(this);if(s.uniforms.envMap){s.uniforms.uAP=uClarte.uAP;s.uniforms.uAN=uClarte.uAN}f.call(this,s,r);retoucher(s,this)};w.toString=()=>f.toString()+'/relief';w.f=f;return w}
 Object.defineProperty(P,'onBeforeCompile',{configurable:true,get(){return this._obc||vide},set(f){if(!f){this._obc=null;return}this._obc=f.f?f:enrober(f)}});
 const cle=P.customProgramCacheKey;P.customProgramCacheKey=function(){return cle.call(this)+(this.plat?'P':'')+(this.relV?'V':'')};
 /* ce qu’on voit ou pas : la boule autour de chaque objet monte aussi */
 const F=THREE.Frustum.prototype,is=F.intersectsSphere,S=new THREE.Sphere();F.intersectsSphere=function(s){if(!REL.on||s.center.x<3000)return is.call(this,s);S.center.copy(s.center);S.center.y+=dy(s.center.x,s.center.z);S.radius=s.radius*1.22;return is.call(this,S)};
 /* les noms pis les bulles écrits par-dessus l’image */
 const V=THREE.Vector3.prototype,pr=V.project;V.project=function(c){if(REL.on&&this.x>3000)this.y+=dy(this.x,this.z);return pr.call(this,c)}}
/* deux images : les hauteurs (rouge = gros, vert = fin, bleu = le creux sous les ponts) */
export async function charger(url,[NX,NZ,x0,z0,pas,base,ech],X){if(REL.pret)return;const im=await new Promise((o,n)=>{const i=new Image();i.onload=()=>o(i);i.onerror=n;i.src=url}),c=document.createElement('canvas');c.width=NX;c.height=NZ;const g=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});g.drawImage(im,0,0);const D=g.getImageData(0,0,NX,NZ).data,H=new Float32Array(NX*NZ),K=new Uint8Array(NX*NZ);for(let i=0;i<H.length;i++){H[i]=(D[i*4]*256+D[i*4+1])/ech+base;K[i]=D[i*4+2]}
 Object.assign(REL,{NX,NZ,x0,z0,pas,H,creux:K,X})}
/* un terrain de commerce : bien à plat, avec un talus doux autour */
export function aplanir(l,av,cote=3,bas=17){const R=REL,s=Math.sin(l.t),c=Math.cos(l.t),y=l.niv,L=l.d+av,cz=(av)/2,mx=Math.hypot(l.w/2+cote,L/2+3)+26;for(let j=Math.max(0,Math.floor((l.z-mx-R.z0)/R.pas));j<=Math.min(R.NZ-1,(l.z+mx-R.z0)/R.pas);j++)for(let i=Math.max(0,Math.floor((l.x-mx-R.x0)/R.pas));i<=Math.min(R.NX-1,(l.x+mx-R.x0)/R.pas);i++){const dx=i*R.pas+R.x0-l.x,dz=j*R.pas+R.z0-l.z,u=Math.abs(dx*c-dz*s)-l.w/2-cote,v=Math.abs(dx*s+dz*c-cz)-L/2-2,e=Math.hypot(Math.max(0,u),Math.max(0,v))-R.pas*.95;const k=e<=0?1:e<bas?1-e/bas:0;if(k>0){const q=k*k*(3-2*k),n=j*R.NX+i;R.H[n]=R.H[n]*(1-q)+y*q}}}
/* quand tout est placé : on l’envoie à la carte graphique */
export function finirRelief(){const{H,NX,NZ,x0,z0,pas,creux:K}=REL;if(REL.pret)return;const t=new THREE.DataTexture(H,NX,NZ,THREE.RedFormat,THREE.FloatType);t.internalFormat='R32F';/* la carte graphique fait la moyenne elle-même : une lecture par point au lieu de quatre */t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;REL.tex=U.uRel.value=t;U.uRelB.value.set(x0,z0,1/pas,0);
 /* la lumière sur les montagnes */const N=new Uint8Array(NX*NZ*4);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,a=H[j*NX+Math.max(0,i-1)],b=H[j*NX+Math.min(NX-1,i+1)],d=H[Math.max(0,j-1)*NX+i],e=H[Math.min(NZ-1,j+1)*NX+i],nx=(a-b)/(2*pas),nz=(d-e)/(2*pas),l=1/Math.hypot(nx,1,nz);N[k*4]=(nx*l*.5+.5)*255;N[k*4+1]=(nz*l*.5+.5)*255;N[k*4+2]=K[k];N[k*4+3]=255}
 const n=new THREE.DataTexture(N,NX,NZ,THREE.RGBAFormat);n.minFilter=THREE.LinearMipmapLinearFilter;n.magFilter=THREE.LinearFilter;n.generateMipmaps=true;n.needsUpdate=true;REL.normales=n;REL.pret=true}
