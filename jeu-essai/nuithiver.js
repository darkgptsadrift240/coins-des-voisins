/* L'heure qu'il est dehors, l'hiver : jour, soir ou nuit. La nuit : étoiles, lune, aurore boréale, fenêtres allumées pis ronds de lumière sous les lampadaires. */
import * as THREE from 'three';
import {SAISON} from './terrain.js?v=2612281113';
const CLE='chezmoi_heure',NOMS={vraie:'🕐 La vraie heure',jour:'☀️ Jour',soir:'🌇 Soir',nuit:'🌙 Nuit'};
const M={soir:{h:'#2b3a66',b:'#f2a06c',br:'#8f8fa8',sol:['#ffb98c',1.45],hemi:['#aebad8','#6a6a74',1.35],et:.25,au:0,lune:[-.8,.10,.55,'#ffb27a',1.2],n:.62},nuit:{h:'#040814',b:'#142240',br:'#0f1830',sol:['#a8c0ff',.95],hemi:['#6f86bd','#2b3040',1.05],et:1,au:1,lune:[.42,.50,.72,'#e6edff',1],n:1}};
export function heureHiver({scene,dire,petit}){let choix='jour',dome=null,actif=null,J=null,T=0,la=false,tV=0;try{const c=localStorage.getItem(CLE);if(NOMS[c])choix=c}catch(e){}
 let soleil=null,hemi=null;const abonnes=[];
 const vraie=()=>{const d=new Date(),h=d.getHours()+d.getMinutes()/60;/* à Québec, l'hiver : noir à 17 h, clair à 7 h */return h>=7.2&&h<15.8?'jour':h>=15.8&&h<17.2||h>=6.4&&h<7.2?'soir':'nuit'},moment=()=>choix==='vraie'?vraie():choix;
 function voute(){dome=new THREE.Mesh(new THREE.SphereGeometry(170,petit?28:44,petit?16:26),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{h:{value:new THREE.Color()},b:{value:new THREE.Color()},ld:{value:new THREE.Vector3(0,1,0)},lc:{value:new THREE.Color()},et:{value:0},au:{value:0},t:{value:0}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 h,b,ld,lc;uniform float et,au,t;float hz(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float bz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(vec3(i,1.)),hz(vec3(i+vec2(1,0),1.)),f.x),mix(hz(vec3(i+vec2(0,1),1.)),hz(vec3(i+vec2(1,1),1.)),f.x),f.y);}
void main(){vec3 n=normalize(d);float y=max(0.,n.y);vec3 c=mix(b,h,pow(y,.42));
/* les étoiles */vec3 g=floor(n*170.);float s=hz(g);vec3 f=fract(n*170.)-.5;c+=et*vec3(.95,.97,1.)*step(.9962,s)*smoothstep(.42,.0,length(f))*(.55+.45*sin(t*1.7+s*900.))*smoothstep(.05,.3,y);
/* l'aurore : des rideaux qui ondulent vers le nord */if(au>0.){vec2 q=n.xz/(n.y+.22);float r=0.;vec3 a=vec3(0.);for(int i=0;i<3;i++){float k=float(i),l=q.y*.9+.45*sin(q.x*1.1+t*.10+k*2.1)+.22*sin(q.x*2.7-t*.16+k)+k*.62+1.05;float v=exp(-l*l*(9.-k*1.5))*(.45+.9*bz(vec2(q.x*7.+t*.22+k*9.,k)))*(.55+.6*bz(vec2(q.x*1.3-t*.05,k+4.)));a+=v*mix(vec3(.10,.95,.52),vec3(.55,.25,.95),smoothstep(-.12,.38,-l))*(1.-k*.22);}c+=au*a*.42*smoothstep(.04,.22,y)*smoothstep(1.05,.45,y);}
float l=dot(n,normalize(ld));c+=lc*(smoothstep(.9990,.9994,l)*1.5+pow(max(0.,l),420.)*.45+pow(max(0.,l),7.)*.10);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));dome.renderOrder=-30;dome.frustumCulled=false;dome.visible=false;scene.add(dome)}
 function appliquer(){soleil=soleil||scene.userData.soleil;if(!hemi)scene.traverse(n=>{if(n.isHemisphereLight&&!hemi)hemi=n});if(!J)J={bg:scene.background,env:scene.environment,fog:scene.fog.color.clone(),sc:soleil.color.clone(),si:soleil.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity};/* le ciel du jour peut finir de charger plus tard */if(scene.background?.isTexture)J.bg=scene.background;if(scene.environment)J.env=scene.environment;
  const m=moment();actif=m;if(m==='jour'){if(dome)dome.visible=false;scene.background=J.bg;scene.environment=J.env;scene.fog.color.copy(J.fog);soleil.color.copy(J.sc);soleil.intensity=J.si;hemi.color.copy(J.hc);hemi.groundColor.copy(J.hg);hemi.intensity=J.hi}
  else{if(!dome)voute();const o=M[m],u=dome.material.uniforms;u.h.value.set(o.h);u.b.value.set(o.b);u.et.value=o.et;u.au.value=o.au;u.ld.value.set(o.lune[0],o.lune[1],o.lune[2]);u.lc.value.set(o.lune[3]).multiplyScalar(o.lune[4]);dome.visible=true;scene.background=null;scene.environment=null;scene.fog.color.set(o.br);soleil.color.set(o.sol[0]);soleil.intensity=o.sol[1]*(SAISON.value>.5&&m==='nuit'?2.3:1);hemi.color.set(o.hemi[0]);hemi.groundColor.set(o.hemi[1]);/* sans la neige pour renvoyer la lumière, la nuit est plus noire : on en remet un peu */hemi.intensity=o.hemi[2]*(SAISON.value>.5?m==='nuit'?2.8:1.7:1)}
  soleil.userData.i0=soleil.intensity;for(const f of abonnes)f(m==='jour'?0:M[m].n,m)}
 return{NOMS,nom:()=>NOMS[choix],moment,get choix(){return choix},abonner(f){abonnes.push(f);if(actif&&actif!=='jour')f(M[actif].n,actif)},
  suivant(){const L=Object.keys(NOMS);this.choisir(L[(L.indexOf(choix)+1)%L.length]);return NOMS[choix]},
  choisir(c){if(!NOMS[c])return;choix=c;try{localStorage.setItem(CLE,c)}catch(e){}if(la)appliquer()},
  /* ici = on est dans une place d'hiver (la cour, la rue, le lac gelé, le village) */
  maj(dt,ici,oeil){T+=dt;if(ici!==la){la=ici;if(la){if(choix!=='jour'||actif&&actif!=='jour')appliquer()}else if(dome)dome.visible=false;return}if(!la)return;if((tV-=dt)<0){tV=5;if(choix==='vraie'&&vraie()!==actif)appliquer()}if(actif===null&&choix!=='jour')appliquer();if(dome?.visible){dome.position.copy(oeil.position);dome.material.uniforms.t.value=T}}}}
