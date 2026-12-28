/* La lumière du dehors, une seule mémoire pour tout le monde : la rivière, le golf, le hors-piste, le kayak… chacun met la sienne en arrivant
   pis remet celle d’avant en partant. Quand on passe d’une place à l’autre d’un coup, celle d’en dessous s’en va sans rien toucher :
   la suivante hérite de la vraie lumière du jour (avant, on restait pris avec la brunante pis un ciel noir). */
const pile=[];
export function prendreLumiere(qui,scene,soleil,hemi){if(pile.some(p=>p.qui===qui))return;pile.push({qui,a:{bg:scene.background,env:scene.environment,fog:scene.fog.color.clone(),sc:soleil.color.clone(),si:soleil.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity}})}
export function rendreLumiere(qui,scene,soleil,hemi){const i=pile.findIndex(p=>p.qui===qui);if(i<0)return;const[p]=pile.splice(i,1),a=p.a;if(i<pile.length){pile[i].a=a;return}
 scene.background=a.bg;scene.environment=a.env;scene.fog.color.copy(a.fog);soleil.color.copy(a.sc);soleil.intensity=a.si;hemi.color.copy(a.hc);hemi.groundColor.copy(a.hg);hemi.intensity=a.hi}
/* la photo du ciel finit de charger pendant qu’on est ailleurs : on la garde pour le retour */
export function cielCharge(scene,bg,env){if(pile.length){pile[0].a.bg=bg;pile[0].a.env=env}else{scene.background=bg;scene.environment=env}}
