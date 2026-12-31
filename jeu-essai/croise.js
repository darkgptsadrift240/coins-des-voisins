/* Les vrais voisins dans le chemin : la première fois on se heurte pour vrai, la deuxième on passe au travers, pour que ça jamme jamais.
   Chacun calcule juste SON char. Celui de l’autre me pousse jamais (il arrive toujours un peu en retard, à cause du réseau).
   Ici aussi : ce qu’on entend des autres chars. */
import * as THREE from 'three';
const bo=(v,a,b)=>v<a?a:v>b?b:v,PR=[.9,.94];
/* deux boîtes tournées (moitié de large, moitié de long) : la distance entre les deux ; négatif = une dans l’autre */
export function ecart(ax,az,ac,aw,al,bx,bz,bc,bw,bl){const dx=bx-ax,dz=bz-az,s=Math.sin(ac),c=Math.cos(ac),S=Math.sin(bc),C=Math.cos(bc),k=Math.abs(s*S+c*C),q=Math.abs(c*S-s*C);
 return Math.max(Math.abs(dx*s+dz*c)-(al+bl*k+bw*q),Math.abs(dx*c-dz*s)-(aw+bw*k+bl*q),Math.abs(dx*S+dz*C)-(bl+al*k+aw*q),Math.abs(dx*C-dz*S)-(bw+aw*k+al*q))}
