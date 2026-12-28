/* Volant pis pédales (Fanatec, Logitech, Thrustmaster…) : le navigateur les voit comme des manettes, chacune à sa façon.
   On apprend donc les axes en regardant ce qui bouge. Pas de retour de force : les navigateurs ne l’offrent pas. */
import {boutonBoite} from './boite.js?v=2612280746';
const CLE='chezmoi_volant';
const ETAPES=[['centre','Volant droit, lâche les pédales, pis touche « Prêt »'],['gauche','Tourne à GAUCHE jusqu’où tu veux que ce soit le bout, pis tiens'],['droite','Tourne à DROITE pareil, pis tiens'],['gaz','Pèse le GAZ au fond, pis tiens'],['frein','Pèse le FREIN au fond, pis tiens'],['main','FREIN À MAIN : tire le levier ou pèse sur un bouton du volant'],['plus','Vitesse + : la palette de droite'],['moins','Vitesse − : la palette de gauche']];
const FACULTATIF=['main','plus','moins'];
export function volant(k){
const {menu,dire}=k;let r=null;try{const d=JSON.parse(localStorage.getItem(CLE));if(d&&d.dir&&d.gaz)r=d}catch(e){}
const pads=()=>{try{return[...(navigator.getGamepads?.()||[])].filter(Boolean)}catch(e){return[]}};
const lireTout=()=>{const m=new Map();for(const p of pads()){p.axes.forEach((v,i)=>m.set(p.id+'|a'+i,v));p.buttons.forEach((b,i)=>m.set(p.id+'|b'+i,typeof b==='object'?Math.max(b.value||0,b.pressed?1:0):b))}return m};
const etat={actif:false,dir:0,gaz:0,frein:0,main:false};let av={plus:false,moins:false};
const part=(m,o)=>{const v=m.get(o.c);return v===undefined?null:Math.max(0,Math.min(1,(v-o.a)/(o.b-o.a)))};
/* une petite zone morte aux deux bouts */
const net=(v,z)=>v<z?0:v>1-z*.5?1:(v-z)/(1-z*1.5);
function maj(){if(cal){suivre();return}if(!r){etat.actif=false;return}const m=lireTout(),v=m.get(r.dir.c);etat.actif=v!==undefined;if(!etat.actif){etat.dir=etat.gaz=etat.frein=0;etat.main=false;return}
 /* le centre pis les deux bouts sont appris à part : un volant pas parfaitement centré reste droit */
 const g=(v-r.dir.z)/(r.dir.g-r.dir.z),d=(v-r.dir.z)/(r.dir.d-r.dir.z),x=g>0?Math.min(1,g):-Math.min(1,Math.max(0,d));etat.dir=Math.abs(x)<.012?0:x;
 etat.gaz=net(part(m,r.gaz)??0,.04);etat.frein=r.frein?net(part(m,r.frein)??0,.04):0;etat.main=!!r.main&&(part(m,r.main)??0)>.35;
 for(const c of['plus','moins']){const on=!!r[c]&&(part(m,r[c])??0)>.5;if(on&&!av[c])k.boite(c==='plus'?1:-1);av[c]=on}}

/* ---------- le calibrage ---------- */
const pan=document.createElement('div');pan.id='pvolant';pan.style.cssText='position:fixed;inset:0;display:none;z-index:7;background:#0b1220f5;overflow:auto;padding:14px';document.body.append(pan);
const el=(t,x,p,s)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(s)e.style.cssText=s;p.append(e);return e};
let cal=null,barres=null;
function dessiner(){pan.textContent='';barres=null;const c=el('div',null,pan,'max-width:560px;margin:0 auto'),t=el('div',null,c,'display:flex;justify-content:space-between;align-items:center;gap:8px');el('h3','🏎️ Volant',t);const f=el('button','Fermer',t);f.onclick=fermer;
 const noms=pads().map(p=>p.id.replace(/\(.*?\)/g,'').trim()||'Appareil');el('p',noms.length?'Branché : '+noms.join(', '):'Branche ton volant, pis pèse sur un de ses boutons pour que la page le voie.',c,'opacity:.85');
 if(cal){const [cle,txt]=ETAPES[cal.i];el('p',(cal.i+1)+' / '+ETAPES.length,c,'opacity:.7;margin-bottom:0');el('h2',txt,c,'margin-top:4px').id='vetape';if(cle==='centre'){const b=el('button','Prêt',c,'font-size:18px;padding:12px 22px');b.id='vpret';b.onclick=()=>{cal.base=lireTout();if(!cal.base.size){dire('Je vois pas encore ton volant : pèse sur un bouton');dessiner();return}suivante()}}
  if(FACULTATIF.includes(cle)){const b=el('button','Passer',c);b.id='vpasser';b.onclick=suivante}return}
 if(r){el('p','Bouge tout : les barres doivent suivre.',c,'opacity:.8');barres={};for(const [n,x] of[['dir','Direction'],['gaz','Gaz'],['frein','Frein']]){el('div',x,c,'font-size:13px;margin-top:6px');const b=el('div',null,c,'height:14px;border-radius:7px;background:#ffffff1f;position:relative;overflow:hidden');barres[n]=el('i',null,b,'position:absolute;top:0;bottom:0;background:#ff9650;border-radius:7px')}boucleBarres()}
 boutonBoite(c,dire);const b=el('button',r?'Recalibrer':'Calibrer mon volant',c,'margin-top:14px;font-size:16px');b.id='vcal';b.onclick=()=>{cal={i:0,n:{},stable:0,der:null};dessiner()};
 if(r){const o=el('button','Oublier ce volant',c,'margin:14px 0 0 8px');o.onclick=()=>{r=null;etat.actif=false;try{localStorage.removeItem(CLE)}catch(e){}dessiner()}}
 el('p','La direction, les pédales pis les palettes marchent. Le retour de force, non : les navigateurs ne l’offrent pas. Mets un peu de ressort de centrage dans le logiciel de ton volant.',c,'opacity:.65;font-size:13px;margin-top:14px')}
