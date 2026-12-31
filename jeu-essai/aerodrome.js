/* L’aérodrome du coin : une piste d’herbe (de neige l’hiver) à l’écart, avec son hangar. Inventée au complet.
   La place a été choisie toute seule d’après la carte (© les contributeurs d’OpenStreetMap) : 300 mètres de plat, aucune maison autour, rien au bout. */
import * as THREE from 'three';
import {SAISON} from './terrain.js?v=2612310517';
import {REL,aplanir} from './relief.js?v=2612310517';
import {matiere} from './parcs.js?v=2612310517';
const PI=Math.PI;
/* x, z : le milieu ; t : par où elle va ; L, W : longueur, largeur ; h : la hauteur du sol ; bout(±1) : les deux seuils */
export const PISTE={x:-389,z:817,t:.26,L:300,W:24,h:0,pret:false,
 /* u : à gauche (+) ou à droite (−) de la ligne du milieu, v : le long de la piste */
 a(u,v){const s=Math.sin(this.t),c=Math.cos(this.t);return[this.x+c*u+s*v,this.z-s*u+c*v]},
 dans(x,z){const s=Math.sin(this.t),c=Math.cos(this.t),dx=x-this.x,dz=z-this.z;return[dx*c-dz*s,dx*s+dz*c]}};
