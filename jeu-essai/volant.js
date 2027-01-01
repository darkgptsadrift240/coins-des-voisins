/* Volant pis pédales (Fanatec, Logitech, Thrustmaster…) : le navigateur les voit comme des manettes, chacune à sa façon.
   On apprend donc les axes en regardant ce qui bouge. Le retour de force passe par ffb.js (WebHID). */
import {ffb,force} from './ffb.js?v=2701010121';
import {boutonBoite} from './boite.js?v=2701010121';
const CLE='chezmoi_volant';
const ETAPES=[['centre','Volant droit, lâche les pédales, pis touche « Prêt »'],['gauche','Tourne à GAUCHE jusqu’où tu veux que ce soit le bout, pis tiens'],['droite','Tourne à DROITE pareil, pis tiens'],['gaz','Pèse le GAZ au fond, pis tiens'],['frein','Pèse le FREIN au fond, pis tiens'],['main','FREIN À MAIN : tire le levier ou pèse sur un bouton du volant'],['plus','Vitesse + : la palette de droite'],['moins','Vitesse − : la palette de gauche']];
const FACULTATIF=['main','plus','moins'];
/* les volants connus : ce que Chrome leur donne d’habitude sur Windows. [axe direction, gaz, frein, embrayage], palettes [plus, moins]. À vérifier avec les barres : sinon, on calibre */
const CONNUS=[[/046d.*(c24f|c266|c267)/i,'Logitech G29 / G923',0,2,5,1,4,5],[/046d.*c29b/i,'Logitech G27',0,2,5,1,4,5],[/046d.*(c262|c26e)/i,'Logitech G920 / G923 Xbox',0,1,2,3,4,5],[/044f.*(b66e|b677|b67f|b696|b669|b689)/i,'Thrustmaster T150 / T248 / T300',0,2,1,5,0,1],[/0eb7/i,'Fanatec',0,1,2,3,4,5]];
/* les boutons qu’on peut placer où on veut */
const ACTIONS=[['emb','🦶 Embrayage'],['vue','🎥 Changer de vue'],['klaxon','📯 Klaxon'],['feux','💡 Phares'],['flash','✨ Éclat de phares'],['nitro','🔵 Nitro'],['remet','↩️ Me remettre sur la route'],['recul5','⏪ Reculer de 5 s'],['debarque','🚪 Débarquer'],['r1','1ʳᵉ'],['r2','2ᵉ'],['r3','3ᵉ'],['r4','4ᵉ'],['r5','5ᵉ'],['r6','6ᵉ'],['rr','Reculons']];
const G0={plage:540,lin:1,mort:.01,gazC:1,freinC:1.5,freinM:1,force:.7,route:.6,amorti:.4,mini:.03,inv:0,leds:1};
export function volant(k){
const {menu,dire}=k;let r=null;try{const d=JSON.parse(localStorage.getItem(CLE));if(d&&d.dir&&d.gaz)r=d}catch(e){}
const pads=()=>{try{return[...(navigator.getGamepads?.()||[])].filter(Boolean)}catch(e){return[]}};
const lireTout=()=>{const m=new Map();for(const p of pads()){p.axes.forEach((v,i)=>m.set(p.id+'|a'+i,v));p.buttons.forEach((b,i)=>m.set(p.id+'|b'+i,typeof b==='object'?Math.max(b.value||0,b.pressed?1:0):b))}return m};
const etat={actif:false,dir:0,gaz:0,frein:0,main:false,nitro:false};const CLG='chezmoi_volant_regl';let g={...G0},act={};try{const d=JSON.parse(localStorage.getItem(CLG))||{};for(const c in G0)if(Number.isFinite(+d.g?.[c]))g[c]=+d.g[c];if(d.act&&typeof d.act==='object')act=d.act}catch(e){}const gardeG=()=>{try{localStorage.setItem(CLG,JSON.stringify({g,act}))}catch(e){}};const FF=ffb();let mem={},dirAv=0,dd=0,apprend=null,avA={},bh=false;let av={plus:false,moins:false};
const part=(m,o)=>{const v=m.get(o.c);return v===undefined?null:Math.max(0,Math.min(1,(v-o.a)/(o.b-o.a)))};
/* une petite zone morte aux deux bouts */
const net=(v,z)=>v<z?0:v>1-z*.5?1:(v-z)/(1-z*1.5);
function maj(){if(cal){suivre();return}if(!r){etat.actif=false;return}const m=lireTout(),v=m.get(r.dir.c);etat.actif=v!==undefined;if(!etat.actif){etat.dir=etat.gaz=etat.frein=0;etat.main=false;return}
 /* le centre pis les deux bouts sont appris à part : un volant pas parfaitement centré reste droit */
 const g_=(v-r.dir.z)/(r.dir.g-r.dir.z),d_=(v-r.dir.z)/(r.dir.d-r.dir.z),x=g_>0?Math.min(1,g_):-Math.min(1,Math.max(0,d_));{const z=Math.max(.002,g.mort),q=Math.abs(x)<z?0:(Math.abs(x)-z)/(1-z);etat.dir=Math.sign(x)*Math.pow(q,g.lin)}
 etat.gaz=Math.pow(net(part(m,r.gaz)??0,.03),g.gazC);etat.frein=r.frein?Math.min(1,Math.pow(net(part(m,r.frein)??0,.03),g.freinC)*g.freinM):0;etat.main=!!r.main&&(part(m,r.main)??0)>.35;
 if(apprend){ecouter(m);return}actions(m);
 for(const c of['plus','moins']){const on=!!r[c]&&(part(m,r[c])??0)>.5;if(on&&!av[c])k.boite(c==='plus'?1:-1);av[c]=on}}

/* les boutons placés : l’embrayage est une pédale, la grille en H tient tant que le levier est là */
function actions(m){const q=c=>act[c]?part(m,act[c])??0:0,e=q('emb');etat.emb=e;etat.gazBrut=etat.gaz;if(e>.05)etat.gaz*=1-Math.min(1,e*1.4);etat.nitro=q('nitro')>.5;const h=['r1','r2','r3','r4','r5','r6','rr'];if(h.some(c=>act[c])){let n=null;for(const c of h)if(act[c]&&q(c)>.5)n=c;if(n==='rr'){bh=true;const v=k.vitesse?.()||0;if(v<1.2){const a=etat.gaz;etat.gaz=v<-.4?etat.frein:0;etat.frein=v<-.4?0:0;if(a>.02)etat.frein=a}}else{if(n&&avA.h!==n)k.mettre?.(+n[1]);bh=!!n}avA.h=n}
 for(const[c]of ACTIONS){if(c==='emb'||c==='nitro'||c[0]==='r'&&c.length===2)continue;const on=q(c)>.5;if(on!==!!avA[c]){avA[c]=on;if(on||c==='klaxon')k.action?.(c,on)}}}
/* « pèse sur le bouton que tu veux » */function ecouter(m){let b=null;for(const[c,v]of m){const z=apprend.base.get(c);if(z===undefined)continue;if([r.dir.c,r.gaz.c,r.frein?.c].includes(c))continue;const e=Math.abs(v-z);if(e>.45&&(!b||e>b.e))b={c,v,e,z}}if(!b){apprend.n=0;return}if(++apprend.n>2){act[apprend.a]={c:b.c,a:b.z,b:b.v};apprend=null;gardeG();dessiner();dire('C’est placé !')}}
/* la force dans le volant : appelée à chaque image quand on conduit */
function forces(dt,d){if(!FF.la)return;if(!d||!etat.actif){FF.force(0,dt);return}dd+=((etat.dir-dirAv)/Math.max(.004,dt)*(g.plage/360)-dd)*Math.min(1,dt*30);dirAv=etat.dir;FF.force(force({...d,dir:etat.dir,dd,dt},g,mem),dt);if(g.leds)FF.leds(d.tours||0)}
/* un volant connu : on essaie son plan tout de suite */
function connu(){for(const p of pads())for(const c of CONNUS)if(c[0].test(p.id))return{p,c};return null}
function prendreConnu(){const q=connu();if(!q)return;const{p,c}=q,a=i=>p.id+'|a'+i,b=i=>p.id+'|b'+i;r={dir:{c:a(c[2]),z:0,g:-1,d:1},gaz:{c:a(c[3]),a:1,b:-1},frein:{c:a(c[4]),a:1,b:-1},plus:{c:b(c[6]),a:0,b:1},moins:{c:b(c[7]),a:0,b:1}};act.emb={c:a(c[5]),a:1,b:-1};try{localStorage.setItem(CLE,JSON.stringify(r))}catch(e){}gardeG();dire('Plan du '+c[1]+' chargé : vérifie avec les barres, sinon calibre');dessiner()}

/* ---------- le calibrage ---------- */
const pan=document.createElement('div');pan.id='pvolant';pan.style.cssText='position:fixed;inset:0;display:none;z-index:7;background:#0b1220f5;overflow:auto;padding:14px';document.body.append(pan);
const el=(t,x,p,s)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(s)e.style.cssText=s;p.append(e);return e};
let cal=null,barres=null;
function dessiner(){pan.textContent='';barres=null;const c=el('div',null,pan,'max-width:560px;margin:0 auto'),t=el('div',null,c,'display:flex;justify-content:space-between;align-items:center;gap:8px');el('h3','🏎️ Volant',t);const f=el('button','Fermer',t);f.onclick=fermer;
 const noms=pads().map(p=>p.id.replace(/\(.*?\)/g,'').trim()||'Appareil');el('p',noms.length?'Branché : '+noms.join(', '):'Branche ton volant, pis pèse sur un de ses boutons pour que la page le voie.',c,'opacity:.85');
 if(cal){const [cle,txt]=ETAPES[cal.i];el('p',(cal.i+1)+' / '+ETAPES.length,c,'opacity:.7;margin-bottom:0');el('h2',txt,c,'margin-top:4px').id='vetape';if(cle==='centre'){const b=el('button','Prêt',c,'font-size:18px;padding:12px 22px');b.id='vpret';b.onclick=()=>{cal.base=lireTout();if(!cal.base.size){dire('Je vois pas encore ton volant : pèse sur un bouton');dessiner();return}suivante()}}
  if(FACULTATIF.includes(cle)){const b=el('button','Passer',c);b.id='vpasser';b.onclick=suivante}return}
 if(r){el('p','Bouge tout : les barres doivent suivre.',c,'opacity:.8');barres={};for(const [n,x] of[['dir','Direction'],['gaz','Gaz'],['frein','Frein']]){el('div',x,c,'font-size:13px;margin-top:6px');const b=el('div',null,c,'height:14px;border-radius:7px;background:#ffffff1f;position:relative;overflow:hidden');barres[n]=el('i',null,b,'position:absolute;top:0;bottom:0;background:#ff9650;border-radius:7px')}boucleBarres()}
 {const q=connu();if(q){const b=el('button','⚡ '+q.c[1]+' : prendre son plan tout fait',c,'display:block;margin:8px 0;font-size:15px;background:#c2541b');b.id='vconnu';b.onclick=prendreConnu}}boutonBoite(c,dire);const b=el('button',r?'Recalibrer':'Calibrer mon volant',c,'margin-top:14px;font-size:16px');b.id='vcal';b.onclick=()=>{cal={i:0,n:{},stable:0,der:null};dessiner()};
 if(r){const o=el('button','Oublier ce volant',c,'margin:14px 0 0 8px');o.onclick=()=>{r=null;etat.actif=false;try{localStorage.removeItem(CLE)}catch(e){}dessiner()}}
 if(r)reglages_(c)}
