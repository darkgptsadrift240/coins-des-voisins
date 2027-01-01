/* Les règles de la course : gommes, usure, essence, dégâts, points de performance (PP) pis les setups. Tout est maison, réglé pour la conduite de ce jeu-ci. */
import {NEUF} from './degats.js?v=2612312248';
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
/* clé, nom, lettre, couleur, adhérence, vitesse d’usure, température idéale */
export const GOMMES={t:['Tendre','T','#ff4b3a',1.07,1.9,.50],m:['Moyenne','M','#f3c64a',1,1,.55],d:['Dure','D','#eef1f6',.94,.52,.62],g:['Drift','G','#b36bff',.86,.62,.4],p:['Pluie','P','#3f9dff',.93,1.3,.3]};
/* l’eau sur la piste (0 à 1) : une slick patauge, une pluie évacue. Une pluie sur le sec fond vite */
const EAU={t:.42,m:.40,d:.38,g:.30,p:.06};export const mouil=(g,eau)=>1-(EAU[g]??.4)*Math.min(1,eau*1.15);export const useEau=(g,eau)=>g==='p'?1+1.9*(1-Math.min(1,eau*1.6)):1-.35*eau;
export const OPTIONS={mode:'course',tours:5,autres:4,niveau:1,grille:'essais',usure:1,essence:0,arrets:0,degats:1,meteo:0,puits:1,/* les nouvelles de l’équipe, écrites : éteint, à moins que tu le demandes */equipe:0,/* au pit, le char se stationne tout seul */autopit:1,rembo:0,penalites:1,ligne:1,aide:1,fantome:1,temps:0,pp:'libre',ppmax:500,gomme:'m'};
const LIMITES={tours:[1,50],autres:[0,7],niveau:[0,3],usure:[0,3],essence:[0,3],arrets:[0,3],degats:[0,2],meteo:[0,3],puits:[0,1],equipe:[0,1],autopit:[0,1],rembo:[0,1],penalites:[0,1],ligne:[0,1],aide:[0,1],fantome:[0,1],temps:[0,3],ppmax:[380,720]};
export function options(o){const r={...OPTIONS};if(o&&typeof o==='object'){for(const c in LIMITES)if(Number.isFinite(+o[c]))r[c]=Math.round(borne(+o[c],...LIMITES[c]));if(['course','essai','drift','tandem'].includes(o.mode))r.mode=o.mode;if(['essais','dernier','premier'].includes(o.grille))r.grille=o.grille;if(['libre','limite','egal'].includes(o.pp))r.pp=o.pp;if(GOMMES[o.gomme])r.gomme=o.gomme}return r}
/* les points de performance : plus le char est fort, léger, turbo pis collé, plus ça monte */
const BASE={glisse:415,panda:385,rotor:435,roadster:380,turbo:450,auto:460,coupe:430};
export const pp=(cle,r={},p={},gomme='m')=>Math.round((BASE[cle]||340)+(r.m||0)*34+(r.pu||0)*26+(r.po||0)*15+(p.t||0)*24+(p.c||0)*3+((p.a||0)+(p.l||0)+(p.i||0)+(p.k||0)+(p.t?p.e||0:0))*7+(p.w||0)*8+(p.g||0)*4+(p.f||0)*5+(p.u||0)*5+(p.q||0)*10+(p.z||0)*5+(r.ap||0)*7+(r.fr||0)*8+({1:6,2:-6}[r.pn]||0)+{t:14,m:0,d:-10,g:-22}[gomme]);
/* le facteur qui met tout le monde égal, ou qui tient ceux qui dépassent la limite */
export const reglePP=(o,mien)=>o.pp==='egal'?borne(1+(500-mien)/900,.78,1.18):o.pp==='limite'&&mien>o.ppmax?borne(1-(mien-o.ppmax)/700,.7,1):1;
/* les setups tout faits : [clé, nom, explication, réglages, gomme] */
export const SETUPS=[['facile','🙂 Débutant','Colle partout, pardonne beaucoup',{bt:0,rp:0,pn:1,df:0,br:0,ap:2,fr:1},'m'],
 ['course','🏁 Course','Colle dans les courbes, freine tard',{rp:0,pn:1,df:1,br:0,ap:2,fr:2},'t'],
 ['rapide','🚀 Longues droites','Moins d’appui, plus de vitesse de pointe',{rp:2,pn:0,df:1,br:0,ap:0,fr:2},'m'],
 ['endurance','⛽ Longue course','Les pneus pis l’essence durent',{rp:2,pn:0,df:0,br:0,ap:1,fr:1},'d'],
 ['drift','💨 Drift','L’arrière part tout seul, gros braquage',{rp:1,pn:2,df:2,br:1,ap:0,fr:1},'g'],
 ['tandem','🤝 Tandem','Drift stable pour coller l’autre char',{rp:1,pn:0,df:2,br:1,ap:1,fr:1},'g']];
