/* Les chars simples ouvrent aussi : portes d’en avant, capot, un moteur en dessous, pis un vrai intérieur derrière les vitres. */
import * as THREE from 'three';
import {couper,bouger} from './portes.js?v=2612231841';
import {monter} from './habitacle.js?v=2612231841';
/* mesuré sur chaque caisse : z = [arrière, avant] de la porte, y = [bas, ligne de vitre], x = l’épaisseur, pb = [pied, haut] du pare-brise, k = le capot, f = le moteur */
export const OUVRE={
 sport:{z:[-.42,.52],y:[.20,.67],x:.56,pb:[1.15,.55],k:{x:.50,y:.45,z:[1.12,1.66]},f:'turbo'},
 sedan:{z:[-.20,.78],y:[.22,.84],x:.56,pb:[.92,.15],k:{x:.60,y:.62,z:[.94,1.78]},f:'ae86'},
 compact:{z:[-.25,.79],y:[.23,.94],x:.52,pb:[1.15,.36],k:{x:.50,y:.64,z:[1.17,1.66]},f:'ae86'},
 hatchback:{z:[-.18,.74],y:[.27,.84],x:.54,pb:[1.0,.27],k:{x:.54,y:.62,z:[1.02,1.70]},f:'glisse'},
 coupe:{z:[-.55,.58],y:[.22,.76],x:.54,pb:[.72,.15],k:{x:.58,y:.56,z:[.76,1.78]},f:'glisse'},
 wagon:{z:[-.16,.84],y:[.25,.85],x:.56,pb:[1.0,.18],k:{x:.60,y:.62,z:[1.02,1.84]},f:'glisse'},
 suv:{z:[-.17,.80],y:[.30,1.03],x:.56,pb:[1.0,.37],k:{x:.60,y:.84,z:[1.03,1.86]},f:'glisse'},
 offroad:{z:[-.47,.44],y:[.46,1.07],x:.54,pb:[.47,.22],k:{x:.60,y:.84,z:[.54,1.46]},f:'ae86'},
 minivan:{z:[.21,.98],y:[.27,1.06],x:.56,pb:[1.36,.70],k:{x:.56,y:.74,z:[1.40,1.84]},f:'ae86'},
 pickup:{z:[.02,.98],y:[.37,1.04],x:.56,pb:[1.24,.63],k:{x:.60,y:.80,z:[1.27,2.08]},f:'glisse'}};
