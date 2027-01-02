/* La promenade : bruits de pas, toc-toc, porte, et le chien qui suit. Vrais sons enregistrés (vraissons.js) ; fabriqués ici tant qu’ils sont pas arrivés. */
import {vrais} from './vraissons.js?v=2701021332';
import {boiteDe,siegeDe} from './carrosses.js?v=2701021332';
import {sonsDeChar} from './sons.js?v=2701021332';
import {tropGros,enorme,COURSE} from './tropgros.js?v=2701021332';
import {calins} from './calins.js?v=2701021332';
export function promenade(k){
const {THREE,$,items,scenes,persos,vue,aller,marcher,sauver,dire,porte,creer,dep}=k;
let ac=null,sortie=null,bruitB=null,muet=false;
/* ---------- sons ---------- */
function audio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();sortie=ac.createGain();sortie.connect(ac.destination);
  bruitB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=bruitB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(ac.state==='suspended')ac.resume();return ac}
addEventListener('pointerdown',audio,{once:false,passive:true});
/* la radio a toujours la priorité : les bruits se font petits quand elle joue */
const volume=()=>muet?0:(k.radioJoue()?.18:.8)*(k.niveau?.()??.8)*1.25;
function env(t0,attaque,duree,fort){const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(fort,t0+attaque);g.gain.exponentialRampToValueAtTime(.001,t0+duree);g.connect(sortie);return g}
function souffle(t0,type,f,q,duree,fort,attaque=.005){const s=ac.createBufferSource(),fl=ac.createBiquadFilter();s.buffer=bruitB;fl.type=type;fl.frequency.value=f;fl.Q.value=q;s.connect(fl);fl.connect(env(t0,attaque,duree,fort));s.start(t0,Math.random()*.7,duree+.05)}
function note(t0,type,f0,f1,duree,fort){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+duree);o.connect(env(t0,.004,duree,fort));o.start(t0);o.stop(t0+duree+.02)}
function jouer(f){if(!audio())return;sortie.gain.value=volume();sortie.details=Math.min(1.6,k.details?.()??1);if(sortie.gain.value)f(ac.currentTime+.01)}
/* les vrais sons arrivent un peu après le premier clic, pour pas ralentir le départ */let VR_=null;const VR=()=>{if(!ac)return null;if(!VR_){VR_=0;setTimeout(()=>{try{VR_=vrais(ac)}catch(e){}},2500)}return VR_?.pret?VR_:null};
const vrai=f=>{const v=VR();if(!v||!audio())return false;sortie.gain.value=volume();if(sortie.gain.value)f(v,sortie);return true};
const pas=dehors=>{const sol=k.sol?.()||(dehors?'neige':'bois');if(vrai((v,o)=>v.pas(sol,o,k.court?.()?1.25:.80)))return;pasFait(sol==='neige'||sol==='feuilles')};
const pasFait=neige=>jouer(t=>{const v=.85+Math.random()*.3;if(neige){for(let i=0;i<4;i++)souffle(t+i*.028*v,'bandpass',(1300+Math.random()*1500)*v,.9,.06,.22-i*.035,.008);souffle(t,'lowpass',320,.7,.13,.3,.012)}
 else{souffle(t,'lowpass',520*v,1,.09,.45);note(t,'sine',110*v,60,.09,.25);souffle(t+.012,'highpass',2600,.7,.03,.05)}});
const toc=()=>jouer(t=>{for(const d of[0,.21,.4]){note(t+d,'sine',185,105,.13,.7);note(t+d,'triangle',420,260,.05,.22);souffle(t+d,'lowpass',900,1,.05,.4)}});
const grince=()=>vrai((v,o)=>v.porte(true,o,{v:.9,vieille:.8}))||grinceFait();
const grinceFait=()=>jouer(t=>{souffle(t,'highpass',2000,1,.04,.35);note(t,'square',900,500,.03,.1);
 const o=ac.createOscillator(),m=ac.createOscillator(),gm=ac.createGain(),fl=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(92,t+.1);o.frequency.linearRampToValueAtTime(150,t+.5);o.frequency.linearRampToValueAtTime(118,t+.85);m.frequency.value=27;gm.gain.value=14;m.connect(gm);gm.connect(o.frequency);fl.type='bandpass';fl.frequency.value=900;fl.Q.value=5;o.connect(fl);fl.connect(env(t+.1,.2,.8,.16));o.start(t+.1);m.start(t+.1);o.stop(t+.95);m.stop(t+.95)});
/* la porte de la maison qui se referme */const fermePorte=()=>vrai((v,o)=>v.porte(false,o,{v:.9}))||clac();
const clac=()=>jouer(t=>{note(t,'sine',140,70,.12,.6);souffle(t,'lowpass',1400,1,.08,.45);souffle(t+.05,'highpass',2400,1,.03,.3)});

/* les chars : moteurs simulés, pneus, tôle… tout est dans sons.js */
let S=null;const sonsChar=()=>{if(!S&&ac){sortie.petard=(f,g)=>k.petard?.(f,g);S=sonsDeChar(ac,sortie)}return S};
function chars(dt){if(!ac)return;const e=muet?null:k.sonChar?.();sortie.gain.value=volume();if(muet){S?.arreter();S?.autres([]);S?.voisins([]);S?.foule(0);return}if(e||S)sonsChar().joueur(dt,e&&!e.muet?e:null,!!e?.muet);const V=k.sonsVoisins?.(dt);if(V?.length||S)sonsChar().voisins(V||[])}

/* ---------- boutons ---------- */
const son=document.createElement('button');son.id='bson';son.textContent='🔊 Bruits';son.className='on';son.onclick=()=>{muet=!muet;son.textContent=muet?'🔇 Bruits':'🔊 Bruits';son.className=muet?'':'on'};$('haut').insertBefore(son,$('compte'));
const barre=document.createElement('div');barre.style.cssText='position:fixed;left:0;right:0;bottom:200px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;pointer-events:none;z-index:3';barre.className='bprom';document.body.append(barre);
const bouton=txt=>{const b=document.createElement('button');b.textContent=txt;b.style.pointerEvents='auto';b.hidden=true;barre.append(b);return b};
const bPorte=bouton('✊ Cogner et entrer'),bManger=bouton('🍽️ Manger'),bChien=bouton('🐕 Amener le chien'),bFlatte=bouton('🤍 Flatter');bFlatte.id='bflatte';bFlatte.onclick=()=>CAL.actif?CAL.finir():CAL.commencer();bChien.id='bchien';bPorte.id='bporte';bChien.id='bchien';bManger.id='bmanger';

