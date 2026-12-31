/* « Mon garage » : on choisit son véhicule, on le modifie, on le sort dans sa cour. Le look est gratuit pis gardé ; les pièces de performance s’achètent avec les points gagnés en jouant. */
import {moteurMort,reparerMoteur} from './boite.js?v=2612310705';
import * as THREE from 'three';
import {reglages,MAXI,NOMS_C,VEHICULES,SIMPLES,temper,traction,chenillable} from './autos.js?v=2612310705';
import {KIT,CHARS,REGLES,estUse} from './glisse.js?v=2612310705';
import {PNEUS} from './pneus.js?v=2612310705';
import {aSnorkel} from './trail.js?v=2612310705';
import {profil,fiche} from './dyna.js?v=2612310705';
import {courbes} from './dyno.js?v=2612310705';
import {aPiece,acheterPiece,estPatron,PIECES,solde,niveau,prix,acheter,quandCaChange,pieces} from './bourse.js?v=2612310705';

/* trois places dans la cour ; l’administrateur, lui, a pas de limite */
export const PLACES_MAX=3;const PLUS_=[[-1.2,9.3],[1.6,9.3],[3.9,9.3],[6.1,9.3],[8.2,9.3]],max=()=>estPatron()?99:PLACES_MAX;
const PLACES=[[3.9,5.3],[6.1,5.3],[8.2,5.3],[1.6,5.3],[-1.2,5.6]];
const VITRINE={x:-6.7,z:5.5,r:.95};
/* la porte du garage, pis le carré qu’on ne traverse pas */
const PORTE=[-7.4,3.6];
export const bloqueGarage=(x,z,m=0)=>x>-9.35-m&&x<-5.45+m&&z>-.75-m&&z<2.95+m;

const OPTIONS=[['sn','🤿 Snorkel',['Posé : passe dans l’eau creuse','Enlevé'],0],['gm','🛞 Sorte de pneus',PNEUS.map(q=>q.n+' : '+q.q.toLowerCase()),0],['rf','🛡️ Renforts',['D’origine','Cage et barres (+48 kg)','Blindé de derby (+165 kg)'],0],['c','🎨 Couleur',NOMS_C,1],['d','🏁 Bandes',['Aucune','Blanches','Noires','Rouges','Jaunes'],1],['r','🛞 Mags',['D’origine','Chrome','Noirs','Or','Rouges'],1],['v','🖼️ Vitres (celle d’en avant reste claire)',['Claires','Teintées','Très teintées','Noires','Miroir'],1],
 ['n','💡 Néons',['Aucun','Bleu','Mauve','Vert','Rouge','Orange'],0],['h','↕️ Hauteur',['Normale','Levé','Baissé'],1],['p','🚜 Gros pneus',['Non','Oui'],1],['ch','❄️ Chenilles',['Des roues','Des chenilles'],0],['b','🔦 Barre de lumières',['Non','Oui'],1],
 ['s','🎿 Sur le toit',['Rien','Skis','Planches à neige','Vélo sur son rack'],1],['a','🎄 Sapin sur le toit',['Non','Oui'],1],['o','🦌 Bois de renne',['Non','Oui'],1],['m','⚙️ Moteur',['D’origine','Sport','Gros moteur'],0],['x','🔊 Silencieux',['D’origine','Sport','Ça gronde'],0]];

