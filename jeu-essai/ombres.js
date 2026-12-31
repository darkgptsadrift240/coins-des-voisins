/* Les ombres du soleil en deux morceaux : une nette autour de toi, une grande pour tout ce qu’on voit alentour (arbres, maisons, poteaux).
   La grande est refaite de temps en temps seulement : le décor, lui, bouge pas. */
import * as THREE from 'three';
import {REL} from './relief.js?v=2612311816';
let pose=false;
/* dans le code des lumières : la 2e lumière n’éclaire pas, elle prête son ombre à la première */
export function brancherOmbres(){if(pose)return;pose=true;const C=THREE.ShaderChunk,av=C.lights_fragment_begin,i=av.indexOf('for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {'),j=av.indexOf('RE_Direct( directLight',i),k=av.indexOf(';',j)+1;if(i<0||j<0)return;
 const appel=av.slice(j,k);
 C.lights_fragment_begin=av.slice(0,i)+`for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
#if ( UNROLLED_LOOP_INDEX == 0 ) || ( NUM_DIR_LIGHT_SHADOWS < 2 )
directionalLight = directionalLights[ i ];getDirectionalLightInfo( directionalLight, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
directionalLightShadow = directionalLightShadows[ i ];
#if NUM_DIR_LIGHT_SHADOWS > 1
if(directLight.visible&&receiveShadow)directLight.color*=ombreDouble();
#else
directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
#endif
#endif
${appel}
#endif
`+av.slice(k);
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(/#endif\s*$/,`
#if NUM_DIR_LIGHT_SHADOWS > 1
float ombreLoin(vec3 c){vec2 q=abs(c.xy-.5);float b=max(q.x,q.y);if(b>=.498||c.z>1.||directionalLightShadows[1].shadowRadius<=0.)return 1.;c.z+=directionalLightShadows[1].shadowBias;vec2 S=directionalLightShadows[1].shadowMapSize,p=c.xy*S-.5,f=fract(p),b0=(floor(p)+.5)/S,t=1./S;
/* quatre coins comparés pis fondus, deux fois : un bord doux sans escaliers */
float s=0.;
#ifdef SHADOWMAP_TYPE_BASIC
#define TOURS_ 1
#else
#define TOURS_ 2
#endif
for(int k=0;k<TOURS_;k++){vec2 d=k==0?vec2(0.):vec2(-.7,.6)*t*directionalLightShadows[1].shadowRadius;vec2 pp=(c.xy+d)*S-.5;f=fract(pp);b0=(floor(pp)+.5)/S;
s+=mix(mix(texture2DCompare(directionalShadowMap[1],b0,c.z),texture2DCompare(directionalShadowMap[1],b0+vec2(t.x,0.),c.z),f.x),mix(texture2DCompare(directionalShadowMap[1],b0+vec2(0.,t.y),c.z),texture2DCompare(directionalShadowMap[1],b0+t,c.z),f.x),f.y);}
return mix(s/float(TOURS_),1.,smoothstep(.40,.495,b));}
float ombreDouble(){vec3 c=vDirectionalShadowCoord[0].xyz;vec2 q=abs(c.xy-.5);float b=smoothstep(.42,.49,max(q.x,q.y)),s=1.;if(b<1.)s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);

#ifdef SHADOWMAP_TYPE_BASIC
/* mode allégé : la grande a tout le décor fixe, la nette juste ce qui bouge */return min(mix(s,1.,b),ombreLoin(vDirectionalShadowCoord[1].xyz));
#else
if(b>0.)s=mix(s,ombreLoin(vDirectionalShadowCoord[1].xyz),b);return s;
#endif
}
#endif
#endif`)}
export function ombres({scene,soleil,petit,racine,leger,sol}){brancherOmbres();
 const L=new THREE.DirectionalLight('#000000',0),PO=petit?70:125,T=petit?1024:2048;L.castShadow=true;L.shadow.mapSize.setScalar(T);Object.assign(L.shadow.camera,{left:-PO,right:PO,top:PO,bottom:-PO,near:1,far:460});L.shadow.autoUpdate=false;L.shadow.bias=-.0005;L.shadow.normalBias=.10;L.shadow.radius=0;scene.add(L,L.target);
 {const c=soleil.shadow.camera,p=petit?15:21;Object.assign(c,{left:-p,right:p,top:p,bottom:-p,near:1,far:150});c.updateProjectionMatrix();soleil.shadow.normalBias=.03}
 const ce=new THREE.Vector3(1e9,0,0),di=new THREE.Vector3(),M=new THREE.Matrix4(),M0=new THREE.Matrix4(),Tr=new THREE.Matrix4();let h0=0,t=0,faite=false,actif=false,demande=false;
 /* dans la grande : juste le décor qui bouge pas, pis rien de minuscule */const fixe=o=>{if(o._fixe!==undefined)return o._fixe;const R_=racine();let p=o,v=false;while(p){if(R_.includes(p)){v=true;break}if(p.userData?.mobile)break;p=p.parent}if(v&&!o.isInstancedMesh&&!o.isSkinnedMesh){o.geometry.boundingSphere||o.geometry.computeBoundingSphere();v=o.geometry.boundingSphere.radius>.9}return o._fixe=v&&!o.isSkinnedMesh};
 const gf=L.shadow.getFrustum.bind(L.shadow);L.shadow.getFrustum=()=>{const f=gf();return{intersectsObject:o=>fixe(o)&&f.intersectsObject(o)}};
 const gs=soleil.shadow.getFrustum.bind(soleil.shadow);soleil.shadow.getFrustum=()=>{const f=gs();return leger?.()&&actif&&faite?{intersectsObject:o=>!fixe(o)&&f.intersectsObject(o)}:f};
 const um=L.shadow.updateMatrices.bind(L.shadow);L.shadow.updateMatrices=l=>{um(l);M0.copy(L.shadow.matrix);h0=REL.on?REL.h0:sol?.()||0;faite=true;L.shadow.radius=1.2};
 return{L,refaire(){demande=true},/* Ultra : la grande ombre deux fois plus fine */finesse(u){const n=u&&!petit?4096:T;if(L.shadow.mapSize.x===n)return;L.shadow.mapSize.setScalar(n);L.shadow.map?.dispose();L.shadow.map=null;demande=true;t=9},
  /* c : où tu es ; dir : vers le soleil */maj(dt,c,dir,la){di.set(dir[0],dir[1],dir[2]).normalize();if(!la){L.shadow.radius=0;actif=false;return}t+=dt;const d=Math.hypot(c.x-ce.x,c.z-ce.z);if(!actif||d>PO*.13||demande&&t>.7||t>9){actif=true;t=0;demande=false;/* calé sur la grille de l’ombre : elle grouille pas */const pas=PO*2/T*8;ce.set(Math.round(c.x/pas)*pas,0,Math.round(c.z/pas)*pas);L.target.position.copy(ce);L.position.copy(ce).addScaledVector(di,230);L.updateMatrixWorld();L.target.updateMatrixWorld();L.shadow.needsUpdate=true}
   L.shadow.radius=faite?1.2:0;/* le relief se mesure à partir de toi : on corrige l’ombre déjà faite */if(faite){const h=REL.on?REL.h0:sol?.()||0;Tr.makeTranslation(0,h-h0,0);L.shadow.matrix.multiplyMatrices(M0,Tr)}void M}}}
