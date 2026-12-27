/* La marche humaine : les vraies courbes de la hanche, du genou et de la cheville sur un cycle complet (valeurs moyennes connues en biomécanique), le bassin qui tourne,
   les épaules à contre-sens, pis le pied d’appui qui touche toujours le sol. Course à part. Au repos : on respire pis on change de jambe d’appui. */
import * as THREE from 'three';
const PI=Math.PI,R=PI/180,N=96;
/* une courbe fermée, lisse, à partir de quelques points [fraction du cycle, degrés] */
const courbe=K=>{const n=K.length,m=K.map((_,i)=>{const a=K[(i+n-1)%n],b=K[(i+1)%n];let d=b[0]-a[0];if(d<=0)d+=1;return(b[1]-a[1])/d}),T=new Float32Array(N+1);for(let q=0;q<=N;q++){const x=(q/N)%1;let i=n-1;for(let j=0;j<n;j++)if(K[j][0]<=x)i=j;const a=K[i],b=K[(i+1)%n];let l=b[0]-a[0];if(l<=0)l+=1;const u=((x-a[0]+1)%1)/l,u2=u*u,u3=u2*u;T[q]=((2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*l*m[i]+(-2*u3+3*u2)*b[1]+(u3-u2)*l*m[(i+1)%n])*R}return x=>{x=(x-Math.floor(x))*N;const i=x|0,f=x-i;return T[i]*(1-f)+T[i+1]*f}};
/* 0 = le talon touche le sol */
const HM=courbe([[0,28],[.10,26],[.20,17],[.30,6],[.40,-4],[.50,-11],[.56,-10],[.63,-3],[.72,13],[.81,27],[.88,32],[.95,30]]),
 GM=courbe([[0,4],[.06,10],[.13,18],[.22,14],[.32,7],[.40,5],[.48,9],[.55,22],[.62,41],[.70,59],[.75,61],[.83,43],[.90,17],[.96,4]]),
 CM=courbe([[0,0],[.06,-6],[.13,-1],[.28,6],[.43,11],[.52,3],[.60,-15],[.64,-18],[.72,-8],[.82,1],[.92,1]]),
 HC=courbe([[0,36],[.10,31],[.20,14],[.30,-3],[.38,-13],[.45,-10],[.55,9],[.68,37],[.78,50],[.88,47]]),
 GC=courbe([[0,16],[.08,32],[.15,40],[.25,30],[.36,17],[.45,38],[.56,80],[.66,102],[.76,88],[.88,38],[.96,16]]),
 CC=courbe([[0,5],[.10,17],[.18,23],[.28,8],[.38,-22],[.46,-20],[.60,-6],[.80,4]]);
/* la longueur d’une foulée (deux pas), en mètres, selon la vitesse : les pieds glissent pas */
export const longueur=v=>v>3?.45+.56*v:Math.max(.55,.52+.64*v);
export const cadence=v=>2*PI*v/longueur(v);
const X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1),qx=a=>new THREE.Quaternion().setFromAxisAngle(X,a),qy=a=>new THREE.Quaternion().setFromAxisAngle(Y,a),qz=a=>new THREE.Quaternion().setFromAxisAngle(Z,a);
function mesures(I){const r=I.rest,b=I.boite.min.y,j=k=>{const T=r[k+'_Thigh'].p,C=r[k+'_Calf'].p,F=r[k+'_Foot'].p,O=r[k+'_Toe0'].p;return{hy:T.y-b,a:[C.y-T.y,C.z-T.z],b:[F.y-C.y,F.z-C.z],talon:[-(F.y-b),-5.5],plante:[-(F.y-b),O.z-F.z]}};const s=I.racine.children[0];return I.jambes={L:j('L'),R:j('R'),s,y:s.position.y,x:s.position.x,sg:Math.sign(r.L_Thigh.p.x-r.R_Thigh.p.x)||1}}
const tourne=(v,t)=>[v[0]*Math.cos(t)-v[1]*Math.sin(t),v[0]*Math.sin(t)+v[1]*Math.cos(t)];
/* les doigts un peu refermés, comme une main qui pend */
function doigts(I,pose,k,oui){const c='d'+k+oui;if(I['main'+k]===c)return;I['main'+k]=c;const r=I.rest,H=r[k+'_Hand'].p,d=r[k+'_Finger2'].p.clone().sub(H).normalize(),a=r[k+'_Finger1'].p.clone().sub(r[k+'_Finger4'].p).normalize(),s=a.clone().cross(d).y<0?1:-1;for(let f=1;f<5;f++)for(const[p,g]of[['',16+f*2.5],['1',24+f*2],['2',14]])pose(I,k+'_Finger'+f+p,...(oui?[new THREE.Quaternion().setFromAxisAngle(a,s*g*R)]:[]));pose(I,k+'_Finger0',...(oui?[qy(-s*0)]:[]))}
/* pose les jambes, le bassin et le dos ; renvoie ce que les bras ont à faire */
export function marcher(I,pose,s,{phase=0,va=false,vite=1.3,course=false,main=true}={}){const J=I.jambes||mesures(I),dt=Math.max(0,Math.min(.1,s-(J.s0??s)));J.s0=s;J.w=(J.w||0)+((va?1:0)-(J.w||0))*Math.min(1,dt*7.5+(J.w===undefined?1:0));J.r=(J.r||0)+((course&&va?1:0)-(J.r||0))*Math.min(1,dt*6);if(va){J.ph=phase;J.v=(J.v||vite)+(vite-(J.v||vite))*Math.min(1,dt*6)}
 const w=J.w,r=J.r,g0=((J.ph||0)-PI/2)/(2*PI)-.10,A=Math.max(.45,Math.min(1.32,longueur(Math.min(3,J.v||1.3))/1.38)),repos=1-w,b1=Math.sin(s*.41+(I.gr||0))+.45*Math.sin(s*.93+(I.gr||0)*2),bas=[];let bob=1e9;const bra={};
 for(const[k,d]of[['L',0],['R',.5]]){const g=g0+d,cote=(k==='L'?1:-1)*J.sg,plie=Math.max(0,b1*cote)*.075*repos,H=(HM(g)*A*(1-r)+HC(g)*r)*w+plie*.9,G=(GM(g)*(.75+.25*A)*(1-r)+GC(g)*r)*w+plie*1.9+.03*repos,C=(CM(g)*A*(1-r)+CC(g)*r)*w+plie+.015*repos,q=J[k],th=-H,ge=th+G,pi=ge-C,c=tourne(q.a,th),f=tourne(q.b,ge),t=tourne(q.talon,pi),p=tourne(q.plante,pi),y=q.hy+c[0]+f[0]+Math.min(t[0],p[0]);bob=Math.min(bob,y);
  pose(I,k+'_Thigh',qx(-H),qy(cote*.05*repos));pose(I,k+'_Calf',qx(G));pose(I,k+'_Foot',qx(-C));/* les orteils restent à plat quand le talon lève */pose(I,k+'_Toe0',qx(-Math.max(0,Math.min(.85,pi*.85))*w));
  const u=Math.cos(2*PI*(g-.02));bra[k]={ep:((-.05-.36*A*u)*(1-r)+(-.02-.66*u)*r)*w+repos*.012*Math.sin(s*1.05+cote),co:((.10+.17*(1-u))*(1-r)+(1.28+.16*(1-u))*r)*w+repos*.06,r}
  if(main)doigts(I,pose,k,true)}
 const a=2*PI*g0,yaw=-(.085*A*(1-r)+.13*r)*Math.cos(a)*J.sg*w,roul=((.050*(1-r)+.035*r)*Math.sin(a)*w+b1*.020*repos)*J.sg;
 pose(I,'Pelvis',qy(yaw),qz(roul));const resp=Math.sin(s*1.55),pen=(.035*(1-r)+.17*r)*w;pose(I,'Spine1',qy(-yaw*1.15),qz(-roul*.8),qx(pen+resp*.007*repos));pose(I,'Spine2',qy(-yaw*.55),qz(-roul*.35),qx(resp*.009));for(const[k,c]of[['L',1],['R',-1]])pose(I,k+'_Clavicle',qz(c*J.sg*(resp*.012+.01)));
 /* en course, les deux pieds quittent le sol un instant */const x=((g0%.5)+.5)%.5,vol=x>.34?Math.sin((x-.34)/.16*PI)*4.6*r*w:0;J.s.position.y=J.y-bob+vol;J.s.position.x=J.x+J.sg*(Math.sin(a)*(1.7*(1-r)+.8*r)*w+b1*1.1*repos);
 bra.tete=[yaw*.7,pen*.8];return bra}
