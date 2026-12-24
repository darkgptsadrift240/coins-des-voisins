/* Les animaux sauvages : lièvre blanc, lapin, renard, raton. Ils bougent les pattes, pis de temps en temps il y en a un qui traverse la cour. */
import * as THREE from 'three';
import {vraieBete} from './betes.js?v=2612231947';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const ESPECES={lievre:{nom:'Lièvre',e:.85,saute:true,v:2.6,pause:.9},lapin:{nom:'Lapin',e:.7,saute:true,v:1.5,pause:1.6},
 renard:{nom:'Renard',e:1,v:1.25,pause:1.5},raton:{nom:'Raton laveur',e:.82,v:.62,pause:2},chevreuil:{nom:'Chevreuil',v:1.05,pause:4.5,vraie:1}};

const GL=new GLTFLoader(),cache={};
const charger=n=>cache[n]||(cache[n]=GL.loadAsync('m/'+n+'.glb').then(g=>g.scene));

/* une bête : groupe qu’on peut placer ; bete.anime(t,vitesse) fait bouger les pattes pis la tête */
export function bete(nom){
 if(ESPECES[nom].vraie)return vraieBete(nom);
 const E=ESPECES[nom],g=new THREE.Group(),dans=new THREE.Group();g.add(dans);dans.scale.setScalar(E.e);
 let n={},phase=Math.random()*20;
 charger(nom).then(sc=>{const c=sc.clone(true);c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}if(o.name)n[o.name]=o});for(const k in n)n[k].userData.y=n[k].position.y;dans.add(c)}).catch(()=>{});
 g.anime=(s,v)=>{const t=s+phase;if(!n.corps)return;
  const pattes=[n.patte_av0,n.patte_av1,n.patte_ar0,n.patte_ar1];
  if(v>.05){
   if(E.saute){const f=(t*(v>2?3.2:2.3))%1,h=Math.max(0,Math.sin(f*Math.PI/.7))*(f<.7?1:0);dans.position.y=h*(nom==='lievre'?.2:.13);dans.rotation.x=Math.cos(f*Math.PI/.7)*(f<.7?-.22:0);
    pattes.forEach((p,i)=>p&&(p.rotation.x=i<2?-h*.9+.1:h*1.1))}
   else{const w=t*(5+v*4);dans.position.y=Math.abs(Math.sin(w))*.012;dans.rotation.x=0;pattes.forEach((p,i)=>p&&(p.rotation.x=Math.sin(w+[0,Math.PI,Math.PI*1.1,.1*Math.PI][i])*.5))}
   n.tete.rotation.set(.05,0,0)}
  else{dans.position.y=0;dans.rotation.x=0;pattes.forEach(p=>p&&(p.rotation.x=0));
   const c=t%9;n.tete.rotation.set(c<2.5?.5+Math.sin(t*9)*.04:Math.sin(t*.7)*.1,c>5?Math.sin(t*1.3)*.6:0,0)}
  if(n.queue)n.queue.rotation.y=Math.sin(t*(v?5:1.2))*(v?.18:.08);
  n.corps.scale.y=1+Math.sin(t*3.1)*.008};
 return g}

/* de temps en temps, une visite : la bête entre d’un bord, s’arrête, regarde, pis repart */
export function visites(scene,{dire}){
 let dans_=12+Math.random()*20,v=null,derniere='';
 function venir(nom){if(v){scene.remove(v.g);v=null}
  const noms=Object.keys(ESPECES).filter(x=>x!=='lapin'&&x!==derniere);nom=nom||noms[Math.random()*noms.length|0];derniere=nom;
  const d=Math.random()<.5?1:-1,z=Math.random()*3.5-.5;
  const g=bete(nom);g.position.set(-10.5*d,0,z+2);
  const chemin=[[-5*d,z+Math.random()*2],[-1.2*d+Math.random(),z-1+Math.random()*3],[3.5*d,z+Math.random()*2.5-1],[11*d,z-2]];
  scene.add(g);v={g,nom,chemin,attente:0,vit:0};return nom}
 return{venir,etat:()=>v,maj(dt,s,joueur){
  if(!v){if((dans_-=dt)<0){const nom=venir();dire('Regarde : un '+ESPECES[nom].nom.toLowerCase()+' !')}return}
  const E=ESPECES[v.nom],p=v.g.position;let vit=0,fuit=joueur&&Math.hypot(joueur.x-p.x,joueur.z-p.z)<2.2;
  if(fuit&&!v.fuit){v.fuit=true;v.attente=0;const d=Math.sign(p.x-joueur.x)||1;v.chemin=[[11*d,p.z+(p.z-joueur.z)*2]]}
  if(v.attente>0)v.attente-=dt;
  else{const [x,z]=v.chemin[0],dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);
   vit=E.v*(v.fuit?2.2:1);const av=Math.min(l,vit*dt*(E.saute&&!v.fuit?1:1));p.x+=dx/(l||1)*av;p.z+=dz/(l||1)*av;
   const cible=Math.atan2(dx,dz),e=Math.atan2(Math.sin(cible-v.g.rotation.y),Math.cos(cible-v.g.rotation.y));v.g.rotation.y+=e*Math.min(1,dt*7);
   if(l<.12){v.chemin.shift();v.attente=v.fuit?0:E.pause+Math.random()*2.5;vit=0;if(!v.chemin.length){scene.remove(v.g);v=null;dans_=45+Math.random()*90;return}}}
  v.g.anime(s,vit)}}}
