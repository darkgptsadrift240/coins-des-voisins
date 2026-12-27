/* Les chars de tous les jours, refaits avec les vrais modèles détaillés (les mêmes que dans le village, voir CREDITS.txt) :
   roues à part qui tournent pis qui braquent, portes, capot, intérieur, phares, lumières de frein, peinture au choix. */
import {usureTole} from './cabosse.js?v=2612270733';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {charger,enFlot,halo,matOmbre,geoOmbre} from './vehicules.js?v=2612270733';
import {ouvrants} from './ouvrants.js?v=2612270733';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* f : le modèle, e : l’échelle, col : la couleur d’usine, S : les lignes de portes et du capot (mesurées à la règle sur le modèle), ph / fr : hauteur des phares et des feux, t : comment on peinture */
export const NEUFS={
 auto:{f:'sport',e:.88,col:'#d1571a',ph:.80,fr:.78,t:'jaune',S:{z:[-.62,.74],y:[.22,.95],x:.72,pb:[.82,.22],k:{x:.64,y:.86,z:[.86,2.12]},f:'glisse'}},
 coupe:{f:'coupe',e:.90,col:'#1b2f57',ph:.72,fr:.70,S:{z:[-.53,.62],y:[.28,.88],x:.62,pb:[.74,.22],k:{x:.60,y:.70,z:[.80,2.0]},f:'glisse'}},
 berline:{f:'berline',e:.90,col:'#5b1a22',ph:.72,fr:.75,S:{z:[-.13,.90],y:[.24,.885],x:.66,pb:[.96,.41],k:{x:.66,y:.70,z:[1.00,2.28]},f:'ae86'}},
 compacte:{f:'blanche',e:.92,col:'#1d5fa8',ph:.70,fr:.85,t:'blanc',S:{z:[-.17,.98],y:[.24,.955],x:.60,pb:[1.22,.40],k:{x:.56,y:.70,z:[1.26,1.86]},f:'ae86'}},
 hayon:{f:'hayon',e:.93,col:'#d9a514',ph:.66,fr:1.0,S:{z:[-.55,.75],y:[.20,.90],x:.62,pb:[1.02,.25],k:{x:.56,y:.68,z:[1.06,1.74]},f:'ae86'}},
 familiale:{f:'familiale',e:.90,col:'#2f4f3e',ph:.72,fr:.70,S:{z:[-.15,.87],y:[.26,.90],x:.66,pb:[.94,.37],k:{x:.66,y:.74,z:[.98,2.10]},f:'glisse'}},
 vus:{f:'vus',e:.94,col:'#7d2f1c',ph:.82,fr:.92,t:'blanc',S:{z:[-.12,.95],y:[.34,1.0],x:.64,pb:[1.15,.42],k:{x:.60,y:.84,z:[1.18,1.90]},f:'glisse'}},
 toutterrain:{f:'quatre',e:.95,col:'#8b7a4e',ph:.98,fr:1.05,S:{z:[-.22,.68],y:[.57,1.27],x:.66,pb:[.74,.50],k:{x:.62,y:1.0,z:[.80,1.92]},f:'ae86',plancher:.0}},
 fourgonnette:{f:'panel',e:.90,col:'#3f6f86',ph:1.05,fr:1.15,S:{z:[.77,1.87],y:[.53,1.50],x:.74,pb:[2.02,1.55],k:{x:.62,y:1.20,z:[2.06,2.42]},f:'ae86',fond:.45,plancher:.10}},
 camion:{f:'pickup',e:.93,col:'#9c1d18',ph:.86,fr:.86,S:{z:[-.05,1.0],y:[.55,1.19],x:.66,pb:[1.12,.62],k:{x:.62,y:.90,z:[1.16,2.24]},f:'glisse',fond:-.20,plancher:.0},boite:[-.34,-2.30,.62,1.10,.66]},
 gratte:{f:'leve',e:.96,col:'#e58a12',ph:.84,fr:.90,S:{z:[.03,.95],y:[.50,1.15],x:.64,pb:[1.08,.65],k:{x:.58,y:.88,z:[1.12,1.98]},f:'glisse',fond:-.36,plancher:.0},boite:[-.55,-2.15,.60,1.05,.62]},
 remorqueuse:{f:'remorque',e:.80,col:'#e0a100',ph:.75,fr:.95,t:'jaune',S:{z:[2.50,3.70],y:[.80,1.83],yv:1.62,x:.84,pb:[3.92,3.62],fond:2.16,plancher:.18}}};
