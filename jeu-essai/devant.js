/* Le dernier bout de la course de kayak : devant le party, live. On passe devant la scène, on fait le tour de l’île, pis on finit devant le monde. */
import * as THREE from 'three';
import {soudeur,deuxCotes} from './souder.js?v=2612231947';
const EAU=-.42,DEMI=2.2,ARCHE=5,angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* [x, z] de chaque porte ; « p » = l’arche en passant, « f » = la même arche, mais c’est l’arrivée */
export const TRAJET=[[-40,-31],[-24,-29.6],[-7,-28.8],[7,-30,'p'],[22,-32.5],[31.5,-44],[21,-56],[-3,-60.5],[-27,-62.5],[-45.5,-48],[-30,-31.5],[7,-30,'f']];
export const DEPART=[-52,-33];
export const NB=TRAJET.filter(q=>!q[2]).length;
export const chrono=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
const R=TRAJET.map(([x,z,q],i)=>{const a=TRAJET[i-1]||DEPART,b=TRAJET[i+1]||[30,-31],dx=q?1:b[0]-a[0],dz=q?0:b[1]-a[1],l=Math.hypot(dx,dz);return{x,z,q,dx:dx/l,dz:dz/l,w:q?ARCHE:DEMI}});
export function devant({G,k,el,foule}){
let objs=null,arche=null,fleche=null,C=null,T=0;
const st=document.createElement('style');st.textContent=`#kchr{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:5;display:flex;align-items:center;gap:10px;background:#0f1726e8;border:1px solid #ffffff30;border-radius:14px;padding:8px 9px 8px 14px;color:#eef3ff;font:700 17px system-ui,sans-serif;white-space:nowrap;font-variant-numeric:tabular-nums}#kchr[hidden]{display:none!important}#kchr button{font-size:13px;padding:7px 10px}body.kcourse #kpar{display:none!important}@media(max-width:700px){#kchr{font-size:14px;gap:7px;padding:6px 7px 6px 11px}}@media(orientation:portrait){body.touche #kchr,body.touche #kpar{bottom:calc(166px + env(safe-area-inset-bottom,0px))}}@media(max-height:480px){#kchr{bottom:calc(14px + env(safe-area-inset-bottom,0px))}}`;document.head.append(st);
const hud=el('div',document.body,{id:'kchr',hidden:true}),txt=el('span',hud),bL=el('button',hud,{id:'kchrlache',textContent:'✖ Lâcher'});bL.onclick=()=>{if(C)k.lacheCourse()};
function batir(){objs=R.map(q=>{if(q.q)return null;const S=soudeur();for(const c of[-1,1]){/* rouge à gauche, vert à droite */const co=c<0?'#17a850':'#e8322a',B=S.coin(q.dz*c*DEMI,0,-q.dx*c*DEMI,Math.atan2(q.dx,q.dz));B.g(new THREE.SphereGeometry(.34,16,12),co,0,.12,0);B.g(new THREE.TorusGeometry(.34,.04,7,20),'#ffffff',0,.12,0,Math.PI/2);B.c(.04,.04,1.6,'#f4f4f2',0,1.0,0,0,8);B.b(.66,.38,.03,co,.36,1.55,0,.25);B.g(new THREE.SphereGeometry(.09,10,8),c<0?'#7dffb0':'#ff8a7d',0,1.88,0,0,0,0,2.4)}const o=S.finir();o.castShadow=false;o.position.set(q.x,EAU,q.z);o.visible=false;o.userData.kayak=1;G.add(o);return o});
 /* l’arche : deux flotteurs, deux poteaux, une banderole qui se lit des deux bords */
 arche=new THREE.Group();const S=soudeur();for(const s of[-1,1]){const B=S.coin(0,0,s*(ARCHE+.3));B.c(.62,.62,.34,'#e9edf0',0,.06,0,0,20);B.c(.64,.64,.1,'#5b2399',0,.12,0,0,20);B.c(.10,.13,4.9,'#e9edf0',0,2.5,0,0,12);B.g(new THREE.SphereGeometry(.17,14,10),'#ffd45a',0,5.05,0,0,0,0,2.2)}const A=S.finir();A.castShadow=false;arche.add(A);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#5b2399';x.fillRect(0,0,1024,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(const g of[0,896]){x.fillStyle=(i+j)%2?'#fff':'#14161c';x.fillRect(g+i*32,j*32,32,32)}x.fillStyle='#fff';x.font='900 88px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ARRIVÉE',512,70);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const b=new THREE.Mesh(new THREE.PlaneGeometry(2*ARCHE+.4,1.3),deuxCotes(new THREE.MeshStandardMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35,roughness:.8})));b.position.y=4.25;b.rotation.y=-Math.PI/2;arche.add(b);arche.position.set(7,EAU,-30);arche.visible=false;arche.userData.kayak=1;G.add(arche);
 fleche=new THREE.Mesh(new THREE.ConeGeometry(.42,.95,4).rotateX(Math.PI),new THREE.MeshBasicMaterial({color:'#ffcf3a'}));fleche.visible=false;fleche.userData.kayak=1;G.add(fleche)}
function montrer(){if(!objs)return;objs.forEach((o,j)=>{if(o)o.visible=!!C&&!C.fini&&(j>=C.n&&j<C.n+3||o.userData.fin>T)});arche.visible=!!C&&(!C.fini||C.rest>0);fleche.visible=!!C&&!C.fini}
return{get C(){return C},
 commencer(r,e){if(!objs)batir();C={t:r.t||0,portes:r.portes||0,manq:r.manquees||0,nb:(r.nb||0)+NB,n:0,fini:false,px:e.x,pz:e.z,r};for(const o of objs)if(o){o.scale.setScalar(1);o.userData.fin=0}document.body.classList.add('kcourse');hud.hidden=false;montrer()},
 arreter(){C=null;document.body.classList.remove('kcourse');hud.hidden=true;montrer()},
 maj(dt,e){T+=dt;if(!C)return;if(C.fini){if((C.rest-=dt)<0){C=null;montrer()}return}
  C.t+=dt;
  /* la prochaine porte, ou celle d’après si t’en as sauté une */for(let j=C.n;j<Math.min(R.length,C.n+2);j++){const q=R[j],a=(C.px-q.x)*q.dx+(C.pz-q.z)*q.dz,b=(e.x-q.x)*q.dx+(e.z-q.z)*q.dz,l=Math.abs((e.x-q.x)*q.dz-(e.z-q.z)*q.dx);if(!(a<0&&b>=0)||l>(j===C.n?12:q.w))continue;
   const ok=l<q.w,saut=j-C.n;C.manq+=saut*(R[C.n].q?0:1)+(ok?0:1);if(!q.q&&ok)C.portes++;const o=objs[j];if(o){o.scale.setScalar(ok?1.3:.6);o.userData.fin=T+1.4}C.n=j+1;
   if(q.q==='p')foule('passe',C);if(q.q==='f'){C.fini=true;C.rest=6;C.total=C.t+C.manq*3;document.body.classList.remove('kcourse');hud.hidden=true;montrer();k.finCourse(C);return}break}
  C.px=e.x;C.pz=e.z;const q=R[C.n];fleche.position.set(q.x,EAU+(q.q?6.1:3.1)+Math.sin(T*4)*.16,q.z);fleche.rotation.y=T*2;for(let j=C.n;j<Math.min(objs.length,C.n+3);j++)if(objs[j])objs[j].position.y=EAU+Math.sin(T*1.7+j)*.03;montrer();
  const v=angle(Math.atan2(q.x-e.x,q.z-e.z)-e.cap),s=v>.75?'⬅️ ':v<-.75?'➡️ ':'🏁 ';const m=s+chrono(C.t)+` · portes ${C.portes}/${C.nb}`+(C.manq?` · +${C.manq*3} s`:'');if(txt.textContent!==m)txt.textContent=m},
 /* pour les essais */trajet:R}}