/* ---------- le chien ---------- */
let ami=null,piste=[],avec=null; /* null : il suit s’il est là ; true : il vient partout ; false : il reste à la maison */
try{const a=localStorage.getItem('chezmoi_chien');if(a)avec=a==='1'}catch(e){}
let suit=avec!==false;
let resteHaut=false;const estVraiChien=g=>!!g.userData.int?.userData.chien;
/* ton animal de compagnie : celui que t’as choisi te suit */
const ANIMAUX=[['chien','🐕','Chien'],['chat','🐈','Chat'],['poule','🐔','Poule'],['poule2','🐓','Coq'],['canard','🦆','Canard'],['oie','🪿','Oie'],['beagle','🐶','Beagle'],['chevre','🐐','Chèvre'],['mouton','🐑','Mouton'],['cochon','🐖','Cochon'],['cheval','🐎','Cheval'],['vache','🐄','Vache'],['lapin','🐇','Lapin'],['renard','🦊','Renard'],['raton','🦝','Raton'],['lievre','🐾','Lièvre']];
const GROS={cheval:1.7,vache:1.7,mouton:1.25,cochon:1.25,chevre:1.25},gros=()=>GROS[sorte]||1;let sorte='chien';try{const a=localStorage.getItem('chezmoi_ami');if(ANIMAUX.some(x=>x[0]===a))sorte=a}catch(e){}
const AMI=()=>ANIMAUX.find(a=>a[0]===sorte),cleAmi=m=>sorte==='chat'?(m==='dehors'?'chat':'chati')+(robe?'_'+robe:''):m==='dehors'?sorte:sorte==='chien'?'chieni':sorte;let robe='';try{robe=(localStorage.getItem('chezmoi_robe')||'').replace(/[^a-z]/g,'')}catch(e){}if(!k.robes?.[robe])robe='';
const estChien=g=>sorte==='chien'?estVraiChien(g):g.userData.cle===sorte||sorte==='chat'&&/^chati?(_|$)/.test(g.userData.cle)&&(!robe||g.userData.cle.endsWith('_'+robe));
const etatDe=g=>{const u=g?.userData.int?.userData;return u?u.chien||u.poule||u.chat||(u.ami_||(u.ami_={vit:0})):null};
const plusProche=(m,p)=>items[m].filter(estChien).sort((a,b)=>a.position.distanceTo(p)-b.position.distanceTo(p))[0]||null;
const lacher=()=>{const e=etatDe(ami);if(e)e.vit=0;ami=null;piste=[]};
const choixAmi=document.createElement('div');choixAmi.id='choixami';choixAmi.hidden=true;{const c=document.createElement('style');c.textContent='#choixami[hidden]{display:none!important}#choixami{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9;background:#0f1726f7;border:1px solid #ffffff30;border-radius:14px;padding:11px;color:#eef3ff;font-size:14px;width:min(420px,calc(100vw - 20px));box-sizing:border-box;text-align:center}#choixami .g{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:8px 0}#choixami button{font-size:13px;padding:9px 4px}#choixami button.on{outline:2px solid #ffb43b}';document.head.append(c)}document.body.append(choixAmi);
function ouvrirAmi(){choixAmi.textContent='';const t=document.createElement('b');t.textContent='Qui vient avec toi ?';const g=document.createElement('div');g.className='g';for(const[c,e,n]of ANIMAUX){const b=document.createElement('button');b.textContent=e+' '+n;b.dataset.c=c;b.className=avec===true&&c===sorte?'on':'';b.onclick=()=>{choixAmi.hidden=true;if(avec!==true||c!==sorte)prendreAmi(c)};g.append(b)}if(k.robes){const l=document.createElement('div');l.textContent='🐈 Le pelage du chat :';l.style.cssText='font-size:12.5px;opacity:.85;margin-top:4px';const p=document.createElement('div');p.className='g';p.style.gridTemplateColumns='repeat(5,1fr)';for(const[c,R]of Object.entries(k.robes)){const b=document.createElement('button');b.dataset.robe=c;b.title=R.nom;b.textContent=R.nom;b.style.cssText='font-size:11px;padding:6px 2px;line-height:1.15;border-bottom:4px solid #'+R.c[0].getHexString();if(sorte==='chat'&&c===(robe||'gris'))b.className='on';b.onclick=()=>{choixAmi.hidden=true;prendreChat(c)};p.append(b)}g.after?.(l);choixAmi.pelages=[l,p]}const x=document.createElement('button');x.textContent='🏠 Tout seul';x.dataset.c='';x.onclick=()=>{choixAmi.hidden=true;if(avec===true)basculer();else{libere();suit=false;lacher()}};const f=document.createElement('button');f.textContent='Fermer';f.onclick=()=>choixAmi.hidden=true;choixAmi.append(t,g,...(choixAmi.pelages||[]),x,' ',f);choixAmi.hidden=false}
/* le même chat change de poil : l’ancien laisse sa place */
function prendreChat(r){libere();const m=k.mode();if(sorte==='chat'&&ami&&items[m].includes(ami)&&avec===true){robe=r;try{localStorage.setItem('chezmoi_robe',r)}catch(e){}const n=k.changerPelage(ami,r);if(n){ami=n;piste=[]}return}if(sorte==='chat'){lacher();avec=false;suit=false}robe=r;try{localStorage.setItem('chezmoi_robe',r)}catch(e){}if(sorte==='chat'){basculer()}else prendreAmi('chat')}
/* change d’animal : l’autre retourne à la maison s’il était parti avec toi */
function prendreAmi(c){libere();const m=k.mode(),av=ami&&items[m].includes(ami)?ami:null;if(c!==sorte){lacher();if(av&&avec===true){if(av.userData.invite){scenes[m].remove(av);items[m].splice(items[m].indexOf(av),1);sauver()}else deplacer(av,'dedans',-1.6,.4)}sorte=c;try{localStorage.setItem('chezmoi_ami',c)}catch(e){}}avec=false;basculer()}
bChien.onclick=()=>choixAmi.hidden?ouvrirAmi():(choixAmi.hidden=true);
/* ☰ Plus → Mon animal : de n’importe où, même assis dans ton char. « partout » garde la fenêtre ouverte quand le p’tit bouton est caché */
let partout=false;function mesAnimaux(){if(etape||dodo||repas){dire('🐾 Finis ce que t’es en train de faire, pis tu changeras d’animal.',3200);return}partout=true;ouvrirAmi()}
/* il était dans le char : il redevient de sa grosseur, pis visible, avant qu’un autre prenne sa place */
const libere=()=>{if(!abord&&!cache_)return;const e=etatDe(ami);if(e)e.abord=false;if(ami){ami.visible=true;ami.scale.setScalar(1)}abord=null;cache_=false};
function basculer(){libere();avec=avec!==true;suit=avec;try{localStorage.setItem('chezmoi_chien',avec?'1':'0')}catch(e){}
 if(avec){if(!k.marche())marcher();amener();dire(AMI()[1]+' '+AMI()[2]+' : y te suit partout')}
 else{const g=ami||plusProche(k.mode(),persos[k.mode()].g.position);lacher();if(g){deplacer(g,'dedans',-1.6,.4)}dire(AMI()[1]+' '+AMI()[2]+' : y reste à la maison')}}