/* la boîte du pick-up, pour y asseoir du monde ou un chien : [avant, arrière, plancher, haut, demi-largeur] en mètres du jeu */
export const boiteDe=cle=>{const n=NEUFS[cle];return n?.boite?n.boite.map(v=>v*n.e):null};
/* peinturer un modèle qui a pas de matière « peinture » : on repeint juste ce qui est blanc (ou jaune) dans l’image */
function repeint(m,sorte){const u={tc:{value:new THREE.Color('#fff')},tk:{value:0}};m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 tc;uniform float tk;').replace('#include <map_fragment>',`#include <map_fragment>
 {float M=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),n=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));${sorte==='gris'?'float w=smoothstep(.10,.22,n)*(1.-smoothstep(.10,.22,M-n));diffuseColor.rgb=mix(diffuseColor.rgb*1.7,tc*min(1.2,.55+M*1.9),w*tk);':sorte==='jaune'?'float w=smoothstep(.35,.6,(M-n)/max(M,.001))*step(.12,M)*step(diffuseColor.b,diffuseColor.g)*step(diffuseColor.g*.99,diffuseColor.r)*smoothstep(.30,.42,diffuseColor.g/max(diffuseColor.r,.001));diffuseColor.rgb=mix(diffuseColor.rgb,tc*min(1.25,M*1.25),w*tk);':'float w=smoothstep(.30,.55,n)*(1.-smoothstep(.06,.16,M-n));diffuseColor.rgb=mix(diffuseColor.rgb,tc*M*1.06,w*tk);'}}`)};m.customProgramCacheKey=()=>'repeint'+sorte;m.userData.u=u;return m}
/* p : le groupe du véhicule ; o : { couleur, finir, reglage, mags, vitres, mesurer, accessoires, neon, ajouts } */
export function carrosse(p,cle,o){const N=NEUFS[cle],K=N.e;const reserve=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.3,4.2),new THREE.MeshBasicMaterial({visible:false}));reserve.position.y=.65;reserve.name='reserve';p.add(reserve);let pret=null;
 const habiller=()=>{if(!pret)return;const c=o.reglage()||{},{peint,rep,vitre,jante,roues,acc,cab,I,ou}=pret,T=o.teinteDe(c);
  if(peint){peint.color.set(T||N.col);o.finir(peint,c)}else if(rep){rep.userData.u.tk.value=T||N.t==='blanc'?1:0;rep.userData.u.tc.value.set(T||N.col);o.finir(rep,c)}
  vitre.color.set(o.vitres[c.v||0]||'#28323d');const g=o.mags[c.r||0];jante.color.set(g?g[0]:'#ffffff');if(!g&&N.t==='blanc')jante.color.set('#b9bec5');if(g){jante.metalness=g[1];jante.roughness=g[2]}else{jante.metalness=pret.j0[0];jante.roughness=pret.j0[1]}
  /* les gros pneus lèvent le char pour vrai : jamais une roue dans l’aile */const gros=c.p?1.20:1;let dy=0;for(const r of roues){const R=r.r*gros;r.pivot.scale.set(c.p?1.12:1,gros,gros);r.pivot.position.y=R;const jeu=r.jeu;dy=Math.max(dy,2*R-(2*r.r+jeu)+.045)}dy=c.p?dy:0;
  if(c.h===1)dy+=.10;else if(c.h===2&&!c.p)dy=-Math.max(0,Math.min(.075,...roues.map(r=>r.jeu-.012)));pret.dy=dy;cab.position.y=dy;acc.position.y=dy;pret.serie.position.y=dy;ou?.vitres();
  for(const q of[...acc.children]){acc.remove(q);q.traverse(m=>m.geometry?.dispose())}o.accessoires(acc,c,I);o.neon(p,I.larg,I.L,c.n||0)};
 p.userData.habiller=habiller;
 let on_='';p.userData.lumieres=(on,eclat,frein)=>{if(!pret)return;const n=eclat?2:on,c=n+'|'+frein;if(c===on_)return;on_=c;const{lum,I}=pret;if(n||frein)p.add(lum.g);else lum.g.removeFromParent();for(const h of lum.av){h.visible=!!n;h.scale.setScalar(n===2?1.5:.95)}lum.sol.visible=!!n;lum.sol.material.opacity=n===2?.7:.4;for(const h of lum.ar){h.visible=!!n||frein;h.material.opacity=frein?1:.45;h.scale.setScalar(frein?.8:.5)}void I};
 p.userData.patiner=(d,av)=>{if(!pret)return;for(const r of pret.roues)if(!!r.av===av){r.ang=(r.ang+d/(r.pivot.position.y||r.r))%6.2831853;r.tourne.rotation.x=r.ang}};
 p.userData.rouler=(d,volant)=>{if(!pret)return;for(const r of pret.roues){r.ang=(r.ang+d/(r.pivot.position.y||r.r))%6.2831853;r.tourne.rotation.x=r.ang;if(r.av)r.pivot.rotation.y+=(volant*.46-r.pivot.rotation.y)*.3}};
 charger(N.f).then(M=>{const cab=new THREE.Group(),acc=new THREE.Group(),serie=new THREE.Group(),G={},E=new THREE.Matrix4().makeScale(K,K,K);cab.name='caisse';
  M.corps.updateMatrixWorld(true);M.corps.traverse(q=>{if(!q.isMesh)return;const g=enFlot(q.geometry).applyMatrix4(q.matrixWorld).applyMatrix4(E);for(const n in g.attributes)if(!/^(position|normal|uv)$/.test(n))g.deleteAttribute(n);(G[q.material.name]||=[q.material,[]])[1].push(g)});
  const mats={},corps=[];let verre=null;const mel=L=>L.length>1?mergeGeometries(L.map(g=>g.index?g.toNonIndexed():g)):L[0];
  for(const n of['peinture','caisse','vitre'])if(G[n]){const m=mats[n]=G[n][0].clone(),q=new THREE.Mesh(mel(G[n][1]),m);q.castShadow=n!=='vitre';q.receiveShadow=true;cab.add(q);if(n==='vitre')verre=q;else corps.push(q)}
  const jante=G.caisse[0].clone();if(N.t==='blanc'){jante.metalness=.75;jante.roughness=.3;jante.metalnessMap=jante.roughnessMap=null}if(N.t)repeint(mats.caisse,N.t);if(N.t&&mats.caisse.roughness>.6)mats.caisse.roughness=.5;
  const vitre=mats.vitre;vitre.metalness=.6;vitre.roughness=.07;vitre.transparent=false;vitre.opacity=1;
  p.add(cab,acc,serie);p.remove(reserve);
  /* les roues : une p’tite tour complète, le jeu entre le pneu pis l’aile mesuré par en dessous */const ray=new THREE.Raycaster(),roues=M.roues.map(r=>{const pivot=new THREE.Group(),tourne=new THREE.Group(),c=r.c.clone().multiplyScalar(K),R=r.r*K;pivot.position.set(c.x,R,c.z);pivot.add(tourne);r.o.updateMatrixWorld(true);r.o.traverse(q=>{if(!q.isMesh)return;const g=enFlot(q.geometry).applyMatrix4(q.matrixWorld).translate(-r.c.x,-r.c.y,-r.c.z).applyMatrix4(E),w=new THREE.Mesh(g,jante);w.castShadow=w.receiveShadow=true;tourne.add(w)});p.add(pivot);
   let jeu=.16;for(const dz of[0,.10,-.10])for(const dx of[0,.05]){ray.set(V(c.x+Math.sign(c.x)*dx,c.y,c.z+dz),V(0,1,0));const h=ray.intersectObjects(corps,false)[0];if(h)jeu=Math.min(jeu,h.point.y-(c.y+Math.sqrt(R*R-dz*dz)))}return{pivot,tourne,r:R,av:c.z>0,ang:0,jeu:Math.max(0,jeu)}});
  p.updateWorldMatrix(true,false);const b=new THREE.Box3();for(const q of corps){q.geometry.computeBoundingBox();b.union(q.geometry.boundingBox)}const L=b.max.z-b.min.z,H_=b.max.y,larg=Math.min(b.max.x-b.min.x,1.95*K);
  /* les mesures se prennent dans le repère du char */const w=new THREE.Group();const libre=[...corps,verre].map(q=>new THREE.Mesh(q.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})));w.add(...libre);const I=o.mesurer(w,libre,L,H_,larg,cle);
  /* le dessus de la cabine, pas l’arceau ni la galerie */if(N.S?.fond!==undefined){const r=new THREE.Raycaster();let t=0,n=0,z_=0;for(let z=N.S.fond+.12;z<N.S.pb[1]-.05;z+=.08){r.set(V(.22*K,9,z*K),V(0,-1,0));const h=r.intersectObjects(libre,false)[0];if(h){t+=h.point.y;z_+=z*K;n++}}if(n){I.toitY=t/n+.015;I.toitZ=z_/n}}
  if(cle==='gratte')o.ajouts(serie,cle,L,I.toitY,larg);
  {const q=new THREE.Mesh(geoOmbre(L,larg),matOmbre());q.renderOrder=-1;q.name='ombre';q.geometry.boundingBox=new THREE.Box3();p.add(q)}
  /* les phares pis les feux : attachés juste quand c’est allumé */const lg=new THREE.Group(),av=[],ar=[];for(const s of[1,-1]){const a=halo('#fff2cf',1);a.position.set(s*larg*.36,N.ph*K,b.max.z+.05);const r=halo('#ff2015',.6);r.position.set(s*larg*.38,N.fr*K,b.min.z-.05);lg.add(a,r);av.push(a);ar.push(r)}const sg=new THREE.PlaneGeometry(6,10).rotateX(-Math.PI/2).translate(0,.05,b.max.z+5);sg.boundingBox=new THREE.Box3();const sol=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:av[0].material.map,color:'#ffe9bd',transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}));lg.add(sol);
  let ou=null;if(N.S){const S={};for(const k in N.S){const v=N.S[k];S[k]=k==='k'?{x:v.x*K,y:v.y*K,z:v.z.map(q=>q*K)}:Array.isArray(v)?v.map(q=>q*K):typeof v==='number'?v*K:v}try{ou=ouvrants(p,cab,corps,verre,S,{couleur:()=>(o.reglage()||{}).in??N.in??0,teinte:()=>(o.reglage()||{}).v||0})}catch(e){console.warn('ouvrants',cle,e)}}
  pret={peint:mats.peinture||null,rep:N.t?mats.caisse:null,vitre,jante,j0:[jante.metalness,jante.roughness],roues,acc,serie,cab,I,ou,lum:{g:lg,av,ar,sol},dy:0};p.userData.roues=roues;/* les bosses */p.userData.usure=usureTole(p,{avant:()=>ou?.tailler?.(),sauf:q=>roues.some(r=>r.pivot===q)||q===serie||q===lg||q===I||q.name==='interieur'});habiller()}).catch(e=>console.warn('carrosse',cle,e))}
/* ---------- les 4 roues ---------- (les motoneiges reviennent quand on aura un vrai beau modèle) */
/* L : longueur, s : [hauteur du siège, recul], pe : inclinaison du dos, g : hauteur du guidon au-dessus du siège */
export const ENGINS={
 vtt:{f:'vtt1',emo:'🏍️',nom:'4 roues de travail',e:1.02,col:'#4d6b3c',t:'gris',s:[.82,-.16],g:.24,ph:.72,fr:.72},
 vttsport:{f:'vtt2',emo:'🏍️',nom:'4 roues sport',e:1,col:'#e8c21a',s:[.76,-.26],g:.30,ph:.62,fr:.70},
 vttcourse:{f:'vtt3',emo:'🏍️',nom:'4 roues de course',e:1,col:'#c01822',s:[.80,-.22],g:.28,ph:.66,fr:.72}};
/* tout ce qui se conduit à califourchon : pas d’intérieur, pas de portes */
export const SIMPLES=new Set(['quad',...Object.keys(ENGINS)]);
/* où s’assoit le conducteur : [hauteur du siège, recul, guidon] ; le 4 roues d’origine a déjà son monsieur */
export const siegeDe=cle=>{const n=ENGINS[cle];return n?[n.s[0]*n.e,n.s[1]*n.e,n.g]:null};
export function engin(p,cle,o){const N=ENGINS[cle],K=N.e;const reserve=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.1,2.4),new THREE.MeshBasicMaterial({visible:false}));reserve.position.y=.55;reserve.name='reserve';p.add(reserve);let pret=null;
 p.userData.habiller=()=>{if(!pret)return;const c=o.reglage()||{},T=o.teinteDe(c);if(pret.peint){pret.peint.color.set(T||N.col);o.finir(pret.peint,c)}else if(pret.rep){pret.rep.userData.u.tk.value=T||N.t!=='jaune'?1:0;pret.rep.userData.u.tc.value.set(T||N.col)}o.neon(p,pret.l,pret.L,c.n||0)};
 let on_='';p.userData.lumieres=(on,eclat,frein)=>{if(!pret)return;const n=eclat?2:on,c=n+'|'+frein;if(c===on_)return;on_=c;const{g,av,ar,sol}=pret.lum;if(n||frein)p.add(g);else g.removeFromParent();av.visible=!!n;av.scale.setScalar(n===2?1.4:.9);sol.visible=!!n;ar.visible=!!n||frein;ar.material.opacity=frein?1:.45};
 p.userData.patiner=(d,av)=>{if(!pret)return;for(const r of pret.roues)if(!!r.av===av){r.ang=(r.ang+d/r.r)%6.2831853;r.tourne.rotation.x=r.ang}};
 p.userData.rouler=(d,v)=>{if(!pret)return;for(const r of pret.roues){r.ang=(r.ang+d/r.r)%6.2831853;r.tourne.rotation.x=r.ang;if(r.av)r.pivot.rotation.y+=(v*.5-r.pivot.rotation.y)*.3}for(const t of pret.tourne)t.pivot.rotation.y+=(v*t.k-t.pivot.rotation.y)*.3};
 charger(N.f).then(M=>{const E=new THREE.Matrix4().makeScale(K,K,K),G={},mats={};M.corps.updateMatrixWorld(true);M.corps.traverse(q=>{if(q.isMesh)(G[q.material.name]||=[q.material,[]])[1].push(enFlot(q.geometry).applyMatrix4(q.matrixWorld).applyMatrix4(E))});
  const cab=new THREE.Group();for(const n in G){const m=mats[n]=G[n][0].clone();for(const g of G[n][1]){const q=new THREE.Mesh(g,m);q.castShadow=n!=='vitre';q.receiveShadow=true;if(n==='vitre'){m.transparent=true;m.opacity=.34;m.color.set('#8fa3ad');m.depthWrite=false;q.renderOrder=3}cab.add(q)}}if(N.t&&mats.caisse)repeint(mats.caisse,N.t);p.add(cab);p.remove(reserve);
  const jante=G.caisse?.[0]||Object.values(G)[0][0],roues=M.roues.map(r=>{const pivot=new THREE.Group(),tourne=new THREE.Group();pivot.position.copy(r.c).multiplyScalar(K);pivot.add(tourne);r.o.updateMatrixWorld(true);r.o.traverse(q=>{if(!q.isMesh)return;const w=new THREE.Mesh(enFlot(q.geometry).applyMatrix4(q.matrixWorld).translate(-r.c.x,-r.c.y,-r.c.z).applyMatrix4(E),jante);w.castShadow=w.receiveShadow=true;tourne.add(w)});p.add(pivot);return{pivot,tourne,r:r.r*K,av:r.c.z>0,ang:0}});
  /* le guidon pis les skis : ils suivent la direction */const tourne=M.tourne.map(r=>{const pivot=new THREE.Group();pivot.position.copy(r.c).multiplyScalar(K);r.o.updateMatrixWorld(true);r.o.traverse(q=>{if(!q.isMesh)return;const w=new THREE.Mesh(enFlot(q.geometry).applyMatrix4(q.matrixWorld).translate(-r.c.x,-r.c.y,-r.c.z).applyMatrix4(E),mats[q.material.name]||q.material);w.castShadow=w.receiveShadow=true;pivot.add(w)});p.add(pivot);return{pivot,k:r.ski?.42:.62}});
  const L=M.L*K,l=M.l*K;{const q=new THREE.Mesh(geoOmbre(L,l*.8),matOmbre());q.renderOrder=-1;q.geometry.boundingBox=new THREE.Box3();p.add(q)}
  const g=new THREE.Group(),av=halo('#fff2cf',.9),ar=halo('#ff2015',.45);av.position.set(0,N.ph*K,L*.36);ar.position.set(0,N.fr*K,-L/2-.02);const sg=new THREE.PlaneGeometry(4,8).rotateX(-Math.PI/2).translate(0,.05,L/2+4);sg.boundingBox=new THREE.Box3();const sol=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:av.material.map,color:'#ffe9bd',transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}));g.add(av,ar,sol);
  pret={peint:mats.peinture||null,rep:N.t?mats.caisse:null,roues,tourne,cab,L,l:Math.min(l,1.25),lum:{g,av,ar,sol}};p.userData.habiller()}).catch(e=>console.warn('engin',cle,e))}
