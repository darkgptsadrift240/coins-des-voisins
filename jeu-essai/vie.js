/* La vie au party : boire sa bière, manger son blé d’Inde, le bûcheron qui s’occupe du feu, le jongleur de boules de feu. */
import * as THREE from 'three';
import {personne,plusDeGestes,bras} from './foule.js?v=2612230202';
import {bete,ESPECES} from './sauvages.js?v=2612230202';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),borne=(x,a,b)=>Math.max(a,Math.min(b,x)),liss=x=>{x=borne(x,0,1);return x*x*(3-2*x)},HAUT=V(0,1,0);

/* ---------- la bouche, pis porter une affaire à sa bouche ---------- */
const qm=new THREE.Quaternion(),qn=new THREE.Quaternion(),ma=new THREE.Matrix4(),mb=new THREE.Matrix4(),UN=V(1,1,1);
export function bouche(I){const T=I.os.Head;T.updateWorldMatrix(true,false);if(!I.oBouche){/* où est la bouche par rapport à l’os de la tête, au repos */const q=I.rest?I.rest.Head.mq.clone().multiply(I.rest.Head.q):new THREE.Quaternion().setFromRotationMatrix(I.mesh.skeleton.boneInverses[I.mesh.skeleton.bones.indexOf(T)].clone().invert());I.oBouche=V(0,-.004,.118).applyQuaternion(q.invert())}
 return I.oBouche.clone().applyQuaternion(T.getWorldQuaternion(qm)).add(T.getWorldPosition(V()))}
/* pose un objet dans le monde (base en p, son axe +y vers d), même s’il est accroché à la main */
const poserMonde=(o,p,d,tour=0)=>{qn.setFromUnitVectors(HAUT,d);if(tour)qn.multiply(qm.setFromAxisAngle(HAUT,tour));ma.compose(p,qn,UN);o.parent.updateWorldMatrix(true,false);mb.copy(o.parent.matrixWorld).invert().multiply(ma);mb.decompose(o.position,o.quaternion,o.scale)};
/* u : 0 = tenu devant soi, 1 = à la bouche. cap : où la personne regarde. */
export function porter(I,o,sorte,u,cap,t=0){const f=V(Math.sin(cap),0,Math.cos(cap)),d=V(-Math.cos(cap),0,Math.sin(cap)),B=bouche(I),H=I.os.Spine2.getWorldPosition(V());u=liss(u);
 if(sorte==='biere'){const dir=HAUT.clone().lerp(f.clone().multiplyScalar(-.86).addScaledVector(HAUT,-.34),liss(u*1.5-.5)).normalize(),bas0=H.clone().addScaledVector(d,.20).addScaledVector(f,.27).addScaledVector(HAUT,-.24),tip=B.clone().addScaledVector(f,.012),base=bas0.lerp(tip.clone().addScaledVector(dir,-.226),u),prise=base.clone().addScaledVector(dir,.075);
  bras(I,'R',prise.clone().addScaledVector(d,.055+.035*u).addScaledVector(HAUT,-.035-.04*u).addScaledVector(f,-.045+.085*u),V(0,-1,0).addScaledVector(d,.5).addScaledVector(f,-.2));poserMonde(o,base,dir)}
 else{/* le blé d’Inde : à deux mains, on grignote de gauche à droite */const g=u>.95?Math.sin(t*2.1)*.045:0,axe=d.clone().multiplyScalar(-1),c0=H.clone().addScaledVector(f,.30).addScaledVector(HAUT,-.10),C=c0.lerp(B.clone().addScaledVector(f,.022).addScaledVector(d,g),u);
  for(const[c,s]of[['R',1],['L',-1]])bras(I,c,C.clone().addScaledVector(d,s*.165).addScaledVector(HAUT,-.075).addScaledVector(f,.035),V(0,-1,0).addScaledVector(d,s*.75));poserMonde(o,C.clone().addScaledVector(HAUT,u>.95?Math.abs(Math.sin(t*9))*.006:0),axe,t*.9)}}
