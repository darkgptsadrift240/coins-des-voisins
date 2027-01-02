/* ce que le sol a besoin de savoir pour éclairer le fond de l’eau (rempli par neons.js, lu par terrain.js) : [x, z, cos, sin], [rouge, vert, bleu, demi-longueur], combien */
import * as THREE from 'three';
export const NEO={uNe:{value:[0,1,2].map(()=>new THREE.Vector4())},uNc:{value:[0,1,2].map(()=>new THREE.Vector4())},uNk:{value:0}};
