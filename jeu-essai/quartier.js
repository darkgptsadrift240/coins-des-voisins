/* « Ma rue » : le vrai coin (la rue, les maisons, le relief), cuit d'avance dans q/. Chargé seulement quand on y va. */
import {deplier} from './scenebin.js?v=2612311049';
import * as THREE from 'three';
import {foret} from './foret.js?v=2612311049';
import {preciser,preciserEte,ligne} from './solrue.js?v=2612311049';
import {SAISON} from './terrain.js?v=2612311049';
/* hors de l’hiver, la même rue sans sa neige : on ôte tout ce qui est de la couleur exacte de la neige (les bancs, les galettes sur les toits), pis le champ au loin reverdit */
const ETE=SAISON.value>.5,NEIGE=(C,i)=>{const r=C[i*3],g=C[i*3+1],b=C[i*3+2];return r===238&&(g===242&&b===248||g===243&&b===250)||r===233&&g===238&&b===246},CHAMP=[null,[.150,.155,.060],[.085,.130,.040],[.165,.120,.045]][Math.round(SAISON.value)];
/* le milieu de la côte, pis de la rue d’en bas */
const COTE=[[-13.8,134.8],[-13.9,138.1],[-14.2,141.4],[-14.7,144.7],[-15.4,147.9],[-16.6,151.2],[-18.3,154.5],[-20.1,157.8],[-22.1,161.1],[-24.5,164.4],[-26.9,167.6],[-29.1,170.9],[-30.7,174.2],[-32.1,177.5],[-33.2,180.8],[-34.1,184],[-34.6,187.3],[-34.9,190.6],[-35,194]],BAS=[[-92,200],[92,200]];

/* ce que chaque couleur d’hiver devient : le champ au loin, les épinettes du fond avec leur neige, les haies */
const VERT={[227<<16|233<<8|242]:CHAMP,[44<<16|58<<8|64]:[.030,.060,.026],[185<<16|194<<8|207]:[.050,.092,.036],[52<<16|69<<8|74]:[.040,.078,.030],[180<<16|192<<8|204]:[.050,.092,.036]};
/* les montagnes : la même image, mais la neige entre les arbres devient du bois vert (ou rouge, l’automne) */
function verdir(t){try{const im=t.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const I=x.getImageData(0,0,c.width,c.height),d=I.data,s=Math.round(SAISON.value);let g=7;const al=()=>(g=(g*48271)%2147483647)/2147483647,h=(a,b)=>{const v=Math.sin(a*12.9+b*78.2)*43758.5;return v-Math.floor(v)},F=s===3?[[150,62,24],[178,98,30],[120,40,26],[92,96,44],[168,122,48]]:s===1?[[112,128,62],[96,116,56],[128,136,74],[88,104,54],[104,122,60]]:[[62,98,40],[74,110,46],[54,88,38],[84,116,52],[66,102,44]];
 for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const o=(j*c.width+i)*4,L=(d[o]*.3+d[o+1]*.59+d[o+2]*.11)/255,f=F[Math.floor(h(i>>2,j>>2)*5)],k=.55+.55*L+.12*(al()-.5),m=L<.5?1-L*2:0;d[o]=f[0]*k*(1-m)+34*m;d[o+1]=f[1]*k*(1-m)+56*m;d[o+2]=f[2]*k*(1-m)+30*m}x.putImageData(I,0,0);t.image=c;t.needsUpdate=true}catch(e){console.warn('montagnes',e)}}

/* posé loin de la cour pis du village */
export const OX=-600;
export const DEPART={x:OX-13.9,z:6,cap:0};
/* dans ton entrée, face à la maison aux garages de toile */
export const CHEZ={x:OX+.8,z:1.2,cap:Math.PI};
const hauteur=(x,z)=>-Math.min(Math.max(0,-17-z),31)*.17+Math.min(Math.max(0,z-13),20)*.08+Math.min(Math.max(0,z-55),10)*.17+Math.min(Math.max(0,z-132),64)*.12;
/* 1 = pelleté, 0 = la neige reste ; les bords descendent en pente */
const degage=(x,z)=>{const e=Math.abs(z+15.55+(x+10.5)*-.14)-1.55;return e<0?1:e>.7?0:1-e/.7};
export const surMaRue=x=>x<OX+200&&x>-3000;