/* un blé d’Inde qu’on peut manger : les grains partent, le coton reste */
export function epi(grains,matG){const g=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(.0165,.0175,.19,12),new THREE.MeshStandardMaterial({color:'#efe3b8',roughness:.9})),j=new THREE.Mesh(grains,matG);g.add(c,j);g.traverse(o=>{o.castShadow=true});g.userData.reste=r=>{j.visible=r>.02;j.scale.y=Math.max(.02,r);j.position.y=-.1*(1-r)};return g}
/* doigts pliés, pris dans le geste de boire */
export function serrer(I,A,k){for(const c of k)for(const n in A)if(n.startsWith(c+'_Finger')&&I.os[n]){const q=A[n];I.os[n].quaternion.set(q[0],q[1],q[2],q[3]).normalize()}}

export function vie(c){
const {G,M,met,toile,haut,obst,petit,RX,FEU,k,flamber,biere,lampes,dire}=c;let T=0;const MARCHEURS=[];
/* ---------- quelqu’un qui suit sa routine ---------- */
function routine(I,etapes){const o={I,i:-1,t:0,e:null,obs:[I.racine.position.x,I.racine.position.z,.34],cap:I.racine.rotation.y,arret:0,mains:null};I.libre=true;obst.push(o.obs);MARCHEURS.push(o);I.routine=o;const f_=I.nom[0]==='f'?'f_':'m_';
 const geste=(n,w={})=>{if(I.geste!==f_+n)I.jouer(f_+n,w)};
 o.suivante=()=>{o.i=(o.i+1)%etapes.length;o.e=etapes[o.i];o.t=0;o.fait=false;if(o.e.geste)geste(o.e.geste,{fondu:.35});if(o.e.debut)o.e.debut(o)};
 o.maj=(dt,p)=>{const e=o.e,q=I.racine.position;o.t+=dt;if(e.va){const dx=e.va[0]-q.x,dz=e.va[1]-q.z,d=Math.hypot(dx,dz),dp=Math.hypot(p.x-RX-q.x,p.z-q.z),vers=(p.x-RX-q.x)*dx+(p.z-q.z)*dz>0;
    /* t’es dans son chemin : y attend, pis y contourne après un bout */if(dp<.95&&vers&&o.arret<4){o.arret+=dt;geste('idle_breathe_01');return}if(dp>1.6)o.arret=0;
    if(d<.09){o.suivante();return}geste(e.pas||'walk_neutral',{fondu:.25});const v=(I.pas||1.2)*.98,cap=Math.atan2(dx,dz),a=Math.atan2(Math.sin(cap-o.cap),Math.cos(cap-o.cap));o.cap+=a*Math.min(1,dt*7);const s=Math.min(d,v*dt*Math.max(.15,Math.cos(a)));q.x+=dx/d*s;q.z+=dz/d*s;q.y=haut(q.x,q.z)}
   else{if(e.face!==undefined){const a=Math.atan2(Math.sin(e.face-o.cap),Math.cos(e.face-o.cap));o.cap+=a*Math.min(1,dt*5)}if(e.a&&!o.fait&&o.t>e.a){o.fait=true;e.fait(o)}if(o.t>e.s)o.suivante()}
   I.racine.rotation.y=o.cap;o.obs[0]=q.x;o.obs[1]=q.z};
 o.suivante();return o}

/* ---------- le bois de chauffage pis le bûcheron ---------- */
const TAS=[.2,-5.0],ATT=[.8,-4.0],PRES=[5.05,-4.85];let buches=[],vol=null,tison=null;const ecorce=M('#5a4232',{roughness:1}),coupe=M('#c79a62',{roughness:.85}),gB=new THREE.CylinderGeometry(.062,.068,.5,10);
const buche=()=>{const o=new THREE.Mesh(gB,[ecorce,coupe,coupe]);o.castShadow=true;return o};
function tas(){const g=new THREE.Group();g.position.set(TAS[0],haut(...TAS),TAS[1]);g.rotation.y=.35;G.add(g);for(let r=0,n=0;r<4;r++)for(let i=0;i<7-r;i++,n++){const o=buche();o.rotation.set(Math.PI/2,((n*37)%11-5)*.02,0);o.rotation.order='YXZ';o.position.set((i-(6-r)/2)*.142,.07+r*.122,((n*13)%7-3)*.008);g.add(o)}for(const s of[-1,1])met(new THREE.CylinderGeometry(.022,.026,.62,7),M('#6d747c',{metalness:.5,roughness:.5}),s*.54,.3,0,g);obst.push([TAS[0]-.3,TAS[1]+.1,.33],[TAS[0]+.3,TAS[1]-.1,.33]);
 /* la hache plantée dans sa bûche */const b=met(new THREE.CylinderGeometry(.2,.22,.4,16),[ecorce,coupe,coupe],TAS[0]+1.0,.2+haut(TAS[0]+1,TAS[1]),TAS[1]+.1);const m=met(new THREE.CylinderGeometry(.014,.018,.62,8),M('#b98a52'),.1,.44,0,b);m.rotation.z=-.62;const l=met(new THREE.BoxGeometry(.15,.075,.022),M('#aeb6bf',{metalness:.8,roughness:.3}),-.055,.245,0,b);l.rotation.z=.95;obst.push([TAS[0]+1,TAS[1]+.1,.3])}
function lancer(o){const b=o.mains;o.mains=null;if(!b)return;b.updateWorldMatrix(true,false);G.attach(b);vol={b,t:0,p:b.position.clone(),r:b.rotation.x}}
async function bucheron(){tas();const I=await personne('bucheron');I.surnom='Ti-Bois';I.dits=['Un bon feu, ça se nourrit comme un ami : souvent, pis avec du bon stock.','C’est de l’érable, ça. Ça chauffe en titi.','Tasse-toi un brin, j’ai une bûche à mettre.','J’ai fendu ça moi-même à matin.','Laisse-moi faire le feu, toi, occupe-toi du blé d’Inde.'];I.racine.position.set(ATT[0],haut(...ATT),ATT[1]);G.add(I.racine);
 tison=new THREE.Group();const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.015,1.15,7).translate(0,.575,0),M('#4a372a',{roughness:1})),bo=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:'#ff7a2a'}));bo.position.y=1.15;tison.add(m,bo);tison.visible=false;I.os.R_Hand.add(tison);
 const face=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
 routine(I,[{geste:'crouch_gestic',face:face(ATT,TAS),s:2.6,a:1.5,fait:o=>{const b=buche();G.add(b);o.mains=b}},{va:PRES},{geste:'idle_breathe_01',face:face(PRES,FEU),s:1.5,a:.75,fait:lancer},{geste:'idle_breathe_01',face:face(PRES,FEU),s:9,debut:()=>{tison.visible=true},a:8.6,fait:()=>{tison.visible=false}},{geste:'idle_look_around_01',s:4.2},{va:ATT},{geste:'idle_breathe_01',face:.5,s:14},{geste:'gestic_talk_cool',face:-.6,s:9}]);
 return I}