function batir(scene){const g=new THREE.Group(),m=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}),boite=(a,b,c,mat,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const clin=m('#f1f0ec'),brun=m('#8c2f2a',{roughness:.6}),noir=m('#2b2d33'),neige=m('#f7faff',{roughness:.95}),W=3.7,D=3.5,H=2.35;
 boite(W,H,D,clin,0,H/2,0);for(let y=.22;y<H;y+=.22){boite(W+.02,.018,D+.02,m('#d9d8d3'),0,y,0)}
 /* la porte, en panneaux */
 boite(2.6,1.85,.06,brun,0,.93,D/2+.02);for(let y=.4;y<1.8;y+=.45)boite(2.6,.025,.02,m('#6c201c'),0,y,D/2+.06);for(const x of[-.9,-.3,.3,.9])boite(.34,.2,.02,m('#ffe7ae',{emissive:'#ffcf6e',emissiveIntensity:.9}),x,1.55,D/2+.07);boite(.3,.05,.05,noir,0,.55,D/2+.09);
 for(const x of[-1.36,1.36])boite(.1,1.95,.08,m('#ffffff'),x,.98,D/2+.03);boite(2.82,.1,.08,m('#ffffff'),0,1.92,D/2+.03);
 /* le toit à deux pentes, couvert de neige */
 const pente=.62,L=(W/2+.25)/Math.cos(pente);for(const s of[-1,1]){const t=boite(L,.08,D+.5,noir,s*(W/4+.11),H+Math.tan(pente)*(W/4+.02),0);t.rotation.z=-s*pente;const n=boite(L-.12,.11,D+.42,neige,s*(W/4+.11),t.position.y+.09,0);n.rotation.z=-s*pente}
 const f=new THREE.Shape();f.moveTo(-W/2,0);f.lineTo(W/2,0);f.lineTo(0,Math.tan(pente)*W/2);const pg=new THREE.ExtrudeGeometry(f,{depth:D,bevelEnabled:false});pg.translate(0,H,-D/2);const pignon=new THREE.Mesh(pg,clin);pignon.castShadow=true;g.add(pignon);
 const c=document.createElement('canvas');c.width=384;c.height=96;const x=c.getContext('2d');x.fillStyle='#23324a';x.fillRect(0,0,384,96);x.strokeStyle='#f4ead2';x.lineWidth=6;x.strokeRect(8,8,368,80);x.fillStyle='#f4ead2';x.font='bold 46px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('MON GARAGE',192,50);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const e=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.375),new THREE.MeshStandardMaterial({map:t,roughness:.7}));e.position.set(0,H+.36,D/2+.04);g.add(e);
 g.position.set(-7.4,0,1.1);scene.add(g);return g}

