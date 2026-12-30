/* Le lien entre la vraie physique (machine3.js) pis le jeu : quel sol est sous chaque roue, les roches qu’on monte, le chauffeur qui se penche, les roues qui bougent, être pogné, virer à l’envers. */
import * as THREE from 'three';
import {machine3,machine3Peut,sorteDe,G0} from './machine3.js?v=2612300420';
import {hauteur,REL,trailA,raidir} from './relief.js?v=2612300420';
import {SAISON,bois,sable,eauA,nature,tondu} from './terrain.js?v=2612300420';
import {boueA,petite,trac,capable} from './horsroute.js?v=2612300420';
const bo=(v,a=0,b=1)=>v<a?a:v>b?b:v,doux=(a,b,x)=>{x=bo((x-a)/(b-a));return x*x*(3-2*x)};
/* le vrai sol du coin : 0 = roc, .5 = terre à roches, 1 = sable */const codeSol=(x,z)=>{const N=nature();if(!N.c)return .5;const i=bo(Math.round((x-N.x0)/N.pas-.5),0,N.W-1),j=bo(Math.round((z-N.z0)/N.pas-.5),0,N.H-1);return N.c[(j*N.W+i)*4+3]/240};
export function hors3(k){/* k : RX, mou(X,z), pluie(), troncs(x,z,r), dire, gicler(X,z,n,cap,f,eau), nuage?(…), pret() */
 let rug=0,roches=[],passe=0,auto=null,I=null,cle='',dernier=null,tR=0,colle=0,colleDit=0,envers=0,T=0,vueR=null,larg=null,sens=0,tBr=0,elan=0,tir=null,sautMax=0,leve=0,tEff=0,vx=0;const E4=new THREE.Matrix4(),Q1=new THREE.Quaternion(),Q2=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),O={};
 /* les p’tites bosses que le laser voit pas : racines, mottes, pierres */const bosses=(x,z)=>rug*(Math.sin(x*2.13+z*1.31)*Math.sin(z*2.71-x*.93)*.62+Math.sin(x*5.3+z*1.7)*Math.sin(z*4.6-x*2.2)*.38);
 function haut(x,z){let h=hauteur(x,z)+(rug?bosses(x,z):0);for(const r of roches){const a=(x-r.x)/r.r,b=(z-r.z)/r.r,q=1-a*a-b*b;if(q>0){const y=r.y+r.h*Math.sqrt(q);if(y>h)h=y}}return h}
 function sol(x,z,s,o){const hiver=SAISON.value<.5,m=k.mou(k.RX+x,z),pl=k.pluie?.()||0,cap=capable(cle);s.eau=0;s.neige=0;s.glace=0;s.nettoie=0;s.creuse=1;s.chute=.10;s.rug=0;
  if(m<.01){/* la rue, une entrée, un pont */s.t='dur';if(hiver){s.mu=.50;s.K=.12;s.mou=.012;s.cr=.02;s.neige=1}else{s.mu=.94-.20*Math.min(1,pl);s.K=.07;s.mou=0;s.cr=.013}return s}
  const tr=trailA(x,z),dans=tr&&tr.d<1.15,e=eauA(x,z);
  if(e<-.15){if(hiver){s.t='glace';s.mu=.17;s.K=.05;s.mou=0;s.cr=.012;s.glace=1;return s}/* le gué : des roches rondes, l’eau retient */s.t='eau';s.mu=.52;s.K=.14;s.mou=.02;s.cr=.04;s.eau=bo(-e*.34,0,1);s.rug=.05;return s}
  const b=m>.2?boueA(x,z):0;
  if(hiver){s.neige=1;if(dans){const g=tr.b>.35?bo((tr.b-.35)/.3):0;/* la trail tapée ; les trous sont gelés */s.t=g>.5?'glace':'tapee';s.mu=.54-.30*g;s.K=.13-.06*g;s.mou=.03*(1-g);s.cr=.026;s.glace=g>.5?1:0;s.rug=.018}
   else{const bo_=bois(x,z);s.t='poudre';s.mu=.47;s.K=.20;s.mou=(bo_>3?.15:.12)+.05*Math.sin(x*.05)*Math.sin(z*.043);s.cr=.03;s.creuse=.8;s.rug=.03;s.chute=.05}return s}
  const c=codeSol(x,z),sa=Math.max(sable(x,z),doux(.66,.90,c)),ro=1-doux(.10,.34,c);
  if(b>.04){/* la bouette : ça glisse, ça cale, mais des gros crampons qui virent vite se vident pis mordent */s.t='bouette';s.mu=(.33+.13*cap)*(1-.25*b)+.10*(1-b);s.K=.34;s.mou=.05+.25*b;s.cr=.05;s.nettoie=.25+.45*cap;s.creuse=1.15-.55*cap;s.chute=.04;s.rug=.02;if(b<.35){const q=b/.35;s.mu=.60*(1-q)+s.mu*q;s.mou*=q;s.K=.14*(1-q)+s.K*q}return s}
  if(dans){s.t=sa>.5?'sable':ro>.5?'roc':'trail';s.mu=.70+.10*ro-.13*sa-.10*Math.min(1,pl);s.K=.115+.07*sa-.02*ro;s.mou=.012+.045*sa+.02*pl;s.cr=.028+.018*sa;s.rug=.018+.02*ro}
  else{const w=bois(x,z),g=m<.5&&tondu(x,z)<4;s.t=g?'gazon':sa>.5?'sable':ro>.5?'roc':'bois';s.mu=(g?.62:.58)+.12*ro-.10*sa-.10*Math.min(1,pl);s.K=.13+.06*sa;s.mou=g?.008:.025+.05*sa+.025*pl;s.cr=g?.028:.045+.012*sa;s.rug=g?.008:w>3?.040:.028}
  return s}
 /* les traces, par sorte de sol : profondeur de base, par pouce d’enfoncement, bourrelet, terre à nu, ce que le patinage ajoute (creux, terre) */const TR={poudre:[.48,2.8,.80,0,.03,.02],tapee:[.20,2.2,.34,0,.03,.03],bouette:[.52,2.0,1,1,.03,.1],sable:[.34,2.6,.75,.10,.04,.05],trail:[.20,2.4,.32,.18,.03,.09],bois:[.26,2.4,.34,.30,.05,.16],gazon:[.16,1.8,.14,.06,.05,.20]};
 const M=machine3({haut,sol});
 /* mesurer la machine une fois : où sont les roues, leur grosseur */const MES=new Map();
 function mesurer(g,dim){const J=g.userData.int,rs=J.userData.roues||[];let R=[];for(const r of rs){const p=r.pivot.position;let l=0;r.tourne?.traverse(o=>{if(o.isMesh&&o.geometry){o.geometry.boundingBox||o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;l=Math.max(l,Math.min(.45,b.max.x-b.min.x))}});R.push({x:p.x,y:r.y0??r.r,z:p.z,r:r.r*(r.pivot.scale.y||1),l:Math.max(.13,Math.min(l||.25,.42)*.9),av:p.z>0})}
  const c=g.userData.cle;let H=MES.get(c);if(!H){const b=new THREE.Box3();J.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(J.matrixWorld).invert(),q=new THREE.Box3();J.traverse(o=>{if(!o.isMesh||o.name==='ombre'||o.name==='neon'||o.name==='reserve'||o.material?.blending===THREE.AdditiveBlending||!o.geometry)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();if(o.geometry.boundingBox.isEmpty())return;q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv);b.union(q)});H=b.isEmpty()?1.2:bo(b.max.y,.8,2.5);MES.set(c,H)}
  if(!R.length&&sorteDe(c)!=='neige')R=[[.5,1],[-.5,1],[.5,-1],[-.5,-1]].map(([x,z])=>({x:x*1.04*dim[0]/.52*.5/.5,y:.31,z:z*dim[1]*.64,r:.31,l:.24,av:z>0}));return{roues:R,l:dim[0],L:dim[1],H}}
 const la=(g,X)=>!!g&&machine3Peut(g.userData.cle)&&k.la(X)&&REL.on&&!!REL.H;
 const detendre=I=>{raidir(I,false);I.userData.libre=false;I.position.y=0;I.rotation.set(0,0,0);for(const o of I.userData.auSol_||[]){o.m.position.copy(o.p);o.m.quaternion.copy(o.q);if(o.m.name==='ombre')o.m.visible=true}};
 /* les chars stationnés : ils gardent leur vraie pose dans la côte, tant que personne les bouge */const gares=new Map();
 const partir=g=>{const o=gares.get(g);if(o){gares.delete(g);detendre(o.I);o.I.userData.articuler?.([0,0,0,0],1)}};
 function veiller(){for(const[g,o]of gares)if(!g.parent||g.userData.int!==o.I||Math.abs(g.position.x-o.x)>.02||Math.abs(g.position.z-o.z)>.02||Math.abs(g.rotation.y-o.c)>.01||!la(g,g.position.x))partir(g)}
 function quitter(stationne){if(!auto)return false;let garde=false;REL.passe=0;for(const o of k.chauffeur?.()||[])raidir(o,false);const g=auto,J=I;
  if(stationne&&la(g,g.position.x)){/* il finit de se poser, le frein serré */const x=g.position.x-k.RX,z=g.position.z,c=g.rotation.y;pres(x,z);M.heurter(x,z,Math.atan2(Math.sin(c-dernier.c),Math.cos(c-dernier.c)),0,0,1);for(let i=0;i<45;i++)M.avancer(.033,{gaz:0,frein:1,recul:0,main:true,dir:0,direct:false,A:1,P:1,V:5,D:8,fr:12,mu:1,trac:'4',aide:1,mi:.06});M.pose(O);const t=M.etat;if(t.debout>.6&&Math.hypot(O.x-x,O.z-z)<.8){camper(O.x,O.z,.033,0);raidir(J,{get dy(){return hauteur(x,z)-REL.h0}});gares.set(g,{I:J,x:g.position.x,z,c});garde=true;J.userData.libre=false}}
  if(!garde&&J)detendre(J);auto=I=null;cle='';dernier=null;tir=null;leve=0;colle=0;roches=[];return garde}
 function prendre(g,dim,D){if(auto===g&&cle===g.userData.cle&&vueR===g.userData.int.userData.roues)return;quitter();if(gares.has(g)){const o=gares.get(g);gares.delete(g);raidir(o.I,false)}auto=g;I=g.userData.int;cle=g.userData.cle;vueR=I.userData.roues;const m=mesurer(g,dim);m.wf=D.wf;M.monter(cle,m,(D.kg||400)+(sorteDe(cle)==='truck'?80:85));I.userData.libre=true;passe=Math.max(.24,...M.roues.map(o=>o.r))*(sorteDe(cle)==='truck'?1.12:1.0);dernier=null}
 const pres=(x,z)=>{roches.length=0;for(const o of k.troncs(x,z,5.5))if(o.h!==undefined&&o.h<=passe&&o.h>.02)roches.push({x:o.x,z:o.z,r:o.r*1.02,h:o.h,y:hauteur(o.x,o.z)})};
 /* ---- une image ---- e : {dt, gaz, frein, recul, main, dir, direct, D (profil), sup, coupe, tire, trac, aide, v (la vitesse que le jeu connaît), lat, bas…} ; rend la place voulue */
 function conduire(g,dim,e){prendre(g,dim,e.D);const x=g.position.x-k.RX,z=g.position.z,c=g.rotation.y,dt=e.dt;T+=dt;REL.passe=passe;
  if(!dernier||Math.hypot(x-dernier.x,z-dernier.z)>.35||Math.abs(Math.atan2(Math.sin(c-dernier.c),Math.cos(c-dernier.c)))>.5){rug=0;pres(x,z);M.poser(x,z,c,e.v||0);dernier={x,z,c,v:e.v||0,l:0}}
  /* le reste du jeu a freiné ou bougé le char (un enfant, une boîte à malle…) */if(Math.abs(e.v-dernier.v)>.03||Math.abs(e.lat-dernier.l)>.03||Math.hypot(x-dernier.x,z-dernier.z)>.002||Math.abs(c-dernier.c)>.002)M.heurter(x,z,Math.atan2(Math.sin(c-dernier.c),Math.cos(c-dernier.c)),e.v,e.lat,1);
  if((tR-=dt)<0){tR=.12;pres(x,z)}
  const D=e.D,st=sorteDe(cle),truck=st==='truck'||st==='cote',bas=petite.on&&truck,s0=M.roues[M.roues.length-1].sol,cp=capable(cle);
  /* brasser : gaz, recul, gaz, recul… la roue tasse sa pente pis remonte dessus */{const s=e.gaz>.2?1:e.recul>.2?-1:0;if(s&&s!==sens&&sens&&(colle>.3||elan>0)){elan=Math.min(8,elan+1);for(const o of M.roues){o.cr*=.40;o.e*=.70}tBr=1.9}if(s)sens=s;/* tant qu’il avance, il garde son élan */tBr=Math.max(0,tBr-(Math.abs(M.etat.v)>.55&&s?dt*.3:dt));if(!tBr)elan=0}
  const A=(D.veut||D.a0*1.3)*1.18*(e.sup||1)*(e.coupe?.45:1),P=D.P*(e.sup||1)*(e.coupe?.5:1);
  M.avancer(dt,{gaz:e.gaz,frein:e.frein,recul:e.recul,main:e.main,dir:e.dir,direct:e.direct,A:(e.tire!==undefined&&e.tire!==null?Math.min(A,D.P*e.tire*(e.sup||1)*1.05):A)*(tBr>0?1.35:1),P,V:D.V*(st==='neige'?1:1),D:D.D,fr:D.fr*1.42*(st==='neige'?.75:1),mu:(e.mu||1)*(1+.13*elan)*(SAISON.value<.5&&(st==='vtt'||st==='quad'||st==='vttsport'||st==='vttcourse'||st.startsWith('vtt3'))?1.12:1),trac:e.trac,bar:trac.bar&&truck,bas,vb:petite.mx,mou:trac.mou,aide:e.aide,fou:e.fou,mi:st==='neige'?.08:truck?.07:.05,tire:tir,tas:Math.min(1,elan/6)});
  const t=M.etat;rug+=((M.roues.reduce((a,o)=>a+(o.sol.rug||0),0)/M.roues.length)-rug)*Math.min(1,dt*6);
  /* pogné : les roues virent, le char bouge pas */const veut=e.gaz>.3||e.recul>.3,vt=Math.abs(t.v);if(veut&&vt<.45&&t.creux>.05&&t.contacts>1)colle=Math.min(2.4,colle+dt);else if(vt>.9||!veut&&t.creux<.05)colle=Math.max(0,colle-dt*(vt>.9?4:.4));
  if(colle>1.5&&T-colleDit>9){colleDit=T;k.dire(k.winch(cle)?'🟤 T’es pogné ! Brasse-le : gaz, recul, gaz, recul. Sinon, sors le winch 🪝':'🟤 T’es pogné ! Brasse-le : gaz, recul, gaz, recul',4600)}
  /* couché ou à l’envers : on le remet sur ses roues */if(t.tVire>1.05){if(envers<T-6)k.dire('🙃 T’as viré ! On le remet sur ses roues.',2400);envers=T;M.redresser()}
  M.pose(O);return O}
 /* la caisse, les roues pis l’ombre à leur place */function camper(x,z,dt,dir){const t=M.etat;
  /* la caisse : sa vraie place dans les airs, comparée au sol sous le chauffeur */const y=O.y-hauteur(x,z);const m=O.m;E4.set(m[0],m[1],m[2],0,m[3],m[4],m[5],0,m[6],m[7],m[8],0,0,0,0,1);I.position.set(0,y-.025,0);I.quaternion.setFromRotationMatrix(E4);I.updateMatrix();leve+=(Math.max(-.2,y)-leve)*Math.min(1,dt*(y>leve?9:6));
  /* chaque roue à sa hauteur, à sa vitesse */const rs=I.userData.roues||[],W=M.roues,n=rs.length;I.userData.rouler?.(t.tour*dt,dir);if(n&&n===W.length){const h=[0,0,0,0];for(let i=0;i<n;i++){const r=rs[i],o=W[i];h[(r.av?0:2)+(r.pivot.position.x>0?0:1)]=o.c-o.aff;r.ang=o.ang;if(r.tourne)r.tourne.rotation.x=(r.s||1)*o.ang}I.userData.articuler?.(h,1)}
  const L_=I.userData.auSol_||(I.userData.auSol_=(()=>{const L=[];I.traverse(m=>{if(m.name==='ombre'||m.name==='neon')L.push({m,p:m.position.clone(),q:m.quaternion.clone()})});return L.filter(o=>o.m.parent===I)})());if(L_.length){Q1.copy(I.quaternion).invert();for(const o of L_){o.m.position.copy(o.p).sub(I.position).applyQuaternion(Q1);o.m.quaternion.copy(Q1).multiply(o.q);if(o.m.name==='ombre')o.m.visible=y<.5&&t.debout>.5}}}
 /* après que le jeu a dit si la place est libre : v, lat = ce qui reste de vitesse */
 function placer(g,X,z,cap,v,lat,touche,dt,dir){const t=M.etat;if(touche){const o=O,dc=Math.atan2(Math.sin(cap-o.cap),Math.cos(cap-o.cap)),f=Math.max(0,Math.hypot(t.v,t.lat)-Math.hypot(v,lat));M.heurter(X-k.RX,z,dc,v,lat,.45);/* le coup : la caisse pique du bon bord */if(f>1.5){const q=Math.min(1,f/9),b=touche[1]||0,a=touche[0]||0,R=M.R;M.pousser(0,.5*q,0,(R[0]*b*1.6-R[2]*-a*1.2)*q,-a*b*1.3*q,(R[6]*b*1.6-R[8]*-a*1.2)*q)}M.pose(O)}
  dernier={x:X-k.RX,z,c:cap,v,l:lat};
  camper(X-k.RX,z,dt,dir);
  raidir(I,true);
  /* les traces dans le mou */if(k.orn)for(let i=0;i<M.roues.length;i++){const o=M.roues[i],s=o.sol,T_=TR[s.t];if(!T_||o.air||t.enAir||o.chenille&&i<M.roues.length-1){k.orn.lever(i);continue}const gl=o.ski?0:o.gli,p=T_[0]+o.e*T_[1]+Math.min(.25,gl*T_[4]);k.orn.rouler(i,o.x_,o.z_,o.l*(o.ski?.42:.5),p,T_[2]+Math.min(.5,gl*.05)*T_[2]*2,T_[3]+Math.min(1,gl*T_[5]),o.ski?'ski':o.chenille?'chenille':o.av&&t.v>=0?'avant':'pneu')}
  /* ce qui revole */const W=M.roues,n=(I.userData.roues||[]).length;if((tEff-=dt)<0&&t.contacts){tEff=.045;const v_=Math.abs(t.v);for(const o of W){if(o.air||o.ski&&v_<5)continue;const s=o.sol,gl=o.gli;if(s.t==='bouette'&&(gl>1||v_>1.6))k.gerbe?.(k.RX+o.x_,o.z_,cap,gl*Math.sign(o.u-t.v||1),t.v,Math.sign(o.x||1),false,bo(s.mou*3.4,.3,1));else if(s.t==='eau'&&v_>.8)k.gerbe?.(k.RX+o.x_,o.z_,cap,gl,t.v,Math.sign(o.x||1),true,1);else if(s.t==='poudre'&&(v_>3||gl>2)&&!o.av)k.poudre?.(k.RX+o.x_,o.z_,cap,bo(.25+v_*.05+gl*.05,.2,1.3));else if((s.t==='sable'||s.t==='trail'||s.t==='bois')&&(gl>2.2||v_>7)&&!o.av)k.poussiere?.(k.RX+o.x_,o.z_,cap,bo(gl*.08+v_*.03,.15,1),s.t)}}
  const u=I.userData.usure;if(u?.embouer){const s=W[n?n-1:0].sol;if(s.t==='bouette'&&Math.abs(t.v)>.8)u.embouer(dt*(.03+.007*Math.min(8,Math.abs(t.v))));else if(s.t==='eau')u.embouer(-dt*.12)}
  return t}
 /* le chauffeur : assis dessus, penché avec, son corps qui travaille */
 function asseoir(P,q){if(!auto||!I)return false;const t=M.etat,z_=vA.set((q[3]||0)+t.lean[0]*.9,q[0]-.84,q[1]+t.lean[1]*.8).applyQuaternion(I.quaternion),c=auto.rotation.y;P.position.set(auto.position.x+Math.cos(c)*z_.x+Math.sin(c)*z_.z,I.position.y+z_.y,auto.position.z-Math.sin(c)*z_.x+Math.cos(c)*z_.z);Q1.setFromAxisAngle(Y,c);Q2.setFromEuler(eA.set(t.lean[1]*.7,0,-t.lean[0]*1.25));P.rotation.order='YXZ';P.quaternion.copy(Q1).multiply(I.quaternion).multiply(Q2);raidir(P,true);return true}
 const vA=new THREE.Vector3(),eA=new THREE.Euler();
 return{veiller,RX:k.RX,get tour(){return M.etat.tour},la,conduire,placer,asseoir,quitter,M,sol,haut,get actif(){return!!auto},get etat(){return auto?{...M.etat,colle,leve,m:k.mou(auto.position.x,auto.position.z),b:M.roues.reduce((a,o)=>Math.max(a,o.sol.t==='bouette'?o.sol.mou*3.6:0),0)}:null},get colle(){return colle>1.1},get leve(){return auto?leve:0},
  /* le câble : tire vers ce point-là (carte), f = la force */tirer(ax,az,f){if(!auto||!f){tir=null;return}const o=O,dx=ax-o.x,dz=az-o.z,dy=hauteur(ax,az)+.9-(o.y+.45),l=Math.hypot(dx,dz,dy)||1;tir=[dx/l*f,dy/l*f,dz/l*f,M.L*.62]},
  lancer(f,tr){if(auto)M.lancer(f,tr)}}}
