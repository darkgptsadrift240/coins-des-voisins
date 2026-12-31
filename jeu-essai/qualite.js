/* La qualité qui s’ajuste toute seule : si l’ordi ou le cellulaire force, on allège ce qui se voit le moins (netteté, ombres recalculées moins souvent). S’il a de la marge, on remonte. */
import {HAUT} from './haut.js?v=2612311258';
const CLE='chezmoi_qualite';
export const NIVEAUX=[{n:'✨ Belle',px:1.75,om:1},{n:'👍 Bonne',px:1.25,om:2},{n:'🪶 Légère',px:1,om:2},{n:'🐢 Très légère',px:1,om:2},{n:'🥔 Patate',px:.88,om:3}];
/* la netteté de l’image, quand la carte graphique arrive pas : on enlève des pixels avant d’enlever du décor */
const ECH=[1,.9,.8,.71,.63,.56];
export function qualite({R,taille,dire,soleil,change}){let durU=0,aise=0,mode='auto',niv=0,plafond=0,ie=0,planE=0,tE=0,n=0,som=0,mal=0,bien=0,descentes=0,img=0,pause=4,prochain=0;
 try{const q=JSON.parse(localStorage.getItem(CLE));if(q){if(q.m==='auto'||q.m==='ultra'||Number.isInteger(q.m)&&NIVEAUX[q.m])mode=q.m;niv=Math.max(0,Math.min(3,q.n|0))}}catch(e){}if(mode!=='auto')niv=mode==='ultra'?0:mode;
 /* grand écran sur p’tite carte : on part déjà raisonnable, autour d’un million de pixels */if(niv>=3){const M=innerWidth*innerHeight/1e6,c=Math.sqrt(1.05/Math.max(.1,M));while(ie<ECH.length-1&&ECH[ie]>c)ie++}
 /* le vrai travail par image, en ms : la carte graphique (sa propre minuterie, deux ou trois fois par seconde) pis le processeur. Un écran réglé à 30 images par seconde donne 33 ms d’attente même quand la carte dort : faut pas enlever de la beauté pour ça */
 const gl=R.getContext?.();let x_=null,enC=false,tM=0,gpu=0,cpu=0,ecran=0,av=null,vain=0,fige=false,jamais=false,d0=null;const Q_=[];try{x_=gl?.getExtension?.('EXT_disjoint_timer_query_webgl2')||null}catch(e){}
 const mesurer=()=>{const t0=performance.now();let q=null;try{if(x_){while(Q_.length&&gl.getQueryParameter(Q_[0],gl.QUERY_RESULT_AVAILABLE)){const o=Q_.shift();if(!gl.getParameter(x_.GPU_DISJOINT_EXT)){const v=gl.getQueryParameter(o,gl.QUERY_RESULT)/1e6;if(v>0&&v<900)gpu=gpu?gpu*.7+v*.3:v}gl.deleteQuery(o)}if(!enC&&Q_.length<4&&t0-tM>350){tM=t0;q=gl.createQuery();gl.beginQuery(x_.TIME_ELAPSED_EXT,q);enC=true}}}catch(e){x_=null;q=null}
  queueMicrotask(()=>{const c=performance.now()-t0;cpu=cpu?cpu*.92+c*.08:c;if(q){enC=false;try{gl.endQuery(x_.TIME_ELAPSED_EXT);Q_.push(q)}catch(e){x_=null}}})};
 const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify({m:mode,n:Math.min(3,niv)}))}catch(e){}};
 function appliquer(){HAUT.on=mode==='ultra';if(mode==='ultra'){niv=0;R.setPixelRatio(Math.min(2,Math.max(1,devicePixelRatio||1)));taille?.();change?.(0);garder();return}const px=Math.min(devicePixelRatio||1,1.75)*Math.min(1,NIVEAUX[niv].px/Math.min(devicePixelRatio||1,1.75));const v=Math.min(devicePixelRatio||1,NIVEAUX[niv].px)*(mode==='auto'&&niv>=3?ECH[ie]:1);R.setPixelRatio(Math.max(.5,v||px));taille?.();change?.(niv);garder()}
 R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
 return{get mode(){return mode},get ultra(){return mode==='ultra'},get niveau(){return niv},NIVEAUX,appliquer,
  choisir(m){mode=m;durU=0;if(m==='ultra')niv=0;else if(m!=='auto')niv=m;else{mal=bien=0;pause=2}appliquer()},echelle:()=>ECH[ie],suivant(){const L=matchMedia('(max-width:820px)').matches?['auto',0,1,2,3]:['auto','ultra',0,1,2,3];const i=L.indexOf(mode);this.choisir(L[(i+1)%L.length]);return this.nom()},nom:()=>mode==='ultra'?'💎 Qualité : Ultra (gros ordi)':mode==='auto'?'🎛️ Qualité : automatique ('+NIVEAUX[niv].n.replace(/^\S+ /,'').toLowerCase()+')':'🎛️ Qualité : '+NIVEAUX[niv].n,
  /* une image vient d’être faite ; ms = le temps depuis la dernière */
  /* ce que la machine fait pour vrai ; ecran : l’attente imposée par l’écran ou le navigateur, 0 si y en a pas */get travail(){return{gpu,cpu,ecran}},
  image(ms){img++;if(ms>0&&!document.hidden)mesurer();/* les ombres : pas à chaque image quand ça force *//* un char qui roule : son ombre suit à chaque image, sinon sa tôle clignote */if(img>=prochain||NIVEAUX[niv].om===1||this.vif?.()){R.shadowMap.needsUpdate=true;prochain=img+NIVEAUX[niv].om}
   /* Ultra sur un ordi qui force trop : on revient tout seul à l’automatique, avec un mot */if(mode==='ultra'&&!document.hidden&&ms>0&&ms<2000){if(pause>0){pause-=ms/1000;return}durU+=(ms>48?1:-1.5)*ms/1000;if(durU<0)durU=0;if(durU>7){dire?.('💎 Ultra est trop pesant pour cet ordi : je reviens à la qualité automatique',5200);this.choisir('auto')}return}
   if(mode!=='auto'||document.hidden||!(ms>0)||ms>400)return;if(pause>0){pause-=ms/1000;return}som+=ms;n++;if(som<1800)return;let m=som/n;som=n=0;const tr=gpu>0?Math.max(gpu,cpu):0;ecran=0;
   if(tr>0&&(m>tr*2.2+2||tr<10.5&&m<18)){/* la machine attend après l’écran : on se fie à son vrai travail */ecran=m;m=tr*1.25+1}
   else if(!x_&&!jamais){/* pas de minuterie (iPhone en économie d’énergie…) : si trois allégements changent rien pis qu’on reste collé à 33 ms, c’est l’écran, pas la machine */if(av){vain=Math.abs(m-av)<1&&Math.abs(m-33.35)<1?vain+1:0;av=null}
    if(vain>=3&&!fige){fige=true;vain=0;niv=d0?.[0]??niv;ie=d0?.[1]??ie;mal=bien=0;pause=2.5;appliquer();return}if(fige){if(m>41){fige=false;jamais=true}else{ecran=m;return}}}
   if(m>31){mal++;bien=0}else if(m<14.5){bien+=m<10?3:1;mal=0}else mal=bien=0;const noter=()=>{if(!x_&&!jamais){if(!vain)d0=[niv,ie];av=m}};
   if(niv>=3){if(mal>=2&&ie<ECH.length-1){noter();ie++;planE=ie;tE=0;mal=0;pause=1.2;appliquer();return}/* on remonte si ça roule bien ; si ça se remet à forcer, on arrête d’essayer pour une minute */tE+=1.8;if(m<21&&ie>0&&(ie>planE||tE>60)){if(++aise>=3){aise=0;ie--;pause=1.2;tE=0;appliquer();return}}else aise=0}
   if(mal>=2&&niv<4){noter();niv++;descentes++;mal=0;pause=2.5;plafond=Math.max(plafond,niv-1);appliquer()}else if(bien>=7&&niv>0&&(niv>plafond+(descentes>2?1:0)||descentes<2)){niv--;bien=0;pause=2.5;appliquer()}},
  /* une grosse scène vient d’arriver : on laisse passer les à-coups du chargement */souffler(s=5){pause=Math.max(pause,s);mal=bien=0;som=n=0;R.shadowMap.needsUpdate=true}}}