function majBucheron(o,dt){const I=o.I;if(o.mains){/* la bûche dans les bras, contre la bedaine */const f=V(Math.sin(o.cap),0,Math.cos(o.cap)),d=V(-Math.cos(o.cap),0,Math.sin(o.cap)),H=I.os.Spine1.getWorldPosition(V()),L=o.e.a===.75?liss(o.t/.75):0,C=H.clone().addScaledVector(f,.27+.28*L).addScaledVector(HAUT,.06+.12*L);for(const[q,s]of[['R',1],['L',-1]])bras(I,q,C.clone().addScaledVector(d,s*.16).addScaledVector(HAUT,-.09).addScaledVector(f,-.02),V(0,-1,0).addScaledVector(d,s*.7));const b=o.mains;b.position.copy(G.worldToLocal(C.clone()));b.quaternion.setFromUnitVectors(HAUT,d)}
 if(tison.visible){/* y brasse la braise */const f=V(Math.sin(o.cap),0,Math.cos(o.cap)),d=V(-Math.cos(o.cap),0,Math.sin(o.cap)),u=liss(Math.min(o.t,9-o.t)/1.0),H=I.os.Spine2.getWorldPosition(V()),P=H.clone().addScaledVector(f,.36*u+.05).addScaledVector(d,.16).addScaledVector(HAUT,-.28*u-.1);P.addScaledVector(d,Math.sin(T*2.1)*.05).addScaledVector(f,Math.sin(T*3.3)*.05);bras(I,'R',P,V(0,-1,0).addScaledVector(d,.6).addScaledVector(f,-.5));const bas=V(RX+FEU[0]+Math.sin(T*1.7)*.18,G.position.y+haut(...FEU)+.16,FEU[1]+Math.cos(T*2.3)*.16),dir=bas.sub(P).normalize();poserMonde(tison,P.clone().addScaledVector(dir,-.12),dir);if(Math.random()<dt*1.6)flamber(.22)}}

