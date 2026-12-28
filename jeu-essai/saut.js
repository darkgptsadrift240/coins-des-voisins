/* Sauter à pied : par-dessus une roche, un banc, un ruisseau. Espace au clavier, X à la manette, le bouton ⤴️ au doigt.
   En l’air, on passe au-dessus de ce qui est plus bas que nos pieds ; si on retombe sur une table ou un banc, on reste debout dessus. */
import * as THREE from 'three';
const G=11.5,X=new THREE.Vector3(1,0,0),q=new THREE.Quaternion(),av=new THREE.Quaternion();
export function saut({pose,son}){let h=0,v=0,air=false,choc=0,a=0,touche=false;
 /* un os glisse vers la position voulue, sans à-coup */const vers=(I,n,x,k)=>{const o=I.os[n];if(!o||k<=0)return;av.copy(o.quaternion);pose(I,n,q.setFromAxisAngle(X,x));o.quaternion.copy(av.slerp(o.quaternion,k))};
 return{get h(){return h},get air(){return air},get actif(){return air||h>0||choc>.01},
  partir(vite=0){if(air)return false;v=4.3+Math.min(1,vite/4.6)*.7;air=true;choc=0;return true},
  /* temps en l’air, pour savoir où on va retomber */duree:vite=>2*(4.3+Math.min(1,vite/4.6)*.7)/G,
  /* plancher : le dessus de ce qui est sous nos pieds. Renvoie vrai l’instant où on touche */
  maj(dt,plancher=0){if(!air){if(h>plancher+.03){air=true;v=0}else h=plancher}let pose_=false;if(air){for(let t=Math.min(.1,dt);t>0;t-=.02){const d=Math.min(.02,t);v-=G*d;h+=v*d;if(h<=plancher&&v<0){h=plancher;air=false;choc=Math.min(1,-v/4.6);pose_=true;son?.(choc);v=0;break}}}else if(choc>0)choc=Math.max(0,choc-dt*4.2);
   const vise=air?Math.min(1,.25+Math.abs(h-plancher)*1.6):0;a+=(vise-a)*Math.min(1,dt*(air?16:12));if(!air&&a<.01)a=0;return pose_},
  /* le corps : les genoux montent, pis on plie en touchant à terre */
  corps(I){if(!I)return;const c=Math.sin(Math.min(1,choc)*Math.PI*.5),k=Math.max(a,c*.85);if(k>0){const u=a>=c*.85;vers(I,'L_Thigh',u?-1.05:-.62*c,k);vers(I,'L_Calf',u?1.35:1.12*c,k);vers(I,'R_Thigh',u?-.42:-.55*c,k);vers(I,'R_Calf',u?1.15:1.05*c,k);vers(I,'L_Foot',u?.35:-.45*c,k);vers(I,'R_Foot',u?.45:-.45*c,k)}
   const y=h-.13*c*(1-a);if(y||touche){I.racine.position.y=y;touche=!!y}},
  raz(I){h=v=a=choc=0;air=false;if(touche&&I){I.racine.position.y=0;touche=false}}}}
