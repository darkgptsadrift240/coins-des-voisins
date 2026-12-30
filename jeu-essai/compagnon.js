/* À deux en kayak : l’autre rame avec toi, débarque avec toi au quai, t’attend sur la plage, pis s’en va danser. */
import * as THREE from 'three';
import {personne,plusDeGestes,viser,bras} from './foule.js?v=2612292346';
import {saisir} from './prise.js?v=2612292346';
import {gilet} from './kayak.js?v=2612292346';
import {QX} from './manon.js?v=2612292346';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),qx=new THREE.Quaternion(),AXE=V(1,0,0),cible=V(),bas=V();
export const PLACE_AV=.62;
const QUI={f:['f8','Maude'],m:['m20','Sam']},PAS_=.4;
export function compagnon({G,RX,k,gens,dit,nommer,permis,sol}){
const TOUS={};let I=null,et='',t=0,L=[],cap=0,arret=0,attente=null;
const f=()=>I.nom[0]==='f'?'f_':'m_',joue=(n,o)=>{if(I.geste!==f()+n)I.jouer(f()+n,o)};
async function charger(){const q=k.genre?.()===1?'m':'f';if(TOUS[q]){I=TOUS[q];return I}if(attente)return attente;return attente=(async()=>{try{await plusDeGestes().catch(()=>{});const J=await personne(QUI[q][0]);J.surnom=QUI[q][1];J.dits=['Tu pagayes ben, toi !','On fait une bonne équipe, hein ?','J’ai les bras morts, mais ça valait la peine.','On y retourne quand tu veux.'];J.salue=true;J.jouer((q==='f'?'f_':'m_')+'sit_chair_breathe_01');J.maj(.001);J.veste=gilet(J,'#e8541c');TOUS[q]=J;return I=J}finally{attente=null}})()}
function sortirDesGens(){const i=gens().indexOf(I);if(i>=0)gens().splice(i,1);if(I.etiq)I.etiq.visible=false;if(I.bulle){I.bulle.removeFromParent();I.bulle=null}I.vise=undefined}
/* un vrai chemin entre les affaires : petite grille, pis on coupe les coins où c’est libre */
const libre=(x,z)=>permis(RX+x,z),droit=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2);for(let i=1;i<=n;i++)if(!libre(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
function trouver(a,b){const c=(x,z)=>Math.round(x/PAS_)+','+Math.round(z/PAS_),D=new Map([[c(...a),null]]),F=[[Math.round(a[0]/PAS_),Math.round(a[1]/PAS_)]],but=[Math.round(b[0]/PAS_),Math.round(b[1]/PAS_)];let fin=null;for(let i=0;i<F.length&&i<9000;i++){const[x,z]=F[i];if(x===but[0]&&z===but[1]){fin=x+','+z;break}for(const[u,w]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=(x+u)+','+(z+w);if(D.has(q)||!libre((x+u)*PAS_,(z+w)*PAS_))continue;D.set(q,x+','+z);F.push([x+u,z+w])}}
 if(!fin)return null;const P=[];for(let q=fin;q;q=D.get(q))P.unshift(q.split(',').map(v=>v*PAS_));P[P.length-1]=b;const R=[];let i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!droit(P[i],P[j]))j--;R.push(P[j]);i=j}return R}
const PISTE=[[8.9,3.5],[5.1,2.8],[9.4,-.9],[3.9,.7],[7.0,3.1],[7.0,-1.0],[6.9,.9]],ailleurs=(x,z)=>gens().every(J=>J===I||Math.hypot(J.racine.position.x-x,J.racine.position.z-z)>.85);
function marcher(dt){const b=L[0];if(!b)return true;const q=I.racine.position,dx=b[0]-q.x,dz=b[1]-q.z,d=Math.hypot(dx,dz),p=k.position(),px=p.x-RX-q.x,pz=p.z-q.z;if(d<.08){L.shift();return !L.length}
 if(Math.hypot(px,pz)<.8&&px*dx+pz*dz>0&&arret<3){arret+=dt;joue('idle_breathe_01',{fondu:.3});return false}
 joue('walk_neutral',{fondu:.25});const but=Math.atan2(dx,dz),a=angle(but-cap);cap+=a*Math.min(1,dt*7);const s=Math.min(d,(I.pas||1.2)*.98*dt*Math.max(.15,Math.cos(a)));q.x+=dx/d*s;q.z+=dz/d*s;q.y=sol(q.x,q.z);return false}
