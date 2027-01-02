/* Le gazon, le foin, les fleurs pis les fougères autour de toi : des cartes faites avec de vraies plantes scannées (Poly Haven, CC0).
   Un carré de 6 m à la fois, toujours les mêmes plantes à la même place. Un seul coup de pinceau pour tout. */
import {HAUT} from './haut.js?v=2701012051';
import * as THREE from 'three';
import {REL} from './relief.js?v=2701012051';
import {ORN,ORN_GL} from './ornieres.js?v=2701012051';
import {opaque_} from './conifere.js?v=2701012051';
import {SAISON,tondu,bois,sable,partage,uTerrain,PHARE,PHARE_GL} from './terrain.js?v=2701012051';
/* [x, y, largeur, hauteur dans la planche ; largeur, hauteur en mètres] */
const T=[[0, 0, 1024, 64, 1.2, 0.075], [0, 64, 1024, 64, 1.2, 0.075], [0, 128, 1024, 64, 1.2, 0.075], [0, 192, 1024, 64, 1.2, 0.075], [1024, 0, 1024, 256, 1.6, 0.4], [0, 256, 1024, 256, 1.6, 0.4], [1024, 256, 1024, 256, 1.6, 0.4], [0, 512, 256, 256, 0.268, 0.268], [256, 512, 256, 256, 0.227, 0.227], [512, 512, 256, 256, 0.267, 0.267], [768, 512, 256, 256, 0.287, 0.287], [1024, 512, 256, 256, 1.029, 1.029], [1280, 512, 256, 256, 0.909, 0.909], [1536, 512, 256, 256, 0.638, 0.638], [1792, 512, 256, 256, 0.303, 0.303], [0, 768, 256, 256, 1.757, 1.757], [256, 768, 256, 256, 1.567, 1.567], [512, 768, 256, 256, 2.376, 2.376], [768, 768, 256, 256, 1.278, 1.278], [1024, 768, 256, 256, 0.607, 0.607], [1280, 768, 256, 256, 0.808, 0.808], [1536, 768, 256, 256, 1.351, 1.351], [1792, 768, 256, 256, 0.222, 0.222]];
const HAUTE=[4,5,6],FLEUR=[7,8,9,10],FOUG=[11,12,13],HERBE=[14,22],ARB=[15,16,17,18,19],SEC=[20,21];
const h2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
/* sous un pont, le sol est plus bas que la rue : rien ne pousse dans les airs */const trou=(x,z)=>{const R=REL;if(!R.creux)return false;const i=Math.round((x-R.x0)/R.pas),j=Math.round((z-R.z0)/R.pas);return(R.creux[j*R.NX+i]||0)>4};
/* les deux camps les plus proches : [x, z, rayon] — l’herbe est couchée en dessous de la tente pis pilée alentour */export const uCa={value:[new THREE.Vector4(),new THREE.Vector4()]};
export function herbe({groupe,petit,permis}){const s=SAISON.value,PAS=6,N=petit?5:9,CAP=petit?46:(s?132:26),RAY=(N-1)/2*PAS-1.5,TOT=N*N*CAP;
 const g=new THREE.InstancedBufferGeometry(),P=[],I=[];for(let q=0;q<3;q++){const o=P.length/3;for(const[x,y]of[[-.5,0],[.5,0],[.5,1],[-.5,1]])P.push(x,y,q*1.0472);I.push(o,o+1,o+2,o,o+2,o+3)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);
 const A=new THREE.InstancedBufferAttribute(new Float32Array(TOT*4),4),B=new THREE.InstancedBufferAttribute(new Float32Array(TOT*2),2);A.setUsage(THREE.DynamicDrawUsage);B.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aP',A);g.setAttribute('aT',B);g.instanceCount=0;
 const U={uT:{value:0},uJ:{value:new THREE.Vector2()},uR:{value:RAY},uK:{value:T.map(t=>new THREE.Vector4(t[0]/2048,1-(t[1]+t[3])/1024,t[2]/2048,t[3]/1024))},uD:{value:T.map(t=>new THREE.Vector2(t[4],t[5]))}};
 const map=new THREE.TextureLoader().load('m/arbres/herbes.webp?n=2');map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const m=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.12});opaque_(m);m.name='herbe';
 const teinte=['vec3 k=mix(vec3(1.15,.98,.66),vec3(.82,.70,.52),vH.y);','vec3 k=mix(vec3(1.25,1.22,.85),vec3(1.35,1.12,.80),vH.y);','vec3 k=mix(vec3(1.05,1.25,.78),vec3(1.32,1.28,.95),vH.y);','vec3 k=mix(vec3(1.42,1.08,.62),vec3(1.30,.86,.52),vH.y);'][s];
 m.onBeforeCompile=S=>{Object.assign(S.uniforms,U,PHARE,ORN,{uC:uTerrain.uC,uEc:uTerrain.uEc,uCa});S.vertexShader=S.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 aP;attribute vec2 aT;uniform float uT,uR;uniform vec2 uJ;uniform vec4 uCa[2];uniform vec4 uK[${T.length}];uniform vec2 uD[${T.length}];varying vec3 vH;varying float vPh;uniform vec2 uC;uniform float uEc;
/* le sol qu’on voit est fait de triangles : on plante le foin sur ces triangles-là, sinon il sort de terre coupé en pointes */
${PHARE_GL}${ORN_GL}#define RH_(q) relH((q)+vec2(uRelA.z,0.))
float surSol(vec2 p){float s=${(petit?2.5:2).toFixed(1)}*uEc;vec2 gc=floor(uC/(s*2.)+.5)*s*2.,g=(p-gc)/s,f=floor(g),t=g-f,o=gc+f*s,l=mod(f+${petit?'20.':'28.'},${petit?'5.':'7.'});float a=RH_(o),b=RH_(o+vec2(s,0.)),c=RH_(o+vec2(0.,s)),d=RH_(o+vec2(s));
 if(mod(l.x+l.y,2.)>.5)return t.x+t.y<1.?a+(b-a)*t.x+(c-a)*t.y:d+(c-d)*(1.-t.x)+(b-d)*(1.-t.y);return t.x>t.y?a+(b-a)*t.x+(d-b)*t.y:a+(c-a)*t.y+(d-c)*t.x;}`)
   .replace('#include <uv_vertex>','int ty=int(aT.x+.5);vMapUv=uK[ty].xy+vec2(position.x+.5,position.y*.985+.008)*uK[ty].zw;')
   .replace('#include <begin_vertex>','float ho=smoothstep(uR,uR*.70,distance(aP.xy,uJ)),an=aP.z+position.z;for(int i=0;i<2;i++)if(uCa[i].z>0.)ho*=smoothstep(uCa[i].z*.62,uCa[i].z,distance(aP.xy,uCa[i].xy));vec2 di=uD[ty]*aP.w;if(ty>19&&ty<22&&position.z>.5)di=vec2(0.);float ve=sin(uT*1.7+aP.x*.31+aP.y*.23)*.6+sin(uT*3.1+aP.x*.9)*.4;vec3 transformed=vec3(aP.x+cos(an)*position.x*di.x,position.y*di.y*ho-.012,aP.y-sin(an)*position.x*di.x);transformed.xz+=vec2(.8,.6)*ve*position.y*position.y*min(.07,di.y*.13);/* couché par les roues pis les pieds */if(uOrC.w>.5){float oc_=max(textureLod(uOr,aP.xy/uOrC.z,0.).r*orn_(aP.xy),textureLod(uOr,transformed.xz/uOrC.z,0.).r*orn_(transformed.xz));transformed.y=(transformed.y+.012)*(1.-.86*smoothstep(.05,.24,oc_)-.14*smoothstep(.24,.42,oc_))-.012;}vH=vec3(position.y,aT.y,aT.x);vPh=phareA(aP.xy);if(uRelA.x>.5&&ho>0.)transformed.y+=clamp(surSol(transformed.xz)-RH_(transformed.xz),-1.,1.)-.02-distance(transformed.xz,uC)*.0021;');
  S.fragmentShader=S.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vH;varying float vPh;').replace('#include <map_fragment>',`#include <map_fragment>\n${teinte}if(vH.z>6.5&&vH.z<10.5)k=mix(k,vec3(1.1),.7);${s?'':'if(vH.z>14.5&&vH.z<19.5){float g_=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=vec3(1.45,1.12,.80)*(g_*.9+.045);}if(vH.z>19.5&&vH.z<21.5)diffuseColor.rgb=diffuseColor.rgb*1.6+vec3(.05,.042,.035);'}diffuseColor.rgb*=k*(vH.z>6.5&&vH.z<10.5?mix(vec3(2.1,2.9,1.5),vec3(1.7),smoothstep(.05,.40,vH.x)):vec3(mix(vH.z<3.5?.95:.55,vH.z<3.5?1.30:1.12,smoothstep(0.,.55,vH.x))));`).replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/,'1.0').replace(/normal \*= faceDirection;/,'')).replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight+diffuseColor.rgb*vec3(1.,.93,.80)*vPh*.9,min(1.,diffuseColor.a*1.5));')};m.customProgramCacheKey=()=>'herbe6'+s;
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.name='herbe';o.matrixAutoUpdate=false;o.updateMatrix();groupe.add(o);
 const cases=new Array(N*N).fill(null),file=[];let ix=1e9,iz=1e9,dens=1;
 const choix=(L,r)=>L[Math.floor(r*L.length)%L.length];
 function semer(k,i,j){cases[k]=i+','+j;const a=A.array,b=B.array;let n=k*CAP;const fin=n+CAP;for(let q=0;q<CAP;q++){const r=h2(i*7.3+q*1.7,j*3.1+q),r2=h2(i*1.9+q*5.3,j*9.7-q),x=(i+r)*PAS,z=(j+r2)*PAS,u=h2(x*3.7,z*5.1),v=h2(z*2.3,x*8.9);
    const W=bois(x,z),to=tondu(x,z);let t=-1,e=.8+.45*v;
    if(W>2.6){t=s===0?(u<.022?choix(ARB,v):u<.04?choix(SEC,v):-1):u<.085?choix(FOUG,v):u<.125?choix(ARB,v):u<.155?choix(SEC,v):u<.23?choix(HERBE,v):u<.30?choix(HAUTE,v):-1;if(ARB.includes(t))e*=.62}
    else if(to>.2){if(s===0)continue;t=u<.034&&s<3?choix(FLEUR,v):/* un gazon tondu, ça a pas de grosses touffes foncées */-1;if(FLEUR.includes(t))e*=.50}
    else if(s===0){t=u<.30?choix(HAUTE,v):u<.33?choix(ARB,v):-1;e*=1.05;if(ARB.includes(t))e*=.6}
    else{t=u<.86?choix(HAUTE,v):u<.93&&s<3?choix(FLEUR,v):u<.955?choix(ARB,v):choix(HERBE,v);if(ARB.includes(t))e*=.6;else if(t>3&&t<7)e*=1.1+.5*h2(x*.11,z*.13)}
    if(t<0||sable(x,z)>.45&&h2(x*7.1,z*1.3)>.10||!permis(x,z,t)||trou(x,z))continue;a[n*4]=x;a[n*4+1]=z;a[n*4+2]=u*43.7;a[n*4+3]=e;b[n*2]=t;b[n*2+1]=h2(x*.37,z*.41)*.6+v*.4;n++}
  for(;n<fin;n++){a[n*4]=0;a[n*4+1]=-1e6;a[n*4+3]=0}
  A.addUpdateRange(k*CAP*4,CAP*4);B.addUpdateRange(k*CAP*2,CAP*2);A.needsUpdate=B.needsUpdate=true}
 return{objet:o,densite(d){dens=d},
  maj(dt,x,z){U.uT.value+=dt;U.uJ.value.set(x,z);const i=Math.floor(x/PAS),j=Math.floor(z/PAS);if(i!==ix||j!==iz){ix=i;iz=j;const M=(N-1)/2;file.length=0;for(let a=-M;a<=M;a++)for(let b=-M;b<=M;b++){const I_=i+a,J_=j+b,k=((I_%N+N)%N)*N+((J_%N+N)%N);if(cases[k]!==I_+','+J_)file.push([k,I_,J_,a*a+b*b])}file.sort((p,q)=>q[3]-p[3])}
   if(file.length){/* quelques carrés par image : ça saccade pas */const t0=performance.now();let n=0;while(file.length&&(n++<1||performance.now()-t0<1.6)){const[k,a,b]=file.pop();semer(k,a,b)}}
   g.instanceCount=TOT;o.visible=dens>0},
  /* tout d’un coup, quand on arrive */remplir(x,z){this.maj(0,x,z);while(file.length){const[k,a,b]=file.pop();semer(k,a,b)}A.clearUpdateRanges();B.clearUpdateRanges();A.needsUpdate=B.needsUpdate=true}}}