function deplacer(g,vers,x,z){for(const m in items){const i=items[m].indexOf(g);if(i>=0){scenes[m].remove(g);items[m].splice(i,1)}}scenes[vers].add(g);items[vers].push(g);g.position.set(x,0,z);sauver()}
/* le chien à côté de toi, peu importe où t’es rendu */
function amener(){const m=k.mode(),P=persos[m],p=P.g.position,x=p.x+Math.cos(P.cap)*.6,z=p.z-Math.sin(P.cap)*.6;
 let g=items[m].find(estChien);
 if(!g){g=items[m==='dehors'?'dedans':'dehors'].find(estChien);if(g)deplacer(g,m,x,z);else{g=creer(cleAmi(m),x,z,m);if(g){g.userData.invite=true;sauver()}}ami=g;piste=[]}
 else if(Math.hypot(g.position.x-p.x,g.position.z-p.z)>14){g.position.x=x;g.position.z=z;ami=g;piste=[]}}
function suivre(m,p,dt){if(CAL.qui&&CAL.qui===ami)return;if(!ami||!items[m].includes(ami)){ami=plusProche(m,p);piste=[];if(!ami)return}
 const c=etatDe(ami),d=ami.position,dernier=piste[piste.length-1];
 if(!dernier||Math.hypot(p.x-dernier[0],p.z-dernier[1])>.2){piste.push([p.x,p.z]);if(piste.length>80)piste.shift()}
 const loin=Math.hypot(p.x-d.x,p.z-d.z);let v=0;
 /* rendu proche, il marche à côté de toi : jamais entre toi pis la caméra */
 const G=gros();if(loin<2.6*G){piste.length=Math.min(piste.length,1);const cp=persos[m].cap,r=(m==='dehors'?1.0:.75)*G,x=p.x+Math.cos(cp)*r+Math.sin(cp)*.25,z=p.z-Math.sin(cp)*r+Math.cos(cp)*.25,dx=x-d.x,dz=z-d.z,l=Math.hypot(dx,dz);if(l>.28){v=Math.min(5,.7+l*2.6);const av=Math.min(l,v*dt);d.x+=dx/l*av;d.z+=dz/l*av;let e=Math.atan2(dx,dz)-ami.rotation.y;if(l<.6)e=cp-ami.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));ami.rotation.y+=e*Math.min(1,dt*8)}}
 else if(loin>1.15*G){while(piste.length>1&&Math.hypot(piste[0][0]-d.x,piste[0][1]-d.z)<.3)piste.shift();
  /* il passe par où tu es passé, pour ne pas traverser les murs */
  const [x,z]=piste.length>3?piste[0]:[p.x,p.z],dx=x-d.x,dz=z-d.z,l=Math.hypot(dx,dz);
  if(l>.01){v=Math.min(5,.8+(loin-1.15)*2.6);const av=Math.min(l,v*dt);d.x+=dx/l*av;d.z+=dz/l*av;const cible=Math.atan2(dx,dz);let e=cible-ami.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));ami.rotation.y+=e*Math.min(1,dt*9)}}
 c.vit=v}

/* ---------- il embarque avec toi : dans la boîte du pick-up, sinon sur le banc d’en arrière, ou sur le porte-bagages du 4 roues ---------- */
let abord=null,dit=false,dit2_=false,tPerdu=0,pret_=false;const Pa=new THREE.Vector3(),Qa=new THREE.Quaternion(),Qb=new THREE.Quaternion(),HAUT_=new THREE.Vector3(0,1,0);
function place(g){const cle=g.userData.cle,b=boiteDe(cle);if(b&&enorme(sorte))return null;if(b)return[-.12,b[2],b[0]-.62*Math.max(1,gros()*.8),.35];if(gros()>1)return null;/* en piste : juste un vrai animal de maison */if(k.surPiste?.()&&!['chien','chat','beagle','lapin'].includes(sorte))return null;const s=siegeDe(cle);if(s)return/^cote/.test(cle)?null:[0,s[0]+.03,s[1]-.60,0];/* dans un char : assez bas pour que ses oreilles passent pas dans le toit */const B=new THREE.Box3().setFromObject(g.userData.int||g),h=B.max.y-B.min.y,A=new THREE.Box3().setFromObject(ami.userData.int||ami),a=Math.max({chien:.92,beagle:.66,chat:.42,lapin:.34}[sorte]||0,Math.min(1.1,A.max.y-A.min.y));/* la vraie grandeur, les oreilles comprises */
 /* un chat, un lapin : sur le banc du passager, à côté de toi (si y’a personne dessus) */if(a<.52&&!(k.monde?.()[0]>0)){let H=null;(g.userData.int||g).traverse(q=>{if(!H&&q.userData.habitacle)H=q.userData.habitacle});const S=H?.assise?.();if(S){const i=g.userData.int||g;S.D.updateWorldMatrix(true,false);i.updateWorldMatrix(true,false);const p=new THREE.Vector3(-S.oeil.x,.47,-.26).applyMatrix4(S.D.matrixWorld);i.worldToLocal(p);return[p.x,p.y,p.z,.30]}}
 /* jamais plus gros que la place qu’il y a */const lib=h*.84-.12;return h>1?[-.30,Math.max(.12,Math.min(.46,h*.84-a)),-.72,.25,Math.min(1,lib/a)]:null}