/* la neige sort cuite à facettes : on fond les arêtes douces, les vrais coins restent francs */
function adoucir(P,No,n){const src=No.slice();let T=1;while(T<n*2)T<<=1;const M=T-1,tete=new Int32Array(T).fill(-1),suiv=new Int32Array(n).fill(-1),fin=new Int32Array(T);/* les sommets du même coin, à la queue leu leu */for(let i=0;i<n;i++){const a=P[i*3],b=P[i*3+1],c=P[i*3+2];let h=Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791);h=(h^h>>>13)&M;for(;;){const t=tete[h];if(t<0){tete[h]=fin[h]=i;break}if(P[t*3]===a&&P[t*3+1]===b&&P[t*3+2]===c){suiv[fin[h]]=i;fin[h]=i;break}h=h+1&M}}
 for(let h=0;h<T;h++){const t=tete[h];if(t<0||suiv[t]<0)continue;for(let i=t;i>=0;i=suiv[i]){const ax=src[i*3],ay=src[i*3+1],az=src[i*3+2];let x=0,y=0,z=0;for(let j=t;j>=0;j=suiv[j]){const bx=src[j*3],by=src[j*3+1],bz=src[j*3+2];if(ax*bx+ay*by+az*bz>.8*127*127){x+=bx;y+=by;z+=bz}}const L=Math.sqrt(x*x+y*y+z*z)||1;No[i*3]=x/L*127;No[i*3+1]=y/L*127;No[i*3+2]=z/L*127}}}

/* les deux garages de toile de l’entrée : juste l’hiver. Le reste de l’année, on ôte la toile, les arceaux pis leurs murs ; le char qui dort dedans reste là */
const TOILES=[[-4.25,-1.15,-11.9,-5.55],[1.75,5.5,-9.1,-1.55]],COULT=new Set(['154,160,166','169,168,162','201,202,198']),
 dansToile=(x,z,m=0)=>TOILES.some(b=>x>b[0]-m&&x<b[1]+m&&z>b[2]-m&&z<b[3]+m),
 estToile=(tex,P,C,u,v,w)=>(tex==='t5.jpg'||tex==='t6.jpg'||!tex&&COULT.has(C[u*3]+','+C[u*3+1]+','+C[u*3+2]))&&dansToile(P[u*3],P[u*3+2])&&dansToile(P[v*3],P[v*3+2])&&dansToile(P[w*3],P[w*3+2]);