/* tous les réglages, comme dans les vrais simulateurs */
function reglages_(c){const T=t=>el('h4',t,c,'margin:18px 0 4px;color:#ffd36b;font-size:15px'),G=(t,q,a,b,pas,f=x=>x)=>{const d=el('label',null,c,'display:grid;grid-template-columns:150px 1fr 62px;gap:8px;align-items:center;font-size:13.5px;margin:5px 0');el('span',t,d);const i=el('input',null,d,'width:100%');i.type='range';i.min=a;i.max=b;i.step=pas;i.value=g[q];i.dataset.g=q;const v=el('b',f(g[q]),d,'text-align:right');i.oninput=()=>{g[q]=+i.value;v.textContent=f(g[q]);gardeG();if(q==='plage')FF.plage(g.plage)}},pc=x=>Math.round(x*100)+' %';
 T('🎯 Direction');G('Rotation du volant','plage',180,900,10,x=>x+'°');G('Douceur au centre','lin',.6,2.2,.05,x=>x<.95?'vive':x>1.05?'douce '+x.toFixed(2):'droite');G('Zone morte','mort',0,.08,.002,pc);
 T('🦶 Pédales');G('Courbe du gaz','gazC',.5,2.5,.05,x=>x.toFixed(2));G('Courbe du frein','freinC',.5,3,.05,x=>x.toFixed(2));G('Force du frein','freinM',.5,1.5,.05,pc);
 T('💪 Retour de force');const e=el('p',FF.la?'🟢 '+FF.nom+' branché : la force est en marche.':!FF.possible?'Ce navigateur-là peut pas parler au volant. Prends Chrome, Edge ou Opera sur un ordi.':'Pas encore branché. Ça marche avec Logitech G25, G27, G29, G923 (PlayStation), Driving Force GT ; Fanatec est à l’essai. Ferme le logiciel du fabricant s’il garde le volant pour lui.',c,'opacity:.85;font-size:13.5px;margin:2px 0 6px');e.id='vffb';if(FF.possible){const b=el('button',FF.la?'Rebrancher la force':'🔌 Brancher la force',c,'font-size:15px;padding:9px 14px');b.id='vforce';b.onclick=async()=>{const q=await FF.chercher(g.plage);dire({bon:'💪 '+FF.nom+' : la force est branchée',navigateur:'Ce navigateur-là peut pas',refus:'T’as fermé la fenêtre sans choisir',rien:'Aucun volant choisi','pas-compatible':'Ce volant-là, je sais pas encore y parler. Il marche pareil, sans la force','occupee':'Un autre logiciel tient le volant'}[q]||q,4200);dessiner()};if(FF.la){const t=el('button','👋 Essayer (3 secondes)',c,'margin-left:8px');t.onclick=()=>{let T_=0;const f=()=>{T_+=.016;FF.force(T_<3?Math.sin(T_*6)*.35*g.force:0,.016);if(T_<3.1)requestAnimationFrame(f)};f()}}}
 G('Force totale','force',0,1.2,.02,pc);G('Route, vibreurs, chocs','route',0,1.2,.02,pc);G('Amorti','amorti',0,1,.02,pc);G('Force minimum','mini',0,.15,.005,pc);const L=el('div',null,c,'display:flex;gap:8px;flex-wrap:wrap;margin:6px 0');for(const[t,q]of[['↔️ Virer la force de bord','inv'],['🚦 Lumières de tours','leds']]){const b=el('button',t,L);b.className=g[q]?'on':'';b.onclick=()=>{g[q]=g[q]?0:1;gardeG();dessiner()}}
 T('🎛️ Boutons, embrayage pis levier en H');el('p','Touche une case, pis pèse sur le bouton, la pédale ou le rapport que tu veux.',c,'opacity:.75;font-size:13px;margin:2px 0 6px');const B_=el('div',null,c,'display:flex;gap:6px;flex-wrap:wrap');for(const[a,t]of ACTIONS){const b=el('button',t+(act[a]?' ✓':''),B_,'font-size:13px;padding:7px 9px');b.dataset.act=a;if(apprend?.a===a)b.className='on';b.onclick=()=>{if(apprend?.a===a){apprend=null;delete act[a];gardeG();dessiner();return}apprend={a,base:lireTout(),n:0};dessiner()}}
 const z=el('button','🧽 Tous les réglages d’origine',c,'margin-top:14px');z.onclick=()=>{g={...G0};gardeG();FF.plage(g.plage);dessiner()};el('p','Le premier volant qui essaie ça pour vrai, c’est le tien : si une force tire du mauvais bord, pèse « Virer la force de bord ».',c,'opacity:.65;font-size:13px;margin-top:12px')}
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
function fermer(){apprend=null;cal=null;barres=null;pan.style.display='none'}
const b=document.createElement('button');b.id='bvolant';b.textContent='🏎️ Volant et pédales';b.onclick=()=>{menu.fermer();pan.style.display='block';dessiner()};menu.ajouter(b);
addEventListener('gamepadconnected',()=>{if(pan.style.display!=='none'&&!cal)dessiner()});
return{forces,FF,get g(){return g},get act(){return act},maj,etat,mien:id=>!!r&&etat.actif&&[r.dir,r.gaz,r.frein,r.main,r.plus,r.moins].some(o=>o&&o.c.startsWith(id+'|')),calibre:()=>!!r}}