/* les brins : un vrai p’tit triangle par brin, tout calculé par la carte graphique (rien à envoyer), couleur prise dans la photo du sol */
export function brins({groupe,petit}){const s=SAISON.value;if(!s)return{maj(){},niveau(){}};const PS=1.5,M=petit?7:13,MU=petit?7:23,NB=petit?190:640,P=[],B=[];let q=11;const R=()=>(q=q*48271%2147483647)/2147483647;
 for(let i=0;i<NB;i++){const x=R()-.5,z=R()-.5,a=R()*6.283,h=R(),v=R();for(const k of[-1,1,0]){P.push(x,z,k);B.push(a,h,v)}}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('aB',new THREE.Float32BufferAttribute(B,3));
 const C=[];for(let i=0;i<MU;i++)for(let j=0;j<MU;j++)C.push([i-(MU-1)/2,j-(MU-1)/2]);C.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));const nU=C.filter(c=>Math.hypot(...c)<=MU/2+.2),nC=nU.filter(c=>Math.hypot(...c)<=M/2+.2);g.setAttribute('aC',new THREE.InstancedBufferAttribute(Float32Array.from(nU.flat()),2));g.instanceCount=nC.length;
 const U={uT:{value:0},uJ:{value:new THREE.Vector2()},uR:{value:M/2*PS-.4},...partage(petit)},/* la même matière que le sol : sinon, de jour, les brins ont pas la lumière du ciel pis font des p’tits traits noirs */m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,metalness:0});m.name='brins';
 m.onBeforeCompile=S=>{Object.assign(S.uniforms,U,ORN,{uCa});S.vertexShader=S.vertexShader.replace('#include <common>',`#include <common>
attribute vec3 aB;attribute vec2 aC;uniform float uT,uR;uniform vec2 uJ;uniform vec4 uCa[2];uniform sampler2D uNat,uMa;uniform vec4 uNa,uMc;uniform highp sampler2DArray uGr;varying vec3 vC;${ORN_GL}float hb(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`)
  .replace('#include <begin_vertex>',`vec2 ce=floor(uJ/${PS.toFixed(2)})+aC;float hc=hb(ce),ro=floor(hc*4.)*1.5707963;vec2 lo=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*position.xy,p0=(ce+.5+lo)*${PS.toFixed(2)};
vec4 nt=textureLod(uNat,(p0-uNa.xy)/(uNa.zw*8.),0.);float bo=nt.b*31.9,to=smoothstep(-1.5,1.5,(nt.g*255.-128.)*.5),de=(nt.r*255.-128.)*.5;vec2 mq=p0-uMc.xy;vec4 pv4=uMc.z>1.?textureLod(uMa,vec2(mq.x,-mq.y)/uMc.z*.5+.5,0.):vec4(0.);float pv=pv4.r,pe_=pv4.g;
float d_=distance(p0,uJ),ok=(1.-smoothstep(.25,.50,nt.a))*(1.-smoothstep(1.6,3.2,bo))*step(.7,de)*(1.-step(.25,pv))*(1.-step(.40,pe_))*(1.-smoothstep(uR*.62,uR,d_));
/* pas de gazon dans les ornières ni dans la bouette de la trail */if(uFinA.w>0.){vec2 fu=(p0-uFinA.xy)*uFinA.z+uFinA.z;if(fu.x>0.&&fu.y>0.&&fu.x<1.&&fu.y<1.){vec4 q_=textureLod(uFin,fu,0.);float l_=length((q_.gb-.50196)*10.04);ok*=max(smoothstep(.95,1.3,l_-q_.a*.45),(1.-smoothstep(.10,.24,l_))*(1.-step(.06,q_.a))*.8);}}
for(int i=0;i<2;i++)if(uCa[i].z>0.)ok*=smoothstep(uCa[i].z*.62,uCa[i].z,distance(p0,uCa[i].xy));
/* écrasé par les roues pis les pieds */if(uOrC.w>.5)ok*=1.-.93*smoothstep(.03,.15,textureLod(uOr,p0/uOrC.z,0.).r*orn_(p0));
float ha=mix(.20+.30*aB.y*aB.y,.045+.055*aB.y,to)*(.8+.4*hc)*ok,la=mix(.0085,.0078,to)*(1.+d_*.17)*step(.004,ha);float ti=1.-abs(position.z),ve=sin(uT*1.9+p0.x*.45+p0.y*.31)*.5+sin(uT*3.7+p0.x*1.3)*.25;
vec2 di=vec2(cos(aB.x),sin(aB.x)),pe=vec2(-di.y,di.x);vec2 pl=di*ha*(.25+.55*aB.z)+vec2(.8,.6)*ve*ha*.22;
vec3 transformed=vec3(p0.x+pe.x*position.z*la+pl.x*ti,ha*ti-.045,p0.y+pe.y*position.z*la+pl.y*ti);
vec3 c1=textureLod(uGr,vec3(p0*.40,1.),2.).rgb,c3=textureLod(uGr,vec3(p0*.32,3.),2.).rgb*mix(vec3(.72,1.05,.55),vec3(1.05,1.,.85),hc);vC=mix(c3,c1,to)*(.92+.62*ti)*(.80+.40*aB.z)*${['1.','vec3(1.12,1.,.86)','vec3(1.02,1.10,.92)','vec3(1.22,1.,.80)'][s]};`);
  S.fragmentShader=S.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>','diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/,'1.0').replace(/normal \*= faceDirection;/,''))};m.customProgramCacheKey=()=>'brins4'+s+(petit?1:0);
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.name='brins';o.matrixAutoUpdate=false;o.updateMatrix();groupe.add(o);
 return{objet:o,maj(dt,x,z){U.uT.value+=dt;U.uJ.value.set(x,z)},/* moins loin quand l’ordi force */niveau(n){if(HAUT.on&&!petit){g.instanceCount=nU.length;U.uR.value=MU/2*PS-.4;o.visible=true;return}const k=[1,.62,.30,0,0][n]??1;g.instanceCount=Math.round(nC.length*k);U.uR.value=Math.max(1,(M/2*PS-.4)*Math.sqrt(k));o.visible=k>0}}}
