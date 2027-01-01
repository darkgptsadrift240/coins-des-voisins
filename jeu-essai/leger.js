/* Le mode allégé : pour les ordis pis les cellulaires qui ont une petite carte graphique.
   Même jeu, mêmes places : juste les calculs que l’œil voit presque pas en moins (relief des matières, ombres lues 17 fois, reflets sur du mat).
   Le signal, c’est le type d’ombre « basic » : il change tout seul la recette de chaque matière. */
import * as THREE from 'three';
import {lisse} from './relief.js?v=2701010004';
const MATS=new Set();let file=[],pret=false,R=null,compte=0;
/* chaque matière passe ici quand elle se fabrique (relief.js) */
export const inscrire=m=>{if(m&&!m._lg){m._lg=1;MATS.add(new WeakRef(m))}};
export const NIV_LEGER=3;
export const enLeger=()=>R?.shadowMap.type===THREE.BasicShadowMap;
/* la première fois, la carte graphique doit fabriquer chaque matière : on la laisse faire en arrière, sans geler l’ordi. Après, c’est gardé. */
let attend=0;export const enAttente=()=>attend>0;
export async function matieresPretes(scene,cam,max=15000){if(!R?.compileAsync||!R.extensions.has('KHR_parallel_shader_compile'))return;attend++;try{const vue={traverse:f=>scene.traverseVisible(f),traverseVisible(){}};await Promise.race([R.compileAsync(vue,cam,scene),new Promise(r=>setTimeout(r,max))]);await imagesPretes(scene)}catch(e){console.warn('matières',e)}finally{attend--}}
/* pareil pour les photos des matières : on les envoie par p’tits paquets, au lieu de toutes d’un coup à la première image */
const CARTES=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','bumpMap','aoMap'];async function imagesPretes(scene){if(!R?.initTexture)return;const V=new Set();scene.traverseVisible(o=>{if(!o.material)return;for(const m of Array.isArray(o.material)?o.material:[o.material])for(const c of CARTES){const t=m?.[c];if(t?.isTexture&&t.image&&!t.isRenderTargetTexture&&!t.isCompressedTexture&&!t.isVideoTexture&&(t.image.complete!==false)&&t.version>0&&R.properties.get(t).__version!==t.version)V.add(t)}});let t0=performance.now();for(const t of V){try{R.initTexture(t)}catch(e){}if(performance.now()-t0>9){await new Promise(r=>setTimeout(r));t0=performance.now()}}}
/* avant de créer l’image : la qualité gardée, ou bien ce qu’on devine de la carte graphique */
export function depart(){let n=null;try{const q=JSON.parse(localStorage.getItem('chezmoi_qualite'));if(q)n=Number.isInteger(q.m)?q.m:q.n|0}catch(e){}const P=new URLSearchParams(location.search);
 if(n===null){try{const c=document.createElement('canvas').getContext('webgl2'),x=c?.getExtension('WEBGL_debug_renderer_info'),g=x?String(c.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';c?.getExtension('WEBGL_lose_context')?.loseContext();if(/HD Graphics|GMA|Mali-[4GT]?[1-6]\d?\b|Adreno \(TM\) [3-5]\d\d|PowerVR|Radeon\(TM\) R[2-5]/i.test(g)){n=3;localStorage.setItem('chezmoi_qualite',JSON.stringify({m:'auto',n:3}))}}catch(e){}}
 const a=P.get('aa');return{niveau:n??0,/* le lissage des contours reste toujours : sans ça, c’est laid */aa:a!=='0'}}
/* une texture vue de biais se lit jusqu’à 16 fois par pixel : en mode léger, deux fois suffisent */
const BIAIS=[];let max0=8;const plafond=()=>enLeger()?2:max0;
function surveillerBiais(){const gl=R.getContext(),x=gl.getExtension('EXT_texture_filter_anisotropic');if(!x)return;const E=x.TEXTURE_MAX_ANISOTROPY_EXT;max0=gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT);const f=gl.texParameterf;gl.texParameterf=function(t,p,v){if(p===E){const o=gl.getParameter(t===gl.TEXTURE_2D_ARRAY?gl.TEXTURE_BINDING_2D_ARRAY:gl.TEXTURE_BINDING_2D);if(o&&v>2)BIAIS.push([new WeakRef(o),t,v]);v=Math.min(v,plafond())}return f.call(gl,t,p,v)};R._biais=()=>{const c=plafond();for(let i=BIAIS.length-1;i>=0;i--){const o=BIAIS[i][0].deref();if(!o||!gl.isTexture(o)){BIAIS.splice(i,1);continue}gl.bindTexture(BIAIS[i][1],o);f.call(gl,BIAIS[i][1],E,Math.min(BIAIS[i][2],c))}R.resetState()}}
export function preparer(rendu,niveau,aa){R=rendu;if(pret)return;pret=true;lisse(!!R.extensions.has('OES_texture_float_linear'));const C=THREE.ShaderChunk;const remplace=(c,a,b)=>{if(!C[c].includes(a)){console.warn('leger',c);return}C[c]=C[c].replace(a,b)};
 /* l’ombre : quatre lectures fondues au lieu de dix-sept */remplace('shadowmap_pars_fragment','shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );','vec2 p_=shadowCoord.xy*shadowMapSize-.5,f_=fract(p_),b_=(floor(p_)+.5)/shadowMapSize,t_=1./shadowMapSize;f_=smoothstep(0.,1.,f_);shadow=mix(mix(texture2DCompare(shadowMap,b_,shadowCoord.z),texture2DCompare(shadowMap,b_+vec2(t_.x,0.),shadowCoord.z),f_.x),mix(texture2DCompare(shadowMap,b_+vec2(0.,t_.y),shadowCoord.z),texture2DCompare(shadowMap,b_+t_,shadowCoord.z),f_.x),f_.y);');
 C.normal_fragment_maps='#ifndef SHADOWMAP_TYPE_BASIC\n'+C.normal_fragment_maps+'\n#endif';
 /* le brillant : juste sur ce qui brille */remplace('lights_physical_pars_fragment','reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );','#ifdef SHADOWMAP_TYPE_BASIC\nif(material.roughness<.62)\n#endif\nreflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );');
 /* les lampes (feu de camp, guirlandes, scène) : trop loin, on passe tout droit ; pis en mode léger, ce qui est mat reçoit juste la lumière douce, sans calculer de reflet. C’est ce qui coûtait le plus cher au party */{const L=C.lights_fragment_begin,i=L.indexOf('#if ( NUM_POINT_LIGHTS > 0 )'),e=L.indexOf('#endif',L.indexOf('#pragma unroll_loop_end',i))+6;if(i<0||e<6)console.warn('leger lampes');else{const b=L.slice(i,e).replace('RE_Direct( directLight','if(directLight.visible)RE_Direct( directLight');C.lights_fragment_begin=L.slice(0,i)+`#if defined( STANDARD ) && defined( SHADOWMAP_TYPE_BASIC ) && NUM_POINT_LIGHT_SHADOWS == 0 && ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
if(material.roughness>=.62){vec3 sP_=vec3(0.);
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
{vec3 l_=pointLights[ i ].position-geometryPosition;float d2_=max(dot(l_,l_),.01),r_=pointLights[ i ].distance,q_=r_>0.?1.-d2_*d2_/(r_*r_*r_*r_):1.;if(q_>0.)sP_+=pointLights[ i ].color*(q_*q_*max(0.,dot(geometryNormal,l_))*pow(d2_,-.5*pointLights[ i ].decay-.5));}
}
#pragma unroll_loop_end
reflectedLight.directDiffuse+=sP_*BRDF_Lambert( material.diffuseColor );}else{
`+b.replace(/^#if[^\n]*\n/,'').replace(/#endif$/,'')+`}\n#else\n`+b+`\n#endif`+L.slice(e)}}
 /* pas d’anticrénelage : les feuilles se découpent net */if(!aa)C.dithering_fragment+='\n#ifdef DECOUPE\nif(gl_FragColor.a<.18+.60*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;gl_FragColor.a=1.;\n#endif';
 if(niveau>=NIV_LEGER)R.shadowMap.type=THREE.BasicShadowMap;surveillerBiais()}
/* la qualité change en jouant : on refait les matières une à la fois, pour pas geler l’image */
export function niveau(n){if(!R)return;const t=n>=NIV_LEGER?THREE.BasicShadowMap:THREE.PCFSoftShadowMap;if(R.shadowMap.type===t)return;R.shadowMap.type=t;R._biais?.();file=[...MATS]}
export function tour(){if(!file.length||++compte%3)return;let m=null;while(file.length&&!m){const w=file.pop();m=w.deref();if(!m)MATS.delete(w)}if(m)m.needsUpdate=true}
