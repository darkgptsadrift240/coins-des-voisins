/* Le vrai relief de Sainte-Brigitte. Le jeu, lui, continue de penser « à plat » : c’est la carte graphique qui monte pis descend tout ce qui se dessine,
   par rapport à la hauteur où tu te trouves. Les montagnes, les côtes, les chars, le monde, les maisons : tout suit pareil.
   Hauteurs : tuiles libres d’AWS Terrain Tiles (données ouvertes), rues adoucies pis rivière mise à niveau par nous. */
import * as THREE from 'three';
import {PHARE,PHARE_GL} from './phare.js?v=2701021332';
import {inscrire} from './leger.js?v=2701021332';
import {uClarte} from './clarte.js?v=2701021332';
export const REL={/* les roches plus basses que ça passent sous les roues (la vraie physique les monte) */passe:0,on:false,h0:0,X:0,pret:false,NX:0,NZ:0,x0:0,z0:0,pas:10,H:null,creux:null,tex:null,normales:null,bord:4000};
const U={uFin:{value:null},uFinA:{value:new THREE.Vector4(0,0,0,0)},uRel:{value:null},uRelA:{value:new THREE.Vector4(0,0,0,0)},uRelB:{value:new THREE.Vector4(0,0,.1,0)}};
export const relU=U;
/* hauteur en mètres, dans le repère de la carte */
export function hauteurBase(x,z){const R=REL;if(!R.H)return 0;let u=(x-R.x0)/R.pas,v=(z-R.z0)/R.pas;u=u<0?0:u>R.NX-1.001?R.NX-1.001:u;v=v<0?0:v>R.NZ-1.001?R.NZ-1.001:v;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*R.NX+i,H=R.H;return(H[k]*(1-f)+H[k+1]*f)*(1-g)+(H[k+R.NX]*(1-f)+H[k+R.NX+1]*f)*g}
/* le p’tit relief au laser (2 m), par-dessus la grande carte : ornières, fossés, buttes. Des tuiles de 512 m, seulement où y a pas de rue ni de maison, demandées quand tu t’approches */
const PT_=(()=>{try{return matchMedia('(max-width:820px)').matches}catch(e){return false}})(),NF=PT_?3:5;
const FN={d:null,T:new Map(),n:256,pas:2,x0:0,z0:0,ech:.05,W:256*NF,i:1e9,j:1e9,buf:null,t:null,v:0,q:0};
export function finA(x,z){if(!FN.d)return 0;const u=(x-FN.x0)/FN.pas,v=(z-FN.z0)/FN.pas,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,n=FN.n;let a=0,D=null,k=1e9;const q=(p,r)=>{const m=Math.floor(p/n),o=Math.floor(r/n),c=o*4096+m;if(c!==k){k=c;D=FN.T.get(c)||null}return D&&D.a?D.a[(r-o*n)*n+p-m*n]-128:0};const A=q(i,j),B=q(i+1,j),C=q(i,j+1),E=q(i+1,j+1);if(!(A||B||C||E))return 0;a=(A*(1-f)+B*f)*(1-g)+(C*(1-f)+E*f)*g;return a*FN.ech}
export const hauteur=(x,z)=>hauteurBase(x,z)+finA(x,z);
/* le pont de la trail (pontrail.js) : sur = t’es dessus ; h = la hauteur du tablier, ou null à côté. Le même endroit a deux sols : le tablier pis le fond de la rivière */
export const PONT={sur:false,h:()=>null,proche:()=>false,permis:()=>null,libre:()=>true,x:1e9,z:0};
/* le sol où t’es pour vrai */export const socle=(x,z)=>{if(PONT.sur){const t=PONT.h(x,z);if(t!==null)return t}return hauteur(x,z)};
const suivrePont=(x,z)=>{const t=PONT.proche(x,z)?PONT.h(x,z):null;if(t===null)PONT.sur=false;else if(!PONT.sur){const h=hauteur(x,z);/* on monte dessus par les bouts, où la terre est de niveau. Si on vient d’apparaître là, on regarde juste le sol */if(h>t-.55||Math.hypot(x-PONT.x,z-PONT.z)<4&&REL.h0>t-.55&&PONT.h(PONT.x,PONT.z)!==null&&REL.h0>h+.6)PONT.sur=true}PONT.x=x;PONT.z=z};
/* la trail la plus proche : v = vers le centre en demi-largeurs, d = distance (1 = le bord), b = bouette 0 à 1 */
export function trailA(x,z){if(!FN.d)return null;const u=(x-FN.x0)/FN.pas,v=(z-FN.z0)/FN.pas,i=Math.floor(u),j=Math.floor(v),n=FN.n,m=Math.floor(i/n),o=Math.floor(j/n),t=FN.T.get(o*4096+m);if(!t?.p)return null;const f=u-i,g=v-j,A=t.p,X=i-m*n,Z=j-o*n,X2=Math.min(n-1,X+1),Z2=Math.min(n-1,Z+1),q=k=>(A[(Z*n+X)*3+k]*(1-f)+A[(Z*n+X2)*3+k]*f)*(1-g)+(A[(Z2*n+X)*3+k]*(1-f)+A[(Z2*n+X2)*3+k]*f)*g,vx=(q(0)-128)/25.4,vz=(q(1)-128)/25.4,d=Math.hypot(vx,vz);if(d>4)return null;/* entre deux points qui regardent à l’opposé, la moyenne passe par zéro : c’est pas une trail. Le milieu que montre le point le plus proche doit être le même que le mien */if(d<2.6){const e=((g<.5?Z:Z2)*n+(f<.5?X:X2))*3;if(Math.hypot((A[e]-128)/25.4+((f<.5?0:1)-f)*FN.pas-vx,(A[e+1]-128)/25.4+((g<.5?0:1)-g)*FN.pas-vz)>2)return null}return{vx,vz,d,b:q(2)/255}}
export async function chargerFin(){if(FN.d)return;try{const r=await fetch('q/fin/fin.json?n=3');if(!r.ok)return;const d=await r.json();Object.assign(FN,{n:d.n,pas:d.pas,x0:d.x0,z0:d.z0,ech:d.ech});const met=(c,k)=>{const[i,j]=c.split('_').map(Number),K=j*4096+i;let t=FN.T.get(K);if(!t)FN.T.set(K,t={i,j,a:null,p:null,h:false,s:false,e:0});t[k]=true};for(const c of d.t)met(c,'h');for(const c of d.s||[])met(c,'s');FN.d=d;if(SC.size)for(const q of SC.values())semer(q)}catch(e){}}
const cFin=()=>{if(!FN.c){FN.c=document.createElement('canvas');FN.c.width=FN.c.height=FN.n;FN.g=FN.c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'})}return FN.g};
const imageFin=(nom,f,r=0)=>{const m=new Image();m.onload=()=>{const g=cFin(),n=FN.n;g.drawImage(m,0,0);f(g.getImageData(0,0,n,n).data,n*n);FN.v++};m.onerror=()=>{if(r<5)setTimeout(()=>imageFin(nom,f,r+1),2500*(r+1))};m.src='q/fin/'+nom+'.webp?n=3'};
function tuileFin(t){t.e=1;const c=t.i+'_'+t.j;if(t.h)imageFin(c,(D,N)=>{const a=new Uint8Array(N);for(let i=0;i<N;i++)a[i]=D[i*4+1];t.a=a;if(SC.size)repeindre(t)});if(t.s)imageFin(c+'_t',(D,N)=>{const a=new Uint8Array(N*3);for(let i=0;i<N;i++){a[i*3]=D[i*4];a[i*3+1]=D[i*4+1];a[i*3+2]=D[i*4+2]}t.p=a;if(SC.size)repeindre(t)})}
/* Les trous faits à la main (l’aventure, « Bâtis ton trou ») : on repeint les p’tites tuiles du laser, pis tout suit : l’œil, les roues, les bonhommes, la carte.
   Une zone : x, z le milieu ; c son cap ; L, W sa longueur pis sa largeur, en mètres ; p de combien c’est creux (négatif : une butte) ; b la bouette, 0 à 1 ; rim le bourrelet du bord (0 à 1) */
const SC=new Map(),sdx=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
function repeindre(t){const n=FN.n,P=FN.pas,X0=FN.x0+t.i*n*P,Z0=FN.z0+t.j*n*P,M=n*P,Q=[...SC.values()].filter(q=>{const r=Math.hypot(q.L,q.W)*.8+4;return q.x+r>X0&&q.x-r<X0+M&&q.z+r>Z0&&q.z-r<Z0+M});
 if(t.a0!==undefined){t.a=t.a0;t.p=t.p0;if(!Q.length){delete t.a0;delete t.p0;return}}else if(!Q.length)return;/* la vraie tuile est pas arrivée encore : on revient quand elle est là */if(t.h&&!t.a||t.s&&!t.p)return;t.a0=t.a;t.p0=t.p;
 const a=t.a0?t.a0.slice():new Uint8Array(n*n).fill(128),p=t.p0?t.p0.slice():new Uint8Array(n*n*3);if(!t.p0)for(let i=0;i<n*n;i++){p[i*3]=255;p[i*3+1]=128}
 for(const q of Q){const s=Math.sin(q.c),c=Math.cos(q.c),R=Math.hypot(q.L,q.W)*.8+4,i0=Math.max(0,Math.ceil((q.x-R-X0)/P)),i1=Math.min(n-1,Math.floor((q.x+R-X0)/P)),j0=Math.max(0,Math.ceil((q.z-R-Z0)/P)),j1=Math.min(n-1,Math.floor((q.z+R-Z0)/P)),l=Math.max(0,q.L-q.W)/2,hw=q.W/2,rim=q.rim??.18;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=X0+i*P-q.x,dz=Z0+j*P-q.z,u=dx*s+dz*c,v=dx*c-dz*s,d=Math.cbrt((Math.abs(u)*2/q.L)**3+(Math.abs(v)*2/q.W)**3),k=j*n+i;if(d>1.7)continue;
   const h=-q.p*(1-sdx(q.raide??.45,1.04,d))+Math.abs(q.p)*rim*sdx(.95,1.15,d)*(1-sdx(1.2,1.7,d));if(h)a[k]=Math.max(0,Math.min(255,Math.round(a[k]+h/FN.ech)));
   if(q.b>0){const b=q.b*(1-sdx(.80,1.14,d)),uu=u<-l?-l:u>l?l:u,ex=uu-u,ev=-v,vx=(ex*s+ev*c)/hw,vz=(ex*c-ev*s)/hw,D=Math.hypot(vx,vz),ax=(p[k*3]-128)/25.4,az=(p[k*3+1]-128)/25.4;if(D<Math.hypot(ax,az)&&D<4){p[k*3]=Math.round(vx*25.4+128);p[k*3+1]=Math.round(vz*25.4+128)}p[k*3+2]=Math.max(p[k*3+2],Math.round(b*255))}}}
 t.a=a;t.p=p}
/* les tuiles que la zone touche : celles qui existent pas encore naissent plates */const semer=(q,cree=true)=>{const M=FN.n*FN.pas,R=Math.hypot(q.L,q.W)*.8+4;for(let j=Math.floor((q.z-R-FN.z0)/M);j<=Math.floor((q.z+R-FN.z0)/M);j++)for(let i=Math.floor((q.x-R-FN.x0)/M);i<=Math.floor((q.x+R-FN.x0)/M);i++){const K=j*4096+i;let t=FN.T.get(K);if(!t){if(!cree)continue;FN.T.set(K,t={i,j,a:null,p:null,h:false,s:false,e:1})}repeindre(t)}FN.v++};
/* le fond de ces trous-là peut être plus mou que nature : dur, 0 à 1 */export function dureteA(x,z){let m=0;for(const q of SC.values()){if(!q.dur)continue;const dx=x-q.x,dz=z-q.z;if(dx*dx+dz*dz>q.L*q.L*.36+4)continue;const s=Math.sin(q.c),c=Math.cos(q.c),u=dx*s+dz*c,v=dx*c-dz*s,d=Math.cbrt((Math.abs(u)*2/q.L)**3+(Math.abs(v)*2/q.W)**3);if(d<1)m=Math.max(m,q.dur*(1-sdx(.60,1,d)))}return m}
/* en dedans d’un trou creusé : rien pousse là */export function creuseA(x,z){for(const q of SC.values()){const dx=x-q.x,dz=z-q.z;if(Math.abs(dx)>q.L+4||Math.abs(dz)>q.L+4||!(q.b>0||q.p>.2))continue;const s=Math.sin(q.c),c=Math.cos(q.c),u=dx*s+dz*c,v=dx*c-dz*s;if((Math.abs(u)*2/q.L)**3+(Math.abs(v)*2/q.W)**3<1.06)return true}return false}
const SCF=[];/* prévenir ceux qui ont planté de quoi là */export const quandSculpte=f=>{SCF.push(f)};
/* mettre, changer ou ôter (q = null) un trou */export function sculpter(id,q){const v=SC.get(id);if(!q&&!v)return;if(q)SC.set(id,q);else SC.delete(id);for(const f of SCF){if(v)f(v);if(q)f(q)}if(!FN.d)return;if(v)semer(v,false);if(q)semer(q)}
/* la fenêtre envoyée à la carte graphique (2,5 km ; 1,5 km sur téléphone) : refaite quand tu changes de tuile ou quand une tuile arrive. rouge = hauteur, vert-bleu = vers le centre de la trail, alpha = bouette */
function suivreFin(x,z){if(!FN.d)return;const n=FN.n,L=n*FN.pas,c=(NF-1)/2,i=Math.floor((x-FN.x0)/L)-c,j=Math.floor((z-FN.z0)/L)-c;if(i===FN.i&&j===FN.j){if(FN.v===FN.vu)return;const t=performance.now();if(t-FN.q<350)return;FN.q=t}const W=FN.W;let des=false;for(let b=0;b<NF;b++)for(let a=0;a<NF;a++){const t=FN.T.get((j+b)*4096+i+a);if(t){des=true;if(!t.e)tuileFin(t)}}
 FN.i=i;FN.j=j;FN.vu=FN.v;if(!des){U.uFinA.value.w=0;return}if(!FN.buf){FN.buf=new Uint8Array(W*W*4);FN.u=new Uint32Array(FN.buf.buffer);FN.t=new THREE.DataTexture(FN.buf,W,W,THREE.RGBAFormat,THREE.UnsignedByteType);FN.t.minFilter=FN.t.magFilter=THREE.LinearFilter;FN.t.generateMipmaps=false;U.uFin.value=FN.t}
 const VIDE=0x0080FF80;/* hauteur 128, vers le centre (loin, 0), pas de bouette */for(let b=0;b<NF;b++)for(let a=0;a<NF;a++){const t=FN.T.get((j+b)*4096+i+a),A=t?.a,P=t?.p;for(let y=0;y<n;y++){let o=(b*n+y)*W+a*n;if(!A&&!P){FN.u.fill(VIDE,o,o+n);continue}let k=y*n;for(let q=0;q<n;q++,o++,k++)FN.u[o]=(A?A[k]:128)|(P?P[k*3]<<8|P[k*3+1]<<16|P[k*3+2]<<24:0x0080FF00)}}
 FN.t.needsUpdate=true;U.uFinA.value.set(FN.x0+i*L,FN.z0+j*L,1/(W*FN.pas),FN.ech*255)}
/* autour des ponts, le terrain est creusé pour laisser passer l’eau : de combien, en mètres */
export function trou(x,z){const R=REL,K=R.creux;if(!K)return 0;const u=(x-R.x0)/R.pas,v=(z-R.z0)/R.pas,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>R.NX-3||j>R.NZ-3)return 0;const n=R.NX,k=(j-1)*n+i-1;let q=0;for(let b=0;b<4;b++){const o=k+b*n;q|=K[o]|K[o+1]|K[o+2]|K[o+3]}if(!q)return 0;/* le vrai fond, en courbe douce : la même que la carte graphique */const B=t=>[(1-t)**3/6,(4-6*t*t+3*t*t*t)/6,(1+3*t+3*t*t-3*t*t*t)/6,t*t*t/6],a=B(u-i),c=B(v-j),H=R.H;let s=0;for(let b=0;b<4;b++)for(let d=0;d<4;d++){const o=k+b*n+d;s+=c[b]*a[d]*(H[o]-K[o]/10)}return Math.max(0,hauteurBase(x,z)-s)}
/* de combien c’est plus haut que toi ; x dans le repère du jeu */
export const dy=(x,z)=>REL.on&&x>3000?hauteur(x-REL.X,z)-REL.h0:0;
export const pente=(x,z,dx,dz,l=2)=>REL.H?(hauteur(x+dx*l,z+dz*l)-hauteur(x-dx*l,z-dz*l))/(2*l):0;
/* à chaque image, avant de dessiner */
export function suivre(la,x,z){const on=la&&REL.pret&&x-REL.X<REL.bord;REL.on=on;if(on)suivreFin(x-REL.X,z);if(on){suivrePont(x-REL.X,z);REL.h0=socle(x-REL.X,z)}else PONT.sur=false;U.uRelA.value.set(on?1:0,REL.h0,REL.X,0)}
let lisse_=false;export const lisse=v=>{lisse_=v};
export const DECL={toString(){return(lisse_?'\n#define REL_LISSE\n':'')+DECL_}};
const DECL_=`
uniform highp sampler2D uRel;uniform mediump sampler2D uFin;uniform highp vec4 uFinA;uniform highp vec4 uRelA;
float finH(vec2 p){if(uFinA.w<=0.)return 0.;vec2 u=(p-vec2(uRelA.z,0.)-uFinA.xy)*uFinA.z+.5*uFinA.z*2.;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;return(textureLod(uFin,u,0.).r-.50196)*uFinA.w;}
uniform highp vec4 uRelB;
#ifdef REL_LISSE
float relH(vec2 p){return textureLod(uRel,((p-vec2(uRelA.z,0.)-uRelB.xy)*uRelB.z+.5)/vec2(textureSize(uRel,0)),0.).r+finH(p);}
#else
float relH(vec2 p){ivec2 n=textureSize(uRel,0);vec2 g=clamp((p-vec2(uRelA.z,0.)-uRelB.xy)*uRelB.z,vec2(0.),vec2(n)-1.001),f=floor(g),t=g-f;ivec2 i=ivec2(f);
return mix(mix(texelFetch(uRel,i,0).r,texelFetch(uRel,i+ivec2(1,0),0).r,t.x),mix(texelFetch(uRel,i+ivec2(0,1),0).r,texelFetch(uRel,i+ivec2(1,1),0).r,t.x),t.y)+finH(p);}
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
if(rR.x>3000.)relDy=relH(rR)-uRelA.y;/* un char avec la vraie physique : il est raide, il se place lui-même */if(modelMatrix[3].w>1.5)relDy=(modelMatrix[3].w-2.)*1000.;}
mvPosition=modelViewMatrix*mvPosition;mvPosition.xyz+=viewMatrix[1].xyz*relDy;
gl_Position=projectionMatrix*mvPosition;
`;
/* les phares du char éclairent tout ce qui est en avant : arbres, maisons, poteaux, chars. phare.js donne la formule, ici on la pose dans toutes les matières */
function eclairer(s,m){const f=s.fragmentShader;if(f.includes('phareA(')||m.name==='herbe'||!f.includes('#include <lights_fragment_begin>'))return false;const ou=f.includes('#include <opaque_fragment>')?'#include <opaque_fragment>':(f.match(/gl_FragColor\s*=\s*vec4\(\s*outgoingLight/)||[])[0];if(!ou)return false;Object.assign(s.uniforms,PHARE);s.fragmentShader=f.replace('#include <common>','#include <common>\nvarying vec3 vPhW;\n'+PHARE_GL).replace(ou,`if(uPhI>0.){float p_=phareA(vPhW.xz);if(p_>.004){vec2 q_=uPh.xy-vPhW.xz;float f_=length(q_);vec3 nW_=normalize((vec4(normal,0.)*viewMatrix).xyz);/* le faisceau monte un peu avec la distance, pas jusqu’en haut des arbres */outgoingLight+=min(diffuseColor.rgb*2.1+.02,vec3(.95))*vec3(1.,.93,.80)*p_*(.30+.95*clamp(dot(nW_,normalize(vec3(q_.x,f_*.05+.2,q_.y))),0.,1.))*(1.-smoothstep(1.2+f_*.09,3.2+f_*.20,vPhW.y));}}\n${ou}`);return true}
function retoucher(s,m){if(!m||m.plat||/^Background/.test(m.name)||s.vertexShader.includes('float relH('))return;/* pas deux fois *//* le ciel, lui, monte pas avec les côtes */let v=s.vertexShader,ok=false;
 if(v.includes('#include <project_vertex>')){v=v.replace('#include <project_vertex>',PROJ(m.relV));ok=true;if(v.includes('#include <worldpos_vertex>'))v=v.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nworldPosition.y+=relDy;worldPosition.w=1.;\n#endif')}
 else if(v.includes('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );')){/* les images qui font face */v=v.replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );','vec4 mvPosition=modelViewMatrix*vec4(0.,0.,0.,1.);if(uRelA.x>.5&&modelMatrix[3].x>3000.)mvPosition.xyz+=viewMatrix[1].xyz*(modelMatrix[3].w>1.5?(modelMatrix[3].w-2.)*1000.:relH(modelMatrix[3].xz)-uRelA.y);');ok=true}
 if(!ok)return;if(v.includes('mvPosition=modelViewMatrix*mvPosition;')&&eclairer(s,m))v='varying vec3 vPhW;\n'+v.replace('mvPosition=modelViewMatrix*mvPosition;','vPhW=(modelMatrix*mvPosition).xyz;vPhW.y+=relDy;vPhW.x-=uRelA.z;mvPosition=modelViewMatrix*mvPosition;');s.vertexShader=DECL+v;s.uniforms.uFin=U.uFin;s.uniforms.uFinA=U.uFinA;s.uniforms.uRel=U.uRel;s.uniforms.uRelA=U.uRelA;s.uniforms.uRelB=U.uRelB}
/* toutes les matières passent par ici, celles d’hier comme celles de demain */
let branche=false;
/* (la case du coin, w : la seule qui fait jamais croire au jeu que l’objet est viré à l’envers) « raide » : ces morceaux-là suivent leur char, pas les bosses du terrain. Le signal voyage dans une case vide de la matrice, juste le temps de dessiner */
const mot=r=>2+(r.dy||0)*.001;const met_=function(){const r=this.userData.raide;if(r)this.matrixWorld.elements[15]=mot(r)},ote_=function(){this.matrixWorld.elements[15]=1};
/* on = true : le char qu’on conduit ; on = {dy} : un char stationné qui garde sa pose (dy : son terrain comparé au nôtre) */export function raidir(o,on){o.traverse(m=>{if(!(m.isMesh||m.isSprite||m.isLine||m.isPoints))return;const d=m.userData;if(on){if(d.raide===on||m.name==='ombre'||m.name==='neon')return;/* l’ombre reste couchée sur le terrain */d.raide=on;m.onBeforeShadow=met_;m.onAfterShadow=ote_;m.onAfterRender=ote_}else if(d.raide){delete d.raide;delete m.onBeforeShadow;delete m.onAfterShadow;delete m.onAfterRender}})}
/* la vraie hauteur d’un point (du monde) d’un char : au volant il est raide, stationné il garde sa pose, sinon y suit le terrain. J : son intérieur ; en_ : est-on en vrai terrain ? */export function vraiY(J,p,en_){if(!en_)return p.y;let r;J.traverse(m=>{if(r===undefined&&m.isMesh&&m.name!=='ombre'&&m.name!=='neon')r=m.userData.raide||null});return r?p.y+(r.dy||0)+REL.h0:p.y+hauteur(p.x-REL.X,p.z)}
/* l’ombre d’un char qui penche (dans le fossé, towé dans une côte) : elle reste à plat à terre. y : où est le sol, ou false pour la remettre comme avant */
const Ma=new THREE.Matrix4(),Mb=new THREE.Matrix4();export function coucher(g,y){const u=g.userData;let L=u.omb_;if(y===false){if(L)for(const o of L)o.m.matrixAutoUpdate=true;u.omb_=null;return}if(!L){L=u.omb_=[];g.traverse(m=>{if(m.name!=='ombre')return;m.matrixAutoUpdate=true;m.updateMatrix();const a=new THREE.Matrix4();for(let q=m.parent;q&&q!==g;q=q.parent){q.updateMatrix();a.premultiply(q.matrix)}L.push({m,l:m.matrix.clone(),a,i:a.clone().invert()});m.matrixAutoUpdate=false})}if(!L.length)return;g.updateMatrix();Ma.copy(g.matrix).invert();Mb.makeRotationY(g.rotation.y).setPosition(g.position.x,y,g.position.z);for(const o of L){o.m.matrix.copy(o.i).multiply(Ma).multiply(Mb).multiply(o.a).multiply(o.l);o.m.matrixWorldNeedsUpdate=true}}
export function brancher(){if(branche)return;branche=true;const P=THREE.Material.prototype;P.onBeforeRender=function(r,s,c,g,o){if(o.userData.raide)o.matrixWorld.elements[15]=mot(o.userData.raide)};const rien=function(){},vide=enrober(rien);function enrober(f){const w=function(s,r){inscrire(this);if(s.uniforms.envMap){s.uniforms.uAP=uClarte.uAP;s.uniforms.uAN=uClarte.uAN}f.call(this,s,r);retoucher(s,this)};w.toString=()=>f.toString()+'/relief';w.f=f;return w}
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
