/* Le sol de ta rue : le tracé vient d’une seule grande image (14 cm du point) ; de proche, on y met du vrai asphalte pis de la vraie neige. */
import * as THREE from 'three';
import {bruit} from './terrain.js?v=2612280323';
const T=280;let tA=null,tN=null;
const tex=u=>{const t=new THREE.TextureLoader().load(u);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
export function preciser(m){tA=tA||tex('m/sol/asphalte.jpg');tN=tN||tex('m/sol/neige.jpg');m.name='sol-rue';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uAs:{value:tA},uNe:{value:tN},uBr:{value:bruit()}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uAs,uNe,uBr;').replace('#include <map_fragment>',`{vec3 b_=texture2D(map,vMapUv).rgb;vec2 p_=vMapUv*${T}.;float L_=dot(b_,vec3(.30,.59,.11));vec4 n1=texture2D(uBr,p_*.041),n2=texture2D(uBr,p_*.173),n3=texture2D(uBr,p_*.61);
/* où la chaussée perce : le bord est déchiqueté, pas fondu */float k_=smoothstep(.66,.30,L_);k_=smoothstep(.36,.60,k_+((n2.b-.5)*.46+(n3.g-.5)*.40+(n1.g-.5)*.30)*smoothstep(0.,.12,k_)*smoothstep(1.,.86,k_*.94));
vec3 as=texture2D(uAs,p_*.36).rgb*mix(.62,1.02,n1.r)*vec3(1.,.985,.96),ne=mix(texture2D(uNe,p_*.27).rgb,texture2D(uNe,p_.yx*.093+.3).rgb,.45);
/* la gadoue : grise-beige là où ça roule sans être dégagé */vec3 ga=ne*mix(vec3(.60,.585,.565),vec3(1.),smoothstep(.40,.74,L_));
diffuseColor.rgb*=mix(ga,as,k_);}`)};m.customProgramCacheKey=()=>'solrue2';return m}
/* la ligne jaune, usée : [[x,z],…] ; tirets : [plein, vide] ou rien */
export function ligne(groupe,P,haut,{l=.11,tirets=null,coul='#d9a72a'}={}){const V=[],U=[],I=[],pas=1.2;let d=0;const pt=[];for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,e]=P[i],L=Math.hypot(c-a,e-b),n=Math.max(1,Math.round(L/pas));for(let q=0;q<n;q++)pt.push([a+(c-a)*q/n,b+(e-b)*q/n])}pt.push(P[P.length-1]);
 for(let i=0;i<pt.length;i++){const a=pt[Math.max(0,i-1)],b=pt[Math.min(pt.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L*l/2,nz=dx/L*l/2,[x,z]=pt[i];if(i)d+=Math.hypot(x-pt[i-1][0],z-pt[i-1][1]);V.push(x+nx,haut(x+nx,z+nz)+.018,z+nz,x-nx,haut(x-nx,z-nz)+.018,z-nz);U.push(0,d,1,d);if(i){const o=i*2;I.push(o-2,o-1,o,o-1,o+1,o)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(V.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const m=new THREE.MeshStandardMaterial({color:coul,roughness:.8,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.name='ligne-jaune';m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=s=>{s.uniforms.uBr={value:bruit()};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uBr;').replace('#include <map_fragment>',`{float u_=texture2D(uBr,vec2(vUv.x*.02,vUv.y*.13)).g*.5+texture2D(uBr,vec2(vUv.x*.09+.4,vUv.y*.71)).b*.5;if(u_<.47${tirets?`||mod(vUv.y,${(tirets[0]+tirets[1]).toFixed(1)})>${tirets[0].toFixed(1)}`:''})discard;diffuseColor.rgb*=.72+.5*u_;}`)};m.customProgramCacheKey=()=>'lignejaune'+(tirets||'');
 const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.matrixAutoUpdate=false;groupe.add(o);return o}
