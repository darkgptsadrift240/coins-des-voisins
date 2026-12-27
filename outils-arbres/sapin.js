import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),alea=g=>()=>(g=(g*48271)%2147483647)/2147483647,PI=Math.PI;
export function arbre(gr,{etages=17,bas=.05,retombe=.5,dense=7,forme=.9}){const R=alea(gr),P=[],N=[],U=[],C=[],I=[],H=(a,b)=>a+R()*(b-a),TP=[],TN=[],TU=[],TI=[];
 const branche=(y,an,l,rang,inc)=>{const S=3,o=P.length/3,ca=Math.cos(an),sa=Math.sin(an),w=l*H(.40,.52),ro=H(-.25,.25);for(let i=0;i<=S;i++){const t=i/S,r=l*(t*(1-.10*t*t)),dy=inc*t*l-retombe*l*t*t*.9;for(const q of[-1,0,1]){const lg=w*(q?1:0)*(.86+.14*Math.sin(t*PI)),px=ca*r-sa*lg*q,pz=sa*r+ca*lg*q,py=y+(dy-Math.abs(q)*w*.30+q*ro*w*.5)/5.6;P.push(px,py,pz);const nx=ca*.55*t+px*.2,nz=sa*.55*t+pz*.2,n=V(nx,.95,nz).normalize();N.push(n.x,n.y,n.z);U.push(t*.995+.0025,(rang+.5+q*.485)/2);const a=.34+.66*Math.pow(Math.min(1,Math.hypot(px,pz)/Math.max(.12,l)),.8);C.push(a,a,a)}}
  for(let i=0;i<S;i++)for(let q=0;q<2;q++){const a=o+i*3+q;I.push(a,a+1,a+4,a,a+4,a+3)}};
 /* pas d’étages égaux : les branches montent en spirale, chacune à sa hauteur pis à sa longueur */
 const NB=Math.round(etages*dense*1.55);let an=0;for(let i=0;i<NB;i++){const t=Math.pow((i+R()*.9)/NB,.82),y=bas+(.955-bas)*t+H(-.012,.012),l=(Math.pow(1-t,forme)*.95+.040)*H(.66,1.08)*(1+.10*Math.sin(t*23+gr));an+=2.39996+H(-.35,.35);branche(y,an,l,R()<.5?0:1,H(-.02,.26)+t*t*.85);/* de la densité en haut : on voit pas le tronc */if(t>.38&&i%2)branche(y+H(-.01,.01),an+H(1.4,2.6),l*H(.5,.75),R()<.5?0:1,H(.1,.5)+t*.5)}
 /* la flèche */for(let i=0;i<3;i++){const o=P.length/3,a=i*PI/3,c=Math.cos(a)*.034,s=Math.sin(a)*.034;for(const[q,h]of[[-1,.915],[1,.915],[1,1],[-1,1]]){P.push(q*c,h,q*s);N.push(0,1,0);U.push(h>.95?.97:.55,.25+q*.10);C.push(.95,.95,.95)}I.push(o,o+1,o+2,o,o+2,o+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
 const t=new THREE.CylinderGeometry(.003,.060,1,8,1,true).translate(0,.5,0);void TP;void TN;void TU;void TI;return{g,t}}

export const FORMES=[{etages:19,bas:.085,retombe:.62,dense:8,forme:.86},{etages:17,bas:.06,retombe:.36,dense:9,forme:.98},{etages:16,bas:.22,retombe:.74,dense:7,forme:.72}];
