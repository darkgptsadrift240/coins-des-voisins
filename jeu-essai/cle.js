/* Démarrer à la clé, comme en vrai : le contact, le démarreur qui force quand y fait frette, pis le choke des vieux chars à carburateur.
   C’est au choix : « automatique » reste comme avant. En course, au rallye pis au derby, le moteur tourne déjà. */
import {BANQUE} from './banque.js?v=2612311358';
const CLE='chezmoi_cle';
/* les vieux chars à carburateur : y ont un choke. [seconde de démarreur de plus] */
const CARBU=new Set(['glisse','panda','coupe','fastback','auto','trail_sauterelle','trail_maringouin','trail_quatrevents','motoancienne','motoneige','vtt3travail','vtt3sport','quad',...Object.keys(BANQUE).filter(c=>BANQUE[c].carbu)]),SANS=new Set(['kart','velo']);
export function cleDeContact(k){const {dire}=k;let mode=0;try{mode=localStorage.getItem(CLE)==='1'?1:0}catch(e){}
 let cle='',marche=true,choke=false,t=0,but=0,rate=false,son=0,essais=0,chaudA=0,avisC=0;
 const froid=()=>{const e=k.eau();return Number.isFinite(e)?e:20},carbu=()=>CARBU.has(cle),actif=()=>mode===1&&!!k.char()&&!k.exempt();
 function monter(c){if(c===cle)return;const neuf=cle;cle=c;choke=false;t=0;essais=0;if(!c){marche=true;return}/* un char déjà réchauffé repart sur un quart de tour */marche=!(mode===1&&!k.exempt());if(!marche&&!neuf)dire(carbu()&&froid()<30?'🔑 Moteur froid à carburateur : tire le choke, pis tourne la clé':'🔑 Tourne la clé pour démarrer',4200)}
 function tourner(){if(marche||t>0)return;const e=froid(),f=Math.max(0,Math.min(1,(22-e)/45));t=.001;essais++;but=.55+f*1.1+(carbu()?.35:0)+Math.random()*.25;son=0;/* froid sans choke : ça tousse. Chaud avec le choke : ça se noie */rate=carbu()&&(e<25&&!choke&&essais<4||e>55&&choke)}
 function eteindre(){if(!marche)return;marche=false;t=0;essais=0;k.clac?.();dire('🔑 Moteur éteint',1400)}
 return{get mode(){return mode},changer(){mode=mode?0:1;try{localStorage.setItem(CLE,String(mode))}catch(e){}if(!mode)marche=true;return mode},nom:()=>mode?'🔑 Démarrage : à la clé':'🔑 Démarrage : automatique',
  eteint:()=>actif()&&!marche,choke:()=>choke,etat:()=>({marche,t,but,rate,choke,mode,cle}),tourner,eteindre,
  /* les tours pendant que le démarreur vire */tours:()=>t>0?.05+.015*Math.sin(t*50):0,
  actions(){if(!actif())return[];const L=[];if(!marche){if(t>0)return[['🔑 Rrr… rrr…',()=>{}]];L.push(['🔑 Démarrer',tourner,'lance']);if(carbu())L.push([choke?'🎚️ Repousser le choke':'🎚️ Tirer le choke',()=>{choke=!choke;k.clac?.()}])}else{if(choke)L.push(['🎚️ Repousser le choke',()=>{choke=false;chaudA=0;k.clac?.()}]);if(Math.abs(k.vitesse())<.15&&!k.gaz())L.push(['🔑 Éteindre le moteur',eteindre])}return L},
  maj(dt){const c=k.char();monter(c||'');if(!c||mode===0){marche=true;return}if(k.exempt()){marche=true;choke=false;return}
   if(t>0){t+=dt;if((son-=dt)<=0){son=.58;k.son?.('tourne',c)}if(t>=but){t=0;if(rate){k.son?.('tousse',c);dire(choke?'💨 Y’est noyé : repousse le choke pis réessaye':'💨 Y tousse, mais y part pas : tire le choke',3200)}else{marche=true;chaudA=0;k.son?.('part',c);k.secousse?.(.18)}}}
   /* le choke oublié : le moteur s’étouffe une fois réchauffé */if(marche&&choke){chaudA+=dt;if(chaudA>40&&(avisC-=dt)<=0){avisC=18;dire('🎚️ Ton moteur est assez chaud : repousse le choke',3000)}if(chaudA>85){choke=false;marche=false;k.son?.('tousse',c);dire('💨 Étouffé ! T’avais oublié le choke. Redémarre-le.',3600)}}}}}