function boucleBarres(){if(!barres||pan.style.display==='none')return;const d=etat.dir;barres.dir.style.left=(d>0?50-d*50:50)+'%';barres.dir.style.width=Math.abs(d)*50+'%';barres.gaz.style.cssText+=';left:0;width:'+etat.gaz*100+'%';barres.frein.style.cssText+=';left:0;width:'+etat.frein*100+'%';requestAnimationFrame(boucleBarres)}
function suivante(){cal.i++;cal.stable=0;cal.der=null;cal.attendre=cal.i>1;if(cal.i>=ETAPES.length){const n=cal.n;r={dir:{c:n.gauche.c,z:cal.base.get(n.gauche.c),g:n.gauche.b,d:n.droite.b},gaz:n.gaz,frein:n.frein};for(const c of FACULTATIF)if(n[c])r[c]=n[c];cal=null;try{localStorage.setItem(CLE,JSON.stringify(r))}catch(e){}dire('Volant prêt !')}dessiner()}
/* on cherche ce qui a bougé le plus depuis le repos, pis on attend que ça tienne en place */
function suivre(){const cle=ETAPES[cal.i][0];if(cle==='centre')return;const m=lireTout();let mieux=null;
 for(const [c,v] of m){const z=cal.base.get(c);if(z===undefined)continue;const e=Math.abs(v-z);if(cle==='droite'?c!==cal.n.gauche.c:cle!=='gauche'&&c===cal.n.gauche.c)continue;if(cle==='frein'&&c===cal.n.gaz.c)continue;if(cle==='gauche'&&c.includes('|b'))continue;if(!mieux||e>mieux.e)mieux={c,v,e,z}}
 const seuil=cle==='gauche'||cle==='droite'?.12:.45;
 /* entre deux étapes, il faut d’abord relâcher */
 if(cal.attendre){if(!mieux||mieux.e<seuil*.6||cle==='droite'&&(mieux.v-mieux.z)*(cal.n.gauche.b-mieux.z)<0)cal.attendre=false;return}
 if(!mieux||mieux.e<seuil||cle==='droite'&&(mieux.v-mieux.z)*(cal.n.gauche.b-mieux.z)>0){cal.stable=0;cal.der=null;return}
 if(cal.der&&cal.der.c===mieux.c&&Math.abs(cal.der.v-mieux.v)<.012)cal.stable++;else cal.stable=0;cal.der=mieux;
 const bouton=mieux.c.includes('|b')&&FACULTATIF.includes(cle);if(cal.stable>(bouton?2:28)){cal.n[cle]={c:mieux.c,a:mieux.z,b:mieux.v};suivante()}}
function fermer(){cal=null;barres=null;pan.style.display='none'}
const b=document.createElement('button');b.id='bvolant';b.textContent='🏎️ Volant et pédales';b.onclick=()=>{menu.fermer();pan.style.display='block';dessiner()};menu.ajouter(b);
addEventListener('gamepadconnected',()=>{if(pan.style.display!=='none'&&!cal)dessiner()});
return{maj,etat,mien:id=>!!r&&etat.actif&&[r.dir,r.gaz,r.frein,r.main,r.plus,r.moins].some(o=>o&&o.c.startsWith(id+'|')),calibre:()=>!!r}}