/* où l’avion dort, pis où il part */
export const HANGAR={u:37,v:-92,w:15,l:11.5,h:3.5};
/* le numéro de piste : le cap divisé par dix. Dans le jeu, le nord est vers les z négatifs */
export const numero=bout=>{const c=((180-PISTE.t*180/PI+(bout>0?0:180))%360+360)%360;return String(Math.round(c/10)||36).padStart(2,'0')};
const toile=(l,h,f)=>{const c=document.createElement('canvas');c.width=l;c.height=h;f(c.getContext('2d'),l,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export function placerPiste({k,met,zone,mur}){const P=PISTE,hiver=SAISON.value<.5,at=(u,v)=>P.a(u,v),H=HANGAR;P.h=k.hauteur(P.x,P.z);
 /* à plat : la piste, pis la place du hangar, au même niveau */aplanir({x:P.x,z:P.z,t:P.t,w:P.W+6,d:P.L+20,niv:P.h},0,4,30);{const[x,z]=at(H.u-4,H.v+4);aplanir({x,z,t:P.t,w:40,d:44,niv:P.h},0,3,22)}if(REL.tex)REL.tex.needsUpdate=true;
 /* pas d’arbres dessus, ni juste au bout */for(let v=-P.L/2-70;v<=P.L/2+70;v+=30){const[x,z]=at(0,v),d=Math.max(0,Math.abs(v)-P.L/2);zone(x,z,P.t,P.W+14-d*.06,31)}{const[x,z]=at(H.u-3,H.v+4);zone(x,z,P.t,40,46)}
 /* ---------- le tapis de la piste, par bouts de 25 mètres ---------- */
 const herbe=hiver?'#eef3f8':'#8aa35c',use=hiver?'#dbe4ec':'#a4a06e';for(let v=-P.L/2+12.5;v<P.L/2;v+=25){const[x,z]=at(0,v);met(x,z,P.t,A=>{A.nappe(herbe,P.W,25.1,0,0,.045,4);A.nappe(use,7.5,25.1,0,0,.06,4);
  if(hiver)for(const[u,l]of[[-1.05,.32],[1.05,.32],[-2.7,.30],[-.75,.28],[2.3,.30],[0,.10]]){const g=new THREE.PlaneGeometry(l,25.1,1,5).rotateX(-PI/2);A.met('sec',g.translate(u,.085,0),'#c3d0dd')}else for(const u of[-1.05,1.05])A.nappe('#b39a6c',.55,25.1,u,0,.07,5);
  for(const e of[-1,1]){if(hiver){/* l’hiver, on marque les pistes avec des p’tits sapins plantés dans la neige */const X=e*(P.W/2+.4);A.b('sec','#4a3826',.05,.5,.05,X,.2,0);for(const[r,h,y,c]of[[.40,.62,.52,'#1d3a29'],[.31,.55,.86,'#244a33'],[.21,.48,1.17,'#2c5a3d']]){A.cyl('sec',c,r,h,X,y,0,9,0,0,.03);A.cyl('sec','#eef3f8',r*.55,h*.34,X,y+h*.34,0,9,0,0,.02)}}else{A.cyl('sec','#e8641e',.20,.55,e*(P.W/2+.4),.28,0,10,0,0,.05);A.cyl('sec','#f4f4f0',.135,.12,e*(P.W/2+.4),.33,0,10,0,0,.11)}}})}
 /* les seuils : trois cônes de chaque bord, pis le numéro sur une pancarte */for(const b of[-1,1]){const n=numero(b),nom='ens_piste'+n;matiere(nom,new THREE.MeshStandardMaterial({map:toile(256,160,(x,l,h)=>{x.fillStyle='#16191e';x.fillRect(0,0,l,h);x.strokeStyle='#ffd23b';x.lineWidth=10;x.strokeRect(9,9,l-18,h-18);x.fillStyle='#ffd23b';x.font='900 118px "Arial Narrow",Impact,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,l/2,h/2+6)}),roughness:.6}));
  const[x,z]=at(0,b*P.L/2*-1);met(x,z,P.t+(b>0?PI:0),A=>{for(const u of[-10,-7.5,-5,5,7.5,10]){A.cyl('sec','#e8641e',.24,.72,u,.37,0,12,0,0,.05);A.cyl('sec','#f4f4f0',.17,.16,u,.42,0,12,0,0,.13);A.b('sec','#22252a',.52,.04,.52,u,.05,0)}
   const X=P.W/2+3;for(const e of[-.6,.6])A.b('bois','#6b5138',.09,1.5,.09,X+e,.75,0);const g=new THREE.PlaneGeometry(1.7,1.05);A.met(nom,g.clone().translate(X,1.35,.06));A.met(nom,g.rotateY(PI).translate(X,1.35,-.06));A.b('sec','#16191e',1.74,1.09,.07,X,1.35,0)})}
 /* ---------- le hangar : tôle arrondie, ouvert en avant, vers la piste ---------- */
 {const[x,z]=at(H.u,H.v),t=P.t-PI/2;/* sa façade (+z) regarde la piste */met(x,z,t,A=>{const W=H.w,L=H.l,N=14,R=W/2,ht=H.h,arc=i=>{const a=PI*i/N;return[Math.cos(a)*R,1.15+Math.sin(a)*(ht+.55)]};A.abri=true;A.b('beton',0,W+.3,.5,L+.4,0,-.17,0);A.abri=false;
   for(let i=0;i<N;i++){const[a,b]=arc(i),[c,d]=arc(i+1),l=Math.hypot(c-a,d-b),r=Math.atan2(d-b,c-a);A.b('galva',0,l+.05,.05,L+.5,(a+c)/2,(b+d)/2,0,0,0,r);if(hiver&&i>3&&i<N-4)A.b('plast','#f2f6fa',l+.04,.20,L+.35,(a+c)/2,(b+d)/2+.12,0,0,0,r)}
   for(const e of[-1,1])A.b('galva',0,.06,1.2,L+.4,e*R,.6,0);/* le mur du fond, planche par planche */for(let u=-R+.2;u<R;u+=.42){const h=1.15+Math.sqrt(Math.max(0,1-(u/R)**2))*(ht+.5);A.b('bois','#7d2b22',.40,h,.05,u,h/2,-L/2+.05)}
   /* la charpente */for(const q of[-L/2+.3,-L/6,L/6,L/2-.15])for(let i=0;i<N;i++){const[a,b]=arc(i),[c,d]=arc(i+1);A.bar('sec','#565b60',[a*.985,b-.07,q],[c*.985,d-.07,q],.05,5)}
   /* dedans : l’établi, les barils, le poêle, l’hélice au mur */A.abri=true;A.b('bois','#8d6c47',4.2,.09,.85,-3.2,.95,-L/2+.65);for(const e of[-5.1,-1.3])A.b('bois','#6b5138',.10,.9,.7,e,.47,-L/2+.65);A.b('sec','#b5372a',.9,.42,.45,-4.3,1.21,-L/2+.6);A.b('sec','#3b4148',.5,.24,.3,-2.5,1.12,-L/2+.6);
   for(const[u,v,c]of[[5.6,-4.4,'#2b5b8c'],[6.2,-3.7,'#2b5b8c'],[5.4,-3.6,'#b5372a']]){A.cyl('sec',c,.29,.88,u,.53,v,16);A.cyl('sec','#22252a',.30,.03,u,.75,v,16);A.cyl('sec','#22252a',.30,.03,u,.35,v,16)}
   A.b('bois','#b07a3c',.20,2.1,.06,1.6,2.3,-L/2+.12,0,0,.5);A.cyl('sec','#3b4148',.10,.10,1.6,2.3,-L/2+.18,14,PI/2);A.abri=false});
  /* les murs qui arrêtent */const s=Math.sin(t),c=Math.cos(t),Q=(u,v)=>[x+c*u+s*v,z-s*u+c*v];for(const[u,v,w,d]of[[-H.w/2,0,.3,H.l],[H.w/2,0,.3,H.l],[0,-H.l/2,H.w,.3],[-3.2,-H.l/2+.7,4.3,.9]]){const[a,b]=Q(u,v);mur(a,b,t,w,d)}
  /* le tablier devant, jusqu’à la piste */{const[a,b]=at((H.u-H.l/2+P.W/2)/2,H.v);met(a,b,P.t,A=>A.nappe(hiver?'#dfe7ef':'#a8a079',H.u-H.l/2-P.W/2+1,15,0,0,.05,3))}
  /* la citerne rouge, la table, l’enseigne */{const[a,b]=at(H.u-1,H.v+14);met(a,b,P.t,A=>{A.cyl('sec','#c0281f',.55,2.2,0,1.75,0,18,0,PI/2);for(const e of[-.8,.8])for(const q of[-.4,.4])A.bar('sec','#565b60',[e,0,q*1.5],[e,1.35,q],.04,6);A.b('sec','#f4f4f0',.9,.24,.02,0,1.78,.56);A.b('sec','#22252a',.24,.5,.2,1.35,1.0,0);A.bar('sec','#22252a',[1.35,1.2,0],[1.35,.2,.5],.02,6)});mur(a,b,P.t,2.6,1.3)}
  matiere('ens_aero',new THREE.MeshStandardMaterial({map:toile(1024,320,(x,l,h)=>{x.fillStyle='#7d1f18';x.fillRect(0,0,l,h);x.strokeStyle='#f3e7c8';x.lineWidth=9;x.strokeRect(16,16,l-32,h-32);x.fillStyle='#fbf4e0';x.textAlign='center';x.textBaseline='middle';x.font='800 82px Georgia,serif';x.fillText('AÉRODROME DU COIN',l/2,118);x.font='600 50px system-ui,sans-serif';x.fillText('Piste '+numero(-1)+' – '+numero(1)+'  ·  '+P.L+' m  ·  '+(hiver?'neige tapée':'herbe'),l/2,226)}),roughness:.7}));
  {const[a,b]=at(P.W/2+5,H.v+22);met(a,b,P.t-PI/2,A=>{const g=new THREE.PlaneGeometry(4.6,1.44);A.met('ens_aero',g.clone().translate(0,2.05,.06));A.b('bois','#5b4331',4.7,1.54,.07,0,2.05,0);for(const e of[-2.05,2.05])A.b('bois','#5b4331',.16,2.9,.16,e,1.4,-.08)});mur(a,b,P.t-PI/2,4.6,.4)}}
 P.pret=true}
