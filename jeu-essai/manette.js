/* Manettes (PlayStation 2 à 5, Xbox, n’importe quoi en USB) et clavier, avec les boutons qu’on veut.
   À pied, en char, en kayak, à la pêche pis dans les menus. Chaque manette garde ses réglages. */
import {boutonBoite} from './boite.js?v=2701021059';
import {manetteDirecte} from './hid.js?v=2701021059';
export function manette(k){
const {$,touches,marche,incliner,menu,dire}=k;
/* [clé, nom, touche de clavier, bouton de manette] */
const ACTIONS=[['a','Avancer / gaz','KeyW',12],['r','Reculer / frein','KeyS',13],['g','Tourner à gauche','KeyA',14],['d','Tourner à droite','KeyD',15],
 ['courir','Courir','ShiftLeft',7],['sauter','Sauter (à pied)','',2],['mou','Me laisser tomber, mou comme une guenille (à pied)','KeyO',-1],['clip','Garder mes 20 dernières secondes','KeyI',-1],['porte','Cogner / embarquer','KeyE',0],['coucou','Coucou','KeyC',1],['tel','Téléphone','KeyT',11],['dodo','Me coucher','KeyN',-1],
 ['chien','Appeler le chien','KeyF',4],['vue','Changer de vue','KeyV',5],['menu','Menu','KeyM',9],['promener','Me promener / aménager','KeyP',8],['frein','Frein à main en char, sauter à pied','Space',-1],['vitp','Vitesse +','KeyX',-1],['vitm','Vitesse −','KeyZ',-1],['feux','Phares','KeyL',-1],['flash','Flasher les phares','KeyK',-1],['arriere','Regarder en arrière','KeyB',-1],['route','Me remettre sur la route','KeyR',-1],['nitro','Nitro (si ton char en a)','KeyQ',-1],['petite','P’tite vitesse (4x4)','KeyG',-1],['winch','Winch (4x4)','KeyU',-1]];
/* en char : [clé, nom, réglage de départ] ; b = bouton, a = axe avec son sens */
const CHAR=[['gauche','Tourner à gauche','a0-'],['droite','Tourner à droite','a0+'],['gaz','Gaz','b7'],['frein','Frein et recul','b6'],['main','Frein à main','b0'],['vitp','Vitesse +','b5'],['vitm','Vitesse −','b4'],['vue','Changer de vue','b3'],['arriere','Regarder en arrière','b1'],['flash','Flasher les phares','b2'],['feux','Phares','b12'],['porte','Débarquer','b13'],['menu','Menu','b9'],['nitro','Nitro','b10'],['clutch','Clutch (en manuelle)','b11']];
const FLECHES={ArrowUp:'a',ArrowDown:'r',ArrowLeft:'g',ArrowRight:'d'};
const BOUTONS=['✕ / A','○ / B','□ / X','△ / Y','L1 / LB','R1 / RB','L2 / LT','R2 / RT','Select','Start','L3','R3','Croix ↑','Croix ↓','Croix ←','Croix →','PS / Accueil'];
const CLE='chezmoi-controles';let choix;
const CONFORT={zone:.12,sens:1,vibre:1};
const defaut=()=>{choix={touche:{},bouton:{},pads:{},confort:{...CONFORT}};for(const [a,,t,b] of ACTIONS){choix.touche[a]=t;choix.bouton[a]=b}};defaut();
const SRC=/^(b\d{1,2}|a\d{1,2}[+-]|h\d{1,2}:-?\d(\.\d+)?)$/;
function appliquer(d){defaut();for(const [a] of ACTIONS){if(typeof d?.touche?.[a]==='string')choix.touche[a]=d.touche[a];if(Number.isInteger(d?.bouton?.[a]))choix.bouton[a]=d.bouton[a]}/* une vieille configuration : □ / X servait au téléphone, c’est rendu pour sauter */if(d?.bouton&&!('sauter'in d.bouton)&&choix.bouton.tel===2)choix.bouton.tel=11;
 for(const id in d?.pads||{}){const q={};for(const [a] of CHAR)if(SRC.test(d.pads[id]?.[a])||d.pads[id]?.[a]==='')q[a]=d.pads[id][a];if(id.length<90)choix.pads[id]=q}
 for(const c in CONFORT){const v=+d?.confort?.[c];if(Number.isFinite(v))choix.confort[c]=Math.max(0,Math.min(2,v))}}
const relire=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));if(d){/* les anciens réglages : Start servait à aménager */if(!d.pads&&d.bouton){if(d.bouton.promener===9)d.bouton.promener=8;for(const a of['frein','vitp','vitm'])d.bouton[a]=-1;if(d.bouton.dodo===3)d.bouton.dodo=-1}appliquer(d)}}catch(e){}};
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(choix))}catch(e){}};
relire();
const MARCHE=['a','r','g','d','frein','arriere','nitro'];
const clic=id=>{const b=$(id);if(b&&!b.hidden)b.click()};
const FAIRE={petite:()=>k.petite?.(),winch:()=>k.winch?.(),courir:()=>marche()&&clic('bcourir'),porte:pad=>{const a=$('bauto'),b=$('bporte');if(a&&!a.hidden&&voit(a))a.click();else if(b&&!b.hidden&&voit(b))b.click();else{/* à la manette, ✕ saute quand y a rien d’autre à faire que d’amener un animal */const L=choixEcran(),u=pad?/* un jeu, une porte, un char passent avant la jasette */L.find(b=>!/Amener un animal|💬 Jaser avec/.test(b.textContent))||L.find(b=>!/Amener un animal/.test(b.textContent)):L[0];if(u)u.click();else if(!(pad&&k.sauter?.()))L[0]?.click()}},sauter:()=>k.sauter?.(),mou:()=>marche()&&k.mou?.(),clip:()=>k.clip?.(),coucou:()=>clic('bcoucou'),tel:()=>clic('bappeler'),dodo:()=>clic('bdodo'),chien:()=>k.boite?.(-1)||clic('bchien'),vue:()=>clic('byeux'),vitp:()=>k.boite?.(1),vitm:()=>k.boite?.(-1),feux:()=>k.phares?.(),flash:()=>k.flasher?.(),promener:()=>clic('bmarche'),menu:()=>k.menuJeu?.()||clic('bplus'),route:()=>k.remettre?.()};

