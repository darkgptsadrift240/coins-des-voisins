/* Change le ciel et la lumière du dehors quand on arrive quelque part, et remet tout comme avant en partant. */
import * as THREE from 'three';
import {voute,regler,MOMENTS} from './nature.js?v=2612230503';
export function ambiance(scene){let avant=null,ciel=null,soleil=null,hemi=null,moment='jour';
 return{entrer(m){moment=m;if(!ciel)ciel=voute(150);if(!avant){soleil=scene.userData.soleil;hemi=null;scene.traverse(n=>{if(n.isHemisphereLight&&!hemi)hemi=n});avant={bg:scene.background,env:scene.environment,fog:scene.fog.color.clone(),sc:soleil.color.clone(),si:soleil.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity};scene.background=null;scene.environment=null;scene.add(ciel)}return regler(m,{ciel,soleil,hemi,fog:scene.fog})},
  maj(x,z,t){if(ciel){ciel.position.set(x,0,z);ciel.material.uniforms.t.value=t}},
  sortir(){if(!avant)return;const a=avant;avant=null;scene.background=a.bg;scene.environment=a.env;scene.fog.color.copy(a.fog);soleil.color.copy(a.sc);soleil.intensity=a.si;hemi.color.copy(a.hc);hemi.groundColor.copy(a.hg);hemi.intensity=a.hi;scene.remove(ciel)},
  la:()=>!!avant,lumiere(f){if(hemi)hemi.intensity=MOMENTS[moment].hemi[2]*f},soleil:()=>MOMENTS[moment].sol[2],moment:()=>moment}}
