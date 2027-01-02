/* Le déneigement : la rue pis les entrées des voisins sous la neige. On gratte, on ramasse des points, on monte de niveau. */
import {plus} from './monnaie.js?v=2701021332';
import * as THREE from 'three';
import {OX} from './quartier.js?v=2701021332';
import {MAISONS} from './voisins.js?v=2701021332';
import {SAISON} from './terrain.js?v=2701021332';

/* l’automne, la même job, mais au râteau : des feuilles au lieu de la neige. Le printemps pis l’été, y’a rien à ramasser. */
const FEUILLES=SAISON.value>2.5,RIEN=SAISON.value>.5&&!FEUILLES,IC=FEUILLES?'🍂':'❄️';

const CLE='chezmoi_neige',DUREE=180,PAS=.95;
const TITRES=['Pelleteux du dimanche','Pelleteux sérieux','Brasseux de neige','Gratteux du rang','Maître souffleur','Roi de la charrue','Légende de l’hiver'];
export const niveau=total=>1+Math.floor(Math.sqrt(Math.max(0,total)/1500));
export const titre=n=>TITRES[Math.min(TITRES.length,n)-1];
/* largeur grattée : [rayon, distance devant le centre] */
const OUTILS={pied:[1,.8],souffleuse:[1.5,1.1],quad:[1.6,1.3],motoneige:[1.3,1.2],gratte:[2.6,3.1],camion:[1.7,2.3]};
const AUTO=[1.6,2.1],SEUIL=.9;
/* une mission à la taille de l’outil, pour que ça rentre dans les 3 minutes */
const MISSIONS={
 pied:{entrees:['beige','cadres','garage'],pts:30,texte:FEUILLES?'Râtelle 3 entrées autour de chez toi':'Pellette 3 entrées autour de chez toi'},
 souffleuse:{entrees:['beige','cadres','garage','coin','rouge','grise'],pts:20,texte:'Souffle 6 entrées du coin'},
 gratte:{rue:[-34,120],pts:10,seuil:.86,texte:'Gratte la rue : monte, pis recule de l’autre côté'},
 auto:{rue:[-34,60],pts:10,texte:'Dégage le bout de rue près de chez toi'}};

export function deneigement(k){
const {$,scene,rue,dire}=k;
const memoire=()=>{try{const m=JSON.parse(localStorage.getItem(CLE));return{record:+m.record||0,total:+m.total||0}}catch(e){return{record:0,total:0}}};
const retenir=m=>{try{localStorage.setItem(CLE,JSON.stringify(m))}catch(e){}};
const groupe=new THREE.Group();groupe.userData.toujours=true;scene.add(groupe);
const geoTas=new THREE.SphereGeometry(.68,12,5,0,6.2832,0,1.5708),matTas=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1});if(FEUILLES){const t=new THREE.TextureLoader().load('m/sol/bois_3.webp');t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);matTas.map=t;const a=geoTas.attributes.position,u=geoTas.attributes.uv;for(let i=0;i<a.count;i++){u.setXY(i,a.getX(i)*.42,a.getZ(i)*.42);const q=1+.16*Math.sin(a.getX(i)*17+a.getZ(i)*11);a.setXYZ(i,a.getX(i)*q,a.getY(i)*(1+.3*Math.sin(a.getZ(i)*19+a.getX(i)*7)),a.getZ(i)*q)}geoTas.computeVertexNormals()}
const geoMotte=new THREE.IcosahedronGeometry(.1,0),mottes=new THREE.InstancedMesh(geoMotte,matTas,90);mottes.frustumCulled=false;mottes.visible=false;groupe.add(mottes);
let tas=null,liste=[],jeu=null,vol=[],suivant=0;
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),S=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);
let graine=7;const alea=()=>(graine=(graine*16807)%2147483647)/2147483647;