function monter(){const g=k.char?.();if(!g||!ami||!items.dehors.includes(ami)||Math.hypot(ami.position.x-g.position.x,ami.position.z-g.position.z)>24)return null;const l=place(g);if(!l){const t=gros()>1?tropGros(sorte,boiteDe(g.userData.cle)?'truck':siegeDe(g.userData.cle)?'quad':'char'):k.surPiste?.()?COURSE:null;if(t){dit2_=true;dire(AMI()[1]+' '+t,6200)}return null}if(!dit){dit=true;dire(AMI()[1]+' '+AMI()[2]+(boiteDe(g.userData.cle)?' saute dans la boîte !':' embarque avec toi !'),2600)}return{g,l}}
/* pas de place, ou passager dans le char d’un autre : l’animal se fait oublier le temps de la ride. Une personne, c’est une place ; un animal, ça compte pas */let cache_=false;const plein_=()=>{const g=k.char?.(),[n,p]=k.monde?.()||[0,4];return!!g&&!boiteDe(g.userData.cle)&&n>0&&n>=p-1};
function rouler(){const{g,l}=abord,i=g.userData.int||g,c=etatDe(ami);if(c){c.vit=0;c.abord=true}i.updateWorldMatrix(true,false);Pa.set(l[0],l[1],l[2]).applyMatrix4(i.matrixWorld);ami.position.copy(Pa);i.getWorldQuaternion(Qa);ami.quaternion.copy(Qa.multiply(Qb.setFromAxisAngle(HAUT_,l[3])));if(l[4]&&l[4]<1)ami.scale.setScalar(l[4]);ami.visible=!pret_}
function descendre(p,cap){const abord_=abord?.l[4];abord=null;if(!ami)return;{const c=etatDe(ami);if(c)c.abord=false}if(abord_&&abord_<1)ami.scale.setScalar(1);ami.rotation.set(0,cap,0);ami.position.set(p.x+Math.cos(cap)*.95,0,p.z-Math.sin(cap)*.95);piste=[]}

/* ---------- la porte de la maison ---------- */
const DEVANT=[-2.2,-4.55];let etape=null,temps=0;
function cogner(){etape='cogne';temps=0;toc()}
let but=null; /* sa maison sur la rue ; null = la cour */
/* par où on entre : la porte de ton plan, sinon celle de la maison de base */const ENTREE=()=>k.entree?.()||[-.3,2.6,Math.PI];
function sortir(){etape='sort';temps=0;grince();but=k.chez();if(but)k.chargerRue().catch(()=>{but=null})}
function rentrer(){etape='rentre';temps=0;grince()}
function dedans(){changer('dedans',...ENTREE());k.finRue();dire('Bienvenue chez vous !')}
/* près de sa porte, sur la rue */
const aSaPorte=p=>{const c=k.chez();return c&&Math.hypot(p.x-c.porte[0],p.z-c.porte[1])<2.2}
bPorte.onclick=()=>{if(etape)return;if(k.mode()!=='dehors')sortir();else if(k.surRue(persos.dehors.g.position.x))rentrer();else cogner()};
function changer(vers,x,z,cap){const de=k.mode(),chien=suit&&ami&&items[de].includes(ami)?ami:null;
 aller(vers);const P=persos[vers];P.g.position.set(x,0,z);P.cap=cap;P.g.rotation.y=cap;if(!k.marche())marcher();
 /* le chien entre et sort avec toi */
 if(chien){scenes[de].remove(chien);items[de].splice(items[de].indexOf(chien),1);scenes[vers].add(chien);items[vers].push(chien);chien.position.set(x+(k.surRue(x)?-.65:.55),0,z-(k.surRue(x)?0:Math.cos(cap)*.55));chien.rotation.y=cap;ami=chien;piste=[];sauver()}}
function porteMaj(dt){if(!etape){if(porte&&porte.rotation.y<0)porte.rotation.y=Math.min(0,porte.rotation.y+dt*3);return}
 temps+=dt;
 if(etape==='cogne'&&temps>1){etape='ouvre';temps=0;grince()}
 else if(etape==='ouvre'){if(porte)porte.rotation.y=-Math.min(1,temps/.9)*1.7;if(temps>1.5){etape=null;changer('dedans',...ENTREE());fermePorte();dire('Bienvenue chez vous !')}}
 else if(etape==='rentre'&&temps>.8){etape=null;dedans();fermePorte()}
 else if(etape==='sort'&&temps>.8&&but){if(!k.ruePrete()){if(temps<1)dire('Je charge ta rue…',8000);return}
   etape=null;changer('dehors',but.x,but.z,but.cap);k.debutRue(but.yaw);dire('Te v’là devant chez vous');setTimeout(fermePorte,420)}
 else if(etape==='sort'&&temps>.8){etape=null;changer('dehors',DEVANT[0],DEVANT[1]+1.6,0); /* un peu plus loin du mur, pour que la caméra te voie */if(porte)porte.rotation.y=-1.2;setTimeout(fermePorte,420)}}

/* ---------- flatter (calins.js) ---------- */
const CAL=calins({items,persos,scenes,mode:()=>k.mode(),marche:()=>k.marche(),dep,libre:k.libreP,dire:(...a)=>dire(...a),etat:g=>etatDe(g),sons:()=>muet||!audio()?null:{ac,sortie,note,souffle},zoom:k.zoomP,vue:(p,L)=>k.vueLibre?.(p,L),pret:()=>!repas&&!etape&&!dodo&&!k.char?.()});
/* ---------- les poules se promènent, pis te suivent un bout ---------- */
function poules(dt,m,p,marche){let n=0;for(const g of items[m]){const st=g.userData.int?.userData.poule;if(!st||g===ami||g===CAL.qui)continue;n++;
  const pos=g.position;if(!st.maison||Math.hypot(pos.x-st.x,pos.z-st.z)>.02){st.maison=[pos.x,pos.z];st.but=null;st.attente=1+Math.random()*3}
  st.vit=0;st.suit??=!['renard','raton'].includes(g.userData.cle);if(g===k.choisi()){st.x=pos.x;st.z=pos.z;continue}
  let but=null,v=st.pas||.35;const loin=Math.hypot(p.x-pos.x,p.z-pos.z);
  if(marche&&st.suit&&loin<3.2){if(loin>.9+n%3*.3){but=[p.x,p.z];v=1.1}st.maison=[pos.x,pos.z]}
  else if(st.but)but=st.but;else if((st.attente-=dt)<0){const a=Math.random()*6.28,r=.3+Math.random()*(st.rayon||.8);st.but=[st.maison[0]+Math.cos(a)*r,st.maison[1]+Math.sin(a)*r]}
  if(but){const dx=but[0]-pos.x,dz=but[1]-pos.z,l=Math.hypot(dx,dz),av=Math.min(l,v*dt),x=pos.x+dx/(l||1)*av,z=pos.z+dz/(l||1)*av,mur=m==='dehors'&&Math.abs(x+2.2)<2.5&&Math.abs(z+6.2)<1.5;
   if(l<.08||mur){st.but=null;st.attente=2+Math.random()*5}else{pos.x=x;pos.z=z;const cible=Math.atan2(dx,dz),e=Math.atan2(Math.sin(cible-g.rotation.y),Math.cos(cible-g.rotation.y));g.rotation.y+=e*Math.min(1,dt*8);st.vit=v}}
  st.x=pos.x;st.z=pos.z}}