/* les gros boutons de téléphone : juste quand on joue au doigt */
const doigt=v=>{const c=document.body.classList;if(c.contains('physique')===v)c.toggle('physique',!v)};addEventListener('pointerdown',e=>{if(e.pointerType==='touch')doigt(true)},true);{const c=document.createElement('style');c.textContent='body.physique .pad,body.physique #joy,body.physique.touche #bcourir,body.physique.touche #bsauter{display:none!important}';document.head.append(c)}
/* ---------- les boutons d’action à l’écran, au clavier : 1 à 9, E = le premier, Échap = fermer, H = l’aide ---------- */
const choixEcran=()=>[...document.querySelectorAll('#viea button,#ract button,#vact button,#tbar button,#hrbar button,#manon:not([hidden]) button,#rmus:not([hidden]) .f')].filter(b=>!b.disabled&&voit(b)).slice(0,9);
const fermeture=()=>{const P=panneau();if(!P)return false;const f=[...P.querySelectorAll('button')].filter(voit).find(b=>/^(✕|×|fermer|retour|annuler|laisse faire|me lever)/i.test(b.textContent.replace(/^[^\p{L}✕×]+/u,'').trim()));if(f)f.click();else if(P.id==='plus')menu.fermer();else return false;return true};
{const c=document.createElement('style');c.textContent='body.physique #ract{counter-reset:touche}body.physique #ract button::before{counter-increment:touche;content:counter(touche);display:inline-block;min-width:1.25em;margin-right:7px;padding:1px 3px;border-radius:5px;background:#ffb43b;color:#1a1206;font-size:.78em;font-weight:900;text-align:center;line-height:1.35}#aide[hidden]{display:none!important}#aide{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;width:min(560px,calc(100vw - 24px));max-height:calc(100vh - 40px);overflow:auto;box-sizing:border-box;background:#0f1726f7;border:1px solid #ffffff30;border-radius:16px;padding:16px 18px;color:#eef3ff;font-size:14px}#aide h3{margin:0 0 10px;font-size:18px}#aide .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:5px 18px}#aide .g div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid #ffffff14;padding:4px 0}#aide kbd{background:#ffffff1c;border-radius:6px;padding:2px 8px;font:700 13px system-ui,sans-serif;white-space:nowrap}#aide button{margin-top:12px}';document.head.append(c)}
const aide=document.createElement('div');aide.id='aide';aide.hidden=true;document.body.append(aide);
function montrerAide(){if(!aide.hidden){aide.hidden=true;return}const n=c=>nomTouche(choix.touche[c]||'')||'—',L=[['Bouger','Flèches ou '+['a','g','r','d'].map(n).join(' ')],['Courir',n('courir')],['Boutons à l’écran','1 à 9'],['Le premier bouton, embarquer, cogner',n('porte')],['Changer de vue',n('vue')],['Regarder autour','Souris'],['Monter, baisser la vue','PageUp PageDown'],['Me laisser tomber',n('mou')],...(k.aClip?.()?[['Garder mes 20 dernières secondes',n('clip')]]:[]),['Coucou',n('coucou')],['Mon animal',n('chien')],['Téléphone',n('tel')],['Menu',n('menu')],['Fermer un panneau','Échap'],['Frein à main en char, sauter à pied',n('frein')],['Vitesse + et −',n('vitp')+' '+n('vitm')],['Phares, flasher',n('feux')+' '+n('flash')],['Regarder en arrière',n('arriere')],['Clutch (boîte manuelle)',n('courir')],['Me remettre sur la route',n('route')],['Nitro, si ton char en a',n('nitro')],['4x4 : p’tite vitesse, winch',n('petite')+' '+n('winch')]];aide.textContent='';const h=document.createElement('h3');h.textContent='⌨️ Les commandes';const g=document.createElement('div');g.className='g';for(const[a,b]of L){const d=document.createElement('div'),s=document.createElement('span'),q=document.createElement('kbd');s.textContent=a;q.textContent=b;d.append(s,q);g.append(d)}const f=document.createElement('button');f.textContent='Fermer';f.onclick=()=>{aide.hidden=true};aide.append(h,g,f);aide.hidden=false}
/* ---------- clavier ---------- */
let attente=null,premiere=false;
const tient=new Map();
addEventListener('keydown',e=>{
 if(attente&&attente.sorte==='touche'){e.preventDefault();if(e.code!=='Escape'){for(const x in choix.touche)if(choix.touche[x]===e.code)choix.touche[x]='';choix.touche[attente.a]=e.code;garder()}attente=null;dessinerPanneau();return}
 if(attente&&e.code==='Escape'){attente=null;assistant=null;dessinerPanneau();return}
 if(e.target.closest?.('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 const a=ACTIONS.find(x=>choix.touche[x[0]]===e.code)?.[0]||FLECHES[e.key]||(e.code==='ShiftRight'&&choix.touche.courir==='ShiftLeft'?'courir':null);
 if(k.cmd?.()?.aide()){e.preventDefault();if(e.code==='Escape')k.cmd().rendre();else if(a&&(!e.repeat||MARCHE.includes(a)))k.cmd().touche(e.code,a,1);return}
 if(!a){doigt(false);const n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(n&&!e.repeat){const b=choixEcran()[n[1]-1];if(b){e.preventDefault();b.click()}}else if(e.code==='Escape'){if(!aide.hidden)aide.hidden=true;else fermeture()}else if(e.code==='KeyH'&&!e.repeat)montrerAide();return}doigt(false);if(!premiere){premiere=true;try{if(!localStorage.getItem('chezmoi_aide')){localStorage.setItem('chezmoi_aide','1');dire('⌨️ H : voir toutes les commandes',5000)}}catch(e){}}
 if(a==='courir'&&k.enChar?.()){/* en char, la touche pour courir devient la clutch */touches.clutch=1;tient.set(e.code,'clutch');e.preventDefault();return}
 if(MARCHE.includes(a)){if(marche()){if(a==='frein'&&!e.repeat&&k.pied?.())k.sauter?.();if(a==='frein')document.activeElement?.blur?.();touches[a]=1;tient.set(e.code,a);e.preventDefault()}}
 else if(!e.repeat)FAIRE[a]()});
addEventListener('keyup',e=>{k.cmd?.()?.touche(e.code,null,0);const a=tient.get(e.code);if(a){touches[a]=0;tient.delete(e.code)}});

/* ---------- lire la manette, peu importe la sorte ---------- */
const propre=id=>id.replace(/\s+/g,' ').trim().slice(0,80),nomDe=id=>id.replace(/\(.*?\)/g,'').trim().slice(0,36)||'Manette';
let avant=[],axes={},bloquee=false,eteinte=false,vue_=null,dernier=performance.now(),repos=null,reposDe='',avSrc={},navT=0;
const etat={actif:false,pad:true,dir:0,gaz:0,frein:0,main:false,arriere:false,rx:0};
/* les manettes que le navigateur connaît pas : une banque libre (SDL) dit quel bouton est lequel, pis on la fait passer pour une manette ordinaire */
const directe=manetteDirecte();let banque=null,demande=false;const virt=new Map();
function traduire(p){if(!p||p.mapping==='standard'||choix.pads[propre(p.id)]||!/Win/i.test(navigator.platform||navigator.userAgent))return p;
 if(!banque){if(!demande){demande=true;fetch('m/manettes.txt').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{banque=new Map();for(const l of t.split('\n')){const i=l.indexOf('=');if(i===8)banque.set(l.slice(0,8),l.slice(9))}if(banque.has(cleP(p)))vue_=null}).catch(()=>{demande=false})}return p}
 const L=banque.get(cleP(p));if(!L)return p;let V=virt.get(p.id);if(!V){const[b,a]=L.split('|').map(x=>x.split(' ')),n=Math.max(0,...[...b,...a].map(s=>{const q=/a(\d+)/.exec(s);return q?+q[1]:0}));virt.set(p.id,V={b,a,n,ax:n===3?[0,1,2,5]:[0,1,2,3,4,5,6,7]})}
 /* les bâtons sont pas toujours rangés pareil : on regarde lequel vit */if(V.n===3&&V.ax[2]===2&&!p.axes[2]&&!p.axes[5]&&(p.axes[3]||p.axes[4]))V.ax=[0,1,3,4];
 const val=s=>{if(!s||s==='.')return 0;const q=/^([+-]?)([abh])(\d+)(?:\.(\d+))?(~?)$/.exec(s);if(!q)return 0;if(q[2]==='b')return bval(p.buttons[+q[3]]||0);if(q[2]==='h'){const h=p.axes[9]??p.axes[p.axes.length-1];if(h===undefined||h>1.05||h<-1.05||p.axes.length<7)return 0;const k_=Math.round((h+1)*3.5),m={1:[7,0,1],2:[1,2,3],4:[3,4,5],8:[5,6,7]}[+q[4]];return m?.includes(k_)?1:0}
  let v=p.axes[V.ax[+q[3]]??+q[3]]||0;if(q[5])v=-v;return q[1]==='+'?Math.max(0,v):q[1]==='-'?Math.max(0,-v):v};
 const g=i=>{const s=V.b[i],v=val(s);/* une gâchette sur un axe entier part de −1 */return/^a/.test(s||'')?(v+1)/2:v};
 return{id:p.id,index:p.index,connected:p.connected,mapping:'standard',vibrationActuator:p.vibrationActuator,buttons:V.b.map((_,i)=>{const v=g(i);return{value:v,pressed:v>.5}}),axes:V.a.map(val)}}
const cleP=p=>{const m=/vendor:\s*([0-9a-f]{4})\s*product:\s*([0-9a-f]{4})/i.exec(p.id)||/^([0-9a-f]{4})-([0-9a-f]{4})-/i.exec(p.id);return m?(m[1]+m[2]).toLowerCase():''};
function lire(){return traduire(lireBrut())}
function lireBrut(){const vr=k.casque?.();if(vr)return vr;return eteinte?null:brute()}
function brute(){if(bloquee)return null;try{return[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected!==false&&!k.volant?.mien(p.id)&&!k.manche?.()?.mien(p.id)).sort((a,b)=>(b.mapping==='standard')-(a.mapping==='standard')||(b.buttons.length>0)-(a.buttons.length>0))[0]||directe.lire()}catch(e){if(directe.lire())return directe.lire();bloquee=true;return null}}
const bval=b=>typeof b==='object'?Math.max(b.value||0,b.pressed?1:0):+b||0;
/* une gâchette peut être un bouton ou un axe qui dort à −1 : on part toujours de sa position de repos */
function valeur(p,s){if(!s)return 0;if(s[0]==='b')return bval(p.buttons[+s.slice(1)]||0);if(s[0]==='h'){const [i,v]=s.slice(1).split(':'),x=p.axes[+i];return x!==undefined&&Math.abs(x-v)<.18?1:0}
 const i=+s.slice(1,-1),v=p.axes[i];if(v===undefined)return 0;/* un bâton dort toujours au centre : on se fie pas à où il était quand la manette s’est branchée (il pouvait être poussé). Juste une gâchette dort au bout */let z=p.mapping==='standard'?0:repos?.[i]??0;z=Math.abs(z)>.9?Math.sign(z):0;const bout=s.at(-1)==='+'?1:-1;return Math.max(0,Math.min(1,(v-z)/(bout-z||1)))}
const source=(p,a)=>{const m=choix.pads[propre(p.id)];return m&&a in m?m[a]:CHAR.find(x=>x[0]===a)[2]};
const zone=(v,z)=>v<z?0:Math.min(1,(v-z)/(1-z-.03));
/* vibre : fort, fin, durée ; plusieurs navigateurs l’offrent pas */
let vibT=0;function vibrer(f,s,ms=90){const v=choix.confort.vibre;if(!v||performance.now()<vibT)return;const p=lire(),q=p?.vibrationActuator;if(!q?.playEffect)return;vibT=performance.now()+ms*.7;try{q.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,f*v),weakMagnitude:Math.min(1,s*v)})?.catch?.(()=>{})}catch(e){}}

