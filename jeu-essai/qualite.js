/* La qualité qui s’ajuste toute seule : si l’ordi ou le cellulaire force, on allège ce qui se voit le moins (netteté, ombres recalculées moins souvent). S’il a de la marge, on remonte. */
const CLE='chezmoi_qualite';
export const NIVEAUX=[{n:'✨ Belle',px:1.75,om:1},{n:'👍 Bonne',px:1.25,om:2},{n:'🪶 Légère',px:1,om:3},{n:'🐢 Très légère',px:.8,om:6},{n:'🥔 Patate',px:.62,om:20}];
export function qualite({R,taille,dire,soleil,change}){let mode='auto',niv=0,plafond=0,n=0,som=0,mal=0,bien=0,descentes=0,img=0,pause=4,prochain=0;
 try{const q=JSON.parse(localStorage.getItem(CLE));if(q){if(q.m==='auto'||Number.isInteger(q.m)&&NIVEAUX[q.m])mode=q.m;niv=Math.max(0,Math.min(3,q.n|0))}}catch(e){}if(mode!=='auto')niv=mode;
 const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify({m:mode,n:Math.min(3,niv)}))}catch(e){}};
 function appliquer(){const px=Math.min(devicePixelRatio||1,1.75)*Math.min(1,NIVEAUX[niv].px/Math.min(devicePixelRatio||1,1.75));const v=Math.min(devicePixelRatio||1,NIVEAUX[niv].px)*(NIVEAUX[niv].px<1?1:1);R.setPixelRatio(Math.max(.5,v||px));taille?.();change?.(niv);garder()}
 R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
 return{get mode(){return mode},get niveau(){return niv},NIVEAUX,appliquer,
  choisir(m){mode=m;if(m!=='auto')niv=m;else{mal=bien=0;pause=2}appliquer()},suivant(){const L=['auto',0,1,2,3];const i=L.indexOf(mode);this.choisir(L[(i+1)%L.length]);return this.nom()},nom:()=>mode==='auto'?'🎛️ Qualité : automatique ('+NIVEAUX[niv].n.replace(/^\S+ /,'').toLowerCase()+')':'🎛️ Qualité : '+NIVEAUX[niv].n,
  /* une image vient d’être faite ; ms = le temps depuis la dernière */
  image(ms){img++;/* les ombres : pas à chaque image quand ça force */if(img>=prochain||NIVEAUX[niv].om===1){R.shadowMap.needsUpdate=true;prochain=img+NIVEAUX[niv].om}
   if(mode!=='auto'||document.hidden||!(ms>0)||ms>400)return;if(pause>0){pause-=ms/1000;return}som+=ms;n++;if(som<1800)return;const m=som/n;som=n=0;if(m>31){mal++;bien=0}else if(m<14.5){bien++;mal=0}else mal=bien=0;
   if(mal>=2&&niv<4){niv++;descentes++;mal=0;pause=2.5;plafond=Math.max(plafond,niv-1);appliquer()}else if(bien>=7&&niv>0&&(niv>plafond+(descentes>2?1:0)||descentes<2)){niv--;bien=0;pause=2.5;appliquer()}},
  /* une grosse scène vient d’arriver : on laisse passer les à-coups du chargement */souffler(s=5){pause=Math.max(pause,s);mal=bien=0;som=n=0;R.shadowMap.needsUpdate=true}}}