/* la neige : la rue au complet, pis une entrée devant chaque maison */
/* les coins où on peut se rendre à pied depuis la rue : pas de neige derrière un mur, sinon la mission serait impossible */
let acces=null;const G=.4,GX=-55,GZ=-45,GW=250,GH=450;
function accessibles(){if(acces)return acces;acces=new Uint8Array(GW*GH);const libre=(i,j)=>rue.permis(OX+GX+i*G,GZ+j*G)&&(k.degage?.(OX+GX+i*G,GZ+j*G)??true),file=[];
  const i0=Math.round((-13.9-GX)/G),j0=Math.round((6-GZ)/G);acces[j0*GW+i0]=1;file.push(i0,j0);
  for(let q=0;q<file.length;q+=2){const i=file[q],j=file[q+1];for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=GW||y>=GH||acces[y*GW+x]||!libre(x,y))continue;acces[y*GW+x]=1;file.push(x,y)}}
  return acces}
const atteint=(x,z)=>{const g=accessibles(),i=Math.round((x-OX-GX)/G),j=Math.round((z-GZ)/G);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(g[(j+b)*GW+i+a])return true;return false};
function semer(mi){const vu=new Set(),l=[];
  const mettre=(x,z)=>{const i=Math.round(x/PAS),j=Math.round(z/PAS),c=i+','+j;if(vu.has(c))return;vu.add(c);const wx=OX+i*PAS,wz=j*PAS;if(!rue.permis(wx,wz)||!atteint(wx,wz))return;l.push({x:wx+(alea()-.5)*.25,z:wz+(alea()-.5)*.25,la:true,h:.06+alea()*.07,a:alea()*6.28,c:alea()})};
  if(mi.rue)for(let z=mi.rue[0];z<=mi.rue[1];z+=PAS)for(let x=-17;x<=-10.5;x+=PAS)mettre(x,z);
  for(const [cle,,,z,fx] of MAISONS){if(!mi.entrees?.includes(cle))continue;const bord=fx>-13.9?-10.5:-17,bout=fx>-13.9?Math.min(fx,6):Math.max(fx,-32),a=Math.min(bord,bout),b=Math.max(bord,bout);
    for(let x=a;x<=b;x+=PAS)for(let dz=-1.9;dz<=1.9;dz+=PAS)mettre(x,z+dz)}
  return l}
function poser(mi){if(tas){groupe.remove(tas);tas.dispose()}liste=semer(mi);tas=new THREE.InstancedMesh(geoTas,matTas,Math.max(1,liste.length));tas.frustumCulled=false;tas.receiveShadow=true;const c=new THREE.Color();
  liste.forEach((t,i)=>{M.compose(P.set(t.x,rue.hauteur(t.x,t.z)-.02,t.z),Q.setFromEuler(E.set(0,t.a,0)),FEUILLES?S.set(.86+t.c*.3,(.13+t.h*1.5)/.68,.86+t.c*.3):S.set(1.08,t.h/.68,1.08));tas.setMatrixAt(i,M);tas.setColorAt(i,c.setStyle(FEUILLES?'#e0a058':'#c3d6f0').lerp(new THREE.Color(FEUILLES?'#fff0c0':'#eaf1fb'),t.c))});
  tas.instanceMatrix.needsUpdate=true;if(tas.instanceColor)tas.instanceColor.needsUpdate=true;groupe.add(tas)}