/* ce que tes mains sentent en conduisant : chaque affaire a son grain. Le gros moteur (fort) pour ce qui cogne, le p’tit (fin) pour ce qui grince.
   Sur une manette Xbox récente, les gâchettes vibrent à part : le frein quand ça barre, le gaz quand ça patine */
let tV=0,rapAv=null,phV=0,coupV=0;
function toucher(dt,e){const v=choix.confort.vibre;if(!v)return;phV+=dt*(6+Math.min(30,e.vit*1.6));if(e.rapport!==rapAv){if(rapAv!==null&&e.vit>1)coupV=.09;rapAv=e.rapport}coupV=Math.max(0,coupV-dt);if((tV-=dt)>0||performance.now()<vibT)return;tV=.07;
 const roule=Math.min(1,e.vit/5),cogne=Math.sin(phV)>0?1:.25,barre=e.frein>.82&&e.vit>3.5?1:0,patine=e.gaz>.55&&e.vit>.6?Math.min(1,Math.max(e.glisse*1.1,e.vit<5&&e.gaz>.9?.35:0)):0;let f=0,g=0,tg=0,td=0;
 if(e.vibreur&&e.vit>3){f+=.55*cogne*roule;g+=.35}if(e.herbe){f+=(.22+Math.random()*.38)*roule;g+=.2*roule}else if(e.trail)f+=(.08+Math.random()*.22)*roule;
 if(barre){tg=.55*cogne;f+=.16*cogne;g+=.18}if(e.sous>.25)g+=.32*e.sous*roule;if(patine){td=.5*patine;g+=.4*patine}if(e.tours>.975){g+=.42*(Math.sin(phV*2.3)>0?1:.2);td=Math.max(td,.3)}if(coupV>0)f+=.4;
 f=Math.min(1,f*v);g=Math.min(1,g*v);if(f<.05&&g<.06&&tg<.05&&td<.05)return;const q=lire()?.vibrationActuator;if(!q?.playEffect)return;const G=Array.isArray(q.effects)&&q.effects.includes('trigger-rumble');try{q.playEffect(G?'trigger-rumble':'dual-rumble',{duration:95,strongMagnitude:f,weakMagnitude:g,...(G?{leftTrigger:Math.min(1,tg*v),rightTrigger:Math.min(1,td*v)}:{})})?.catch?.(()=>{})}catch(_){}}

