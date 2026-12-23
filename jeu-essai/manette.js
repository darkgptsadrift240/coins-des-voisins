/* manette (PlayStation, Xbox, PC) et clavier, avec les touches qu’on veut */
export function manette(k){
const {$,touches,marche,incliner,menu,dire}=k;
/* [clé, nom, touche de clavier, bouton de manette] */
const ACTIONS=[['a','Avancer','KeyW',12],['r','Reculer','KeyS',13],['g','Tourner à gauche','KeyA',14],['d','Tourner à droite','KeyD',15],
 ['courir','Courir','ShiftLeft',7],['porte','Cogner / embarquer','KeyE',0],['coucou','Coucou','KeyC',1],['tel','Téléphone','KeyT',2],['dodo','Me coucher','KeyN',3],
 ['chien','Appeler le chien','KeyF',4],['vue','Changer de vue','KeyV',5],['promener','Me promener / aménager','KeyP',9],['frein','Frein à main (drift)','Space',6],['vitp','Vitesse + (manuelle)','KeyX',10],['vitm','Vitesse − (manuelle)','KeyZ',11],['feux','Phares','KeyL',-1],['flash','Flasher les phares','KeyK',-1]];
const FLECHES={ArrowUp:'a',ArrowDown:'r',ArrowLeft:'g',ArrowRight:'d'};
const BOUTONS=['✕ / A','○ / B','□ / X','△ / Y','L1 / LB','R1 / RB','L2 / LT','R2 / RT','Select','Start','L3','R3','Flèche ↑','Flèche ↓','Flèche ←','Flèche →','Accueil'];
const CLE='chezmoi-controles';let choix={touche:{},bouton:{}};
const defaut=()=>{choix={touche:{},bouton:{}};for(const [a,,t,b] of ACTIONS){choix.touche[a]=t;choix.bouton[a]=b}};defaut();
const relire=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));if(d)appliquer(d)}catch(e){}};
function appliquer(d){defaut();for(const [a] of ACTIONS){if(typeof d?.touche?.[a]==='string')choix.touche[a]=d.touche[a];if(Number.isInteger(d?.bouton?.[a]))choix.bouton[a]=d.bouton[a]}}
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(choix))}catch(e){}};
relire();
const MARCHE=['a','r','g','d','frein'];
const clic=id=>{const b=$(id);if(b&&!b.hidden)b.click()};
const FAIRE={courir:()=>marche()&&clic('bcourir'),porte:()=>{const a=$('bauto');if(a&&!a.hidden)a.click();else clic('bporte')},coucou:()=>clic('bcoucou'),tel:()=>clic('bappeler'),dodo:()=>clic('bdodo'),chien:()=>k.boite?.(-1)||clic('bchien'),vue:()=>clic('byeux'),vitp:()=>k.boite?.(1),vitm:()=>k.boite?.(-1),feux:()=>k.phares?.(),flash:()=>k.flasher?.(),promener:()=>clic('bmarche')};