/* le meilleur chemin autour des meubles ; en dernier recours, tout droit */
const route=(p,b)=>{const c=dep.chercher([p.x,p.z],[b.x,b.z]);return c&&c.length?c.map(([x,z])=>V(x,0,z)):[b.clone()]};
/* ---------- aller se coucher ---------- */
let dodo=null;const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const couverte=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.78,8,20),new THREE.MeshStandardMaterial({color:'#2f4a78',roughness:.95}));couverte.rotation.x=Math.PI/2;couverte.castShadow=couverte.receiveShadow=true;
const voile=document.createElement('div');voile.id='voile';voile.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:200px;display:none;flex-direction:column;align-items:center;gap:6px;z-index:10;background:#0b1220ee;border:1px solid #ffffff2e;border-radius:16px;padding:12px 18px;text-align:center;white-space:nowrap';
voile.innerHTML='<div style="font-size:30px">💤</div><div>Partie sauvegardée. À demain !</div><button>☀️ Me réveiller</button>';document.body.append(voile);
const nuit=o=>{const c=document.querySelector('canvas');if(c){c.style.transition='filter 1.4s';c.style.filter=o?'brightness(.42) saturate(.7)':''}};
const bLit=document.createElement('button');bLit.id='bdodo';bLit.textContent='🌙 Me coucher';$('haut').insertBefore(bLit,$('compte'));
/* un beau meuble (meubles.js) se prend comme celui de base : sa « sorte » */const sorteM=g=>g.userData.comme||g.userData.cle,hl=l=>(l.userData.hl||0)*l.scale.y;let litV=null;const trouverLit=()=>litV&&items.dedans.includes(litV)?litV:items.dedans.find(g=>sorteM(g)==='lit');
function chemin(de,lit){const c=Math.cos(lit.rotation.y),s=Math.sin(lit.rotation.y),bord=V(lit.position.x-c*1.15,0,lit.position.z+s*1.15),pts=[];if(k.entree?.())return route(de,bord);
 /* passer par la porte si elle sépare de la chambre */
 for(const w of items.dedans){if(w.userData.cle!=='porte')continue;const n=V(Math.sin(w.rotation.y),0,Math.cos(w.rotation.y)),a=n.dot(de.clone().sub(w.position)),b=n.dot(bord.clone().sub(w.position));
  if(a*b<0){pts.push(w.position.clone().addScaledVector(n,Math.sign(a)*.7),w.position.clone().addScaledVector(n,Math.sign(b)*.6));break}}
 pts.push(bord);return pts}
function coucher(){if(dodo)return;if(repas)lever();if(!trouverLit()){dire('Il te faut un lit : « Chambre »');return}
 if(k.marche())marcher();lacher();k.fermerTel();k.choisir(null);
 dodo={etape:'va',t:0,chien:sorte==='chien'?plusProche(k.mode(),persos[k.mode()].g.position):null};
 if(k.mode()==='dehors')dodo.pts=[V(DEVANT[0],0,DEVANT[1]+.5),V(DEVANT[0],0,DEVANT[1])];
 else{const l=trouverLit(),c=Math.cos(l.rotation.y),s=Math.sin(l.rotation.y);dodo.pts=route(persos.dedans.g.position,V(l.position.x-c*1.15,0,l.position.z+s*1.15))}}
bLit.onclick=()=>{litV=null;coucher()};
function reveiller(){if(!dodo)return;const couche=dodo.etape==='couche'||dodo.etape==='dort',P=persos.dedans,lit=trouverLit();scenes.dedans.remove(couverte);P.g.rotation.x=0;nuit(false);voile.style.display='none';
 if(!couche){dodo=null;return}
 if(lit){const c=Math.cos(lit.rotation.y),s=Math.sin(lit.rotation.y);P.g.position.set(lit.position.x-c*1.15,0,lit.position.z+s*1.15)}else P.g.position.y=0;
 if(dodo.chien?.userData.int.userData.chien)dodo.chien.userData.int.userData.chien.dort=false;dodo=null;dire('Bon matin !');k.matin?.()}
