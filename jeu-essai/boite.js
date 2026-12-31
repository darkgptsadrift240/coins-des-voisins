/* La boîte de vitesses pis la santé du moteur. Les rapports sont fixes, comme sur un vrai char : à 100 dans le village t'es dans les hautes vitesses,
   le moteur ronronne ; tu pèses, ça rétrograde pis ça remonte. Trop longtemps dans le rouge, le moteur saute. */
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
/* la vitesse où chaque rapport arrive au fond, sur la vitesse de pointe du char */
export const RAPPORTS=[0,.25,.41,.58,.77,.98,1.25],DERNIER=RAPPORTS.length-1;
/* la force aux roues de chaque rapport (en manuelle) */
const FORCE=[0,1.77,1.43,1.16,.95,.80,.66];
export const ROUGE=.92,RALENTI=.115;
/* le régime pour le son : au ralenti = 0, au fond = 1 */
export const partSon=t=>borne((t-RALENTI)/(1-RALENTI));
/* un variateur : les skidoos pis les côte à côte. Les 3 roues pis les 4 roues ont des vraies vitesses, semi-automatiques. Pas de vitesses : le moteur monte dans ses tours pis y reste, c’est la courroie qui change de grosseur */
export const aVariateur=c=>/^(moto(neige|sport|travail|ancienne)|cote_)/.test(c||'');
/* gaz : le pouce ; u : la vitesse sur la pointe. Un 2 temps se tient plus haut qu’un 4 temps */
export function regimeVariateur(gaz,u,vif=true){u=borne(u);if(gaz<.05)/* on lâche : il retient tant que ça roule, pis la poulie débarque */return Math.max(RALENTI,u>.05?.17+(vif?.40:.34)*u:RALENTI);const h=vif?.42+.49*Math.pow(gaz,.7):.34+.50*Math.pow(gaz,.85);/* à basse vitesse, la poulie glisse un peu : ça part un peu plus bas */return Math.min(.91,h*(.80+.20*borne(u/.10))+.03*u)}
/* pour les autres chars : juste une automatique simple. m garde son rapport d'une image à l'autre */
export function regimeSimple(m,part,gaz=1){if(aVariateur(m.char)){const but=regimeVariateur(gaz,part,/^moto/.test(m.char));m.reg=(m.reg??but)+(but-(m.reg??but))*.35;return partSon(m.reg)}let r=m.rap||1;const up=.60+.30*gaz,ba=.34+.36*gaz;if(r<DERNIER&&part/RAPPORTS[r]>up)r++;else if(r>1&&part/RAPPORTS[r-1]<ba)r--;m.rap=r;const but=Math.max(RALENTI,Math.min(.97,part/RAPPORTS[r]));m.reg=(m.reg??but)+(but-(m.reg??but))*.35;return partSon(m.reg)}

const CLE='chezmoi_moteur';
const lire=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));return d&&typeof d==='object'?{mort:d.mort&&typeof d.mort==='object'?d.mort:{},fragile:d.fragile!==0,huile:Math.max(0,Math.min(9,+d.huile||0))}:{mort:{},fragile:true,huile:0}}catch(e){return{mort:{},fragile:true,huile:0}}};
const M=lire(),garder=()=>{try{localStorage.setItem(CLE,JSON.stringify({mort:M.mort,fragile:M.fragile?1:0,huile:M.huile}))}catch(e){}};
export const moteurMort=c=>!!M.mort[c],reparerMoteur=c=>{if(M.mort[c]){delete M.mort[c];garder()}},/* une bouteille d'huile sauve le moteur une fois */huile=n=>{if(n){M.huile=Math.min(9,M.huile+n);garder()}return M.huile},fragile=v=>{if(v!==undefined){M.fragile=!!v;garder()}return M.fragile};

