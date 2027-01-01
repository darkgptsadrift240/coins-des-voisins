/* Traverser l’eau en truck : jusqu’où c’est creux (en unités du jeu ; 1 = 1,72 m). La carte nous dit la distance au bord, le courant pis les rapides : là où ça brasse, c’est plein de roches pis c’est moins creux ; là où c’est calme, c’est creux. */
import {ttDe} from './banque.js?v=2701010908';
import {eauA,nature,SAISON} from './terrain.js?v=2701010908';
import {lacA,surPont} from './ruisseaux.js?v=2701010908';
import {trailA,PONT} from './relief.js?v=2701010908';
import {glace} from './bordeau.js?v=2701010908';
const bo=(v,a=0,b=1)=>v<a?a:v>b?b:v,dx_=(a,b,x)=>{x=bo((x-a)/(b-a));return x*x*(3-2*x)};
/* le courant lu en douceur : [x, z, rapides] */const C=[0,0,0];export function courantDoux(x,z){const N=nature();if(!N.c){C[0]=C[1]=C[2]=0;return C}const u=bo((x-N.x0)/N.pas-.5,0,N.W-1.001),v=bo((z-N.z0)/N.pas-.5,0,N.H-1.001),i=u|0,j=v|0,f=u-i,g=v-j,q=(j*N.W+i)*4,w=N.W*4,D=N.c,l=k=>(D[q+k]*(1-f)+D[q+4+k]*f)*(1-g)+(D[q+w+k]*(1-f)+D[q+w+4+k]*f)*g;C[0]=l(0)/124-1;C[1]=l(1)/124-1;C[2]=l(2)/240;return C}
/* la profondeur vraie, à cette place-là */function brute(x,z){const e=eauA(x,z);if(e>-.1)return 0;if(surPont(x,z)||surPont(x+1.2,z)||surPont(x-1.2,z)||surPont(x,z+1.2)||surPont(x,z-1.2))return 0;const w=-e,l=lacA(x,z);if(l!==null)return SAISON.value<.5?0:Math.min(2.6,.05+w*.15);if(SAISON.value<.5&&glace(x,z))return 0;
 const ra=courantDoux(x,z)[2];let d=.06+.28*dx_(0,5,w)+.60*dx_(4,13,w)*(1-dx_(.12,.52,ra))+/* les fosses : au milieu, là où l’eau dort */.80*dx_(9,19,w)*(1-dx_(.06,.26,ra))+.05*Math.sin(x*.31+1)*Math.sin(z*.27);d*=dx_(-.1,1.1,w);/* le gué de la trail : tout le monde passe là */const t=trailA(x,z);if(t){/* le fond redescend en pente douce de chaque bord du gué : pas un mur sous l’eau */const f=.30+.25*dx_(1.6,3,t.d);if(d>f)d=f+(d-f)*dx_(2.1,3.95,t.d)}return Math.max(0,d)}
/* lue sur une p’tite grille gardée en mémoire : la physique la demande cent fois par image */const M=new Map();let sai=-1;const noeud=(i,j)=>{const k=i*65536+j;let v=M.get(k);if(v===undefined){if(M.size>6000)M.clear();v=brute(i,j);M.set(k,v)}return v};
export function profond(x,z){if(PONT.sur&&PONT.h(x,z)!==null)return 0;/* l’eau passe en dessous */if(SAISON.value!==sai){sai=SAISON.value;M.clear()}const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j;return(noeud(i,j)*(1-f)+noeud(i+1,j)*f)*(1-g)+(noeud(i,j+1)*(1-f)+noeud(i+1,j+1)*f)*g}
/* ce que chaque machine endure avant que l’eau rentre dans le moteur */export const PASSE=c=>/^trail/.test(c)?.86:ttDe(c)?ttDe(c)[3]:/^cote/.test(c)?.62:/^toutterrain/.test(c)?.72:/^(camion|vus|gratte)/.test(c)?.56:/^moto(neige|sport|travail|ancienne)/.test(c)?.34:.46;
/* passé ça, même le toit du plus gros est en dessous de l’eau */export const FOND=2.5;