voile.querySelector('button').onclick=reveiller;
/* toucher à un bouton d’en haut réveille (sauf la radio) */
$('haut').addEventListener('click',e=>{const b=e.target.closest('button');if(dodo&&b&&b!==bLit&&!['bradio','bplus'].includes(b.id))reveiller()},true);
function regarder(dt,p,e,d){const v=vue[k.mode()];v.c.lerp(V(p.x,.8,p.z),Math.min(1,dt*3));v.e+=(e-v.e)*Math.min(1,dt*2);v.d+=(d-v.d)*Math.min(1,dt*2)}
/* avance le bonhomme (et le chien derrière) ; vrai tant qu’il marche */
function scenario(dt){if(!dodo)return false;const m=k.mode(),P=persos[m],p=P.g.position,D=dodo;D.t+=dt;
 const chien=D.chien&&items[m].includes(D.chien)?D.chien:null,etat=chien?.userData.int.userData.chien;
 if(etat&&D.etape==='va'){const dx=p.x-chien.position.x,dz=p.z-chien.position.z,l=Math.hypot(dx,dz);if(l>1.1){const av=Math.min(l,2.2*dt);chien.position.x+=dx/l*av;chien.position.z+=dz/l*av;chien.rotation.y=Math.atan2(dx,dz);etat.vit=2}else etat.vit=0}
 let marche_=false;
 if(D.etape==='va'){regarder(dt,p,.55,m==='dehors'?8:7);const but=D.pts[0],dx=but.x-p.x,dz=but.z-p.z,l=Math.hypot(dx,dz);
  if(l<.08){D.pts.shift();if(!D.pts.length){if(m==='dehors'){D.etape='porte';D.t=0;P.cap=Math.PI;grince()}else{D.etape='couche';D.t=0;D.depart=p.clone();if(etat)etat.vit=0}}}
  else{const av=Math.min(l,1.9*dt);p.x+=dx/l*av;p.z+=dz/l*av;const cible=Math.atan2(dx,dz);P.cap+=Math.atan2(Math.sin(cible-P.cap),Math.cos(cible-P.cap))*Math.min(1,dt*9);marche_=true}
  if(D.t>25){D.pts=[D.pts[D.pts.length-1]||p.clone()];p.copy(D.pts[0]);D.t=0}}
 else if(D.etape==='porte'){if(porte)porte.rotation.y=-Math.min(1,D.t/.9)*1.7;
  if(D.t>1.4){aller('dedans');const Q_=persos.dedans;const E_=ENTREE();Q_.g.position.set(E_[0],0,E_[1]);Q_.cap=E_[2];clac();
   if(chien){scenes.dehors.remove(chien);items.dehors.splice(items.dehors.indexOf(chien),1);scenes.dedans.add(chien);items.dedans.push(chien);chien.position.set(E_[0]+.4,0,E_[1]+.3)}
   const v=vue.dedans;v.c.set(E_[0],.8,E_[1]-.6);D.etape='va';D.t=0;D.pts=chemin(Q_.g.position.clone(),trouverLit())}}
 else if(D.etape==='couche'){const lit=trouverLit();if(!lit){dodo=null;return false}const u=Math.min(1,D.t/1.5),f=u*u*(3-2*u),ry=lit.rotation.y,but=V(lit.position.x+Math.sin(ry)*.82,.7+hl(lit),lit.position.z+Math.cos(ry)*.82);
  regarder(dt,lit.position,.95,4.6);p.lerpVectors(D.depart,but,f);p.y+=Math.sin(Math.PI*u)*.25;P.g.rotation.order='YXZ';P.g.rotation.x=-Math.PI/2*f;P.cap+=Math.atan2(Math.sin(ry-P.cap),Math.cos(ry-P.cap))*Math.min(1,dt*6);
  if(u>=1){P.cap=ry;D.etape='dort';couverte.position.set(lit.position.x+Math.sin(ry)*.3,.72+hl(lit),lit.position.z+Math.cos(ry)*.3);couverte.rotation.set(Math.PI/2,0,-ry);couverte.scale.set(1.55,1,.62);scenes.dedans.add(couverte);
   if(etat){const c=Math.cos(ry),s=Math.sin(ry);chien.position.set(lit.position.x-c*1.35+s*.5,0,lit.position.z+s*1.35+c*.5);chien.rotation.y=ry+Math.PI*.8;etat.vit=0;etat.dort=true}
   sauver();nuit(true);voile.style.display='flex'}}
 else if(D.etape==='dort')regarder(dt,p,.95,4.6);
 return marche_}

/* ---------- à chaque image ---------- */
let distance=0,px=0,pz=0;
/* ---------- manger : un bouton, pis le bonhomme s’arrange ---------- */
let repas=null,servie=null;/* l’assiette servie : la tienne, si t’as cuisiné */
const assiette=new THREE.Group();{const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5}),a=(g,c,x,y,z)=>{const o=new THREE.Mesh(g,m(c));o.position.set(x,y,z);o.castShadow=true;assiette.add(o)};
 a(new THREE.CylinderGeometry(.16,.13,.025,24),'#f4f4f4',0,0,0);a(new THREE.SphereGeometry(.055,14,10),'#c98a3d',-.04,.04,0);a(new THREE.SphereGeometry(.035,12,8),'#4f8a3a',.06,.03,.03);a(new THREE.SphereGeometry(.035,12,8),'#e8c766',.02,.03,-.06)}
const SIEGES=[['chaise',.46,.02],['divan',.46,.08],['divanv',.46,.08],['fauteuil',.46,.08],['chaiser',.46,.04],['chaised',.46,.04],['pouf',.4,0]];
/* où on s’assoit : la hauteur, l’avancé, de côté (un divan à deux coussins) */const place_=g=>{const a=g.userData.assis||(SIEGES.find(x=>x[0]===sorteM(g))||[]).slice(1);return{h:a[0]??.46,av:a[1]??.02,dx:a[2]||0}};
function siege(p){const d=o=>Math.hypot(o.position.x-p.x,o.position.z-p.z),tables=items.dedans.filter(g=>['table','ilot','basse'].includes(sorteM(g)));
 const chaises=items.dedans.filter(g=>sorteM(g)==='chaise');
 for(const c of chaises.sort((a,b)=>d(a)-d(b))){const t=tables.find(t=>Math.hypot(t.position.x-c.position.x,t.position.z-c.position.z)<1.5);if(t)return{g:c,table:t,...place_(c)}}
 for(const [cle] of SIEGES){const g=items.dedans.filter(o=>sorteM(o)===cle).sort((a,b)=>d(a)-d(b))[0];if(g)return{g,...place_(g)}}
 return null}