/* ---------- les menus à la croix ---------- */
const voit=e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'};
/* les barres de pilotage sont pas des menus : sinon la manette choisit des boutons au lieu de conduire */const BARRES=new Set(['hebar','drbar','tbar','kay','rvb','lbar','chbar','pact','rlx','derb','cirv',/* la p’tite barre du film reste ouverte pendant qu’on conduit */'filmb',/* les p’tits jeux du party : la manette vise, elle se promène pas dans les boutons */'kerm',/* la rangée de droite (micro, téléphone, son) est toujours là : c’est pas un menu ouvert */'rang']);
function panneau(){let m=null,mz=4;for(const e of document.body.children){if(!(e instanceof HTMLElement)||e.hidden||BARRES.has(e.id)||['SCRIPT','STYLE','CANVAS'].includes(e.tagName))continue;const s=getComputedStyle(e);if(s.display==='none'||s.position!=='fixed'||s.pointerEvents==='none')continue;const z=+s.zIndex||0;if(z<5||z<mz)continue;if(e.querySelectorAll('button,input,select,a').length<1||!voit(e))continue;const q=e.getBoundingClientRect();/* une colonne de p’tits boutons au bord de l’écran, c’est pas un menu */if((q.height<80||q.width<140)&&e.id!=='plus')continue;m=e;mz=z}return m}
let vise=null;const stv=document.createElement('style');stv.textContent='.pvise{outline:3px solid #ffb43b!important;outline-offset:2px}';document.head.append(stv);
const viser=e=>{if(vise&&vise!==e)vise.classList.remove('pvise');vise=e;if(e){e.classList.add('pvise');e.scrollIntoView?.({block:'nearest',inline:'nearest'})}};
function naviguer(P,dx,dy){const L=[...P.querySelectorAll('button,input,select,a')].filter(e=>!e.disabled&&voit(e));if(!L.length)return;if(!vise||!L.includes(vise)){viser(P.querySelector('.on')&&L.includes(P.querySelector('.on'))?P.querySelector('.on'):L[0]);return}
 if(vise.tagName==='INPUT'&&vise.type==='range'&&dx){vise.stepUp?.(dx);vise.dispatchEvent(new Event('input',{bubbles:true}));vise.dispatchEvent(new Event('change',{bubbles:true}));return}
 const r=vise.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let m=null;for(const e of L){if(e===vise)continue;const q=e.getBoundingClientRect(),a=q.left+q.width/2-x,b=q.top+q.height/2-y,av=a*dx+b*dy,co=dx?Math.max(0,Math.abs(b)-(r.height+q.height)/4):Math.max(0,Math.abs(a)-(r.width+q.width)/4);if(av<4)continue;const n=av+co*3;if(!m||n<m[0])m=[n,e]}if(m)viser(m[1])}
let direction=null;
function menus(p,neuf,t){const P=panneau();if(!P){viser(null);direction=null;return false}
 const x=p.axes[0]||0,y=p.axes[1]||0,h=s=>valeur(p,s)>.5,dx=(x>.55||bval(p.buttons[15]||0)>.5?1:0)-(x<-.55||bval(p.buttons[14]||0)>.5?1:0),dy=(y>.55||bval(p.buttons[13]||0)>.5?1:0)-(y<-.55||bval(p.buttons[12]||0)>.5?1:0),c=dx||dy?dx+','+dy:null;
 if(vise&&!P.contains(vise))viser(null);if(!vise)naviguer(P,0,0);
 if(c!==direction){direction=c;if(c){naviguer(P,dy?0:dx,dy);navT=t+380}}else if(c&&t>navT){naviguer(P,dy?0:dx,dy);navT=t+110}
 if(neuf[0]&&vise){const v=vise;/* un bouton qui part dès qu’on pèse (souque à la corde…) : la manette pèse pour vrai */if(v.onpointerdown){try{v.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'mouse',pointerId:77,isPrimary:true}))}catch(e){v.click()}}else v.click();requestAnimationFrame(()=>{if(!document.contains(v))viser(null)})}
 if(neuf[1]||neuf[9]){const f=[...P.querySelectorAll('button')].filter(voit).find(b=>/^(fermer|✕|×|retour|annuler)/i.test(b.textContent.trim()));if(f)f.click();else if(P.id==='plus')menu.fermer();viser(null)}
 return true}