/* k : gens (Map), moi() → {x,z,cap,w,l,v,lat} ou null, taille(obj,cle), plier(int,a,b,f), envoyer(o), bosser(a,b,f), dire, oreille() → {x,z,yaw}, dehors() */
export function croise(k){const E=new Map();let ditT=-99,recuT=-99,T=0;
 const etat=id=>{let s=E.get(id);if(!s)E.set(id,s={t0:0,arme:false,pousse:0,loin:0,e:99,dT:-9,bT:-9,part:.04,gaz:0,d:0,vr:0,v:[0,0]});return s};
 /* ---- le voir pâle ---- un matériau simple de la même couleur, rien à recalculer de pesant */
 function palir(g,s,on){if(!!s.pale===on)return;const O=g.auto?.obj;if(on){if(!O)return;const F=new Map(),L=[];O.traverse(m=>{if(!m.isMesh||m.name==='ombre'||m.name==='neon'||m.name==='reserve')return;const a=m.material,un=x=>{if(!x||x.blending===THREE.AdditiveBlending)return x;let f=F.get(x);if(!f)F.set(x,f=new THREE.MeshLambertMaterial({color:x.color?.clone()||'#aab4c0',transparent:true,opacity:.34,depthWrite:false,side:x.side}));return f};L.push([m,a]);m.material=Array.isArray(a)?a.map(un):un(a);m.userData.ombreAvant=m.castShadow;m.castShadow=false});s.pale={F,L,O}}
  else{for(const[m,a]of s.pale.L){m.material=a;m.castShadow=m.userData.ombreAvant}for(const f of s.pale.F.values())f.dispose();s.pale=null}}
 const effacer=(id,s)=>{if(s.pale)palir({},s,false);E.delete(id)};
 function maj(dt){T+=dt;const m=k.moi();for(const[id,s]of E)if(!k.gens.has(id))effacer(id,s);
  for(const g of k.gens.values()){if(!g.auto||!g.vu_){const s=E.get(g.id);if(s)effacer(g.id,s);continue}const s=etat(g.id);if(s.obj!==g.auto.obj){if(s.pale)palir(g,s,false);s.obj=g.auto.obj;s.tD=-9}
   if(T-s.tD>1.5){s.tD=T;const q=k.taille(g.auto.obj,g.auto.cle);s.w=bo(q[0]||1,.35,1.6);s.l=bo(q[1]||2,.6,4)}
   s.v=g.w||s.v0||(s.v0=[0,0]);
   if(!m){if(s.pale)palir(g,s,false);s.e=99;continue}
   const e=s.e=ecart(m.x,m.z,m.cap,m.w*PR[0],m.l*PR[1],g.au.x,g.au.z,g.cap,s.w*PR[0],s.l*PR[1]);
   /* un dans l’autre : on arrive de rejoindre quelqu’un, ou c’est lui qui m’est rentré dedans. Pas de choc, on se décolle */if(e<-.25&&!s.arme)s.arme=true;
   if(s.t0&&!s.arme&&e>.5&&T-s.t0>1.2)s.arme=true;
   if(s.arme||s.t0){if(e>10)s.loin+=dt;else s.loin=0;if(s.loin>20){s.t0=s.pousse=s.loin=0;s.arme=s.passe=false}}
   if(s.arme&&!s.pale&&e<3)palir(g,s,true);else if(s.pale&&e>4)palir(g,s,false);
   if(s.arme&&!s.passe&&e<.2&&s.t0){s.passe=true;k.dire('👻 '+g.nom+' s’est pas tassé : tu passes au travers',2600)}}}
 /* est-ce que mon char rentrerait dans un voisin, à cette place-là ? [où ça touche en large, en long, la part du choc qui compte, sa vitesse à lui dans mon sens, qui] */
 function touche(x,z,cap,w,l){for(const[id,s]of E){if(s.arme||s.e>7)continue;const g=k.gens.get(id);if(!g)continue;const e=ecart(x,z,cap,w*PR[0],l*PR[1],g.au.x,g.au.z,g.cap,s.w*PR[0],s.l*PR[1]);if(e>=0||e>=s.e-1e-4)continue;
   const S=Math.sin(cap),C=Math.cos(cap),dx=g.au.x-x,dz=g.au.z-z,m=k.moi(),vx=m?S*m.v+C*m.lat:0,vz=m?C*m.v-S*m.lat:0,V=Math.hypot(vx,vz);return[bo((dx*C-dz*S)/w,-1,1),bo((dx*S+dz*C)/l,-1,1),V>.05?bo(Math.hypot(vx-s.v[0],vz-s.v[1])/V,0,1.6):0,s.v[0]*S+s.v[1]*C,id]}return null}
 /* on s’est touchés. fc : à quelle vitesse, en m/s */
 function heurt(id,fc,a,b,dt){const s=E.get(id),g=k.gens.get(id),m=k.moi();if(!s||!g||!m||s.arme)return;if(!s.t0)s.t0=T;s.pousse+=dt;
  if(fc>1.2&&T-s.bT>.9){s.bT=T;const f=bo(fc/13,.1,1),S=Math.sin(m.cap),C=Math.cos(m.cap),px=m.x+a*m.w*C+b*m.l*S-g.au.x,pz=m.z-a*m.w*S+b*m.l*C-g.au.z,s2=Math.sin(g.cap),c2=Math.cos(g.cap),A=bo((px*c2-pz*s2)/s.w,-1,1),B=bo((px*s2+pz*c2)/s.l,-1,1);k.plier(g.auto.int,A,B,f*.8);k.envoyer({t:'bosse',a:id,x:+A.toFixed(2),z:+B.toFixed(2),f:+Math.min(.6,f*.8).toFixed(2)});if(T-ditT>6){ditT=T;k.dire('💥 T’as accroché '+g.nom+' ! S’il se tasse pas, recule pis repasse : tu vas passer au travers.',4600)}}
  else if(s.pousse>1&&T-s.bT>5){s.bT=T;k.envoyer({t:'bosse',a:id,x:0,z:0,f:0})}
  /* pas capable de reculer (une file en arrière) : accoté trois secondes, ça ouvre pareil */if(s.pousse>3)s.arme=true}
 /* lui, y m’a accroché. Juste de la tôle : jamais de bris mécanique à distance, pis pas plus qu’une fois la seconde */
 function recu(g,q){const m=k.moi();if(!m||!g.pos||![q.x,q.z,q.f].every(Number.isFinite)||Math.hypot(g.pos.x-m.x,g.pos.z-m.z)>16)return;const s=etat(g.id);if(T-s.dT<.8)return;s.dT=T;const f=bo(q.f,0,.6);if(f>.05)k.bosser(bo(q.x,-1,1),bo(q.z,-1,1),f);if(T-recuT>6){recuT=T;k.dire(f>.05?'💥 '+g.nom+' t’a accroché ! Tasse-toi un peu pour le laisser passer.':'🙋 '+g.nom+' veut passer. Tasse-toi un peu.',4600)}}
 /* ---------- ce qu’on entend d’eux autres ---------- leur vrai régime quand leur jeu l’envoie, sinon deviné avec la vitesse */
 const VG=[3.4,7,11.5,17.5,27];function sons(dt){const L=[],o=k.dehors()?k.oreille():null;if(!o)return L;for(const g of k.gens.values()){const s=E.get(g.id);if(!s||!g.auto||!g.vu_)continue;const dx=g.au.x-o.x,dz=g.au.z-o.z,d=Math.hypot(dx,dz);if(d>190)continue;const V=Math.hypot(s.v[0],s.v[1]);let p;if(Number.isFinite(g.rg))p=g.rg/5;else{let i=0;while(i<4&&V>VG[i])i++;const a=i?VG[i-1]:0;p=V<.3?.04:.16+.5*(V-a)/(VG[i]-a)}
   const av=s.part;s.part+=(p-s.part)*Math.min(1,dt*3.2);const dg=(s.part-av)/Math.max(.001,dt);s.gaz+=(bo(.32+s.part*.4+dg*1.6,0,1)-s.gaz)*Math.min(1,dt*6);if(dt>0&&s.d)s.vr+=(bo((d-s.d)/dt,-45,45)-s.vr)*Math.min(1,dt*4);s.d=d;
   L.push({id:g.id,char:g.auto.cle,part:bo(s.part,.03,1),gaz:s.gaz,d,vr:s.vr,cote:-(dx*Math.cos(o.yaw)-dz*Math.sin(o.yaw))/Math.max(4,d)})}return L}
 return{maj,touche,heurt,recu,sons,etat:()=>[...E].map(([id,s])=>({id,e:+s.e.toFixed(2),t0:!!s.t0,arme:s.arme,pale:!!s.pale,pousse:+s.pousse.toFixed(1),w:s.w,l:s.l,part:+s.part.toFixed(2)}))}}