/* le dessus de la table, juste là où va l’assiette */const rayT=new THREE.Raycaster();function dessusDe(t,x,z){let h=9;for(const[a,b]of[[0,0],[.11,0],[-.11,0],[0,.11],[0,-.11]]){rayT.set(V(x+a,2.2,z+b),V(0,-1,0));const q=rayT.intersectObject(t,true)[0];if(q&&q.point.y>.2)h=Math.min(h,q.point.y)}return(h<9?h:.787*t.scale.y)+.013}
function manger(){if(repas)return lever();asseoir(null,true)}
/* s’asseoir sur un meuble précis (ou le meilleur), pis manger ou juste relaxer */
/* sp : une place spéciale (la toilette, le bain) : {h, av, duree, mi(), fini()} */function asseoir(cible,manger_,sp){if(k.mode()!=='dedans'||dodo||repas)return;if(!k.marche())marcher();k.fermerTel();k.choisir(null);
 const P=persos.dedans,p=P.g.position,s=sp?{g:cible,h:sp.h,av:sp.av}:cible?(()=>{const def=SIEGES.find(x=>x[0]===sorteM(cible)),t=items.dedans.find(t=>['table','ilot','basse'].includes(sorteM(t))&&Math.hypot(t.position.x-cible.position.x,t.position.z-cible.position.z)<1.5);return def&&{g:cible,...place_(cible),table:sorteM(cible)==='chaise'?t:undefined}})():siege(p);if(!s){dire('Il te faut une chaise ou un divan');return}
 const g=s.g,ry=s.table?Math.atan2(s.table.position.x-g.position.x,s.table.position.z-g.position.z):g.rotation.y,av=V(Math.sin(ry),0,Math.cos(ry)),ech=g.scale.x;
 const cx=(s.dx||0)*ech,assis=V(g.position.x+av.x*s.av*ech+Math.cos(g.rotation.y)*cx,0,g.position.z+av.z*s.av*ech-Math.sin(g.rotation.y)*cx),devant=assis.clone().addScaledVector(av,.55*ech);
 /* à côté d’une table, on arrive par le côté de la chaise */
 if(s.table)devant.set(assis.x+av.z*.6,0,assis.z-av.x*.6);if(sp)/* on est déjà rendu devant */devant.copy(p);
 repas={sp,etape:'va',t:0,mange:manger_,pts:sp?[devant]:route(p,devant),ry,assis,sy:s.h*ech-.9,table:s.table,devant,d0:null}}
function lever(){const P=persos.dedans;if(repas?.devant&&repas.etape!=='va')P.g.position.set(repas.devant.x,0,repas.devant.z);P.assis=null;servie?.removeFromParent();const f=repas?.sp?.fini;repas=null;f?.()}
bManger.onclick=manger;
function scenarioRepas(dt){const P=persos.dedans,p=P.g.position,R=repas;if(k.mode()!=='dedans'||!k.marche()){lever();return false}R.t+=dt;const tourne=c=>P.cap+=Math.atan2(Math.sin(c-P.cap),Math.cos(c-P.cap))*Math.min(1,dt*9);
 if(R.etape==='va'){const but=R.pts[0],dx=but.x-p.x,dz=but.z-p.z,l=Math.hypot(dx,dz);
  if(l<.08||R.t>12){R.pts.shift();R.t=0;if(!R.pts.length){R.etape='assoit';R.d0=p.clone()}return false}
  const av=Math.min(l,1.9*dt);p.x+=dx/l*av;p.z+=dz/l*av;tourne(Math.atan2(dx,dz));return true}
 tourne(R.ry);
 /* la caméra fait le tour en douceur pour qu’on le voie manger ou relaxer */
 {const c=R.cv??(R.cv=k.vueLibre?.(R.assis,[R.ry+2.35,R.ry-2.35,R.ry+1.5,R.ry-1.5,R.ry+3.1])??R.ry+2.35),v=P.yaw??P.cap;P.yaw=v+Math.atan2(Math.sin(c-v),Math.cos(c-v))*Math.min(1,dt*2.2)}
 if(R.etape==='assoit'){const u=Math.min(1,R.t/.8),f=u*u*(3-2*u);p.lerpVectors(R.d0,R.assis,f);p.y=R.sy*f;P.assis={k:f,mange:false};
  if(u>=1){R.etape=R.mange?'mange':'assis';R.t=0;if(!R.mange)return false;const av=V(Math.sin(R.ry),0,Math.cos(R.ry));
   servie=k.assiette?.()||assiette;if(R.table){const x=R.assis.x+av.x*.48,z=R.assis.z+av.z*.48;servie.position.set(x,dessusDe(R.table,x,z),z)}else servie.position.set(R.assis.x+av.x*.32,.66,R.assis.z+av.z*.32);scenes.dedans.add(servie)}}
 else if(R.etape==='assis'&&R.sp){P.assis={k:1,mange:false};if(!R.mi&&R.t>.7){R.mi=1;R.sp.mi?.()}if(R.t>R.sp.duree)lever()}
 else if(R.etape==='mange'){P.assis={k:1,mange:true};/* à deux, on prend son temps */if(R.t>(k.aTable?.()?24:9)){R.etape='fini';R.t=0;servie?.removeFromParent();P.assis={k:1,mange:false};dire(k.miam?.()||'Miam ! Ça fait du bien.')}}
 else if(R.etape==='fini'&&R.t>1.2){lever()}
 return false}
/* on a touché un objet en se promenant */
function toucher(g){const cle=g.userData.cle,m=k.mode();if(k.marche()&&etatDe(g)&&(g.userData.int?.userData.chien||g.userData.int?.userData.poule)&&CAL.commencer(g))return true;
 if(m==='dedans'){const sm=sorteM(g);if(sm==='lit'){litV=g;coucher();return true}if(['table','ilot','basse'].includes(sm)){asseoir(null,true);return true}
  if(SIEGES.some(x=>x[0]===sm)){const a_table=sm==='chaise'&&items.dedans.some(t=>['table','ilot','basse'].includes(sorteM(t))&&Math.hypot(t.position.x-g.position.x,t.position.z-g.position.z)<1.5);asseoir(g,a_table);return true}}
 if(estChien(g)){dep.aller(g.position.x,g.position.z,()=>dire(sorte==='chien'?'Bon chien ! 🐶':AMI()[1]+' content de te voir !'));return true}
 return false}