/* ---------- l’état d’un char en course ---------- */
export function etatChar(gomme='m',essence=1){return{D:NEUF(),gomme,pneus:[0,0,0,0],temp:.15,essence,caisse:0,moteur:0,panne:false,arrets:0}}
export const usureMoy=e=>(e.pneus[0]+e.pneus[1]+e.pneus[2]+e.pneus[3])/4;
/* av, ar : adhérence de l’avant pis de l’arrière. Un pneu presque fini lâche d’un coup, comme en vrai */
const tenue=(u,G,t)=>G[3]*(1-.13*u-.34*Math.max(0,u-.72)/.28)*(t===null?1:1-.10*borne(Math.abs(t-G[5])*1.7-.12));
export function adherence(e){const G=GOMMES[e.gomme],t=e.vrai?null/* ton char à toi : la chaleur est calculée pneu par pneu (chaleur.js) */:e.temp;return{av:tenue((e.pneus[0]+e.pneus[1])/2,G,t),ar:tenue((e.pneus[2]+e.pneus[3])/2,G,t)}}
/* dist en mètres ; lat 0..1 : charge en courbe ; cote : +1 = virage à gauche ; gl : glisse d’en arrière ; sous : glisse d’en avant ; fr : frein */
export function user(e,o,dt,{dist,lat,cote,gl,sous,fr,gaz,L,herbe,prudent=1}){const G=GOMMES[e.gomme],R=[0,1,1.0,2.2][o.usure]||0,chaud=.22+.55*lat*lat+.8*gl+.5*sous+.15*fr;e.temp+=(borne(chaud*(dist>0?1:0)+(dist>0?.18:0))-e.temp)*Math.min(1,dt*.09);
 if(R&&dist>0){/* une moyenne fait à peu près 14 km de course tranquille */const b=dist/14000*R*G[4]*prudent*(o.usure===2?1.8:1);const ch=.55+1.15*lat*lat;const av=b*(ch+2.6*sous+.7*fr),ar=b*(ch+3.4*gl*gl+.5*gl+.25*gaz),g=1-.32*cote*lat,d=1+.32*cote*lat;[av*g,av*d,ar*g,ar*d].forEach((v,i)=>{e.pneus[i]=Math.min(1,e.pneus[i]+v*(herbe?.6:1))})}
 if(o.essence&&dist>0){/* le réservoir plein = « autonomie » tours */e.essence=Math.max(0,e.essence-dist/L/autonomie(o,L)*(.62+.50*gaz)*prudent)}}
/* combien de tours avec un plein : normale, rapide, très rapide */
export const autonomie=(o,L)=>Math.max(2,Math.round([99,16000,9000,5200][o.essence]/L));
export const puissance=(e,o)=>(o.essence&&e.essence<=0?.28:1)*(1-.28*e.moteur)*(o.essence?1.02-.05*e.essence:1);
export const vitesseMax=e=>1-.16*e.moteur-.06*e.caisse;
/* la durée d’un arrêt selon ce qu’on fait */
/* temps réels : quatre roues à deux changeurs, 13 s ; le gaz coule à 2,3 L/s, en même temps */
export const partsArret=({pneus,essence},e,o)=>({dp:pneus?(o.puits?11.6:3.0):0,ess:o.essence&&essence>e.essence?(essence-e.essence)*(o.puits?26:7):0});
export const dureeArret=({pneus,essence,reparer},e,o)=>o.puits?(q=>Math.max(2.2,q.dp?q.dp+1.6:0,q.ess?q.ess+1.4:0))(partsArret({pneus,essence},e,o)):Math.max(1.2,(pneus?3.4:0)+0,(o.essence&&essence>e.essence?(essence-e.essence)*7:0))+(reparer?(e.caisse+e.moteur)*3.2:0)+.5;
export function servir(e,{pneus,essence,reparer,gomme}){if(pneus){e.pneus=[0,0,0,0];e.gomme=gomme;e.temp=.2}if(essence>e.essence)e.essence=essence;if(reparer)e.caisse=e.moteur=0;e.arrets++}
export const NOMS=['Ti-Guy','Ginette','Johnny','Manon','Réjean','Lucie','Gaétan'];
export const NIVEAUX=[['🙂 Relax',.74],['😎 Moyen',.84],['🔥 Fort',.93],['🏆 Pro',1.0]];