export function monGarage(k){
 const {$,scene,defs,items,creer,dire,sauver,vue,mode,aller,marche,marcher,choisir,choisi}=k;
 batir(scene);
 const st=document.createElement('style');st.textContent=`#garage{position:fixed;left:6px;right:6px;bottom:6px;margin:0 auto;max-width:560px;max-height:52vh;display:flex;flex-direction:column;gap:7px;z-index:6;background:#0f1726f2;border:1px solid #ffffff2b;border-radius:14px;padding:9px}
#garage[hidden]{display:none}#garage .tete{display:flex;justify-content:space-between;align-items:center;gap:8px}#garage .choix{display:flex;gap:6px;overflow-x:auto;padding-bottom:3px;flex:none}#garage .choix button{white-space:nowrap;font-size:13px;padding:7px 10px}
#garage .opts{display:grid;grid-template-columns:1fr 1fr;gap:6px;overflow-y:auto;min-height:0}#garage .opts button{text-align:left;font-size:13px;padding:6px 9px;line-height:1.25}#garage .opts small{display:block;opacity:.7}#garage button.on{background:#c2541b;border-color:#f08a4b}#gsortir{font-size:16px;padding:10px;flex:none}
body.garage #bas,body.garage #sel{display:none!important}
@media (min-aspect-ratio:11/10){#garage{left:auto;top:96px;width:350px;max-height:none}#garage .opts{flex:1;align-content:start}}`;document.head.append(st);
 const p=document.createElement('div');p.id='garage';p.hidden=true;p.innerHTML='<div class="tete"><b>🚗 Mon garage</b><span id="gcompte"></span><button id="gfermer">Fermer</button></div><div class="choix"></div><div class="opts"></div><button id="gsortir"></button>';document.body.append(p);
 const rangee=p.querySelector('.choix'),opts0=p.querySelector('.opts');let opts=opts0,filtre=null;
 const liste=()=>[...VEHICULES].filter(c=>defs[c]);
 const dehors=()=>items.dehors.filter(g=>VEHICULES.has(g.userData.cle));
 let ouvert=false,cle='camion',modele=null,avant=null;

 const habiller=int=>int.userData.habiller?.();
 let aussi=()=>[];const partout=()=>{if(modele)habiller(modele.userData.int);for(const i of aussi(cle))habiller(i);for(const g of dehors())if(g.userData.cle===cle)habiller(g.userData.int)};

 function vitrine(){if(modele){scene.remove(modele);modele=null}const g=new THREE.Group(),int=new THREE.Group();g.add(int);defs[cle].fab(int,[]);g.userData.int=int;g.position.set(VITRINE.x,0,VITRINE.z);g.rotation.y=VITRINE.r;scene.add(g);modele=g;habiller(int)}

 function peindreListe(){rangee.innerHTML='';for(const c of liste()){const b=document.createElement('button'),n=dehors().filter(g=>g.userData.cle===c).length;b.textContent=defs[c].emo+' '+defs[c].nom+(n?' ✓':'');b.className=c===cle?'on':'';b.onclick=()=>montrer(c);rangee.append(b)}
  $('gcompte').textContent=estPatron()?dehors().length+' dehors':dehors().length+' / '+PLACES_MAX+' dans la cour';const la=dehors().some(g=>g.userData.cle===cle);$('gsortir').textContent=la?'⬆️ Le rentrer au garage':'⬇️ Le sortir dans ma cour'}
 /* le kit du char de drift : une pièce s’achète une fois, après elle est à toi */
 function peindreKit(c){for(const [k_,nom,noms,cout,pour] of KIT){if(pour&&!pour.includes(cle))continue;const vals=noms||NOMS_C,b=document.createElement('button'),s=document.createElement('small'),v=c[k_]||0;b.append(nom,s);b.dataset.kit=k_;b.className=v?'on':'';const suiv=(v+1)%vals.length,du=cout&&suiv&&!aPiece(cle,k_,suiv)&&!(k_==='to'&&suiv===1);/* la toile vient avec le char */
   s.textContent=vals[v]+(du?' → '+vals[suiv]+' : '+cout+' points':'');
   b.onclick=()=>{if(du){if(solde()<cout){/* pas assez : on saute à la prochaine qu’on a déjà */let n=suiv;while(n&&!aPiece(cle,k_,n))n=(n+1)%vals.length;if(n===v||!v&&!n){dire('« '+vals[suiv]+' » coûte '+cout+' points. Il t’en manque '+(cout-solde())+'.');return}poserKit(k_,n);return}acheterPiece(cle,k_,suiv,cout);dire(vals[suiv]+' : c’est à toi')}poserKit(k_,suiv)};opts.append(b)}}
 function titre(x){const t=document.createElement('div');t.style.cssText='grid-column:1/-1;font-weight:700;margin-top:4px';t.textContent=x;opts.append(t)}
 function poserKit(k_,n){const r=reglages[cle]||(reglages[cle]={});if(n)r[k_]=n;else delete r[k_];partout();peindreOptions();sauver()}
 function peindreOptions(){peindreTout();if(filtre)for(const b of[...opts.children]){if(b.id==='gfiche')continue;const q=b.dataset?.opt||b.dataset?.kit||b.dataset?.regle||b.dataset?.piece||b.id||'';if(q&&!filtre(q)||!q&&filtre('d')&&!filtre('n'))b.remove()}}
 /* la fiche du char : ce qu’il fait pour vrai, comparé à l’origine, pis le changement de la dernière pièce */
 let avantF=null,avantC='',derF=null,derK='';function peindreFiche(){const T=temper(cle),kit=CHARS.some(x=>x[0]===cle),tr=traction(cle),F=profil(cle,T,reglages[cle]||{},pieces(cle),kit,tr),O=fiche(profil(cle,T,{},{},kit,tr)),f=courbes(cle,reglages[cle]||{},pieces(cle)).f,k_=JSON.stringify(f);/* le panneau se redessine souvent : on garde le « avant » de la dernière pièce posée */if(avantC!==cle){avantC=cle;avantF=derF=f;derK=k_}else if(k_!==derK){avantF=derF;derF=f;derK=k_}const P=avantF;
  const d=document.createElement('div');d.id='gfiche';const L=[['Puissance',f.hp,O.hp,P.hp,' ch',1300,1],['Couple',f.couple,O.couple,P.couple,' lb-pi',1300,1],['Poids',f.kg,O.kg,P.kg,' kg',null,-1],['0 à 100',f.t100,O.t100,P.t100,' s',null,-1],['80 à 120',f.rep,O.rep,P.rep,' s',null,-1],['Pointe',f.vmax,O.vmax,P.vmax,' km/h',330,1],['Tenue',f.g,O.g,P.g,' g',1.5,1]];
  const M=[Math.max(260,O.hp*2.6),Math.max(260,O.couple*2.6),O.kg*1.05,Math.max(8,(O.t100||8)*1.15),Math.max(4,(O.rep||4)*1.15),330,1.5],vr=n=>n===null?'—':String(n).replace('.',',');L.forEach(([n,v,o,p,u,,s],i)=>{const r=document.createElement('div'),a=document.createElement('span'),b=document.createElement('b'),j=document.createElement('i'),q=document.createElement('i'),z=document.createElement('em');a.textContent=n;b.textContent=v===null?'—':vr(v)+u;const w=x=>x===null?4:Math.max(4,Math.min(100,i===2?x/M[i]*100:s<0?100-Math.min(.94,x/M[i])*100:x/M[i]*100));j.style.width=w(v)+'%';q.style.left=w(o)+'%';const e=v!==null&&p!==null?+(v-p).toFixed(2):0;if(e){z.textContent=(e>0?'+':'−')+vr(Math.abs(e));z.className=e*s>0?'bon':'moins'}const h=document.createElement('u');h.append(j,q);r.append(a,h,b,z);d.append(r)});
  const m=document.createElement('small');m.textContent={ar:'Propulsion',av:'Traction avant','4':'4 roues motrices'}[tr]+(F.veut>F.a0*1.12?' · trop de moteur pour ses pneus : ça va patiner en partant':'')+(F.lag&&F.tau>.4?' · le turbo prend un p’tit temps à souffler':'');d.append(m);opts.append(d)}
 {const c=document.createElement('style');c.textContent='#gfiche{grid-column:1/-1;position:sticky;top:0;z-index:2;background:#17203af7;box-shadow:0 6px 10px -4px #0009;border-radius:10px;padding:8px 10px;font-size:12.5px}#gfiche div{display:grid;grid-template-columns:62px 1fr 74px 44px;align-items:center;gap:7px;line-height:1.55}#gfiche u{display:block;position:relative;height:7px;border-radius:4px;background:#ffffff1c;text-decoration:none;overflow:hidden}#gfiche u i:first-child{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:linear-gradient(90deg,#e0711d,#ffb43b)}#gfiche u i:last-child{position:absolute;top:0;bottom:0;width:2px;background:#ffffffd0}#gfiche b{text-align:right;font-variant-numeric:tabular-nums}#gfiche em{font-style:normal;font-weight:700;font-size:11.5px}#gfiche .bon{color:#6fe08a}#gfiche .moins{color:#ff8f7a}#gfiche small{display:block;opacity:.75;margin-top:3px}';document.head.append(c)}
 function peindreTout(){const haut=opts.scrollTop;opts.innerHTML='';const c=reglages[cle]||{},complet=!SIMPLES.has(cle);if(!filtre||filtre('m')||filtre('t'))peindreFiche();
  const glisse=CHARS.some(x=>x[0]===cle);if(glisse){peindreKit(c);titre('🔧 Réglages de conduite');for(const [k_,nom,vals] of REGLES){const b=document.createElement('button'),s=document.createElement('small'),v=c[k_]||0;b.append(nom,s);s.textContent=vals[v]+(k_==='bt'&&v&&document.body.classList.contains('touche')?' (au doigt : automatique)':'');b.dataset.regle=k_;b.className=v?'on':'';b.onclick=()=>poserKit(k_,(v+1)%vals.length);opts.append(b)}
   if(estUse(cle)){const b=document.createElement('button'),s=document.createElement('small');b.id='glaver';b.append('🧽 Débosseler et laver',s);s.textContent='Comme neuf';b.onclick=()=>{for(const g of[modele,...dehors().filter(g=>g.userData.cle===cle),...aussi(cle).map(int=>({userData:{int}}))])g?.userData.int.userData.usure?.laver();dire('Comme neuf !');peindreOptions()};opts.append(b)}titre('🎨 Apparence')}
  if(moteurMort(cle)){const b=document.createElement('button'),s=document.createElement('small');b.id='gmoteur';b.append('🔧 Réparer le moteur',s);s.textContent='Il a sauté';b.onclick=()=>{reparerMoteur(cle);dire('🔧 Moteur neuf !');peindreOptions()};opts.append(b)}
  for(const [k_,nom,valeurs,autoSeul] of OPTIONS){if(k_==='sn'&&!aSnorkel(cle)||k_==='ch'&&!chenillable(cle)||autoSeul&&!complet&&!(k_==='c'&&cle!=='quad')||glisse&&!['gm','rf','c','v','n','h','m','x'].includes(k_)||k_==='gm'&&/^moto/.test(cle)||k_==='rf'&&/^(moto|quad|vtt|cote|motoneige|skidoo)/.test(cle))continue;const b=document.createElement('button'),s=document.createElement('small'),v=c[k_]||0;b.append(nom,s);s.textContent=valeurs[v];b.dataset.opt=k_;b.className=v?'on':'';
   b.onclick=()=>{const r=reglages[cle]||(reglages[cle]={});r[k_]=((r[k_]||0)+1)%(MAXI[k_]+1);if(!r[k_])delete r[k_];if(k_==='c')delete r.pc;partout();peindreOptions();sauver()};opts.append(b)}
  const nb=n=>n.toLocaleString('fr-CA'),t=document.createElement('div');t.id='gbourse';t.style.cssText='grid-column:1/-1;font-weight:700;margin-top:4px';t.textContent=estPatron()?'🏆 Performance · administrateur : tout est à toi':'🏆 Performance · tu as '+nb(solde())+' points';opts.append(t);
  for(const k_ in PIECES){if(PIECES[k_].gros&&!complet)continue;const P=PIECES[k_],n=niveau(cle,k_),p_=prix(cle,k_),b=document.createElement('button'),s=document.createElement('small');b.append(P.nom+(n?' '+'I'.repeat(n):''),s);b.dataset.piece=k_;b.className=n?'on':'';s.textContent=p_===null?'Au maximum':(P.turbo&&!niveau(cle,'t')?'Il faut un turbo avant · ':'')+P.effet+(p_?' · '+nb(p_)+' points':'');b.disabled=p_===null||!!P.turbo&&!niveau(cle,'t');if(p_!==null&&solde()<p_)b.style.opacity=.6;
   b.onclick=()=>{if(acheter(cle,k_)){dire(P.nom+' posé sur ton '+defs[cle].nom.toLowerCase());peindreOptions()}else dire('Il te manque '+nb(p_-solde())+' points. Déneige, drifte ou rame pour en gagner.')};opts.append(b)}opts.scrollTop=haut}
 quandCaChange(()=>{if(ouvert||filtre)peindreOptions()});
 function montrer(c){cle=c;vitrine();peindreListe();peindreOptions();rangee.querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'})}

 function cadrer(){const v=vue.dehors,large=innerWidth>innerHeight*1.1;v.a=.12;v.e=.3;v.d=large?9.5:8.8;v.c.set(VITRINE.x+(large?1.8:0),large?.3:-1.05,VITRINE.z+.2)}
 function ouvrir(c){if(mode()!=='dehors')aller('dehors');if(marche())marcher();choisir(null);
  if(!ouvert){const v=vue.dehors;avant={a:v.a,e:v.e,d:v.d,c:v.c.clone()};ouvert=true;p.hidden=false;document.body.classList.add('garage')}
  cadrer();montrer(c&&defs[c]?c:cle)}
 function fermer(){if(!ouvert)return;ouvert=false;p.hidden=true;document.body.classList.remove('garage');if(modele){scene.remove(modele);modele=null}const v=vue.dehors;v.a=avant.a;v.e=avant.e;v.d=avant.d;v.c.copy(avant.c)}

 $('gfermer').onclick=fermer;
 $('gsortir').onclick=()=>{const la=dehors().filter(g=>g.userData.cle===cle);
  if(la.length){for(const g of la){scene.remove(g);items.dehors.splice(items.dehors.indexOf(g),1)}dire('Il est rentré au garage')}
  else{if(dehors().length>=max()){dire('Maximum '+PLACES_MAX+' dans la cour. Rentres-en un avant.');return}
   const libre=(estPatron()?[...PLACES,...PLUS_]:PLACES).find(([x,z])=>!items.dehors.some(g=>VEHICULES.has(g.userData.cle)&&Math.hypot(g.position.x-x,g.position.z-z)<1.9))||PLACES[0];
   creer(cle,libre[0],libre[1],{mode:'dehors',r:0,s:1});dire('Il est dans ta cour. C’est sauvegardé.')}
  sauver();peindreListe()};
 /* les autres boutons du haut ferment le garage */
 $('haut').addEventListener('click',e=>{if(!['bplus','bradio','bson'].includes(e.target.id))fermer()},true);
 const porte=document.createElement('button');porte.id='bgarage';porte.textContent='🚗 Mon garage';porte.hidden=true;porte.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:200px;z-index:3';porte.onclick=()=>auto_?k.rentrer?.(PORTE):ouvrir();document.body.append(porte);let auto_=false;
 return{ouvrir,fermer,ouvert:()=>ouvert,/* pour la concession : combien j’en ai, lesquels, pis en faire livrer un */aussi:f=>{aussi=f},place:()=>[dehors().filter(g=>!g.userData.pret).length,max()],la:c=>dehors().some(g=>g.userData.cle===c&&!g.userData.pret),livrer(c){const D=dehors().filter(g=>!g.userData.pret);if(D.some(g=>g.userData.cle===c))return'Tu en as déjà un dans ta cour';if(D.length>=max())return'Ta cour est pleine ('+PLACES_MAX+' au plus). Rentres-en un dans 🚗 Mon garage, chez vous.';const l=(estPatron()?[...PLACES,...PLUS_]:PLACES).find(([x,z])=>!D.some(g=>Math.hypot(g.position.x-x,g.position.z-z)<1.9))||PLACES[0];creer(c,l[0],l[1],{mode:'dehors',r:0,s:1});sauver();return''},/* les mêmes choix, montrés au garage du village */dans(el,c,f){cle=c;opts=el;filtre=f||(()=>true);peindreOptions()},horsDe(){opts=opts0;filtre=null},maj(joueur,auto){const d=Math.hypot(joueur.x-PORTE[0],joueur.z-PORTE[1]);porte.hidden=!(marche()&&mode()==='dehors'&&d<(auto?5.2:2.4));if(!porte.hidden&&auto!==auto_){auto_=auto;porte.textContent=auto?'🏠 Rentrer le char au garage':'🚗 Mon garage'}}}}
