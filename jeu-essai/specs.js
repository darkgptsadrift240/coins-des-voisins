/* Les vraies fiches : chaque char du jeu est calé sur le vrai genre de machine qui l’a inspiré. Noms inventés, chiffres réalistes (fiches de fabricants pis essais de l’époque).
   [chevaux, couple lb-pi, poids kg, part du poids en avant, 0 à 100 en s, pointe km/h, freinage 100 à 0 en m, tenue en g, régime de puissance] */
import {BANQUE} from './banque.js?v=2701012242';
export const REEL={
 glisse:[140,152,1224,.53,9.2,193,45,.81,5600],panda:[124,110,970,.53,8.5,197,46,.80,6600],rotor:[146,138,1240,.505,8.4,206,42,.86,6500],roadster:[116,100,990,.52,8.8,190,46,.86,6500],turbo:[256,253,1195,.39,5.5,250,41,.87,5500],
 auto:[375,480,1650,.57,6.3,212,57,.73,5000],coupe:[271,312,1360,.55,8.2,200,54,.73,6000],fastback:[300,430,1590,.56,6.6,196,54,.72,5400],
 berline:[150,180,1420,.61,9.8,185,48,.75,4800],compacte:[92,97,1060,.62,11.4,170,48,.77,5500],hayon:[110,109,1130,.62,10.1,185,46,.79,6000],familiale:[165,250,1680,.55,11.0,175,54,.70,4200],
 vus:[190,220,1820,.54,10.0,180,50,.72,4800],toutterrain:[150,220,1700,.54,12.5,150,55,.64,4200],fourgonnette:[165,250,1980,.56,12.6,160,57,.62,4000],camion:[210,310,1960,.58,10.2,165,55,.66,4000],gratte:[250,385,2550,.60,11.5,155,60,.60,4000],remorqueuse:[240,520,4600,.47,20,132,72,.52,2600],
 trail_eclaireur:[182,220,2050,.53,11.4,165,56,.62,4800],trail_quatrevents:[215,340,2450,.54,12.4,145,63,.55,4000],trail_sauterelle:[130,165,1480,.50,12.8,140,57,.60,4600],trail_tetu:[240,330,2150,.51,10.9,140,60,.56,4400],trail_grandduc:[177,217,1720,.54,10.8,165,54,.64,4600],trail_maringouin:[66,76,980,.51,17.5,125,53,.62,6000],trail_tarentule:[285,325,1540,.52,9.8,115,58,.55,5000],trail_grosjean:[480,520,2720,.53,8.9,128,68,.48,5200],trail_coureur:[240,265,2240,.54,10.4,160,57,.60,6000],
 quad:[30,26,265,.49,10.5,95,46,.62,6500],vtt:[45,44,330,.49,8.6,105,46,.60,6500],vttsport:[48,46,192,.47,5.2,130,42,.72,7500],vttcourse:[54,38,175,.47,4.7,136,40,.76,8800],
 cote_carcajou:[181,114,760,.44,4.6,135,46,.70,8000],cote_castor:[72,50,800,.46,9.4,100,50,.58,6750],
 motoneige:[120,80,245,.44,4.0,160,58,.62,8000],motosport:[165,108,222,.42,3.4,150,56,.64,7900],mototravail:[95,75,330,.43,5.3,130,62,.56,7000],motoancienne:[32,33,172,.42,13,92,70,.50,6500],vtt3sport:[40,29,126,.38,4.9,120,48,.60,8000],vtt3travail:[27,21,190,.39,8.6,98,52,.56,6800]};
for(const c in BANQUE)REEL[c]=BANQUE[c].sp;
/* d’un vrai mètre au mètre du jeu : au cadran, 1 m/s du jeu = 6,2 km/h */
export const ECHELLE=6.2/3.6;
/* un char qu’on connaît pas encore : une fiche moyenne, pour jamais casser */
export const reel=c=>REEL[c]||(/^trail_/.test(c)?[180,230,1900,.53,11.5,155,57,.60,4600]:/^cote_/.test(c)?[100,70,780,.46,7,115,50,.62,7500]:/^moto/.test(c)?[90,65,250,.43,5,130,60,.58,7500]:/^(vtt|quad)/.test(c)?[40,38,260,.48,7,105,45,.64,7000]:[150,170,1400,.56,10,185,48,.75,5000]);