/* ---------- la pelle, la souffleuse, pis la flèche vers la neige qui reste ---------- */
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.6}),piece=(g,geo,c,x,y,z,rx=0)=>{const o=new THREE.Mesh(geo,mat(c));o.position.set(x,y,z);o.rotation.x=rx;g.add(o);return o},bte=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
const pelle=new THREE.Group();const manche=(l,y,z,c,r)=>{/* du bas (y,z) vers les mains */const a=-.55;return piece(pelle,new THREE.CylinderGeometry(r,r,l,8),c,.14,y+Math.cos(a)*l/2,z+Math.sin(a)*l/2,a)};
if(FEUILLES){const v='#4d6b3a';for(let i=-7;i<=7;i++){const f=-i*.085,l=.36,d=piece(pelle,new THREE.CylinderGeometry(.005,.005,l,4),v,0,0,0),D=new THREE.Vector3(0,l/2,0);d.rotation.set(1.86,0,f);D.applyEuler(d.rotation);d.position.set(.14+D.x,.13+D.y,.62+D.z)}piece(pelle,bte(.3,.012,.02),v,.14,.075,.82);manche(1.4,.12,.64,'#b98a55',.017)}
else{piece(pelle,bte(.62,.3,.05),'#2f66c4',.14,.17,.72,-.25);piece(pelle,bte(.62,.05,.22),'#2f66c4',.14,.05,.78);manche(1.12,.16,.68,'#8a5a32',.02);piece(pelle,bte(.2,.035,.04),'#22262c',.14,1.13,.09)}
const souffleuse=new THREE.Group();piece(souffleuse,bte(.78,.34,.34),'#d9481f',0,.25,.78);piece(souffleuse,new THREE.CylinderGeometry(.11,.11,.68,10),'#2b2b30',0,.2,.96).rotation.z=Math.PI/2;piece(souffleuse,bte(.44,.3,.42),'#d9481f',0,.4,.42);piece(souffleuse,new THREE.CylinderGeometry(.07,.08,.46,8),'#d9481f',0,.72,.66,.35);
for(const i of[-1,1]){piece(souffleuse,new THREE.CylinderGeometry(.16,.16,.13,12),'#14171c',i*.3,.16,.42).rotation.z=Math.PI/2;piece(souffleuse,new THREE.CylinderGeometry(.022,.022,.75,6),'#2b2b30',i*.19,.68,.1,1)}
const fleche=new THREE.Mesh(new THREE.ConeGeometry(.45,1,4),new THREE.MeshBasicMaterial({color:'#ffb020',depthTest:false,transparent:true}));fleche.rotation.x=Math.PI;fleche.renderOrder=9;
pelle.visible=souffleuse.visible=fleche.visible=false;groupe.add(pelle,souffleuse,fleche);
const ranger=()=>{pelle.visible=souffleuse.visible=fleche.visible=false};

/* ---------- l’écran ---------- */
const style=document.createElement('style');style.textContent=`#neige[hidden],#nfin[hidden]{display:none!important}
#neige{position:fixed;left:8px;top:212px;z-index:3;background:#0f1726e8;border:1px solid #ffffff30;border-radius:12px;padding:7px 10px;color:#eef3ff;font-size:14px;line-height:1.35}
#neige button{margin-top:4px;font-size:12px;padding:3px 8px}
#nfin{position:fixed;left:12px;right:12px;top:22%;max-width:420px;margin:0 auto;z-index:8;background:#0f1726fa;border:1px solid #ffffff40;border-radius:14px;padding:14px;color:#eef3ff;text-align:center}
#nfin button{margin:4px}body.visite #bneige{display:none!important}`;document.head.append(style);
const hud=document.createElement('div');hud.id='neige';hud.hidden=true;const lignes=document.createElement('div'),bq=document.createElement('button');bq.id='nquitter';bq.textContent='✖ Arrêter';hud.append(lignes,bq);document.body.append(hud);
const fin=document.createElement('div');fin.id='nfin';fin.hidden=true;document.body.append(fin);
const bouton=(txt,id,f,p)=>{const b=document.createElement('button');b.id=id;b.textContent=txt;b.onclick=f;p.append(b);return b};
const ligne=(t,p,gros)=>{const d=document.createElement('div');d.textContent=t;if(gros)d.style.cssText='font-size:20px;font-weight:700;margin-bottom:6px';p.append(d)};