/* ---------- le jongleur de boules de feu ---------- */
const JON=[.7,3.2],NB=5,TB=.28,VOL=1.08,VIDE=.24,HAND=.56,QU=petit?7:13;let jong=null;
async function jongleur(){const I=await personne('f4');I.surnom='Flammèche';I.dits=['Cinq boules de feu, pis encore tous mes sourcils !','Essaye pas ça chez vous. Sérieusement.','Le truc, c’est de jamais regarder ses mains.','Ça réchauffe sa femme !','Non, je peux pas arrêter. Y’a cinq boules en l’air, là.'];I.racine.position.set(JON[0],haut(...JON),JON[1]);I.racine.rotation.y=.55;G.add(I.racine);I.jouer('f_idle_breathe_01');obst.push([...JON,.85]);
 const n=NB*QU,p=new Float32Array(n*3),q=new Float32Array(n*3),t=new Float32Array(n),g=new THREE.BufferGeometry();for(const[a,b,s]of[['position',p,3],['color',q,3],['taille',t,1]])g.setAttribute(a,new THREE.BufferAttribute(b,s).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:1}},vertexShader:'attribute float taille;attribute vec3 color;varying vec3 c;uniform float h;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=taille*h*projectionMatrix[1][1]/max(.1,-p.z);}',fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),1.7);gl_FragColor=vec4(mix(c,vec3(1.,.95,.75),pow(a,3.)*.8)*a*1.6,a);}'});
 const P=new THREE.Points(g,m);P.frustumCulled=false;P.renderOrder=4;G.add(P);jong={I,P};
 /* sa petite scène ronde */met(new THREE.CylinderGeometry(.75,.8,.1,28),[M('#7a2016'),M('#8a1f1a',{map:toile(128,128,x=>{x.fillStyle='#8a1f1a';x.fillRect(0,0,128,128);x.fillStyle='#e8b83a';for(let i=0;i<12;i++){const a=i*Math.PI/6;x.beginPath();x.arc(64+Math.cos(a)*54,64+Math.sin(a)*54,4,0,7);x.fill()}})}),M('#7a2016')],JON[0],haut(...JON)+.03,JON[1]);I.racine.position.y+=.08;return I}
/* où est la main h (0 = gauche, 1 = droite) à l’instant t : [côté, hauteur] */
const mainA=(h,t)=>{let f=(t-h*TB)%HAND;if(f<0)f+=HAND;if(f<VIDE){const u=liss(f/VIDE);return[.12+.22*u,.05*Math.sin(u*Math.PI)]}const u=liss((f-VIDE)/(HAND-VIDE));return[.34-.22*u,-.13*Math.sin(u*Math.PI)]};
function majJongleur(dt,pres,H){const J=jong,I=J.I,cap=I.racine.rotation.y,f=V(Math.sin(cap),0,Math.cos(cap)),d=V(-Math.cos(cap),0,Math.sin(cap)),Y=.98,O=I.racine.position,main=h=>{const[a,b]=mainA(h,T);return[a*(h?1:-1),Y+b]},L=[main(0),main(1)];
 if(pres)for(const h of[0,1]){const w=V(O.x+RX,O.y+G.position.y,O.z).addScaledVector(d,L[h][0]).addScaledVector(f,.36).addScaledVector(HAUT,L[h][1]-.05);bras(I,h?'R':'L',w,V(0,-1,0).addScaledVector(d,h?.55:-.55).addScaledVector(f,-.35))}
 /* où est la boule i à l’instant t : la traînée, c’est la même boule un peu plus tôt */const A=J.P.geometry.attributes;for(let i=0;i<NB;i++)for(let j=0;j<QU;j++){const t=T-j*(petit?.03:.019),k0=Math.floor(t/TB),kk=k0-((k0-i)%NB+NB)%NB,u=t-kk*TB,h=((kk%2)+2)%2;let cote,y;if(u<VOL){const a=(h?1:-1)*.12,b=(h?-1:1)*.34,s=u/VOL;cote=a+(b-a)*s;y=Y+.10+4.905*u*(VOL-u)}else{const[a,b]=mainA(1-h,t);cote=a*(1-h?1:-1);y=Y+b+.10}
  const n=i*QU+j,v=1-j/QU,z=j*.0035*Math.sin(T*23+j*2+i);A.position.setXYZ(n,O.x+d.x*cote+f.x*.40+z,O.y+y+j*.007,O.z+d.z*cote+f.z*.40+z);A.color.setXYZ(n,1*v,.45*v*v,.09*v*v*v);A.taille.setX(n,(j?.34*v+.06:.46+.05*Math.sin(T*31+i)))}
 for(const a of['position','color','taille'])A[a].needsUpdate=true;J.P.material.uniforms.h.value=H*.5}

