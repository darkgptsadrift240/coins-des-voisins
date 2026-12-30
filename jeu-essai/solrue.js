/* Le sol de ta rue : le tracé vient d’une seule grande image (14 cm du point) ; de proche, on y met du vrai asphalte pis de la vraie neige. */
import * as THREE from 'three';
import {bruit,SAISON} from './terrain.js?v=2612301502';
import {uMeteo} from './meteo.js?v=2612301502';
import {RONDS,REFLET} from './sol.js?v=2612301502';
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

/* le printemps, l’été pis l’automne chez vous : le même tracé, mais de l’asphalte, du gravier pis du gazon. Le masque dit à combien de mètres on est du bord */
let tM=null,tG=null,tF=null;
export function preciserEte(m){const sa=Math.round(SAISON.value);tA=tA||tex('m/sol/asphalte.jpg');tG=tG||tex('m/sol/gazon.webp');if(sa===3)tF=tF||tex('m/sol/bois_3.webp');if(!tM){tM=new THREE.TextureLoader().load('q/masque_ete.png');tM.anisotropy=4}m.name='sol-rue';m.vertexColors=false;m.normalMap=null;m.defines={...m.defines,SA:sa};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uAsp:{value:tA},uGa:{value:tG},uFe:{value:tF},uBr:{value:bruit()},uMk:{value:tM},uMou:uMeteo.uMouille,uCh:uMeteo.uCh,uCb:uMeteo.uCb,uPl:uMeteo.uPl,uTe:uMeteo.uTe});
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#define vSol (vMapUv*${T}.)
uniform sampler2D uAsp,uGa,uFe,uBr,uMk;uniform float uMou,uPl,uTe;uniform vec3 uCh,uCb;float rBr=0.,rEau=0.,rFi=0.;
${RONDS}`).replace('#include <map_fragment>',`{vec2 w=vSol;vec4 mk=texture2D(uMk,vMapUv),b1=texture2D(uBr,w*.0113),b2=texture2D(uBr,w*.067),b3=texture2D(uBr,w*.43);float A_=(mk.r-.502)*10.,G_=(mk.g-.502)*10.;
/* le gazon, lu à deux grosseurs pis deux angles */vec3 ga=mix(texture2D(uGa,w*.34).rgb,texture2D(uGa,mat2(.8,.6,-.6,.8)*w*.097+.3).rgb,.25+.5*smoothstep(.35,.65,b2.r));
#if SA==1
ga=mix(ga*vec3(1.45,1.12,.85),vec3(.23,.17,.09)*(.6+.8*b3.a),smoothstep(.50,.66,b1.g*.5+b2.g*.5)*.65);
#elif SA==2
ga*=mix(vec3(1.02,1.08,.90),vec3(1.30,1.16,.95),b1.r);
#else
ga*=mix(vec3(1.35,1.02,.72),vec3(1.10,1.0,.80),b1.r);{float fe=smoothstep(.50,.64,b1.g*.45+b2.r*.40+b3.g*.15);ga=mix(ga,texture2D(uFe,w*.42).rgb*1.15,fe*.85);}
#endif
ga*=.86+.28*b2.b;
/* le gravier, l’asphalte usée */vec3 gv=mix(vec3(.30,.275,.235),vec3(.19,.175,.15),b3.a)*(.58+.75*texture2D(uBr,w*1.7).a)*(.88+.26*b2.g);float gr=texture2D(uAsp,w*.62).g*.62+texture2D(uAsp,mat2(.8,.6,-.6,.8)*w*.19+.37).g*.38,age=smoothstep(.30,.72,b1.r*.65+b1.g*.35);vec3 as=vec3(.205,.203,.200)*mix(.80,1.16,age)*(.42+4.1*gr)*(.94+.12*b2.g);
float nz=(b2.g-.5)*.55+(b3.g-.5)*.42,ea=A_+nz*.55,eg=G_+nz*1.25,ka=smoothstep(-.03,.06,ea),kg=max(smoothstep(-.10,.35,eg),smoothstep(-.75,-.18,ea+nz*.4)*.92);
/* un peu d’herbe qui pousse au milieu des entrées */kg*=1.-.35*smoothstep(.62,.72,b2.r*.6+b3.r*.4)*(1.-ka);vec3 c=mix(mix(ga,gv,kg),as,ka);
#if SA==3
{float fe=smoothstep(1.5,.0,abs(A_)+(b2.g-.5)*1.4)*smoothstep(.40,.56,b3.g*.5+b2.b*.3+.16);c=mix(c,texture2D(uFe,w*.42).rgb*1.05,fe*.85);}
#endif
if(uMou>.01){float du=max(ka,kg*.8),cr=textureLod(uBr,w*.047,3.2).r*.80+b1.g*.20+.08*smoothstep(1.5,.35,A_)*ka;rFi=uMou*smoothstep(.40,.56,cr)*du;rEau=smoothstep(.585,.603,cr)*uMou*step(.5,du);c*=1.-uMou*mix(.22,.40+.14*rFi,du);c=mix(c,c*.42+vec3(.010,.009,.007),rEau);rBr=max(rBr,uMou*(.42+.30*rFi)*du);}
diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.95,.52,rBr),.045,rEau);').replace('#include <opaque_fragment>',REFLET.replace('if(uMou>.01){','if(uMou>.01&&rBr>.02){')+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'solrue_ete1'+sa;return m}
