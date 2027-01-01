/* La vitre d’un phare : le verre cannelé, le réflecteur, l’ampoule au milieu. Un rond tout blanc, ça avait l’air d’un trou.
   Une seule image, faite au code, pour tous les chars qui en ont besoin. */
import * as THREE from 'three';
let T=null;
function image(){if(T)return T;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#565b61';x.fillRect(0,0,512,256);
 const cannele=(x0,x1,y0,y1,pas,f)=>{for(let u=x0;u<x1;u+=pas){x.fillStyle=`rgba(255,255,255,${f})`;x.fillRect(u,y0,pas*.38,y1-y0);x.fillStyle=`rgba(38,46,56,${f*.9})`;x.fillRect(u+pas*.55,y0,pas*.34,y1-y0)}};
 /* le rond : le bol en chrome, l’ampoule dans son capuchon, le cercle autour */let g=x.createRadialGradient(128,130,4,128,128,124);for(const[p,k]of[[0,'#ffffff'],[.09,'#f4f6f8'],[.15,'#7f868d'],[.25,'#9aa2aa'],[.50,'#d3d9de'],[.74,'#a5adb5'],[.86,'#e6eaee'],[.93,'#f6f8fa'],[1,'#747b82']])g.addColorStop(p,k);x.fillStyle=g;x.beginPath();x.arc(128,128,125,0,7);x.fill();
 x.save();x.beginPath();x.arc(128,128,106,0,7);x.clip();cannele(18,238,18,104,15,.26);cannele(18,238,104,156,7.5,.30);cannele(18,238,156,238,15,.26);x.fillStyle='rgba(40,48,58,.30)';x.fillRect(18,102,220,2.5);x.fillRect(18,155,220,2.5);/* le ciel qui se reflète en haut */g=x.createLinearGradient(0,20,0,128);g.addColorStop(0,'rgba(210,228,245,.55)');g.addColorStop(1,'rgba(210,228,245,0)');x.fillStyle=g;x.fillRect(18,18,220,110);x.restore();
 x.strokeStyle='rgba(30,34,40,.55)';x.lineWidth=3;x.beginPath();x.arc(128,128,108,0,7);x.stroke();
 /* le carré : un antibrouillard, un phare carré */g=x.createLinearGradient(0,10,0,246);for(const[p,k]of[[0,'#9fa8b0'],[.30,'#dfe4e8'],[.52,'#f7f9fa'],[.75,'#c3cad0'],[1,'#8c949c']])g.addColorStop(p,k);x.fillStyle=g;x.fillRect(266,12,236,232);cannele(266,502,12,244,17,.24);g=x.createRadialGradient(384,128,6,384,128,86);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(266,12,236,232);x.strokeStyle='rgba(40,45,52,.6)';x.lineWidth=4;x.strokeRect(268,14,232,228);
 T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;return T}
/* g : la forme des phares (les deux bords ensemble, souvent avec les antibrouillards) ; m : son matériel. Chaque lampe reçoit son image, droite dans sa face */
export function vitrer(g,m){const P=g.attributes.position,n=P.count,U=new Float32Array(n*2),par=Array.from({length:n},(_,i)=>i),rac=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},vu=new Map(),I=g.index,N=I?I.count:n;
 for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*400)+','+Math.round(P.getY(i)*400)+','+Math.round(P.getZ(i)*400);if(vu.has(k))par[rac(i)]=rac(vu.get(k));else vu.set(k,i)}
 for(let t=0;t<N;t+=3){const a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2;par[rac(b)]=rac(a);par[rac(c)]=rac(a)}
 const B=new Map();for(let i=0;i<n;i++){const r=rac(i),x=P.getX(i),y=P.getY(i);let b=B.get(r);if(!b)B.set(r,b=[1e9,-1e9,1e9,-1e9]);b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y)}
 /* une vis, un rebord : il prend la place de la grosse lampe autour */const aire=b=>(b[1]-b[0])*(b[3]-b[2]),L=[...B.values()].sort((a,b)=>aire(b)-aire(a)),de=new Map(L.map(b=>{const x=(b[0]+b[1])/2,y=(b[2]+b[3])/2;return[b,L.find(q=>x>=q[0]&&x<=q[1]&&y>=q[2]&&y<=q[3])||b]}));
 for(let i=0;i<n;i++){const b=de.get(B.get(rac(i))),w=Math.max(1e-4,b[1]-b[0]),h=Math.max(1e-4,b[3]-b[2]),u=(P.getX(i)-b[0])/w,v=(P.getY(i)-b[2])/h,rond=Math.abs(w-h)/Math.max(w,h)<.3;U[i*2]=rond?.5*u:.5+.5*(.02+.96*u);U[i*2+1]=.02+.96*v}
 g.setAttribute('uv',new THREE.BufferAttribute(U,2));m.map=m.emissiveMap=image();m.needsUpdate=true;return L.length}