/* ---------- clavier ---------- */
let attente=null;
const tient=new Map();
addEventListener('keydown',e=>{
 if(attente&&attente.sorte==='touche'){e.preventDefault();if(e.code!=='Escape'){for(const x in choix.touche)if(choix.touche[x]===e.code)choix.touche[x]='';choix.touche[attente.a]=e.code;garder()}attente=null;dessinerPanneau();return}
 if(e.target.closest?.('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 const a=ACTIONS.find(x=>choix.touche[x[0]]===e.code)?.[0]||FLECHES[e.key]||(e.code==='ShiftRight'&&choix.touche.courir==='ShiftLeft'?'courir':null);
 if(!a)return;
 if(MARCHE.includes(a)){if(marche()){if(a==='frein')document.activeElement?.blur?.();touches[a]=1;tient.set(e.code,a);e.preventDefault()}}
 else if(!e.repeat)FAIRE[a]()});
addEventListener('keyup',e=>{const a=tient.get(e.code);if(a){touches[a]=0;tient.delete(e.code)}});

/* ---------- manette ---------- */
let avant=[],axes={a:0,r:0,g:0,d:0,frein:0},bloquee=false,vue_=null;
function lire(){if(bloquee)return null;try{return[...(navigator.getGamepads?.()||[])].find(p=>p&&!k.volant?.mien(p.id))||null}catch(e){bloquee=true;return null}}
let dernier=performance.now();
function tour(t){const dt=Math.min((t-dernier)/1000,.05);dernier=t;k.volant?.maj();const p=lire();
 if(p){const appuye=p.buttons.map(b=>b.pressed||b.value>.5),neuf=appuye.map((v,i)=>v&&!avant[i]);
  if(attente&&attente.sorte==='bouton'){const i=neuf.indexOf(true);if(i>=0){for(const x in choix.bouton)if(choix.bouton[x]===i)choix.bouton[x]=-1;choix.bouton[attente.a]=i;garder();attente=null;dessinerPanneau()}}
  else{for(const [a] of ACTIONS){const i=choix.bouton[a];if(i>=0&&!MARCHE.includes(a)&&neuf[i])FAIRE[a]()}
   /* le bâton gauche (ou les boutons choisis) pour marcher */
   const x=p.axes[0]||0,y=p.axes[1]||0,pied=!!k.analog&&k.pied()&&marche(),pousse=pied&&Math.hypot(x,y)>.2;if(k.analog){k.analog.x=pousse?x:0;k.analog.y=pousse?y:0}
   const veut=pied?{}:{a:y<-.35,r:y>.35,g:x<-.35,d:x>.35};
   for(const a of MARCHE){const v=(veut[a]||appuye[choix.bouton[a]])&&marche()?1:0;if(v!==axes[a]){touches[a]=v;axes[a]=v}}
   /* le bâton droit : monter et descendre la caméra */
   const ry=p.axes[3]||0;if(marche()&&Math.abs(ry)>.3)incliner(ry*dt*1.4)}
  avant=appuye}
 else{if(k.analog){k.analog.x=k.analog.y=0}avant=[];for(const a of MARCHE)if(axes[a]){touches[a]=0;axes[a]=0}}
 const nom=p?p.id.replace(/\(.*?\)/g,'').trim().slice(0,32)||'Manette':'';if(nom!==vue_){vue_=nom;if(nom)dire('🎮 Manette branchée');if(ouvert())dessinerPanneau()}
 requestAnimationFrame(tour)}
requestAnimationFrame(tour);
addEventListener('gamepadconnected',()=>{});

/* ---------- l’écran des contrôles ---------- */
const pan=document.createElement('div');pan.id='controles';
pan.style.cssText='position:fixed;inset:0;display:none;z-index:6;background:#0b1220f5;overflow:auto;padding:14px';document.body.append(pan);
const ouvert=()=>pan.style.display!=='none';
const nomTouche=c=>!c?'—':({ShiftLeft:'Maj',ShiftRight:'Maj droite',Space:'Espace',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Entrée'})[c]||c.replace(/^Key|^Digit/,'');
function el(t,txt,css){const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(css)e.style.cssText=css;return e}
function dessinerPanneau(){pan.textContent='';const c=el('div',null,'max-width:600px;margin:0 auto');pan.append(c);
 const tete=el('div',null,'display:flex;justify-content:space-between;align-items:center;gap:8px');const f=el('button','Fermer');f.onclick=()=>{attente=null;pan.style.display='none'};tete.append(el('h3','🎮 Contrôles'),f);c.append(tete);
 c.append(el('p',bloquee?'Cet écran-ci ne laisse pas la page voir la manette. Le clavier marche.':vue_?'Manette branchée : '+vue_+'.':'Branche ta manette (câble ou Bluetooth), pis pèse sur un bouton.','opacity:.85'));
 c.append(el('p','Touche une case, puis pèse sur la touche ou le bouton que tu veux. Le bâton gauche fait marcher, le droit monte la caméra. Les flèches du clavier marchent toujours.','opacity:.7;font-size:13px'));
 const g=el('div',null,'display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:center');c.append(g);
 g.append(el('b','Action'),el('b','Clavier'),el('b','Manette'));
 for(const [a,nom] of ACTIONS){g.append(el('div',nom));for(const sorte of['touche','bouton']){const actif=attente&&attente.a===a&&attente.sorte===sorte,v=choix[sorte][a];
   const b=el('button',actif?'Pèse…':sorte==='touche'?nomTouche(v):(v>=0?BOUTONS[v]||'Bouton '+v:'—'),'min-width:88px');if(actif)b.className='on';b.dataset.a=a;b.dataset.s=sorte;
   b.onclick=()=>{b.blur();attente={a,sorte};dessinerPanneau()};g.append(b)}}
 const d=el('button','Remettre comme au début','margin-top:12px');d.onclick=()=>{defaut();garder();attente=null;dessinerPanneau()};c.append(d)}
const b=el('button','🎮 Contrôles');b.id='bctrl';b.onclick=()=>{menu.fermer();pan.style.display='block';dessinerPanneau()};menu.ajouter(b);
return{donnees:()=>choix,charger(d){appliquer(d);garder()}};
}
