/* Le vrai sol d’hiver : asphalte mouillée dans les traces, neige tapée entre les deux, bancs de neige ronds.
   Textures tirées de photos libres (Poly Haven, CC0), mélangées pis usées à la main. */
import * as THREE from 'three';
const TL=new THREE.TextureLoader(),T=new Map();
export function tex(f,couleur=true,ani=8){if(T.has(f))return T.get(f);const t=TL.load('m/sol/'+f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ani;if(couleur)t.colorSpace=THREE.SRGBColorSpace;T.set(f,t);return t}
/* casse la répétition : on lit la photo deux fois, à deux grosseurs pis deux angles, mélangées par un bruit lent */
const BRISE=`vec2 nuv=vMapUv;float nb=fract(sin(dot(floor(nuv*.21),vec2(12.9898,78.233)))*43758.5);vec2 nf=fract(nuv*.21);nf=nf*nf*(3.-2.*nf);
float n00=nb,n10=fract(sin(dot(floor(nuv*.21)+vec2(1.,0.),vec2(12.9898,78.233)))*43758.5),n01=fract(sin(dot(floor(nuv*.21)+vec2(0.,1.),vec2(12.9898,78.233)))*43758.5),n11=fract(sin(dot(floor(nuv*.21)+vec2(1.),vec2(12.9898,78.233)))*43758.5);
float nm=mix(mix(n00,n10,nf.x),mix(n01,n11,nf.x),nf.y);vec2 nuv2=mat2(.8,.6,-.6,.8)*nuv*.37+vec2(.31,.17);`;
export function neigeMat({pas=1,force=1,couleur='#ffffff',brise=true}={}){const m=new THREE.MeshStandardMaterial({color:couleur,map:tex('neige.jpg'),normalMap:tex('neige_n.jpg',false),roughness:.92});m.normalScale.setScalar(force);m.name='neige';
 if(brise)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',BRISE+`
 vec4 sa=texture2D(map,nuv),sb=texture2D(map,nuv2);diffuseColor*=mix(sa,sb,smoothstep(.3,.7,nm))*(.955+.075*nm);`).replace('#include <normal_fragment_maps>',`vec3 mapN=mix(texture2D(normalMap,nuv).xyz,texture2D(normalMap,nuv2).xyz,smoothstep(.3,.7,nm))*2.-1.;mapN.xy*=normalScale;normal=normalize(tbn*mapN);`)};return m}
export function rueMat(n){const m=new THREE.MeshStandardMaterial({color:'#ffffff',map:tex(n+'.jpg'),normalMap:tex(n+'_n.jpg',false),roughnessMap:tex(n+'_r.jpg',false),roughness:1,metalness:0,envMapIntensity:.8});m.normalScale.setScalar(.7);m.name=n;return m}
/* ce qu’on empile par case : des rubans avec leur texture dans le sens de la rue */
export function rubans(){const L=new Map();const de=n=>L.get(n)||L.set(n,{p:[],u:[],i:[]}).get(n);
 return{/* un quadrilatère : a,b à gauche, d,c à droite ; v0,v1 le long */quad(n,a,b,c,d,v0,v1,u0=0,u1=1){const q=de(n),k=q.p.length/3;q.p.push(...a,...b,...c,...d);q.u.push(u0,v0,u0,v1,u1,v1,u1,v0);q.i.push(k,k+1,k+2,k,k+2,k+3)},
  /* une entrée de cour, d’un point à l’autre */allee(n,x0,z0,x1,z1,w,y=.012){const l=Math.hypot(x1-x0,z1-z0)||1,nx=(z1-z0)/l*w/2,nz=-(x1-x0)/l*w/2;this.quad(n,[x0-nx,y,z0-nz],[x1-nx,y,z1-nz],[x1+nx,y,z1+nz],[x0+nx,y,z0+nz],0,l/(w*2))},
  /* une bande de points : rangées de même longueur, sommets partagés (donc rond) */bande(n,R,s=.36){const q=de(n),k=q.p.length/3,m=R[0].length;for(const r of R)for(const p of r){q.p.push(...p);q.u.push(p[0]*s+p[1]*s*.6,p[2]*s+p[1]*s*.6)}for(let i=1;i<R.length;i++)for(let j=1;j<m;j++){const a=k+(i-1)*m+j-1,b=a+1,c=a+m,d=c+1;q.i.push(a,b,c,b,d,c)}},
  cuire(mats,vers){for(const[n,q]of L){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));const I=q.i,P=q.p;/* tout doit regarder en haut */for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2])<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,mats[n]);o.receiveShadow=true;o.name='sol-'+n;vers.add(o)}L.clear()}}}
/* la coupe d’un vrai banc de neige : raide côté rue (la gratte l’a tassé), en pente douce côté cour */
const COUPE=[[0,0],[.16,.52],[.46,.93],[.86,1],[1.35,.74],[1.95,.34],[2.75,0]];
const h3=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
/* p : le centre de la rue ; N : la normale ; c : le bord (±1) ; H : la hauteur à chaque point (0 = rien) */
export function bancDeNeige(ajoute,p,N,hw,c,H,gr=0){for(let i=0;i<H.length;){if(!H[i]){i++;continue}let j=i;while(j<H.length&&H[j])j++;const a=Math.max(0,i-1),b=Math.min(H.length-1,j);let R=[],cas=null;for(let k=a;k<=b;k++)for(const f of k<b?[0,.5]:[0]){const k1=Math.min(b,k+1),X=p[k][0]+(p[k1][0]-p[k][0])*f,Z=p[k][1]+(p[k1][1]-p[k][1])*f,nx=N[k][0]+(N[k1][0]-N[k][0])*f,nz=N[k][1]+(N[k1][1]-N[k][1])*f,u=(H[k]||0)+((H[k1]||0)-(H[k]||0))*f,e=u>.02?1:0,g=h3(k+f+gr,c),h=u*(.82+.36*g);
   R.push(COUPE.map(([x,y],q)=>{const r=h3(k*7+f*3+q,gr+c),d=(hw-.04+(x+(q&&q<6?(r-.5)*.22:0)+(q?(g-.5)*.25:0))*(.45+.55*Math.min(1,u*2.4)))*c;return[X+nx*d,q===0||q===6||!e?-.012:h*y*(.90+.2*r),Z+nz*d]}));
   /* change de case aux 200 m, en gardant la dernière rangée pour pas faire de trou */const ca=Math.floor(X/200)+','+Math.floor(Z/200);if(cas===null)cas=ca;if(ca!==cas&&R.length>1){ajoute(R[0][3],R);R=[R.at(-1)];cas=ca}}
  if(R.length>1)ajoute(R[0][3],R);i=j}}
