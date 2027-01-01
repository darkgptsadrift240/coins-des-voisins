/* La rue devant la cour. Le petit village inventé du tout début est parti (31 décembre 2026) : au bout de la rue, des deux bords, on continue dans le vrai village. */
import {SAISON} from './terrain.js?v=2612312139';

/* du bois des deux bords de la rue, pis au fond : la rue s’en va entre les épinettes au lieu de finir dans le vide */
export function bordures(scene,{epinettes}){let g=41;const R=()=>(g=(g*16807)%2147483647)/2147483647,H=(a,b)=>a+R()*(b-a),L=[];
 for(const s of[-1,1]){for(let i=0;i<52;i++){const x=s*H(38,73),z=H(-32,54);if(Math.abs(z-12)>5.2+H(0,3))L.push([x,z,H(3.4,7),H(1,1.6)])}for(let i=0;i<7;i++)L.push([s*H(68,73),7+i*1.7,H(5,8),H(1.3,1.8)])}
 epinettes(scene,L,false,true)}

/* jusqu’où la rue se voit ; un peu avant, le voyage vers le vrai village part tout seul (auBout) */
const BOUT=54;
export const auBout=x=>Math.abs(x)>46&&Math.abs(x)<300;
/* où on a le droit d’aller dehors : la cour pis la rue */
export const permis=(x,z)=>(Math.abs(x)<9&&z>-8&&z<14.2)||(z>9.8&&z<14.2&&Math.abs(x)<BOUT);
/* en char, la neige du bord de la rue se traverse : on cale, on ralentit, mais on passe */
export const permisAutoVille=(x,z)=>permis(x,z)||(z>6.2&&z<18.6&&Math.abs(x)<BOUT&&!(Math.abs(x)<9&&z<9.8));
export const neigeVille=(x,z)=>{if(SAISON.value>.5||Math.abs(x)>=BOUT)return 0;if(Math.abs(x)<9&&z>-8&&z<12)return 0;const d=Math.abs(z-12)-2.15;return d<=0?0:Math.min(.62,d*.24)};