function accueil(){const m=memoire();fin.innerHTML='';if(RIEN){ligne('❄️ Déneigement',fin,true);ligne('Y’a pus de neige à pelleter dans cette saison-là. Reviens l’hiver, ou l’automne pour ramasser les feuilles.',fin);ligne(`Niveau ${niveau(m.total)} : ${titre(niveau(m.total))} · record ${m.record} pts`,fin);bouton('Fermer','nnon',()=>fin.hidden=true,fin);fin.hidden=false;return}if(FEUILLES){ligne('🍂 Les feuilles',fin,true);ligne('Le gazon est plein de feuilles ! Prends le râteau pis nettoie les entrées en 3 minutes.',fin);ligne(`Niveau ${niveau(m.total)} : ${titre(niveau(m.total))} · record ${m.record} pts`,fin);bouton('🍂 Râteau : 3 entrées','npelle',()=>commencer(null),fin);bouton('Fermer','nnon',()=>fin.hidden=true,fin);fin.hidden=false;return}ligne('❄️ Déneigement',fin,true);ligne('Il a neigé ! Choisis ton outil. Chacun a sa mission, faisable en 3 minutes.',fin);ligne(`Niveau ${niveau(m.total)} : ${titre(niveau(m.total))} · record ${m.record} pts`,fin);
  bouton('🧍 Pelle : 3 entrées','npelle',()=>commencer(null),fin);bouton('🌨️ Souffleuse : 6 entrées','nsouffleuse',()=>commencer('souffleuse'),fin);bouton('🚜 Gratte : la rue','ngratte',()=>commencer('gratte'),fin);bouton('🚚 Mon véhicule','nauto',()=>commencer('garder'),fin).hidden=!k.auto();bouton('Fermer','nnon',()=>fin.hidden=true,fin);fin.hidden=false}
let prepare=false;
async function commencer(avec){if(prepare)return;prepare=true;fin.hidden=true;dire(FEUILLES?'Les feuilles tombent…':'Je fais tomber la neige…',4000);
  try{await rue.charger();await k.partir(avec,avec==='gratte'?-31:avec==='garder'?null:-15.6,avec===null||avec==='souffleuse'?Math.PI/2:0)}catch(e){console.warn(e);prepare=false;return}
  const outil=avec==='gratte'||avec==='souffleuse'?avec:avec==='garder'?'auto':'pied',mi=MISSIONS[outil];
  graine=7+Math.floor(Math.random()*9999);poser(mi);jeu={reste:DUREE,pts:0,n:0,besoin:Math.ceil(liste.length*(mi.seuil||SEUIL)),outil};hud.hidden=false;vol=[];mottes.visible=false;prepare=false;afficher();dire(mi.texte+(outil==='gratte'||outil==='auto'?' · ▲ gaz, ◀ ▶ volant':' · suis la flèche orange'),6000)}
function afficher(){const t=Math.ceil(jeu.reste);lignes.textContent=`${IC} ${Math.min(100,Math.floor(jeu.n/Math.max(1,jeu.besoin)*100))} % · ${jeu.pts} pts · ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`}
function terminer(fini){const m=memoire(),avantN=niveau(m.total),bonus=fini?Math.ceil(jeu.reste)*20:0,pts=jeu.pts+bonus,neuf=pts>m.record;m.total+=pts;if(neuf)m.record=pts;retenir(m);const gain_=k.gagner?.(pts,'neige')||0;const pct=Math.min(100,Math.floor(jeu.n/Math.max(1,jeu.besoin)*100));
  if(fini){liste.forEach((t,i)=>{if(t.la){t.la=false;tas.setMatrixAt(i,zero)}});tas.instanceMatrix.needsUpdate=true}jeu=null;hud.hidden=true;ranger();k.partager?.();
  fin.innerHTML='';ligne(fini?'🎉 Mission réussie !':'⏱️ C’est fini',fin,true);ligne(`${pct} % · ${pts} points`+(bonus?` (dont ${bonus} de temps restant)`:''),fin);if(gain_)ligne(plus(gain_),fin,true);if(neuf)ligne('🏆 Nouveau record !',fin);const n=niveau(m.total);ligne((n>avantN?'⬆️ Tu montes au niveau ':'Niveau ')+n+' : '+titre(n),fin);
  bouton('🔁 Encore','nencore',()=>accueil(),fin);bouton('Fermer','nferme',()=>{fin.hidden=true;effacer()},fin);fin.hidden=false}