/* là où y avait un mur de toile, on passe ; le char rangé dans le premier reste dur */const murToile=(x,z)=>(x>-4.5&&x<-1&&z>-12&&z<-5.3||x>1.3&&x<5.3&&z>-9.3&&z<-1.4)&&!(x>-3.75&&x<-1.7&&z>-10.65&&z<-6.4);
export function quartier(k){
 const {scene,dire}=k;let bois_=null;
 const groupe=new THREE.Group();groupe.position.x=OX;groupe.visible=false;scene.add(groupe);
 let G=null,bits=null,pret=null,dy=0,mou=null;

 /* la rue pèse 16 Mo ; tassée, 1,8. Les vieux navigateurs prennent la grosse */
 async function sceneBin(infos){if(typeof DecompressionStream!=='undefined'){try{const r=await fetch('q/rue.bin.gz');if(r.ok){const b=new Uint8Array(await r.arrayBuffer());return deplier(b[0]===31&&b[1]===139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.buffer,(await infos).groupes)}}catch(e){console.warn('rue tassée',e)}}return(await fetch('q/scene.bin')).arrayBuffer()}
 /* vu de loin (ou sur une p’tite carte graphique), la neige pis les branches ont pas besoin de tous leurs triangles : deux versions plus légères, sur les mêmes sommets */
 const LODS=[];let tl=0;async function alleger(G,TAS,{NUS,BR}){if(typeof DecompressionStream==='undefined')return;const r=await fetch('q/rue_l.bin.gz');if(!r.ok)return;let b=await r.arrayBuffer();const u=new Uint8Array(b);if(u[0]===31&&u[1]===139)b=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const H=new Uint32Array(b,0,1+G.length*2),n3=H[0]/3,F=new Uint8Array(b,H.byteLength),Z=(j,k)=>{const v=F[n3*j*3+k]|F[n3*(j*3+1)+k]<<8|F[n3*(j*3+2)+k]<<16;return v&1?-(v+1>>1):v>>1};const A=new Map();let k=0;G.forEach((g,i)=>{const L=[0,1].map(c=>{const n=H[1+i*2+c],I=new Uint32Array(n);let p=0;for(let q=0;q<n;q+=3,k++){p+=Z(0,k);I[q]=p;I[q+1]=p+Z(1,k);I[q+2]=p+Z(2,k)}return I});if(L[0].length)A.set(g,L)});
  for(const t of TAS){if(!t.M||!t.L.some(q=>A.has(q.g)))continue;await new Promise(r=>setTimeout(r,30));const T=[0,1].map(c=>{const CA=new Map();let a=0;for(const q of t.L){const I=A.get(q.g)?.[c]||q.I,filtre=ETE&&A.has(q.g)&&!q.g.tex&&!q.g.glass,C=q.Co;for(let i=0;i<I.length;i+=3){const u=I[i],v=I[i+1],w=I[i+2];if(filtre&&(NEIGE(C,u)&&NEIGE(C,v)&&NEIGE(C,w)||NUS&&BR(C,u))||ETE&&estToile(q.g.tex,q.pos,C,u,v,w))continue;const cle=t.M.has('t')?'t':Math.floor((q.pos[u*3]+q.pos[v*3]+q.pos[w*3])/108)*1000+Math.floor((q.pos[u*3+2]+q.pos[v*3+2]+q.pos[w*3+2])/108);let l=CA.get(cle);if(!l)CA.set(cle,l=[]);l.push(u+a,v+a,w+a)}a+=q.n}return CA});
   for(const[cle,o]of t.M){const g=o.geometry,L=T.map(c=>{const l=c.get(cle);if(!l||l.length>g.index.count*.85)return null;const x=new THREE.BufferGeometry();for(const n in g.attributes)x.setAttribute(n,g.attributes[n]);x.setIndex(new THREE.BufferAttribute(new Uint32Array(l),1));x.boundingBox=g.boundingBox;x.boundingSphere=g.boundingSphere;return x});if(L[0]||L[1])LODS.push([o,g,L[0]||g,L[1]||L[0]])}}
  for(const t of TAS)t.L=t.P=null;tl=0}
 const pj=new THREE.Vector3();function choisirLod(x,y,z,dt){if(!LODS.length||(tl-=dt)>0)return;tl=.35;pj.set(x,y,z);const n=k.niveau?.()??0,a=n>=3?-9:n?12:32,b=n>=3?16:n?50:75;for(const[o,g,A,B]of LODS){const d=g.boundingBox.distanceToPoint(pj),c=o.geometry,q=c===g?1:c===A?0:-1,/* une marge, pour pas que ça hésite à la limite */v=d<a+(q===1?2:0)?g:d<b+(q>=0?4:0)?A:B;if(v!==c)o.geometry=v}}
 async function lire(){
  const infos_=fetch('q/scene.json').then(r=>r.json()),[infos,liste,bin,obst,feu]=await Promise.all([infos_,fetch('q/textures.json').then(r=>r.json()),sceneBin(infos_),fetch('q/obst.bin').then(r=>r.arrayBuffer()),ETE?fetch('q/feuillus.json').then(r=>r.ok?r.json():[]).catch(()=>[]):[]]);
  /* la carte des chars : 255 = dur (mur, arbre, clôture), sinon la hauteur de la neige aux 2 cm, par carreau de 20 cm */
  fetch('q/mou.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return;const u=new Uint8Array(b),m=new Uint8Array(826*1550);let o=0;for(let i=0;i<u.length;i+=3){const n=u[i+1]|u[i+2]<<8;m.fill(u[i],o,o+n);o+=n}for(let j=0;j<1550;j++){const z=infos.grille.z0+(j+.5)*.2;if(z<-19||z>-12)continue;for(let i=0;i<826;i++){const x=infos.grille.x0+(i+.5)*.2;if(x>-10.7||x<-13.3)continue;const k_=j*826+i;if(m[k_]!==255)m[k_]=Math.round(m[k_]*(1-degage(x,z)))}}/* pas de neige l’été : juste ce qui est dur reste dur */if(ETE){for(let i=0;i<m.length;i++)if(m[i]!==255)m[i]=0;for(let j=0;j<1550;j++){const z=infos.grille.z0+(j+.5)*.2;if(z<-13||z>0)continue;for(let i=0;i<826;i++)if(murToile(infos.grille.x0+(i+.5)*.2,z))m[j*826+i]=0}}mou=m}).catch(()=>{});
  const L=new THREE.TextureLoader(),texs={};
  await Promise.all(liste.map(async t=>{const x=await L.loadAsync('q/'+t.id);x.colorSpace=THREE.SRGBColorSpace;x.flipY=t.flipY;x.wrapS=t.wrapS;x.wrapT=t.wrapT;x.repeat.fromArray(t.repeat);x.offset.fromArray(t.offset);x.anisotropy=4;texs[t.id]=x}));
  const grain=await L.loadAsync('q/grain.jpg');grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(60,60);
  const lin=new Float32Array(256);{const c=new THREE.Color();for(let i=0;i<256;i++)lin[i]=c.setRGB(i/255,0,0,THREE.SRGBColorSpace).r}
  const mats=new Map(),TAS=new Map();/* on respire entre les morceaux : l’écran de départ reste vivant pendant que la rue se bâtit */let tR_=performance.now();const souffle=async()=>{if(performance.now()-tR_>14){await new Promise(r=>setTimeout(r));tR_=performance.now()}};
  /* les arbres nus de l’hiver s’en vont : les vrais feuillus prennent leur place, au même pied */const NUS=feu.length>0,BR=(C,i)=>C[i*3]===74&&C[i*3+1]===57&&C[i*3+2]===48;if(ETE&&texs['t79.jpg'])verdir(texs['t79.jpg']);
  for(const g of infos.groupes){await souffle();if(NUS&&(g.tex==='t82.jpg'||g.tex==='t83.jpg'))continue;const n=g.n,P=new Uint16Array(bin,g.p,n*3),No=new Int8Array(bin,g.no,n*3),Co=new Uint8Array(bin,g.c,n*3),pos=new Float32Array(n*3),col=new Float32Array(n*3);
   for(let i=0;i<n*3;i++){pos[i]=g.mn[i%3]+P[i]*g.sc[i%3];col[i]=lin[Co[i]]}
   if(!g.tex&&!g.glass)adoucir(P,No,n);if(ETE&&!g.tex&&!g.sol)for(let i=0;i<n;i++){const v=VERT[Co[i*3]<<16|Co[i*3+1]<<8|Co[i*3+2]];if(v){col[i*3]=v[0];col[i*3+1]=v[1];col[i*3+2]=v[2]}}
   /* devant la vraie porte du garage : l’entrée est pelletée jusqu’à la rue */for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(x>-10.75||x<-13.1||y>1.1||y<.012)continue;const d=degage(x,z);if(d>0){pos[i*3+1]=y+(Math.min(y,.02)-y)*d;if(d>.5&&!g.glass){No[i*3]*=1-d;No[i*3+1]=127;No[i*3+2]*=1-d}}}
   let uv=null;if(g.u>=0){const U=new Uint16Array(bin,g.u,n*2);uv=new Float32Array(n*2);for(let i=0;i<n*2;i++)uv[i]=g.um[i%2]+U[i]*g.us[i%2]}
   const cle=[g.tex,g.alpha,g.opacity,g.side,g.em,g.glass,g.sol].join('|');
   let m=mats.get(cle);if(!m){m=new THREE.MeshStandardMaterial({vertexColors:true,map:g.tex?texs[g.tex]:null,roughness:g.glass?.12:g.sol?.95:.82,metalness:g.glass?.8:0,alphaTest:g.alpha||0,transparent:!!g.opacity,opacity:g.opacity||1,side:g.side===2?THREE.DoubleSide:THREE.FrontSide,emissive:g.em||0});if(ETE&&g.tex==='t84.webp')m.color.set(['','#a9b56a','#7c9a4a','#b57a3c'][Math.round(SAISON.value)]);if(g.sol){m.normalMap=grain;m.normalScale.set(.7,.7);ETE?preciserEte(m):preciser(m)}mats.set(cle,m)}
   const k=cle+'|'+g.cast+'|'+!!uv,t=TAS.get(k)||TAS.set(k,{m,cast:g.cast,L:[]}).get(k);let I_=g.big?new Uint32Array(bin,g.i,g.ni):new Uint16Array(bin,g.i,g.ni);if(ETE&&!g.tex&&!g.glass){const J=[];for(let i=0;i<I_.length;i+=3)if(!(NEIGE(Co,I_[i])&&NEIGE(Co,I_[i+1])&&NEIGE(Co,I_[i+2]))&&!(NUS&&BR(Co,I_[i])))J.push(I_[i],I_[i+1],I_[i+2]);I_=J;if(!J.length)continue}if(ETE&&(!g.tex&&!g.glass||g.tex==='t5.jpg'||g.tex==='t6.jpg')){const J=[];for(let i=0;i<I_.length;i+=3)if(!estToile(g.tex,pos,Co,I_[i],I_[i+1],I_[i+2]))J.push(I_[i],I_[i+1],I_[i+2]);I_=J;if(!J.length)continue}t.L.push({pos,No:No.slice(),col,uv,I:I_,n,g,Co})}
  /* même matière ensemble, pis coupé par carrés de 36 m : on dessine juste les carrés que tu vois */
  for(const t of TAS.values()){if(!t.L.length)continue;await souffle();let n=0;for(const q of t.L)n+=q.n;const P=new Float32Array(n*3),N=new Int8Array(n*3),C=new Float32Array(n*3),U=t.L[0].uv?new Float32Array(n*2):null,CA=new Map();let a=0;for(const q of t.L){P.set(q.pos,a*3);N.set(q.No,a*3);C.set(q.col,a*3);U?.set(q.uv,a*2);const I=q.I;for(let i=0;i<I.length;i+=3){const u=I[i],v=I[i+1],w=I[i+2],k=Math.floor((q.pos[u*3]+q.pos[v*3]+q.pos[w*3])/108)*1000+Math.floor((q.pos[u*3+2]+q.pos[v*3+2]+q.pos[w*3+2])/108);let c=CA.get(k);if(!c)CA.set(k,c=[]);c.push(u+a,v+a,w+a)}a+=q.n}
   const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,3,true),color:new THREE.BufferAttribute(C,3)};if(U)at.uv=new THREE.BufferAttribute(U,2);const tout_=[...CA.values()].reduce((s,c)=>s+c.length,0)<7500,peu=tout_?[['t',[...CA.values()].flat()]]:[...CA];t.M=new Map();t.P=P;
   for(const[cle_,c]of peu){await souffle();const geo=new THREE.BufferGeometry();for(const k in at)geo.setAttribute(k,at[k]);geo.setIndex(new THREE.BufferAttribute(new Uint32Array(c),1));const b=new THREE.Box3(),v=new THREE.Vector3();for(const i of c)b.expandByPoint(v.fromArray(P,i*3));geo.boundingBox=b;geo.boundingSphere=b.getBoundingSphere(new THREE.Sphere());const o=new THREE.Mesh(geo,t.m);o.castShadow=t.cast;o.receiveShadow=true;o.matrixAutoUpdate=false;groupe.add(o);t.M.set(cle_,o)}}
  setTimeout(()=>alleger(infos.groupes,[...TAS.values()],{NUS,BR}).catch(e=>console.warn('rue allégée',e)),2500);
  ligne(groupe,COTE,hauteur);ligne(groupe,BAS,hauteur,{tirets:[3,6]});
  bois_=await foret(groupe,[...infos.arbres.map(([x,z,h,r])=>[x,z,h,r,hauteur(x,z)]),...feu.map(([x,z,h,e])=>[x,z,h*1.04,h*(e===2?.86:.74),hauteur(x,z),e===2?2:Math.floor(Math.abs(x*3.7+z*5.3))%2])],{petit:!!k.petit,niveau:k.niveau});
  G=infos.grille;const B_=new Uint8Array(obst);if(ETE)for(let j=0;j<G.h;j++){const z=G.z0+(j+.5)*G.c;if(z<-13||z>0)continue;for(let i=0;i<G.w;i++)if(murToile(G.x0+(i+.5)*G.c,z)){const n=j*G.w+i;B_[n>>3]&=~(1<<(n&7))}}bits=B_}

 const libre=(x,z)=>{const i=Math.floor((x-G.x0)/G.c),j=Math.floor((z-G.z0)/G.c);if(i<0||j<0||i>=G.w||j>=G.h)return false;const n=j*G.w+i;return !(bits[n>>3]&1<<(n&7))};
 const carreau=(x,z)=>{const i=Math.floor((x-OX-G.x0)/.2),j=Math.floor((z-G.z0)/.2);return i<0||j<0||i>=826||j>=1550?255:mou[j*826+i]};
 return{groupe,get lods(){return LODS},
  /* pour les chars : la neige se traverse, le reste non */
  permisAuto(x,z){if(!bits)return false;if(!mou)return this.permis(x,z);const lx=x-OX;return lx>-68&&lx<70&&z>-52&&z<205&&carreau(x,z)!==255},
  /* le milieu de la rue, dans le sens où tu regardes */
  surLaRoute:(x,z,cap)=>({x:OX-13.9+(Math.cos(cap)>=0?-1.1:1.1),z:Math.max(-40,Math.min(192,z)),cap:Math.cos(cap)>=0?0:Math.PI}),
  neige(x,z){if(!mou||!bits)return 0;const c=carreau(x,z);return c===255?0:c/50},
  charger(){return pret||(pret=lire().catch(e=>{pret=null;console.warn('quartier',e);dire('Ta rue n’a pas pu se charger. Vérifie ta connexion.');throw e}))},
  pret:()=>!!bits,
  /* peut-on être là ? */
  permis(x,z){if(!bits)return false;const lx=x-OX;return lx>-68&&lx<70&&z>-52&&z<205&&libre(lx,z)&&libre(lx+.3,z)&&libre(lx-.3,z)&&libre(lx,z+.3)&&libre(lx,z-.3)},
  /* le terrain monte pis descend : c’est lui qui bouge sous nos pieds */
  maj(joueur,dt){const la=surMaRue(joueur.x);groupe.visible=la;if(!la)return;bois_?.maj(joueur.x-OX,joueur.z);choisirLod(joueur.x-OX,dy+1,joueur.z,dt);const cible=hauteur(joueur.x-OX,joueur.z);dy+=(cible-dy)*Math.min(1,dt*10);if(Math.abs(cible-dy)>3)dy=cible;groupe.position.y=-dy},
  hauteur:(x,z)=>hauteur(x-OX,z),sol:()=>dy}}