/* ---------- quelqu’un qui va se chercher une bière, pis un blé d’Inde ---------- */
let faim=null;const TABLE=[-12.0,6.6],GLA=[-1.0,7.55],COIN=[-6.6,8.6],RETOUR=[-9.2,7.9];
async function gourmand(){const I=await personne('m1');I.surnom='Ti-Ventre';I.dits=['Une dernière. Celle-là, c’est la vraie dernière.','T’as-tu mis du beurre partout ? Partout, là ?','Je suis à la diète. Demain.','C’est mon quatrième. Dis-le pas à ma blonde.'];I.racine.position.set(COIN[0],haut(...COIN),COIN[1]);G.add(I.racine);
 const prendre=q=>o=>{o.mains=q==='biere'?biere():epi(...lampes.epi);o.sorte=q;o.pris=T;I.os.R_Hand.add(o.mains)},jeter=o=>{o.mains?.removeFromParent();o.mains=null},face=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
 faim=routine(I,[{va:GLA},{geste:'crouch_gestic',face:face(GLA,[-1.4,8.6]),s:2.2,a:1.4,fait:prendre('biere')},{va:COIN,pas:'walk_stroll_01'},{geste:'idle_breathe_01',face:2.6,s:30,a:29.4,fait:jeter},{va:RETOUR},{va:TABLE},{geste:'idle_breathe_01',face:face(TABLE,[-13.4,7.2]),s:2,a:1.1,fait:prendre('epi')},{va:RETOUR,pas:'walk_stroll_01'},{va:COIN,pas:'walk_stroll_01'},{geste:'idle_breathe_01',face:2.6,s:32,a:31.4,fait:jeter},{geste:'gestic_laugh_loud',s:8},...(c.toilette?[{va:[-2.6,10.1]},{va:[3.2,10.1]},{va:[11.3,12.1]},{va:[11.4,20.4]},...c.toilette(),{va:[11.4,20.4]},{va:[11.3,12.1]},{va:[3.2,10.1]},{va:[-2.6,10.1]},{va:COIN}]:[])]);return I}