/* automatique (AT) ou manuelle (MA) : un choix gardé sur l’appareil, bon pour tous les chars. Les motos et les 4 roues restent automatiques */
const CLB='chezmoi_boite';let MANU=false;try{MANU=localStorage.getItem(CLB)==='m'}catch(e){}
export const modeManuel=v=>{if(v!==undefined){MANU=!!v;try{localStorage.setItem(CLB,MANU?'m':'a')}catch(e){}}return MANU},/* juste les machines à courroie (skidoo, côte à côte) ont pas de vitesses à passer */manuelPossible=c=>!aVariateur(c);
/* le bouton, pareil au volant pis à la manette */
export function boutonBoite(hote,dire){const b=document.createElement('button'),m=document.createElement('p');b.id='bboite';m.style.cssText='opacity:.75;font-size:13px;margin:4px 0 10px';const p=()=>{b.textContent=MANU?'⚙️ Boîte : manuelle (MA)':'⚙️ Boîte : automatique (AT)';b.className=MANU?'on':'';m.textContent=MANU?'L1 descend, R1 monte. Au volant : les palettes. Au clavier : Z descend, X monte. La clutch : Shift, R3 ou la pédale. Tiens-la, donne du gaz, pis lâche-la d’un coup. Pèse pour revenir en automatique.':'Le char change ses vitesses tout seul. Pèse pour les passer toi-même.'};b.onclick=()=>{modeManuel(!MANU);p();dire?.(MANU?'⚙️ Manuelle : L1 descend, R1 monte':'⚙️ Automatique',2600)};p();hote.append(b,m)}

