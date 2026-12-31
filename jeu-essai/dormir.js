/* Ce qui est dans une autre place dort : ta cour, la rivière, le lac, les pistes… pendant que t’es au village, l’ordi s’en occupe plus.
   Tout se réveille dès que tu reviens. */
import * as THREE from 'three';
const Z=x=>x>15000?6:x>11400?5:x>3000?4:x>2000?3:x>1200?2:x<-3000?1:x<-400?0:x>700&&x<1150?8:7,B=new THREE.Box3();
export function dortoir(scene){const lits=new Set(),fixe=new WeakMap();let zone=-1,t=0;const ote=scene.remove;
 scene.remove=function(...L){for(const o of L)if(lits.has(o)){lits.delete(o);o.parent=null;o.dispatchEvent({type:'removed'})}return ote.apply(this,L)};
 /* un groupe posé à zéro peut contenir n’importe quoi : on regarde où sont ses morceaux, une seule fois */
 const place=o=>{const x=o.position.x;if(Math.abs(x)>60)return Z(x);const n=o.children.length,f=fixe.get(o);/* si on y ajoute de quoi après, on regarde encore */let z=f&&f[1]===n?f[0]:undefined;if(z===undefined){z=null;if(!o.isLight&&!o.isCamera&&!o.isSprite&&o.frustumCulled!==false){try{B.setFromObject(o);if(!B.isEmpty()&&B.min.x>-400&&B.max.x<1200)z=7}catch(e){}}fixe.set(o,[z,n])}return z};
 return{lits,
  maj(dt,x,actif=true){const z=actif?Z(x):-2;if(lits.size)for(const o of lits){const p=z===-2?z:place(o);/* null = ça suit le joueur partout (le ciel, la neige qui tombe) : ça dort jamais */if(p===z||p===null){lits.delete(o);scene.children.push(o)}}
   t-=dt;if(z===-2||z===zone&&t>0)return;zone=z;t=1.5;const C=scene.children;for(let i=C.length-1;i>=0;i--){const o=C[i];if(o.isLight||o.userData.toujours||!o.children.length&&!o.isMesh)continue;const p=place(o);if(p!==null&&p!==z){C.splice(i,1);lits.add(o)}}}}}