/* ---------- à chaque image ---------- */
const mettre=(a,v)=>{v=v?1:0;if(v!==(axes[a]||0)){touches[a]=v;axes[a]=v}},lacher=()=>{for(const a of MARCHE)mettre(a,0);if(k.analog)k.analog.x=k.analog.y=0;etat.actif=false;etat.dir=etat.gaz=etat.frein=etat.rx=0;etat.main=etat.arriere=etat.nitro=etat.clutch=false};
let bouge=0;
/* les commandes qu’un ami m’envoie. Un menu ouvert chez moi : c’est à moi, y touche pas */
function auLoin(L,t,dt){avant=[];if(panneau()){lacher();return}const enChar=!!k.enChar?.();if(enChar){/* ici, à gauche, c’est positif */etat.dir=-L.x;etat.gaz=L.g;etat.frein=L.f;etat.main=!!L.m;etat.arriere=!!L.b;etat.nitro=!!L.n;etat.clutch=false;etat.rx=0;etat.actif=true;for(const a of['a','r','g','d','frein'])mettre(a,0);mettre('arriere',etat.arriere);if(k.analog)k.analog.x=k.analog.y=0;return}
 etat.actif=false;const jeu=!!k.jeu?.(),pied=!!k.analog&&k.pied()&&marche()&&!jeu,pousse=pied&&Math.hypot(L.x,L.y)>.2;if(k.analog){k.analog.x=pousse?L.x:0;k.analog.y=pousse?L.y:0}const veut=pied?{}:{a:L.y<-.4||jeu&&L.g>.5,r:L.y>.4||jeu&&L.f>.5,g:L.x<-.35,d:L.x>.35};for(const a of MARCHE)mettre(a,veut[a]&&marche());if(pied&&L.w!==null)k.regarder?.(L.w,dt)}
/* ce que ma manette veut dire, pour le jeu de l’autre */
function pourLui(p,neuf){const c=k.cmd(),z=choix.confort.zone,g=zone(valeur(p,source(p,'gauche')),z),d=zone(valeur(p,source(p,'droite')),z),brut=g-d,s=Math.sign(brut)*Math.pow(Math.abs(brut),1.45),auChar=!!c.etat.H&&c.auChar();c.lu({x:auChar?Math.max(-1,Math.min(1,-s*(.65+.35*choix.confort.sens))):p.axes[0]||0,y:p.axes[1]||0,g:zone(valeur(p,source(p,'gaz')),.05),f:zone(valeur(p,source(p,'frein')),.05),m:valeur(p,source(p,'main'))>.4,b:valeur(p,source(p,'arriere'))>.5,n:valeur(p,source(p,'nitro'))>.5});
 if(neuf[9]){c.rendre();return}if(auChar){for(const a of['porte','feux','flash','vue']){const v=valeur(p,source(p,a))>.5;if(v&&!avSrc[a])c.touche('',a,1);avSrc[a]=v}if(neuf[14])c.bouton('winch');if(neuf[15])c.bouton('petite')}else{if(neuf[0])c.bouton('porte');if(neuf[2])c.bouton('sauter');if(neuf[7])c.bouton('courir')}
 const rx=p.axes[2]||0,ry=p.axes[3]||0;if(Math.abs(rx)>.22)k.pivoter?.(-rx*Math.abs(rx)*.05);if(Math.abs(ry)>.3)incliner(ry*.022)}
/* un bouton pesé par l’ami qui a mes commandes : embarquer, débarquer, cogner… jamais acheter ni effacer */
function faireLoin(a){if(panneau())return;if(a==='porte'){const x=$('bauto'),b=$('bporte');if(x&&!x.hidden&&voit(x))x.click();else if(k.enChar?.())k.debarquer?.();else if(b&&!b.hidden&&voit(b))b.click();return}if(a==='route')k.remettre?.();else FAIRE[a]?.(true)}
function tour(t){requestAnimationFrame(tour);if(k.casque?.())return;/* dans le casque, c’est lui qui bat la mesure */battre(t)}
function battre(t){const dt=Math.min((t-dernier)/1000,.05);dernier=t;k.volant?.maj();const p=lire();/* « Prends mes commandes » : un ami a les miennes… */const loin_=k.cmd?.()?.loin();if(loin_){if(p&&(p.buttons.some(b=>bval(b)>.5)||Math.hypot(p.axes[0]||0,p.axes[1]||0)>.6))k.cmd().reprendre();else{auLoin(loin_,t,dt);return}}
 const nom=p?propre(p.id):'';if(nom!==vue_){vue_=nom;repos=p?p.axes.map(v=>v):null;reposDe=nom;avant=[];if(nom){dire('🎮 Manette branchée : '+nomDe(nom)+(p.mapping==='standard'||choix.pads[nom]?'':' · choisis tes boutons dans ☰ Plus → Contrôles'),5000)}else if(reposDe!==undefined)lacher();boutonE();if(nom&&attendBt){attendBt=false;mot_='';pan.style.display='none'}if(ouvert())dessinerPanneau()}
 if(!p){if(etat.actif)lacher();return}
 const appuye=p.buttons.map(b=>bval(b)>.5),neuf=appuye.map((v,i)=>v&&!avant[i]);avant=appuye;if(neuf.includes(true)||Math.hypot(p.axes[0]||0,p.axes[1]||0)>.6)doigt(false);
 if(attente&&attente.sorte!=='touche'){apprendre(p,neuf);return}
 /* … ou c’est moi qui a les siennes : ma manette joue chez lui */if(k.cmd?.()?.aide()){pourLui(p,neuf);lacher();return}
 if(menus(p,neuf,t)){lacher();return}
 /* un p’tit jeu a la manette au complet : le bâton vise, le bonhomme marche pas */if(k.prise?.(neuf,appuye,p)){lacher();return}
 const enChar=!!k.enChar?.(),jeu=!!k.jeu?.();const z=choix.confort.zone;
 if(enChar){const g=zone(valeur(p,source(p,'gauche')),z),d=zone(valeur(p,source(p,'droite')),z),brut=g-d,cr=bval(p.buttons[14]||0)-bval(p.buttons[15]||0),s=Math.sign(brut)*Math.pow(Math.abs(brut),1.45),dir=Math.max(-1,Math.min(1,(cr&&source(p,'gauche')[0]!=='b'?cr:s*(.65+.35*choix.confort.sens))));
  etat.dir=dir;etat.gaz=zone(valeur(p,source(p,'gaz')),.05);etat.frein=zone(valeur(p,source(p,'frein')),.05);etat.main=valeur(p,source(p,'main'))>.4;etat.arriere=valeur(p,source(p,'arriere'))>.5;etat.nitro=valeur(p,source(p,'nitro'))>.5;etat.clutch=valeur(p,source(p,'clutch'))>.5;
  /* la croix du haut pis du bas marche aussi si personne s’en sert */
  const rx=p.mapping==='standard'?p.axes[2]||0:0;etat.rx=Math.abs(rx)>.2?rx:0;
  if(Math.abs(dir)>.02||etat.gaz>.02||etat.frein>.02||etat.main||etat.clutch||etat.rx)bouge=t;etat.actif=t-bouge<4000;for(const a of['a','r','g','d','frein'])mettre(a,0);mettre('arriere',etat.arriere);
  for(const [a] of CHAR){if(['gauche','droite','gaz','frein','main','arriere','nitro','clutch'].includes(a))continue;const v=valeur(p,source(p,a))>.5;if(v&&!avSrc[a])FAIRE[a]?.();avSrc[a]=v}
  if(k.analog)k.analog.x=k.analog.y=0;return}
 etat.actif=false;avSrc={};if(!k.sport?.(neuf,appuye,p))for(const [a] of ACTIONS){const i=choix.bouton[a];if(i>=0&&!MARCHE.includes(a)&&neuf[i]&&!(jeu&&[0,7].includes(i)))FAIRE[a](true)}
 const x=p.axes[0]||0,y=p.axes[1]||0,pied=!!k.analog&&k.pied()&&marche()&&!jeu,pousse=pied&&Math.hypot(x,y)>.2;if(k.analog){k.analog.x=pousse?x:0;k.analog.y=pousse?y:0}
 /* kayak pis pêche : le bâton, R2 ou ✕ pour ramer ou lancer */
 const veut=pied?{}:{a:y<-.4||jeu&&(appuye[7]||appuye[0]),r:y>.4||jeu&&appuye[6],g:x<-.35,d:x>.35};
 for(const a of MARCHE)mettre(a,(veut[a]||appuye[choix.bouton[a]])&&marche());
 const rx=p.mapping==='standard'||p.axes.length===4?p.axes[2]||0:0,ry=p.mapping==='standard'||p.axes.length===4?p.axes[3]||0:0;if(marche()&&Math.abs(ry)>.3)incliner(ry*dt*1.4);if(marche()&&Math.abs(rx)>.22)k.pivoter?.(-rx*Math.abs(rx)*dt*3.2)}