/* une gorgée aux 5 secondes, une bouchée qui dure */
const cycle=(q,t)=>{if(q==='biere'){const c=t%5.4;return c<1?c:c<2.6?1:c<3.5?1-(c-2.6)/.9:0}const c=t%7;return c<.8?c/.8:c<5?1:c<5.8?1-(c-5)/.8:0};
const reste=t=>borne(1-t/30,0,1);
/* ---------- les bêtes sauvages sortent du bois, fouinent, pis repartent ---------- */
const PISTES=[[[-26,9],[-22,6.8],[-17.5,6.2],[-15.2,6.6],[-21.5,5.9],[-26,6.2]],[[26,-1],[21,-2.6],[14.5,-4.2],[12.6,-6],[19,-6.4],[27,-5]],[[-26,-1],[-20.5,-1.2],[-16.5,-3.4],[-9.5,-4],[-17,-7.5],[-26,-5]],[[3.4,27],[2.9,21],[3.0,14],[3.2,11.6],[3.0,19],[2.4,27]]];
let sauv=null,dansS=10+Math.random()*12,der='';
function visite(nom,piste){if(sauv)sauv.g.removeFromParent();const L=Object.keys(ESPECES).filter(q=>q!==der);nom=nom||L[Math.floor(Math.random()*L.length)];der=nom;const P=(piste??Math.floor(Math.random()*PISTES.length)),ch=PISTES[P].map(a=>[a[0]+(Math.random()-.5)*.8,a[1]+(Math.random()-.5)*.8]);const g=bete(nom);g.position.set(ch[0][0],haut(...ch[0]),ch[0][1]);G.add(g);sauv={g,nom,ch:ch.slice(1),att:0,vit:0,fuit:false};return nom}
function majSauvage(dt,p){if(!sauv){if((dansS-=dt)<0){const n=visite();dire((n==='raton'?'🦝 Un raton vient sentir le blé d’Inde':n==='renard'?'🦊 Un renard passe au bord du bois':n==='chevreuil'?'🦌 Un chevreuil sort du bois pour brouter':'🐇 Un '+ESPECES[n].nom.toLowerCase()+' sort du bois')+'. Bouge pas trop vite !',4000)}return}
 const s=sauv,E=ESPECES[s.nom],q=s.g.position,dx0=q.x-(p.x-RX),dz0=q.z-p.z,d0=Math.hypot(dx0,dz0);if(!s.fuit&&d0<2.6){s.fuit=true;s.att=0;const l=d0||1;s.ch=[[q.x+dx0/l*4,q.z+dz0/l*4],[Math.sign(q.x||1)*28,q.z+dz0/l*6]]}
 let v=0;if(s.att>0)s.att-=dt;else{const[x,z]=s.ch[0],dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz);v=E.v*(s.fuit?2.4:1);const a=Math.min(l,v*dt);q.x+=dx/(l||1)*a;q.z+=dz/(l||1)*a;const c=Math.atan2(dx,dz),e=Math.atan2(Math.sin(c-s.g.rotation.y),Math.cos(c-s.g.rotation.y));s.g.rotation.y+=e*Math.min(1,dt*7);if(l<.15){s.ch.shift();s.att=s.fuit?0:E.pause+1+Math.random()*3;if(!s.ch.length){s.g.removeFromParent();sauv=null;dansS=22+Math.random()*40;return}}}
 q.y=haut(q.x,q.z);s.g.anime(T,v)}
const FIXES=[];
return{visite,get sauvage(){return sauv},gens:[],cycle,reste,routine,get jong(){return jong},get marcheurs(){return MARCHEURS},get vol(){return vol},
 async peupler(){await plusDeGestes();const L=[];for(const f of petit?[bucheron,jongleur]:[bucheron,jongleur,gourmand])try{const I=await f();I.gestes=[I.geste];I.prochain=1e9;I.assis=false;I.occupe=true;L.push(I)}catch(e){console.warn('vie',e.stack||e)}this.gens=L;return L},
 /* quelqu’un d’assis ou debout qui mange tout le temps */
 donner(I,q){const o=q==='biere'?biere():epi(...lampes.epi);I.os.R_Hand.add(o);FIXES.push({I,o,q,t:Math.random()*20})},
 maj(dt,p,H){T+=dt;majSauvage(dt,p);for(const o of MARCHEURS){o.maj(dt,p);const d=Math.hypot(p.x-RX-o.I.racine.position.x,p.z-o.I.racine.position.z);if(o.I.nom==='bucheron')majBucheron(o,dt);else if(o.mains&&d<26){const t=T-o.pris;porter(o.I,o.mains,o.sorte,o.e.va?0:cycle(o.sorte,t),o.cap,T);if(o.sorte==='epi')o.mains.userData.reste(reste(t-6))}}
  if(vol){vol.t+=dt;const u=vol.t/.62,y=haut(...FEU)+.35;if(u>=1){vol.b.removeFromParent();vol=null;flamber(1)}else{vol.b.position.lerpVectors(vol.p,V(FEU[0],y,FEU[1]),u);vol.b.position.y+=1.5*u*(1-u);vol.b.rotation.x=vol.r+u*5}}
  if(jong){const d=Math.hypot(p.x-RX-JON[0],p.z-JON[1]);majJongleur(dt,d<60,H)}
  for(const f of FIXES){f.t+=dt;const d=Math.hypot(p.x-RX-f.I.racine.position.x,p.z-f.I.racine.position.z);if(d>16)continue;const t=f.t%40;f.o.visible=t<34;if(t<34){porter(f.I,f.o,f.q,cycle(f.q,t),f.I.racine.rotation.y,T+3);f.o.userData.reste?.(reste(t))}}}}}