export function ouvrants(p,cab,corps,verre,caisse,{couleur=()=>0,teinte=()=>0}={}){const S=OUVRE[caisse];if(!S||!corps||!verre)return null;const mat=corps.material;mat.side=THREE.DoubleSide;/* la cabine : les vitres, sans les lentilles de phares */const B=new THREE.Box3();{const V_=verre.geometry.attributes.position,q=new THREE.Vector3();for(let i=0;i<V_.count;i++){q.fromBufferAttribute(V_,i);if(q.z<S.pb[0]+.10&&q.y>S.y[1]-.12)B.expandByPoint(q)}}const noirM=new THREE.MeshStandardMaterial({color:'#101114',roughness:.85,side:THREE.DoubleSide});
 /* le dedans d’origine est juste une tache noire : on le met à part, il sert de loin */
 const g=corps.geometry.index?corps.geometry.toNonIndexed():corps.geometry,P=g.attributes.position,In=[],Ou=[],toit=B.max.y,pente=(toit-B.min.y)/(S.pb[0]-S.pb[1]);for(let t=0;t<P.count;t+=3){let x=0,y=0,z=0,mx=0;for(let i=0;i<3;i++){x+=P.getX(t+i)/3;y+=P.getY(t+i)/3;z+=P.getZ(t+i)/3;mx=Math.max(mx,Math.abs(P.getX(t+i)))}(mx<S.x+.06&&y>S.y[0]+.03&&y<toit-.03&&z>B.min.z+.10&&z<S.pb[0]-.02&&y<B.min.y+(S.pb[0]-z)*pente-.05?In:Ou).push(t)}
 const part=L=>{const q=new THREE.BufferGeometry();for(const n of['position','normal','uv']){const a=g.attributes[n];if(!a)continue;const k=a.itemSize,f=new Float32Array(L.length*3*k);L.forEach((t,j)=>{for(let i=0;i<3;i++)for(let c=0;c<k;c++)f[(j*3+i)*k+c]=a.getComponent(t+i,c)});q.setAttribute(n,new THREE.BufferAttribute(f,k))}return q};let noir=null;if(In.length){corps.geometry=part(Ou);noir=new THREE.Mesh(part(In),mat);noir.name='dedans';cab.add(noir)}
 const VM=verre.material,o0=VM.opacity,t0=VM.transparent;const vitres=()=>{const v=!!H.vu;if(noir)noir.visible=!v;VM.transparent=v||t0;VM.opacity=v?[.34,.42,.80][teinte()]??.4:o0;VM.depthWrite=!v;VM.needsUpdate=true};verre.renderOrder=3;
 const H=monter(cab,B,'a',{bas:S.y[0]+.04,couleur,montrer:vitres,cacher:vitres});p.userData.habitacle=H;H.vitres=vitres;
 const ang=[0,0],but=[0,0],piv=[];let fait=false,cap=0,butC=0,pc=null,moteur=null;const ajoute=(par,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=m!==VM;o.receiveShadow=true;par.add(o);return o};
 function tailler(){if(fait)return;fait=true;const gx=B.max.x+.012;for(const s of[1,-1]){const q=new THREE.Group();q.position.set(s*(S.x+.18),0,S.z[1]);cab.add(q);piv.push(q);const co=(x0,x1,y0,y1,z0,z1)=>s>0?{min:[x0,y0,z0],max:[x1,y1,z1]}:{min:[-x1,y0,z0],max:[-x0,y1,z1]},prendre=(o,b,m)=>{const[d,h]=couper(o.geometry,b);if(!d)return;o.geometry=h||o.geometry;const e=ajoute(q,d,m,-q.position.x,0,-S.z[1]);e.renderOrder=o.renderOrder};
   prendre(corps,co(S.x,99,S.y[0],S.y[1],S.z[0],S.z[1]),mat);prendre(corps,co(gx,99,S.y[1]-.002,S.y[1]+.24,S.z[0],S.z[1]+.12),mat);prendre(verre,co(.36,99,S.y[1]-.12,99,S.z[0]+.02,S.z[1]),VM);
   const l=S.z[1]-S.z[0],h=S.y[1]-S.y[0];for(const[w,a,d,x,y,z]of[[.09,.045,l-.04,-.04,S.y[1]-.06,-l/2],[.09,.05,l-.08,-.03,S.y[0]+.05,-l/2],[.09,h-.08,.03,-.03,S.y[0]+h/2,-l+.03],[.05,h-.10,l-.06,-.055,S.y[0]+h/2-.01,-l/2]])ajoute(q,new THREE.BoxGeometry(w,a,d),noirM,s*x,y,z)}}
 async function lever(){if(pc)return;const K=S.k,[d,h]=couper(corps.geometry,{min:[-K.x,K.y,K.z[0]],max:[K.x,99,K.z[1]]});if(!d)return;corps.geometry=h||corps.geometry;d.computeBoundingBox();const b=d.boundingBox,tmp=new THREE.Mesh(d,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),r=new THREE.Raycaster();tmp.updateMatrixWorld(true);const hy=z=>{r.set(new THREE.Vector3(.12,9,z),new THREE.Vector3(0,-1,0));const q=r.intersectObject(tmp,false)[0];return q?q.point.y:b.max.y-.02};
  const y0=hy(K.z[0]+.03);pc=new THREE.Group();pc.position.set(0,y0,K.z[0]+.01);cab.add(pc);ajoute(pc,d,mat,0,-y0,-K.z[0]-.01);/* le dessous du capot */{const l=K.z[1]-K.z[0],n=5;for(const x of[-.30,0,.30])for(let i=0;i<n;i++){const a=.10+.72*i/n,b=.10+.72*(i+1)/n,ya=hy(K.z[0]+a*l),yb=hy(K.z[0]+b*l),d_=(b-a)*l,o=ajoute(pc,new THREE.BoxGeometry(.05,.02,Math.hypot(d_,yb-ya)+.01),noirM,x*K.x/.6,(ya+yb)/2-y0-.05,(a+b)/2*l);o.rotation.x=Math.atan2(ya-yb,d_)}}
  const{baie}=await import(new URL('./moteur3d.js'+new URL(import.meta.url).search,import.meta.url).href);moteur=baie(S.f,{x:K.x-.05,z0:K.z[0]+.03,z1:K.z[1]-.04,haut:hy});moteur.position.y=S.k.y>.75?.0:0;cab.add(moteur)}
 const moi={get ouvertes(){return but[0]||but[1]},get capotOuvert(){return!!butC},get angle(){return ang},get pivots(){return piv},
  portes(v,cote){if(!v&&!fait)return;bouger(moi);tailler();if(cote===undefined)but[0]=but[1]=v;else but[cote]=v;if(v)H.portes(S)},capot(v){if(!v&&!pc)return;bouger(moi);butC=v;if(v)return lever()},
  maj(dt){let b=false;for(let i=0;i<2;i++){if(Math.abs(but[i]-ang[i])<.002)ang[i]=but[i];else{ang[i]+=(but[i]-ang[i])*Math.min(1,dt*5.5);b=true}if(piv[i]){piv[i].rotation.y=(i?1:-1)*ang[i]*1.12;H.ouvrir(i,ang[i]*1.12)}}cap+=(butC-cap)*Math.min(1,dt*4);if(pc){pc.rotation.x=-cap*.92;if(moteur)moteur.visible=cap>.01}return b||Math.abs(butC-cap)>.002},fini:()=>true};p.userData.pentures=moi;return{vitres,moi,H}}