requestAnimationFrame(tour);
addEventListener('gamepadconnected',()=>{});
addEventListener('blur',lacher);

/* ---------- apprendre un bouton : on regarde ce qui bouge ---------- */
let base=null,assistant=null;
function apprendre(p,neuf){const id=propre(p.id);if(!base){base={ax:p.axes.map(v=>v),bt:p.buttons.map(bval),t:performance.now()};return}
 let s=null;const i=p.buttons.findIndex((b,j)=>bval(b)>.6&&base.bt[j]<.4);if(i>=0)s='b'+i;else for(let j=0;j<p.axes.length;j++){const v=p.axes[j],e=v-base.ax[j];/* une croix codée sur un axe donne des chiffres bizarres */if(Math.abs(base.ax[j])>1.05){if(Math.abs(e)>.2){s='h'+j+':'+v.toFixed(2);break}}else if(Math.abs(e)>.55){s='a'+j+(e>0?'+':'-');break}}
 if(!s){base.bt=p.buttons.map((b,j)=>Math.min(base.bt[j],bval(b)));return}
 if(attente.sorte==='bouton'){if(s[0]!=='b'){dire('Ici, ça prend un bouton');base=null;return}const n=+s.slice(1);for(const x in choix.bouton)if(choix.bouton[x]===n)choix.bouton[x]=-1;choix.bouton[attente.a]=n}
 else{const m=choix.pads[id]||(choix.pads[id]={});for(const [a] of CHAR)if(a!==attente.a&&source(p,a)===s)m[a]='';m[attente.a]=s;repos=base.ax}
 garder();base=null;/* il faut relâcher avant la prochaine étape */if(assistant!==null){assistant++;if(assistant>=CHAR.length){assistant=null;attente=null;dire('🎮 Ta manette est prête !')}else{const q=CHAR[assistant][0];attente=null;const w=()=>{const g=lire();if(!g||assistant===null)return;if(g.buttons.some(b=>bval(b)>.4)||g.axes.some((v,j)=>Math.abs(v-(repos?.[j]??0))>.4))return setTimeout(w,60);attente={a:q,sorte:'char'};dessinerPanneau()};setTimeout(w,120)}}else attente=null;dessinerPanneau()}

