/* Les phares du char que tu conduis : un petit morceau tout seul, que le terrain, le foin pis toutes les autres matières lisent. */
import * as THREE from 'three';
export const PHARE={uPh:{value:new THREE.Vector4(0,0,0,1)},uPhI:{value:0}};
export const PHARE_GL=`uniform vec4 uPh;uniform float uPhI;
float phareA(vec2 p){if(uPhI<=0.)return 0.;vec2 d=p-uPh.xy;float f=dot(d,uPh.zw),l=abs(d.x*uPh.w-d.y*uPh.z);if(f<.1||f>78.)return 0.;return uPhI*smoothstep(.1,2.6,f)*(1.-smoothstep(.12,.52,l/(f+1.7)))*(1.-smoothstep(34.,78.,f))*11./(11.+f*.55);}
`;