return{charger,get I(){return I},etat:()=>et,ou:()=>I&&[I.racine.position.x,I.racine.position.z],
 embarquer(o){if(!I)return false;sortirDesGens();et='kayak';I.occupe=true;I.danseur=false;I.veste.visible=true;I.racine.rotation.set(0,0,0);I.racine.position.set(0,-.335,PLACE_AV);I.racine.visible=true;o.add(I.racine);I.jouer(f()+'sit_chair_breathe_01');return true},
 ranger(){if(I){sortirDesGens();I.racine.removeFromParent();et=''}},
 /* sa pagaie P est accrochée au kayak o */
 ramer(o,P,dt,phase,force,vir){if(!I||et!=='kayak')return;I.maj(dt);const a=.12+Math.min(1,force)*.88,c=Math.sin(phase-.12),to=Math.cos(phase-.12)*.55*a,z=PLACE_AV;I.os.Spine1.quaternion.multiply(qx.setFromAxisAngle(AXE,to*.32));P.position.set(-Math.sin(vir)*.04,.40+Math.abs(c)*.035*a,z+.44);P.rotation.set(0,to,c*.62*a+vir*.42,'YXZ');o.updateMatrixWorld(true);
  for(const[q,s]of[['L',1],['R',-1]]){cible.set(s*.17,.235,z+.44);o.localToWorld(cible);viser(I.os[q+'_Thigh'],I.os[q+'_Calf'],cible);cible.set(s*.14,.06,z+.86);o.localToWorld(cible);viser(I.os[q+'_Calf'],I.os[q+'_Foot'],cible);cible.set(s*.34,.005,0);P.localToWorld(cible);bas.set(s*.55,-1,-.25).transformDirection(o.matrixWorld);saisir(I,q,cible.clone(),new THREE.Vector3(s,0,0).transformDirection(P.matrixWorld),bas,{ray:.015})}},
 debarquer(mot){if(!I||et!=='kayak')return;G.add(I.racine);I.racine.position.set(QX+.1,sol(QX,-10.6),-10.6);cap=Math.PI;I.racine.rotation.set(0,cap,0);I.gestes=[f()+'idle_breathe_01'];I.base=I.gestes;I.prochain=1e9;I.occupe=true;I.libre=true;I.place=I.place??5;gens().push(I);if(!I.etiq)nommer([I]);I.jouer(f()+'cheer_01',{fondu:.2,unefois:f()+'idle_breathe_01'});dit(I,mot||'On l’a eu ! Bien ramé !');et='fete';t=0;arret=0},
 maj(dt){if(!I||!et||et==='kayak'||et==='danse')return;t+=dt;const p=k.position(),q=I.racine.position,d=Math.hypot(p.x-RX-q.x,p.z-q.z),face=a=>{cap+=angle(a-cap)*Math.min(1,dt*5)};
  if(et==='fete'){if(t>3.6){et='quai';L=[[QX,-7.4],[QX+1.5,-6.0]];arret=0}}
  else if(et==='quai'){if(marcher(dt)){et='attend';t=0}}
  else if(et==='attend'){joue('idle_breathe_01',{fondu:.35});face(Math.atan2(p.x-RX-q.x,p.z-q.z));if(d<2.6&&p.z>-8.2||t>20){dit(I,'Merci pour la ride ! Je m’en vas danser, viens-t’en !');I.veste.visible=false;I.jouer(f()+'wave_01',{fondu:.3,unefois:f()+'idle_breathe_01'});et='bye';t=0}}
  else if(et==='bye'){face(Math.atan2(p.x-RX-q.x,p.z-q.z));if(t>2.8){const b=PISTE.find(s=>ailleurs(...s)&&libre(...s));L=b&&trouver([q.x,q.z],b)||[];arret=0;et='va'}}
  else if(et==='va'){if(marcher(dt)){et='danse';t=0;I.gestes=[f()+'dancing_cool',f()+'dancing_neutral'];I.base=I.gestes;I.prochain=14;I.occupe=false;I.libre=false;I.danseur=true;I.jouer(I.gestes[0],{fondu:.6})}}
  I.racine.rotation.y=cap}}}