/* ---------- l’écran des contrôles ---------- */
const pan=document.createElement('div');pan.id='controles';
pan.style.cssText='position:fixed;inset:0;display:none;z-index:12;background:#0b1220f5;overflow:auto;padding:14px';document.body.append(pan);
const ouvert=()=>pan.style.display!=='none';
const nomTouche=c=>!c?'—':({ShiftLeft:'Maj',ShiftRight:'Maj droite',Space:'Espace',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Entrée'})[c]||c.replace(/^Key|^Digit/,'');
const nomSrc=s=>!s?'—':s[0]==='b'?BOUTONS[+s.slice(1)]||'Bouton '+s.slice(1):s[0]==='h'?'Croix ('+s.slice(1)+')':({'a0-':'Bâton gauche ←','a0+':'Bâton gauche →','a1-':'Bâton gauche ↑','a1+':'Bâton gauche ↓','a2-':'Bâton droit ←','a2+':'Bâton droit →','a3-':'Bâton droit ↑','a3+':'Bâton droit ↓'})[s]||'Axe '+s.slice(1);
let onglet='char',mot_='',attendBt=false;
const SANSFIL='\n\nSans fil : tiens SHARE pis PS ensemble 5 secondes (PS5 : CREATE pis PS) jusqu’à ce que ça flashe vite. Après, dans Windows : Bluetooth → Ajouter un appareil → « Wireless Controller ». Reviens ici pis pèse sur un bouton.';
const MOTS={rien:'La fenêtre était vide ? Ça veut dire que ton ordi voit pas la manette pantoute. Ben des câbles font juste charger.'+SANSFIL,refus:'Le navigateur a refusé. Essaie avec Chrome ou Edge.',navigateur:'Ce navigateur-ci peut pas lire une manette directement. Ouvre le jeu dans Chrome, Edge ou Opera.',occupee:'La manette est là, mais un autre programme la garde pour lui (Steam, DS4Windows…). Ferme-le pis réessaie.',muette:'La manette est branchée mais elle dit rien. Pèse sur le bouton PS, pis réessaie.'+SANSFIL,bon:''};
function el(t,txt,css){const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(css)e.style.cssText=css;return e}
function dessinerPanneau(){pan.textContent='';const c=el('div',null,'max-width:600px;margin:0 auto');pan.append(c);const p=lire();
 const tete=el('div',null,'display:flex;justify-content:space-between;align-items:center;gap:8px');const f=el('button','Fermer');f.onclick=()=>{attente=null;assistant=null;pan.style.display='none'};tete.append(el('h3','🎮 Contrôles'),f);c.append(tete);
 if(p||eteinte){const e=el('button',eteinte?'🎮 Rallumer la manette dans le jeu':'⏻ Éteindre la manette','margin:0 0 4px');e.id='bmeteint2';e.onclick=()=>{e.blur();if(eteinte){rallumer();dessinerPanneau()}else eteindre()};c.append(e)}
 c.append(el('p',eteinte?'La manette est fermée dans le jeu.':bloquee?'Cet écran-ci ne laisse pas la page voir la manette. Le clavier marche.':p?'✅ Branchée : '+nomDe(p.id):'Branche ta manette (fil ou Bluetooth), clique dans le jeu, pis pèse sur un bouton.','opacity:.9'));
 if(!p&&!bloquee)c.append(el('p','PS4, PS5, Xbox pis manettes de PC : rien à installer. PS3 : sur Windows, ça prend le pilote gratuit DsHidMini. PS2 : ça prend un adaptateur USB.','opacity:.7;font-size:13px'));
 if(!p||p.direct){const q=el('button',p?'🔍 Changer de manette':'🔍 Trouve ma manette','margin:2px 0 6px'),m=el('p',mot_,'font-size:14px;margin:4px 0 10px;white-space:pre-line');q.id='bhid';m.id='mhid';q.onclick=async()=>{q.blur();m.textContent='Choisis ta manette dans la p’tite fenêtre du navigateur…';const x=await directe.chercher();mot_=MOTS[x]||'';if(x==='bon')dire('🎮 Je l’ai ! Ta manette marche.',4000);dessinerPanneau()};c.append(q);if(/Win/i.test(navigator.platform||navigator.userAgent)){const w=el('a','🔵 Ouvrir le Bluetooth de Windows','display:inline-block;margin:2px 0 6px 8px;padding:9px 13px;border:1px solid #ffffff44;border-radius:12px;color:#fff;text-decoration:none;font-weight:600');w.href='ms-settings:bluetooth';w.id='bbtw';/* une fois cliqué, il s’en va : Windows prend la relève */w.onclick=()=>setTimeout(()=>{w.remove();mot_='Windows est ouvert. Clique « Ajouter un appareil », pis tiens SHARE + PS. Quand elle est connectée, reviens ici pis pèse sur un bouton : cet écran-ci va se fermer tout seul.';m.textContent=mot_;attendBt=true},300);c.append(w)}c.append(m)}
 if(attente&&attente.sorte==='char'&&assistant!==null){c.append(el('p',(assistant+1)+' / '+CHAR.length,'opacity:.7;margin-bottom:0'),el('h2','Pèse sur : '+CHAR[assistant][1],'margin:4px 0 10px'));const s=el('button','Passer');s.onclick=()=>{assistant++;base=null;if(assistant>=CHAR.length){assistant=null;attente=null}else attente={a:CHAR[assistant][0],sorte:'char'};dessinerPanneau()};c.append(s);return}
 boutonBoite(c,dire);const o=el('div',null,'display:flex;gap:6px;margin:4px 0 10px;flex-wrap:wrap');for(const [q,n] of[['char','🏎️ En char'],['pied','🚶 À pied'],['confort','🎚️ Sensibilité']]){const b=el('button',n);b.className=onglet===q?'on':'';b.onclick=()=>{onglet=q;attente=null;dessinerPanneau()};o.append(b)}c.append(o);
 const g=el('div',null,'display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:center');
 if(onglet==='confort'){for(const [q,n,mi,ma,pa] of[['zone','Zone morte des bâtons (monte si le char tourne tout seul)',.02,.4,.02],['sens','Direction (plus haut = plus vif)',0,2,.1],['vibre','Vibration',0,2,.1]]){const l=el('label',n,'display:block;margin:10px 0 2px;font-size:14px'),r=el('input');r.type='range';r.min=mi;r.max=ma;r.step=pa;r.value=choix.confort[q];r.style.cssText='width:100%';r.oninput=()=>{choix.confort[q]=+r.value;garder();if(q==='vibre'){vibT=0;vibrer(.6,.6,200)}};c.append(l,r)}return}
 c.append(g);const cl=(onglet==='pied'?ACTIONS:CHAR).filter(a=>a[0]!=='clip'||k.aClip?.());
 if(onglet==='char'){g.append(el('b','En char'),el('b','Clavier'),el('b','Manette'));const T={gauche:'g',droite:'d',gaz:'a',frein:'r',main:'frein'};for(const [a,nom] of CHAR){g.append(el('div',nom));const t=T[a]||a,ka=attente&&attente.sorte==='touche'&&attente.a===t,b1=el('button',ka?'Pèse…':nomTouche(choix.touche[t]),'min-width:78px');if(ka)b1.className='on';b1.onclick=()=>{b1.blur();attente={a:t,sorte:'touche'};dessinerPanneau()};
   const pa=attente&&attente.sorte==='char'&&attente.a===a,b2=el('button',pa?'Pèse…':p?nomSrc(source(p,a)):nomSrc(CHAR.find(x=>x[0]===a)[2]),'min-width:120px');b2.dataset.char=a;if(pa)b2.className='on';b2.onclick=()=>{b2.blur();if(!lire()){dire('Branche ta manette pis pèse sur un bouton');return}base=null;setTimeout(()=>{base=null;attente={a,sorte:'char'};dessinerPanneau()},180)};g.append(b1,b2)}
  const as=el('button','🪄 Tout régler étape par étape','margin:12px 8px 0 0');as.id='passistant';as.onclick=()=>{if(!lire()){dire('Branche ta manette pis pèse sur un bouton');return}setTimeout(()=>{base=null;assistant=0;attente={a:CHAR[0][0],sorte:'char'};dessinerPanneau()},250)};c.append(as)}
 else{g.append(el('b','À pied'),el('b','Clavier'),el('b','Manette'));for(const [a,nom] of cl){g.append(el('div',nom));for(const sorte of['touche','bouton']){const actif=attente&&attente.a===a&&attente.sorte===sorte,v=choix[sorte][a];
   const b=el('button',actif?'Pèse…':sorte==='touche'?nomTouche(v):(v>=0?BOUTONS[v]||'Bouton '+v:'—'),'min-width:88px');if(actif)b.className='on';b.dataset.a=a;b.dataset.s=sorte;
   b.onclick=()=>{b.blur();base=null;const w=()=>{attente={a,sorte};dessinerPanneau()};sorte==='touche'?w():setTimeout(w,0)};g.append(b)}}c.append(el('p','Bâton gauche : marcher. Bâton droit : regarder autour. Dans les menus : la croix pour bouger, ✕ pour choisir, ○ pour fermer.','opacity:.7;font-size:13px'))}
 const d=el('button','Remettre comme au début','margin-top:12px');d.onclick=()=>{defaut();garder();attente=null;dessinerPanneau()};c.append(d)}
/* ---------- éteindre la manette : le jeu l’écoute plus pis la fait plus vibrer ; pour couper le courant, c’est le bouton du milieu, tenu longtemps. On montre le compte. Aucun site peut couper le courant d’une manette lui-même. */
let carteE=null;const marque=id=>/054c|playstation|dualshock|dualsense/i.test(id)?'ps':/045e|xbox|xinput/i.test(id)?'xb':'';
function eteindre(){const p=brute();const m=marque(p?.id||''),B_=m==='ps'?'PS':m==='xb'?'Xbox':'du milieu',S_=m==='xb'?6:10;eteinte=true;try{p?.vibrationActuator?.reset?.()}catch(e){}lacher();vue_='';boutonE();if(ouvert())pan.style.display='none';carteE?.remove();
 const F=carteE=el('div',null,'position:fixed;inset:0;z-index:60;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px');F.id='meteinte';const c=el('div',null,'box-sizing:border-box;max-width:430px;width:100%;background:#0f1626;border:1px solid #ffffff33;border-radius:18px;padding:18px;color:#eaf0ff;font:500 16px/1.45 system-ui;text-align:center');F.append(c);
 c.append(el('h3','⏻ La manette est fermée dans le jeu','margin:0 0 8px;font-size:19px'));const t=el('p',p?'Pour l’éteindre pour vrai, sans fil : garde le bouton '+B_+' enfoncé '+S_+' secondes, jusqu’à ce que la lumière s’éteigne. Avec un fil, débranche-la.':'Pour l’éteindre pour vrai : garde le bouton du milieu enfoncé une dizaine de secondes, jusqu’à ce que la lumière s’éteigne.','margin:0 0 12px'),j=el('div',null,'height:14px;border-radius:8px;background:#ffffff1f;overflow:hidden;margin:0 0 12px'),w=el('div',null,'height:100%;width:0;background:#4f8dff;border-radius:8px');j.append(w);const r=el('div',null,'display:flex;gap:8px;justify-content:center;flex-wrap:wrap'),a=el('button','🎮 La rallumer dans le jeu'),f=el('button','Fermer');r.append(a,f);c.append(t,j,r);document.body.append(F);
 let tenu=0,av=performance.now(),fini=false;const fermer=()=>{clearInterval(q);F.remove();if(carteE===F)carteE=null};a.onclick=()=>{fermer();rallumer()};f.onclick=fermer;
 const q=setInterval(()=>{const n=performance.now(),d=(n-av)/1000;av=n;const b=brute();if(p&&!b&&!fini){fini=true;w.style.width='100%';t.textContent='✅ Elle est éteinte. Pour la reprendre, pèse sur le bouton '+B_+'.';setTimeout(fermer,5000);return}if(fini||!b)return;const ps=bval(b.buttons[16]||0)>.5;tenu=ps?tenu+d:0;w.style.width=Math.min(100,tenu/S_*100)+'%';if(ps)t.textContent=tenu<S_?'Lâche pas… encore '+Math.ceil(S_-tenu)+' secondes':'Regarde la lumière. Si elle est éteinte, c’est fait, tu peux lâcher.'},100)}
function rallumer(){eteinte=false;boutonE();dire(brute()?'🎮 La manette est revenue':'🎮 Pèse sur un bouton de la manette pour la réveiller',3500)}
const bE=el('button','⏻ Éteindre la manette');bE.id='bmeteint';bE.hidden=true;bE.onclick=()=>{menu.fermer();eteinte?rallumer():eteindre()};
function boutonE(){bE.textContent=eteinte?'🎮 Rallumer la manette dans le jeu':'⏻ Éteindre la manette';bE.hidden=!eteinte&&!vue_}
/* éteinte pis rallumée avec son bouton : elle revient toute seule */addEventListener('gamepaddisconnected',()=>{if(eteinte)eteinte='partie';setTimeout(boutonE,50)});addEventListener('gamepadconnected',()=>{if(eteinte==='partie'){eteinte=false;setTimeout(boutonE,50)}});
const b=el('button','🎮 Contrôles');b.id='bctrl';b.onclick=()=>{menu.fermer();pan.style.display='block';dessinerPanneau()};menu.ajouter(b);menu.ajouter(bE);
return{loin:faireLoin,/* un panneau est ouvert : la croix pis OK s’y promènent */enMenu:()=>!!panneau(),etat,vibrer,toucher,battre,nom:()=>vue_?nomDe(vue_):'',nomTouche:a=>nomTouche(choix.touche[a]||''),eteindre,rallumer,get eteinte(){return!!eteinte},donnees:()=>choix,charger(d){appliquer(d);garder()}};
}