function effacer(){ranger();if(tas){groupe.remove(tas);tas.dispose();tas=null}liste=[];mottes.visible=false}
bq.onclick=()=>{jeu=null;hud.hidden=true;effacer();dire(FEUILLES?'Râtelage arrêté':'Déneigement arrêté')};

/* ---------- à chaque image ---------- */
function maj(dt){groupe.visible=k.mode()==='dehors'&&k.pos().x<-400;if(!tas)return;groupe.position.y=-rue.sol();
  if(vol.length){let vivantes=false;for(const v of vol){if(v.t<=0)continue;v.t-=dt;v.vy-=9*dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.z+=v.vz*dt;if(v.t>0){vivantes=true;M.makeTranslation(v.x,v.y,v.z);mottes.setMatrixAt(v.i,M)}else mottes.setMatrixAt(v.i,zero)}mottes.instanceMatrix.needsUpdate=true;if(!vivantes){vol=[];mottes.visible=false}}
  if(!jeu)return;jeu.reste-=dt;
  if(groupe.visible){const p=k.pos(),a=k.auto(),main=!a&&(jeu.outil==='souffleuse'?'souffleuse':'pied'),[r,av]=a?(OUTILS[a]||AUTO):OUTILS[main],c=k.cap(),x=p.x+Math.sin(c)*av,z=p.z+Math.cos(c)*av;let touche=0;
    for(const [o,oui] of[[pelle,main==='pied'&&jeu.outil==='pied'],[souffleuse,main==='souffleuse']]){o.visible=oui;if(oui){o.position.set(p.x,rue.hauteur(p.x,p.z),p.z);o.rotation.y=c}}
    const valeur=MISSIONS[jeu.outil].pts;
    for(let i=0;i<liste.length;i++){const t=liste[i];if(!t.la)continue;const dx=t.x-x,dz=t.z-z,px=t.x-p.x,pz=t.z-p.z;if(dx*dx+dz*dz>r*r&&px*px+pz*pz>(a?1.4:.8)**2)continue;t.la=false;jeu.n++;jeu.pts+=valeur;tas.setMatrixAt(i,zero);touche++;
      if(touche<5){const m=suivant++%90,cote=(suivant&1)?1:-1;vol=vol.filter(v=>v.i!==m);vol.push({i:m,t:.7,x:t.x,y:rue.hauteur(t.x,t.z)+.25,z:t.z,vx:Math.cos(c)*cote*(1.5+alea()*2),vz:-Math.sin(c)*cote*(1.5+alea()*2),vy:2+alea()*2});mottes.visible=true}}
    if(touche)tas.instanceMatrix.needsUpdate=true;
    let pres=null,q=1e9;for(const t of liste){if(!t.la)continue;const d=(t.x-p.x)**2+(t.z-p.z)**2;if(d<q){q=d;pres=t}}
    fleche.visible=!!pres&&q>36;if(fleche.visible)fleche.position.set(pres.x,rue.hauteur(pres.x,pres.z)+2.6+Math.sin(jeu.reste*5)*.25,pres.z)}
  afficher();if(jeu.n>=jeu.besoin)terminer(true);else if(jeu.reste<=0)terminer(false)}

const bn=document.createElement('button');bn.id='bneige';bn.textContent=FEUILLES?'🍂 Ramasser les feuilles (ça paye)':'❄️ Déneiger (ça paye)';bn.hidden=RIEN;bn.onclick=()=>{k.menu.fermer();accueil()};k.menu.ajouter(bn);
return{maj,accueil,groupe,reste:()=>liste.filter(t=>t.la).map(t=>[t.x,t.z]),stat:()=>{const m=memoire();return{record:m.record,niveau:niveau(m.total)}},etat:()=>jeu&&{...jeu,tas:liste.length}};
}
