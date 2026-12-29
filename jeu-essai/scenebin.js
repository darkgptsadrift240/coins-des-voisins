/* La rue tassée : 16 Mo deviennent 1,5. On garde juste ce qui se devine pas (un coin déjà vu, une face droite, un pas égal : ça se retrouve tout seul), pis on refait le reste ici, au bit près. */
const pli=v=>v&1?-(v+1>>1):v>>1;
/* la direction de chaque sommet, devinée d’après ses faces */
function devine(g,P,I,A){const n=g.n;A.fill(0,0,n*3);const[mx,my,mz]=g.sc;for(let i=0;i<g.ni;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ux=(P[b]-P[a])*mx,uy=(P[b+1]-P[a+1])*my,uz=(P[b+2]-P[a+2])*mz,vx=(P[c]-P[a])*mx,vy=(P[c+1]-P[a+1])*my,vz=(P[c+2]-P[a+2])*mz,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;A[a]+=x;A[a+1]+=y;A[a+2]+=z;A[b]+=x;A[b+1]+=y;A[b+2]+=z;A[c]+=x;A[c+1]+=y;A[c+2]+=z}
 for(let i=0;i<n*3;i+=3){const l=127/(Math.sqrt(A[i]*A[i]+A[i+1]*A[i+1]+A[i+2]*A[i+2])||1);A[i]=Math.floor(A[i]*l+.5);A[i+1]=Math.floor(A[i+1]*l+.5);A[i+2]=Math.floor(A[i+2]*l+.5)}return A}
const comptes=G=>{let nv=0,ni=0,nu=0,m=0,fin=0;for(const g of G){nv+=g.n;ni+=g.ni;if(g.u>=0)nu+=g.n;m=Math.max(m,g.n);fin=Math.max(fin,g.p+g.n*6,g.no+g.n*3,g.c+g.n*3,g.u>=0?g.u+g.n*4:0,g.i+g.ni*(g.big?4:2))}return{nv,ni,nu,m,fin}};
/* les tranches du fichier, dans l’ordre : renvois (3), coins neufs (6), directions (3), couleurs (3), images (4), triangles (3) */
export function deplier(buf,G){const B=new Uint8Array(buf),{nv,ni,nu,m,fin}=comptes(G),nq=new DataView(buf).getUint32(0,true),S=new ArrayBuffer(fin);let o=4;const T=(k,n)=>{const L=[];for(let i=0;i<k;i++){L.push(B.subarray(o,o+n));o+=n}return L};
 const[r0,r1,r2]=T(3,nv),Q=T(6,nq),N=T(3,nv),C=T(3,nv),U=T(4,nu),I=T(3,ni);let v=0,q=0,u=0,t=0;const A=new Float64Array(m*3),ux=new Uint16Array(m*3);
 for(const g of G){const n=g.n,P=new Uint16Array(S,g.p,n*3),No=new Int8Array(S,g.no,n*3),Co=new Uint8Array(S,g.c,n*3),Ix=g.big?new Uint32Array(S,g.i,g.ni):new Uint16Array(S,g.i,g.ni);let k=0,x=0,y=0,z=0;
  for(let i=0;i<n;i++){const r=r0[v+i]|r1[v+i]<<8|r2[v+i]<<16;let j;if(!r){x=x+pli(Q[0][q]|Q[1][q]<<8)&65535;y=y+pli(Q[2][q]|Q[3][q]<<8)&65535;z=z+pli(Q[4][q]|Q[5][q]<<8)&65535;q++;j=k++*3;ux[j]=x;ux[j+1]=y;ux[j+2]=z}else j=(k-r)*3;P[i*3]=ux[j];P[i*3+1]=ux[j+1];P[i*3+2]=ux[j+2]}
  let c=0;for(let i=0;i<g.ni;i++){c+=pli(I[0][t]|I[1][t]<<8|I[2][t]<<16);Ix[i]=c;t++}
  devine(g,P,Ix,A);for(let d=0;d<3;d++){const D=N[d],E=C[d];let c=0;for(let i=0;i<n;i++){No[i*3+d]=A[i*3+d]+D[v+i];c=c+E[v+i]&255;Co[i*3+d]=c}}
  if(g.u>=0){const W=new Uint16Array(S,g.u,n*2);let a=0,b=0;for(let i=0;i<n;i++){a=a+pli(U[0][u]|U[1][u]<<8)&65535;b=b+pli(U[2][u]|U[3][u]<<8)&65535;W[i*2]=a;W[i*2+1]=b;u++}}v+=n}
 return S}
/* l’inverse (pour fabriquer le fichier, pas pour jouer) */
export function plier(S,G){const{nv,ni,nu,m}=comptes(G),Z=v=>v<0?-v*2-1:v*2,d16=v=>Z((v<<16)>>16),R=[0,1,2].map(()=>new Uint8Array(nv)),N=R.map(()=>new Uint8Array(nv)),C=R.map(()=>new Uint8Array(nv)),Q=[...Array(6)].map(()=>[]),U=[...Array(4)].map(()=>new Uint8Array(nu)),I=[0,1,2].map(()=>new Uint8Array(ni)),A=new Float64Array(m*3);let v=0,u=0,t=0;
 for(const g of G){const n=g.n,P=new Uint16Array(S,g.p,n*3),No=new Int8Array(S,g.no,n*3),Co=new Uint8Array(S,g.c,n*3),Ix=g.big?new Uint32Array(S,g.i,g.ni):new Uint16Array(S,g.i,g.ni),vu=new Map();let k=0,x=0,y=0,z=0;
  for(let i=0;i<n;i++){const a=P[i*3],b=P[i*3+1],c=P[i*3+2],cle=(a*65536+b)*65536+c;let r=0;if(vu.has(cle))r=k-vu.get(cle);else{vu.set(cle,k++);[d16(a-x),d16(b-y),d16(c-z)].forEach((e,j)=>{Q[j*2].push(e&255);Q[j*2+1].push(e>>8)});x=a;y=b;z=c}R[0][v+i]=r&255;R[1][v+i]=r>>8&255;R[2][v+i]=r>>16}
  let c=0;for(let i=0;i<g.ni;i++){const e=Z(Ix[i]-c);c=Ix[i];I[0][t]=e&255;I[1][t]=e>>8&255;I[2][t]=e>>16;t++}
  devine(g,P,Ix,A);for(let d=0;d<3;d++){let c=0;for(let i=0;i<n;i++){N[d][v+i]=No[i*3+d]-A[i*3+d]&255;C[d][v+i]=Co[i*3+d]-c&255;c=Co[i*3+d]}}
  if(g.u>=0){const W=new Uint16Array(S,g.u,n*2);let a=0,b=0;for(let i=0;i<n;i++){const e=d16(W[i*2]-a),f=d16(W[i*2+1]-b);a=W[i*2];b=W[i*2+1];U[0][u]=e&255;U[1][u]=e>>8;U[2][u]=f&255;U[3][u]=f>>8;u++}}v+=n}
 const L=[new Uint8Array(new Uint32Array([Q[0].length]).buffer),...R,...Q.map(q=>Uint8Array.from(q)),...N,...C,...U,...I],T=new Uint8Array(L.reduce((s,a)=>s+a.length,0));let o=0;for(const a of L){T.set(a,o);o+=a.length}return T}
