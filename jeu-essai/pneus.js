/* Les sortes de pneus : chacune est bonne quelque part, pis moins bonne ailleurs. Chiffres de grandeur réelle : l’asphalte sec d’un pneu de route = 1. */
/* n : nom ; s : asphalte sec, m : mouillé, n : neige tapée, g : glace, t : gravelle, b : bouette ; u : usure ; q : à quoi ça sert ; f : sa plage de chaleur (chaleur.js) */
export const PNEUS=[
 {n:'Selon la saison',q:'Route l’été, hiver l’hiver',f:'route'},
 {n:'Route',S:{s:1,m:.82,n:.42,g:.16,t:.66,b:.50},u:1,q:'Pour tous les jours',f:'route'},
 {n:'Sport',S:{s:1.07,m:.80,n:.34,g:.13,t:.60,b:.42},u:1.5,q:'Colle plus au sec',f:'sport'},
 {n:'Semi-slick',S:{s:1.15,m:.70,n:.25,g:.10,t:.52,b:.34},u:2.2,q:'Piste, au sec, une fois chaud',f:'semi'},
 {n:'Slick',S:{s:1.25,m:.52,n:.16,g:.07,t:.42,b:.26},u:3,q:'Course seulement, jamais sous la pluie',f:'slick'},
 {n:'Pluie',S:{s:.94,m:.93,n:.36,g:.13,t:.62,b:.44},u:1.6,q:'Évacue l’eau',f:'pluie'},
 {n:'Hiver',S:{s:.90,m:.80,n:.66,g:.28,t:.68,b:.56},u:1.2,q:'Gomme molle au frette',f:'hiver'},
 {n:'Hiver à clous',S:{s:.84,m:.76,n:.72,g:.62,t:.72,b:.60},u:1.3,q:'Mord dans la glace',f:'clous'},
 {n:'Bouette',S:{s:.82,m:.70,n:.62,g:.20,t:.92,b:.95},u:1.4,q:'Gros crampons',f:'bouette'},
 {n:'Drift',S:{s:.86,m:.70,n:.34,g:.12,t:.60,b:.42},u:.6,q:'Dur, glisse longtemps',f:'drift'}];
const defaut=hiver=>PNEUS[hiver?6:1].S;
/* l’adhérence au sec, pour la fiche : 1 = pneu de route */
export const auSec=gm=>gm?PNEUS[gm]?.S.s??1:1;
/* ce que ce pneu-là fait de plus ou de moins que le pneu normal, sur cette surface-là */
export function prise(gm,surface,hiver){if(!gm||!PNEUS[gm])return 1;const D=defaut(hiver),S=PNEUS[gm].S,k={sec:'s',mouille:'m',neige:'n',glace:'g',terre:'t',boue:'b'}[surface]||'s',r=(S[k]/S.s)/(D[k]/D.s);return Math.max(.36,Math.min(1.75,Math.pow(r,.85)))}
/* dans la rue, l’hiver ou à la pluie : un pneu de course part même pas. Comme le vrai monde, t’as deux jeux de pneus : les tiens pour le circuit, ceux de saison pour la rue. Rend le pneu qui touche vraiment à terre (0 = celui de la saison) */
export function pourLaRue(gm,surface,hiver){const k={mouille:'m',neige:'n'}[surface];return gm&&k&&PNEUS[gm]&&PNEUS[gm].S[k]<defaut(hiver)[k]?0:gm||0}
export const gommeDe=(gm,hiver)=>PNEUS[gm||(hiver?6:1)].f;