export function boite(){
 let r=1,passe=0,attente=0,pousse=0,tr=RALENTI,phase=0,coupe=false,coupeR=false,manuelle=false,cvt=false,chaud=0,saute=false,avis=0,cle='',vAv=0,acc=0,tenu=0,vagues=0;
 const changer=n=>{n=borne(n,1,DERNIER);if(n===r)return false;passe=n>r?.20:.15;attente=n>r?.42:.20;r=n;return true};
 return{
  /* on embarque */debut(c){cle=c;r=1;passe=attente=pousse=chaud=avis=vAv=acc=tenu=0;tr=RALENTI;saute=false;coupe=false},
  passer(d){return changer(r+d)},/* un levier en H : direct dans le rapport */mettre(n){return changer(n)},
  get rapport(){return r},get tours(){return tr},get passe(){return passe},get coupe(){return coupe},get pousse(){return pousse},get chaud(){return chaud},get manuelle(){return manuelle},get cvt(){return cvt},
  mort:()=>moteurMort(cle),
  /* le moteur vient de sauter : vrai une seule fois */vientDeSauter(){const s=saute;saute=false;return s},
  /* un mot à dire au chauffeur */avis(){const a=avis;avis=0;return a},
  sauter(){M.mort[cle]=1;garder();chaud=1;saute=true},reparer(){reparerMoteur(cle);chaud=0;tr=RALENTI;r=1},chauffer(v){chaud=v},
  /* la force aux roues en manuelle : rien au rupteur, pas grand-chose trop bas */
  couple(v,ref){const p=Math.abs(v)/(ref*RAPPORTS[r]);return p>=1.005||passe>0?0:FORCE[r]*(.45+1.1*p-.65*p*p)},
  /* la même chose pour la vraie physique : la force par unité de puissance dans ce rapport-là */
  tire(v,ref){const p=Math.abs(v)/(ref*RAPPORTS[r]);return p>=1.005||passe>0?0:(1.95-.95*p)/(ref*RAPPORTS[r])},
  /* trop vite pour le rapport : le moteur retient */
  retient(v,ref){const p=Math.abs(v)/(ref*RAPPORTS[r]);return p>1.01?Math.min(9,(p-1)*26):0},
  /* v : la vitesse ; ref : la pointe du char ; max : ce qu'il peut faire ici ; gaz, frein 0-1 ; sport : sur la piste ; gl : à quel point ça glisse ; sur place : les gaz pis le frein à bras */
  maj(dt,{v,ref,max,gaz,frein,man,sport,gl,surPlace,attend,variateur,clutch,bute}){
   manuelle=man;cvt=variateur;passe=Math.max(0,passe-dt);attente=Math.max(0,attente-dt);const a=Math.abs(v),vit=q=>a/(ref*RAPPORTS[q]),mort=moteurMort(cle);if(mort)gaz=0;
   /* pousse : est-ce qu'on accélère pour vrai ? à vitesse stable ça retombe, pis la boîte monte tranquillement */
   {const g=dt>0?(a-vAv)/dt:0;vAv=a;acc+=(borne(g,-6,6)-acc)*Math.min(1,dt/.8);tenu=gaz>.8?tenu+dt:0}let veut=gaz*Math.max(borne(acc/1.5),tenu>.7&&a<max*.9?1:0);if(gl>.15)veut=Math.max(veut,.9*gaz);if(sport)veut=Math.max(veut,gaz>.3?.72:0,frein>.3?.95:0);else veut=Math.max(veut,frein*.45);pousse+=(veut-pousse)*Math.min(1,dt/(veut>pousse?.22:1.1));
   if(cvt)r=1;else if(v<-.1||man&&a<.3&&gaz<.05){r=1;}/* arrêté, elle revient en première toute seule */
   else if(!man&&!attente){const up=.50+.40*pousse,ba=.28+.42*pousse;if(r<DERNIER&&vit(r)>up)changer(r+1);else if(r>1&&vit(r-1)<ba)changer(r-1)}
   /* où l'aiguille s'en va */
   let but;if(mort)but=0;else if(cvt){but=attend?Math.max(RALENTI,gaz*.55):regimeVariateur(gaz,a/Math.max(1,max),/^moto/.test(cle));/* la chenille ou les roues qui patinent : ça crie un peu plus haut */if(gl>.15&&gaz>.2)but=Math.min(.93,but*1.05);/* la charge change tout le temps : l’aiguille se promène un brin */vagues+=dt;if(gaz>.05)but=Math.min(.916,but*(1+.009*Math.sin(vagues*1.9)+.006*Math.sin(vagues*4.7+1)))}
   else{const p=v<-.1?a/(ref*.22):vit(r);but=Math.max(RALENTI,p);/* on part : l'embrayage patine */if(r===1)but=Math.max(but,gaz*.46);if(attend)but=Math.max(but,gaz*.70);if(surPlace)but=Math.max(but,1.02);/* la clutch au fond : le moteur tourne libre, jusqu’au cut-off */if(clutch)but=Math.max(RALENTI,gaz*1.08);
    /* les roues qui patinent : ça monte plus haut */if(gl>.15&&gaz>.2)but*=1+.24*gaz*Math.min(1,gl*1.3);if(!man&&!surPlace)but=Math.min(but,.915)}
   /* accoté après un arbre, gaz au fond : le convertisseur glisse, le moteur force à un régime ben égal. Y cale pas, y change pas de vitesse, y chauffe pas */if(bute&&!mort&&gaz>.05&&!clutch){r=1;passe=0;attente=.3;but=Math.max(RALENTI,cvt?gaz*.80:.20+gaz*.50)}
   const vise=Math.min(1.06,but);/* le rupteur : ça coupe pis ça reprend */coupe=false;
   if(!mort&&vise>=.99&&gaz>.25){/* jamais deux coupures pareilles : sinon c’est une perceuse */phase-=dt;if(phase<0){coupeR=!coupeR;phase=coupeR?.045+.045*Math.random()+(Math.random()<.16?.07:0):.050+.055*Math.random()}coupe=coupeR;tr+=((coupe?.925:.995)-tr)*Math.min(1,dt*(coupe?17:26))}
   else{coupeR=false;tr+=(Math.min(1.04,vise)-tr)*Math.min(1,dt*(passe>0?10:clutch?(vise>tr?7:4):cvt?(vise>tr?7.5:5):vise>tr?15:11))}
   /* la chaleur : elle monte dans le rouge, encore plus vite si tu rétrogrades trop tôt */
   if(!mort){const p=vit(r),sur=man&&v>0?Math.max(0,p-1.04):0;if(tr>ROUGE&&(gaz>.25||sur))chaud+=dt*(tr>.94?1/13:1/26);else chaud-=dt*(tr<.75?.09:.045);chaud=Math.max(0,chaud+Math.min(.5,sur*1.6)*dt);
    if(!M.fragile)chaud=Math.min(chaud,.72);const av=chaud>.78?2:chaud>.45?1:0;if(av>(this.n_||0)){avis=av}this.n_=chaud<.3?0:Math.max(this.n_||0,av);
    if(chaud>=1&&M.fragile){if(M.huile>0){M.huile--;garder();chaud=.30;avis=3}else this.sauter()}}else chaud=Math.max(0,chaud-dt*.02)}}}
