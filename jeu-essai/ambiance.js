/* Change le ciel et la lumière du dehors quand on arrive quelque part, et remet tout comme avant en partant. */
import {prendreLumiere,rendreLumiere} from './lumieres.js?v=2612280228';
import * as THREE from 'three';
import {voute,regler,MOMENTS} from './nature.js?v=2612280228';
export function ambiance(scene){const avantQui={};let avant=null,ciel=null,soleil=null,hemi=null,moment='jour';
 return{entrer(m){moment=m;if(!ciel)ciel=voute(150);if(!avant){soleil=scene.userData.soleil;hemi=null;scene.traverse(n=>{if(n.isHemisphereLight&&!hemi)hemi=n});avant=true;prendreLumiere(avantQui,scene,soleil,hemi);scene.background=null;scene.environment=null;scene.add(ciel)}return regler(m,{ciel,soleil,hemi,fog:scene.fog})},
  maj(x,z,t){if(ciel){ciel.position.set(x,0,z);ciel.material.uniforms.t.value=t}},
  sortir(){if(!avant)return;avant=null;rendreLumiere(avantQui,scene,soleil,hemi);scene.remove(ciel)},
  la:()=>!!avant,lumiere(f){if(hemi)hemi.intensity=MOMENTS[moment].hemi[2]*f},soleil:()=>MOMENTS[moment].sol[2],moment:()=>moment}}
