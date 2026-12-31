/* Ce qui couvre la tôle un moment, dans le gros garage : la mousse du lave-auto, l’eau qui perle, l’apprêt gris, pis la chaleur des lampes.
   Un seul p’tit morceau de shader posé par-dessus la vraie peinture : quand tout est à zéro, le char est exactement comme avant. */
import * as THREE from 'three';
const NOTES=new WeakMap();
/* quelles matières sont de la peinture : c’est elles qui prennent l’apprêt */
export const PEINT=m=>m.name==='peinture'||!!m.userData.u?.tk||m.userData.tole;
function envelopper(m,U,peint){const av=m.onBeforeCompile,ck=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{av?.call(m,s,r);Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vEn,vEl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvEn=(modelMatrix*vec4(position,1.)).xyz;vEl=normalize(mat3(modelMatrix)*normal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vEn,vEl;uniform vec3 uMo;uniform vec2 uAp;uniform float uEa,uCu,uTe;float mE=0.;
float hE(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nE(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hE(i),hE(i+vec3(1,0,0)),f.x),mix(hE(i+vec3(0,1,0)),hE(i+vec3(1,1,0)),f.x),f.y),mix(mix(hE(i+vec3(0,0,1)),hE(i+vec3(1,0,1)),f.x),mix(hE(i+vec3(0,1,1)),hE(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 q=vec3(vEn.x-floor(vEn.x/64.)*64.,vEn.y,vEn.z-floor(vEn.z/64.)*64.);
${peint?`if(uAp.y>.004){float a=(1.-smoothstep(uAp.x-.07,uAp.x+.10,vEn.z))*uAp.y*smoothstep(.004,.03,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));float g=.97+.06*nE(q*40.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.345,.36)*g,a);roughnessFactor=mix(roughnessFactor,.82,a);metalnessFactor*=1.-a;mE=max(mE,a);}`:''}
if(uEa>.004){float e=uEa*smoothstep(-.35,.35,vEl.y+.25);float p=smoothstep(.74,.86,nE(q*vec3(46.,38.,46.)));roughnessFactor=mix(roughnessFactor,mix(.12,.04,p),e*.75);diffuseColor.rgb*=1.-.16*e+.35*p*e;}
if(uMo.x>.004){float z_=smoothstep(uMo.y-.10,uMo.y+.10,vEn.z)*(1.-smoothstep(uMo.z-.10,uMo.z+.10,vEn.z));vec3 c=vec3(q.x*2.1,(q.y+uTe*.055)*1.15,q.z*2.1);float n=nE(c)*.46+nE(c*2.7)*.32+nE(q*21.)*.22;float a=smoothstep(.0,.20,uMo.x*1.28-n*(1.18-.30*clamp(vEl.y,-.2,1.)))*z_;float b=nE(q*62.)*.5+nE(q*128.)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.96)*(.80+.26*b),a);roughnessFactor=mix(roughnessFactor,.50,a);metalnessFactor*=1.-a;mE=max(mE,a);}
if(uCu>.004){float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));totalEmissiveRadiance+=vec3(1.,.17,.035)*uCu*(.05+.30*f*f);}}`)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-mE;\n#endif')};
 m.customProgramCacheKey=()=>ck+'|enduit'+(peint?1:0);m.needsUpdate=true}
/* int : le dedans du véhicule. seul : les roues partagent leur matière avec les autres machines, on leur en donne une à elles */
export function enduire(int,seul){let U=NOTES.get(int);if(U)return U;U={uMo:{value:new THREE.Vector3(0,-999,999)},uAp:{value:new THREE.Vector2(-999,0)},uEa:{value:0},uCu:{value:0},uTe:{value:0}};NOTES.set(int,U);const vu=new Map();
 int.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.name==='ombre'||o.name==='neon')return;for(let a=o.parent;a&&a!==int;a=a.parent)if(a.name==='interieur')return;const un=m=>{if(!m?.isMeshStandardMaterial||m.blending===THREE.AdditiveBlending)return m;if(vu.has(m))return vu.get(m);let q=m;if(seul&&!m.userData.boue){q=m.clone();q.name=m.name}else if(!seul&&!m.userData.boue&&!m.userData.aLui&&!/^(glisse|panda|rotor|turbo|roadster)$/.test(int.userData.cleE||''))return m;envelopper(q,U,PEINT(m));vu.set(m,q);return q};o.material=Array.isArray(o.material)?o.material.map(un):un(o.material)});return U}
/* rien dessus */
export const essuyer=U=>{U.uMo.value.set(0,-999,999);U.uAp.value.set(-999,0);U.uEa.value=0;U.uCu.value=0};
