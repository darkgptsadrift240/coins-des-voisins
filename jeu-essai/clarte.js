/* La lumière du ciel, version rapide. Three.js va lire l’image du ciel quatre fois par pixel, avec une lecture très lente sur les petites cartes graphiques.
   Une surface mate reçoit une lumière si douce que six couleurs suffisent (dessus, dessous, quatre côtés) : on les mesure une fois par ciel, pis on les mélange selon l’angle. */
import * as THREE from 'three';
import {SAISON} from './terrain.js?v=2612271537';
const P=new THREE.Matrix3(),N=new THREE.Matrix3(),faits=new WeakMap();
export const uClarte={uAP:{value:P},uAN:{value:N}};
let fait=false;
export function installer(R){if(fait)return;fait=true;const r0=R.render;R.render=function(s,c){clarte(R,s);return r0.call(this,s,c)};const C=THREE.ShaderChunk,r=(c,a,b)=>{if(!C[c].includes(a)){console.warn('clarté',c);return}C[c]=C[c].replace(a,b)};
 /* une lecture directe au lieu d’une lecture « avec pente » : même pixel, bien moins de travail */
 r('cube_uv_reflection_fragment','#ifdef texture2DGradEXT','#if 1');r('cube_uv_reflection_fragment','return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;','return textureLod( envMap, uv, 0.0 ).rgb;');
 r('envmap_physical_pars_fragment','#ifdef USE_ENVMAP','#ifdef USE_ENVMAP\nuniform mat3 uAP,uAN;vec3 clarteCiel(vec3 n){vec3 q=n*n,s=step(0.,n);return uAP*(q*s)+uAN*(q*(1.-s));}');
 r('envmap_physical_pars_fragment','vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );\n\t\t\treturn PI * envMapColor.rgb * envMapIntensity;','return PI * clarteCiel( worldNormal ) * envMapIntensity;');
 /* le reflet flou d’une affaire mate, c’est la même lumière ; ce qui brille garde son vrai reflet */
 r('envmap_physical_pars_fragment','vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );','#ifdef SHADOWMAP_TYPE_BASIC\nvec4 envMapColor;if(roughness>.55)envMapColor=vec4(clarteCiel(reflectVec),1.);else envMapColor=textureCubeUV(envMap,reflectVec,roughness);\n#else\nvec4 envMapColor=textureCubeUV(envMap,reflectVec,roughness);\n#endif');
}
/* les six couleurs d’un ciel, mesurées par la carte graphique elle-même */
export function mesurer(R,t){const h=t.image?.height||256,mm=Math.log2(h)-2,m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,fog:false,uniforms:{envMap:{value:t}},defines:{ENVMAP_TYPE_CUBE_UV:1,CUBEUV_TEXEL_WIDTH:1/(3*Math.max(2**mm,112)),CUBEUV_TEXEL_HEIGHT:1/h,CUBEUV_MAX_MIP:mm.toFixed(1)},vertexShader:'void main(){gl_Position=vec4(position.xy*2.,0.,1.);}',
  fragmentShader:'uniform sampler2D envMap;\n'+THREE.ShaderChunk.cube_uv_reflection_fragment+'\nvoid main(){int i=int(gl_FragCoord.x);vec3 d=vec3(0.);d[i%3]=i<3?1.:-1.;gl_FragColor=textureCubeUV(envMap,d,1.);}'}),q=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);m.plat=true;m.name='clarte';q.frustumCulled=false;
 const s=new THREE.Scene(),c=new THREE.Camera(),rt=new THREE.WebGLRenderTarget(6,1,{type:THREE.FloatType,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false}),av=R.getRenderTarget(),sh=R.shadowMap.needsUpdate;s.add(q);R.setRenderTarget(rt);R.render(s,c);const D=new Float32Array(24);R.readRenderTargetPixels(rt,0,0,6,1,D);R.setRenderTarget(av);R.shadowMap.needsUpdate=sh;rt.dispose();m.dispose();q.geometry.dispose();
 /* un ciel bien bleu teint trop les ombres : on en enlève une partie, sauf l’hiver où la neige est belle bleutée */if(SAISON.value>.5)for(let i=0;i<6;i++){const l=D[i*4]*.30+D[i*4+1]*.59+D[i*4+2]*.11;for(let k=0;k<3;k++)D[i*4+k]+=(l-D[i*4+k])*.42}
 const A=new THREE.Matrix3(),B=new THREE.Matrix3();for(let i=0;i<3;i++)for(let k=0;k<3;k++){A.elements[i*3+k]=D[i*4+k];B.elements[i*3+k]=D[(i+3)*4+k]}return[A,B]}
/* juste avant de dessiner une scène */
export function clarte(R,scene){const t=scene.environment;if(!t||scene.overrideMaterial)return;let f=faits.get(t);if(!f){if(t.mapping!==THREE.CubeUVReflectionMapping)return;f=mesurer(R,t);faits.set(t,f)}P.copy(f[0]);N.copy(f[1])}
/* plusieurs veulent faire de quoi avant l’image : chacun son tour */
export function avantImage(scene,f){const L=scene.userData.avantImage||(scene.userData.avantImage=[]);if(!L.length)scene.onBeforeRender=function(R,S,cam){for(const g of L)g(R,S,cam)};L.push(f)}