return{aBord:()=>!!abord,/* il est parti tirer le truck (tirebete.js) : sa copie travaille, lui on le voit pas */preter(v){pret_=!!v;if(ami&&!cache_)ami.visible=!pret_},/* en kayak : trop gros pour embarquer, une phrase ; sinon rien */tropPour:m=>ami&&suit&&gros()>1&&items.dehors.includes(ami)&&ami.visible!==false?AMI()[1]+' '+tropGros(sorte,m):null,/* ce que les autres voient de mon animal : sa sorte, pis sa place dans le char si y’est à bord */animal:()=>{if(!ami||!suit||cache_||!ami.visible||k.mode()!=='dehors'||!items.dehors.includes(ami))return null;const p=persos.dehors.g.position;if(!abord&&Math.hypot(ami.position.x-p.x,ami.position.z-p.z)>14)return null;return{an:ami.userData.cle,...(abord?{al:[...abord.l,1].slice(0,5).map(v=>+(+v||0).toFixed(2))}:{})}},get sons(){return muet?null:sonsChar()},/* les deux pieds qui retombent */poser(){pas(k.mode()==='dehors')},/* le contexte sonore, pour ceux qui font leur propre bruit (drone, winch) */get ctx(){return muet||!ac?null:{ac,sortie}},toucher,barre,clac,/* les portes des commerces pis des granges */porte:(ouvre,vieille)=>vrai((v,o)=>v.porte(ouvre,o,{v:.85,vieille:vieille||0}))||clac(),grange:v=>vrai((q,o)=>q.grange(true,o,{v})),mesAnimaux,/* son nom, pour les essais (« animal » est déjà ce que les autres voient) */get animalChoisi(){return avec===true?sorte:null},rentrerVite(){if(!k.chez())return false;etape=null;dedans();return true},
 rentrerChezSoi(){const c=k.chez();if(c)dep.aller(c.porte[0],c.porte[1],rentrer)},cogner:()=>{if(k.mode()!=='dehors'||etape||dodo)return;if(!k.marche())marcher();dep.aller(DEVANT[0],DEVANT[1]+.25,()=>{persos.dehors.cap=Math.PI;cogner()})},lever:()=>{if(repas)lever();if(CAL.actif)CAL.finir()},get calins(){return CAL},asseoir:(g,sp)=>asseoir(g,false,sp),manger:()=>{if(!repas)manger()},/* ce que l’ami qui est chez nous voit : assis, à quelle hauteur, pis si je mange */assisDedans:()=>repas&&repas.etape!=='va'&&repas.etape!=='fini'?[+persos.dedans.g.position.y.toFixed(2),repas.etape==='mange'?1:0]:null,scenario:dt=>repas?scenarioRepas(dt):scenario(dt),occupe:()=>!!dodo||!!repas,maj(dt,bouge,marche){const m=k.mode(),p=persos[m].g.position;if(!dodo||dodo.etape!=='porte')porteMaj(dt);poules(dt,m,p,marche||!!dodo);
  const d=Math.hypot(p.x-px,p.z-pz);px=p.x;pz=p.z;
  const auto=k.enAuto();chars(dt);
  if((marche||dodo)&&!auto&&bouge&&d<1){distance+=d;const foulee=k.court()?1.05:.68;if(distance>foulee){distance=0;pas(m==='dehors')}}
  if(marche&&avec===true&&!etape&&!auto&&!dodo&&!repas&&!resteHaut)amener();
  const enHaut=marche&&suit&&gros()>1.5&&p.x>2000&&p.x<2900;if(enHaut!==resteHaut){resteHaut=enHaut;if(enHaut){if(ami)ami.visible=false;dire(AMI()[1]+' '+AMI()[2]+' : trop gros pour le party, y t’attend en haut',4500)}else if(ami){ami.visible=true;amener()}}
  const assis_=!!k.passager?.();if(!cache_&&auto&&!abord&&ami&&suit&&!enHaut&&m==='dehors'&&!etape&&!dodo)abord=monter();
  if(!cache_&&suit&&ami&&!enHaut&&m==='dehors'&&!etape&&!dodo&&(assis_||auto&&(!abord||plein_()))&&items.dehors.includes(ami)&&Math.hypot(ami.position.x-p.x,ami.position.z-p.z)<26){cache_=true;if(abord?.l[4])ami.scale.setScalar(1);abord=null;const c=etatDe(ami);if(c){c.vit=0;c.abord=true}ami.visible=false;if(!dit2_){dit2_=true;dire(AMI()[1]+' '+AMI()[2]+' : y revient à côté de toi en débarquant',2800)}}
  if(cache_){if((assis_||auto)&&ami&&items.dehors.includes(ami)){ami.position.set(p.x,0,p.z);ami.visible=false}else{cache_=false;if(ami){ami.visible=true;descendre(p,persos[m].cap)}}}
  if(abord){if(auto&&k.char?.()===abord.g&&items.dehors.includes(ami))rouler();else descendre(p,persos[m].cap)}
  /* un animal resté loin de la maison (jeu fermé en route) rentre tout seul */if((tPerdu-=dt)<0){tPerdu=6;if(!abord)for(const g of items.dehors)if(g!==ami&&estChien(g)&&(Math.abs(g.position.x)>40||Math.abs(g.position.z)>60)&&Math.hypot(g.position.x-p.x,g.position.z-p.z)>45)g.position.set(2.5,0,3)}
  if(abord||enHaut||cache_);else if(marche&&suit&&!etape&&!auto&&!repas)suivre(m,p,dt);else if((!marche||auto)&&ami)lacher();
  bLit.hidden=!!dodo;
  const rueIci=m==='dehors'&&k.surRue(p.x),pres=m==='dedans'||(rueIci?aSaPorte(p):Math.hypot(p.x-DEVANT[0],p.z-DEVANT[1])<1.9);/* au doigt, pendant qu’on aménage, rien cache le plancher */const place=!marche&&(document.body.classList.contains('touche')||innerWidth<821);bPorte.hidden=(m==='dehors'&&!marche)||place||!pres||!!etape||auto||!!dodo||!!repas||!!k.choisi();bPorte.textContent=rueIci?'🚪 Rentrer chez vous':m==='dehors'?'✊ Cogner et entrer':'🚪 Sortir';
  bManger.hidden=m!=='dedans'||!!etape||!!dodo||!!k.choisi();bManger.textContent=repas?'🧍 Me lever':'🍽️ Manger';bManger.hidden=bManger.hidden||m!=='dedans'||place&&!repas;
  CAL.maj(dt);{const f=!auto&&!dodo&&!repas&&!etape&&!place&&k.marche()&&!k.choisi()&&(CAL.actif||!!CAL.proche());bFlatte.hidden=!f;const t=CAL.actif?'✋ C’est assez':'🤍 Flatter';if(f&&bFlatte.textContent!==t)bFlatte.textContent=t}barre.hidden=!!k.choisi();bChien.hidden=auto||!!dodo||!!repas||place||(m==='dehors'&&!marche);bChien.textContent=avec===true?AMI()[1]+' Mon animal':'🐾 Amener un animal';if(bChien.hidden&&!partout)choixAmi.hidden=true;if(choixAmi.hidden)partout=false}};
}
