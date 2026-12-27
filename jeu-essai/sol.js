/* Le vrai sol d’hiver : asphalte mouillée dans les traces, neige tapée entre les deux, bancs de neige ronds.
   Textures tirées de photos libres (Poly Haven, CC0), mélangées pis usées à la main. */
import * as THREE from 'three';
import {SAISON,bruit} from './terrain.js?v=2612271719';
import {uMeteo} from './meteo.js?v=2612271719';
const TL=new THREE.TextureLoader(),T=new Map();
export function tex(f,couleur=true,ani=8){if(T.has(f))return T.get(f);const t=TL.load('m/sol/'+f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ani;if(couleur)t.colorSpace=THREE.SRGBColorSpace;T.set(f,t);return t}
/* casse la répétition : on lit la photo deux fois, à deux grosseurs pis deux angles, mélangées par un bruit lent */
const BRISE=`vec2 nuv=vMapUv;float nb=fract(sin(dot(floor(nuv*.21),vec2(12.9898,78.233)))*43758.5);vec2 nf=fract(nuv*.21);nf=nf*nf*(3.-2.*nf);
float n00=nb,n10=fract(sin(dot(floor(nuv*.21)+vec2(1.,0.),vec2(12.9898,78.233)))*43758.5),n01=fract(sin(dot(floor(nuv*.21)+vec2(0.,1.),vec2(12.9898,78.233)))*43758.5),n11=fract(sin(dot(floor(nuv*.21)+vec2(1.),vec2(12.9898,78.233)))*43758.5);
float nm=mix(mix(n00,n10,nf.x),mix(n01,n11,nf.x),nf.y);vec2 nuv2=mat2(.8,.6,-.6,.8)*nuv*.37+vec2(.31,.17);`;
export function neigeMat({pas=1,force=1,couleur='#ffffff',brise=true}={}){const m=new THREE.MeshStandardMaterial({color:couleur,map:tex('neige.jpg'),normalMap:tex('neige_n.jpg',false),roughness:.92});m.normalScale.setScalar(force);m.name='neige';
 if(brise)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',BRISE+`
 vec4 sa=texture2D(map,nuv),sb=texture2D(map,nuv2);diffuseColor*=mix(sa,sb,smoothstep(.3,.7,nm))*(.955+.075*nm);`).replace('#include <normal_fragment_maps>',`vec3 mapN=mix(texture2D(normalMap,nuv).xyz,texture2D(normalMap,nuv2).xyz,smoothstep(.3,.7,nm))*2.-1.;mapN.xy*=normalScale;normal=normalize(tbn*mapN);`)};return m}
/* ---------- la rue, une seule recette pour les quatre saisons ----------
   L’asphalte (photo libre, Poly Haven) lue à deux grosseurs, sa vie par-dessus (fissures, goudron, rapiéçages : m/sol/fissures.webp, fait maison), pis ce que la saison y met :
   neige tapée et traces de roues, sable du printemps, feuilles d’automne, pluie et flaques. */
const uRoute={uMou:null,uFi:{value:null},uAsp:{value:null},uNe:{value:null},uNn:{value:null},uBr:{value:null},uFe:{value:null}};
/* largeur, neige l’hiver (0 dégagée … 1 pleine), défauts, lignes, matière (0 asphalte, 1 gravier, 2 terre) */
const SORTE={grande:{L:9.2,ne:.34,vie:1,li:1,ma:0},petite:{L:6.8,ne:.62,vie:.9,li:0,ma:0},entree:{L:3.4,ne:.86,vie:.25,li:0,ma:1},cour:{L:3.6,ne:.80,vie:.45,li:0,ma:0},piste:{L:2,ne:1,vie:0,li:0,ma:2},stat:{L:0,ne:.22,vie:.7,li:0,ma:0},gravier:{L:0,ne:.7,vie:0,li:0,ma:1},tas:{L:0,ne:.55,vie:0,li:0,ma:1}};
export function rueMat(n){const q=SORTE[n]||SORTE.petite,f=x=>x.toFixed(2),hi=SAISON.value<.5;const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.93,metalness:0,envMapIntensity:.9});m.name=n;m.defines={...m.defines,USE_UV:'',SA:SAISON.value.toFixed(0)};
 uRoute.uMou=uMeteo.uMouille;uRoute.uFi.value=uRoute.uFi.value||tex('fissures.webp',false);uRoute.uAsp.value=uRoute.uAsp.value||tex('asphalte.jpg');uRoute.uBr.value=uRoute.uBr.value||bruit();if(hi){uRoute.uNe.value=uRoute.uNe.value||tex('neige.jpg');uRoute.uNn.value=uRoute.uNn.value||tex('neige_n.jpg',false)}else if(SAISON.value>2.5)uRoute.uFe.value=uRoute.uFe.value||tex('bois_3.webp');
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uRoute);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vSol;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSol=(modelMatrix*vec4(position,1.)).xz-vec2(7000.,0.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uFi,uAsp,uNe,uNn,uBr,uFe;uniform float uMou;varying vec2 vSol;float rBr=0.,rEau=0.,rNe=0.;`).replace('#include <map_fragment>',`{
vec2 w=vSol;vec4 b1=texture2D(uBr,w*.0113),b2=texture2D(uBr,w*.067),b3=texture2D(uBr,w*.43);
/* où on est dans la rue, en mètres : x en travers, y en long */${q.L?`float x=(vUv.x-.5)*${f(q.L)},y=vUv.y*${f(q.L*2)},bd=${f(q.L/2)}-abs(x);`:'float x=w.x,y=w.y,bd=4.;'}
float lo_=.5*log2(max(max(dot(dFdx(w),dFdx(w)),dot(dFdy(w),dFdy(w))),1e-10))+8.;/* le grain : la vraie photo, à deux grosseurs pis deux angles */vec3 g1=texture2D(uAsp,w*.62).rgb;float gr;
#ifdef SHADOWMAP_TYPE_BASIC
gr=mix(g1.g,b2.g*.13+.055,.35);
#else
vec3 g2=texture2D(uAsp,mat2(.8,.6,-.6,.8)*w*.19+.37).rgb;gr=dot(g1,vec3(.333))*.62+dot(g2,vec3(.333))*.38;
#endif

/* vieux gris pâle, plus foncé par grands bouts, jamais par taches */float age=smoothstep(.30,.72,b1.r*.65+b1.g*.35);vec3 as=vec3(.205,.203,.200)*mix(.80,1.16,age)*(.42+4.1*gr)*(.94+.12*b2.g);
${q.L&&q.ma===0?`/* là où les roues passent : poli, un peu plus foncé ; l’huile au milieu de la voie */float vo=${q.L>7?`abs(x)-${f(q.L/4)}`:'abs(x)-1.55'},ro=exp(-pow((abs(vo)-.74)/.30,2.)),hu=exp(-vo*vo*7.);as*=1.-.11*ro*(.6+.6*b2.r)-.13*hu*smoothstep(.35,.7,b2.b*.5+b1.b*.5);`:''}
${q.vie?`/* fissures, goudron, rapiéçages */vec3 fi=texture2D(uFi,${q.L?`vec2(vUv.x,y/32.)`:'w/vec2(8.,32.)'}).rgb;float us=smoothstep(.30,.62,b1.b*.7+b1.r*.3)*${f(q.vie)},pc=smoothstep(.25,.45,fi.b)*step(.40,b1.g);as=mix(as,as*mix(vec3(.42,.42,.43),vec3(.66,.655,.65),smoothstep(.95,.65,fi.b)),pc*.9*${f(q.vie)});float ou=smoothstep(.18,.60,fi.r)*us,go=smoothstep(.22,.50,fi.g)*(.35+.65*us)*${f(q.vie)};as*=1.-.72*ou;as=mix(as,vec3(.026,.026,.028)*(.8+1.4*gr),go*.93);rBr=go*.42;`:''}
${q.li?`/* la peinture, usée par les roues pis la gratte */{float u1=b3.g*.55+b2.b*.30+gr*.55,ja=smoothstep(.085,.060,abs(x))*step(mod(y,12.),8.),bl=smoothstep(.075,.050,abs(abs(x)-${f(q.L/2-.62)}));float pe=smoothstep(.40,.56,u1)*(1.-.6*go);as=mix(as,vec3(.60,.40,.055)*(.72+1.6*gr),ja*pe*.92);as=mix(as,vec3(.56,.565,.56)*(.72+1.5*gr),bl*pe*.84);}`:''}
${q.ma===1?`/* une cour de gravier */{float n1=b3.a,n2=texture2D(uBr,w*1.7).a;as=mix(vec3(.30,.275,.235),vec3(.20,.185,.16),n1)*(.62+.75*n2)*(.85+.3*b2.g);}`:q.ma===2?`/* un sentier de terre battue : le bord est mangé par l’herbe */{
#if SA!=0
if(bd<.05+.62*b3.g*b2.g+.22*b3.b*b2.r)discard;
#endif
float n1=b3.g,n2=texture2D(uBr,w*1.9).a;as=mix(vec3(.175,.125,.080),vec3(.105,.075,.048),n1)*(.72+.55*n2)*(.8+.4*b2.g);}`:''}
${q.L&&q.ma===0?`/* le bord s’effrite, pis l’accotement de gravier */{float e=bd-.20-.34*b2.g-.16*b3.g;
#if SA!=0
/* le gazon mange un peu le bord */if(bd<.05+.24*b3.g*b2.r*1.6)discard;
#endif
float ac=smoothstep(.10,-.06,e);vec3 gv=vec3(0.);if(ac>0.)gv=mix(vec3(.255,.232,.195),vec3(.16,.148,.128),b3.a)*(.60+.8*textureLod(uBr,w*1.7,lo_+.77).a);
#if SA==1
/* le sable de tout l’hiver, au bord pis au milieu */float sb=smoothstep(1.7,.2,bd+b2.r*1.1-.5)*.8+exp(-x*x*9.)*.5;as=mix(as,vec3(.30,.255,.185)*(.7+.6*b3.a),clamp(sb*smoothstep(.30,.62,b2.b*.5+b3.g*.5),0.,.85));
#endif
as=mix(as,gv,ac);rBr*=1.-ac;
#if SA==3
/* les feuilles s’empilent au bord */float fe=smoothstep(1.35,.0,bd+(b2.g-.5)*1.6+(b3.g-.5)*.7)*.95;if(fe>.01)as=mix(as,textureLod(uFe,w*.42,lo_+.25).rgb*1.05,clamp(fe,0.,1.)*smoothstep(.34,.50,b3.g*.5+b2.b*.3+.18));
#endif
}`:''}
#if SA==0
/* ---------- l’hiver : le sel blanchit l’asphalte, la neige tapée garde les traces ---------- */
{as=mix(as,vec3(.40,.415,.43)*(.8+1.*gr),.34+.22*b1.g);vec3 ne=mix(texture2D(uNe,w*.29).rgb,texture2D(uNe,w.yx*.105+.3).rgb,smoothstep(.35,.65,b1.g))*(.90+.13*b2.r);
${q.L&&q.ma===0?`/* le profil : quatre traces dégagées, qui ondulent pis se déchirent */float on=(texture2D(uBr,vec2(.13,y*.011)).r-.5)*.70+(texture2D(uBr,vec2(.61,y*.041)).g-.5)*.26,X=x+on,v2=abs(X)-${q.L>7?f(q.L/4-.05):'1.42'},tr=abs(abs(v2)-.76);float la=${q.L>7?'.44':'.27'}+.20*(b1.r-.5)+.16*(texture2D(uBr,vec2(x*.03+.2,y*.023)).g-.5);float dg=la-tr+(b3.g-.5)*.30+(b2.g-.5)*.34+(b3.b-.5)*.10;rNe=1.-smoothstep(-.035,.045,dg);
/* la gadoue brune sur le bord des traces */float gd=smoothstep(-.42,-.02,dg)*rNe;ne=mix(ne,ne*vec3(.70,.675,.645),gd*.85*smoothstep(.2,.6,b2.b+.15));ne*=1.-.10*exp(-X*X*2.2);/* au bord : la neige de la gratte */rNe=max(rNe,smoothstep(.75,.35,bd+(b2.g-.5)*.5));`
 :q.ma===1||q.ma===0?`float dg=.20-abs(abs(${q.L?'x':'fract(x*.12)*6.-3.'})-.78)+(b3.g-.5)*.5+(b2.g-.5)*.9-.22+(1.-${f(q.ne)})*.9;rNe=1.-smoothstep(-.03,.06,dg)*.92;ne*=1.-.09*smoothstep(.55,.2,abs(abs(x)-.78));`:'rNe=1.;ne*=.90+.10*b2.g;'}
/* l’asphalte mouillée proche de la neige */as*=mix(1.,.66,smoothstep(.0,1.,rNe));as=mix(as,ne,rNe);rBr=(1.-rNe)*.22;}
#else
/* la pluie : tout fonce, pis l’eau se ramasse dans les traces et les creux */
if(uMou>.01){float cr=b2.r*.55+b1.g*.45${q.L&&q.ma===0?'+.10*ro':''}+.05*b3.g;rEau=smoothstep(.56,.66,cr)*uMou;as*=1.-uMou*(.42+.10*rEau);rBr=max(rBr,uMou*.50);}
#endif
diffuseColor.rgb*=as;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.93,.52,rBr),.045,rEau);').replace('#include <normal_fragment_maps>',`
#if !defined(SHADOWMAP_TYPE_BASIC)
{/* le relief du grain, juste de proche */float pr=1.-smoothstep(9.,34.,vViewPosition.z);if(pr>.01){vec2 e=vec2(.006,0.);float a=textureLod(uAsp,vSol*.62,0.).g,b=textureLod(uAsp,(vSol+e.xy)*.62,0.).g,c=textureLod(uAsp,(vSol+e.yx)*.62,0.).g;vec3 nw=vec3((a-b),0.,(a-c))*1.7*pr*(1.-rEau)*(1.-rNe);
#if SA==0
vec3 nn=texture2D(uNn,vSol*.29).xyz*2.-1.;nw+=vec3(nn.x,0.,-nn.y)*.55*rNe*pr;
#endif
normal=normalize(normal+(viewMatrix*vec4(nw,0.)).xyz);}}
#endif`)};m.customProgramCacheKey=()=>'rue5'+n;return m}
/* ce qu’on empile par case : des rubans avec leur texture dans le sens de la rue */
export function rubans(){const L=new Map();const de=n=>L.get(n)||L.set(n,{p:[],u:[],i:[]}).get(n);
 return{/* un quadrilatère : a,b à gauche, d,c à droite ; v0,v1 le long */quad(n,a,b,c,d,v0,v1,u0=0,u1=1){const q=de(n),k=q.p.length/3,/* assez de points pour suivre le terrain : sinon la chaussée coupe droit pis les pieds flottent */L_=Math.max(Math.hypot(b[0]-a[0],b[2]-a[2]),Math.hypot(c[0]-d[0],c[2]-d[2])),W_=Math.max(Math.hypot(d[0]-a[0],d[2]-a[2]),Math.hypot(c[0]-b[0],c[2]-b[2])),nl=Math.max(1,Math.min(12,Math.ceil(L_/4.2))),nw=Math.max(1,Math.min(6,Math.round(W_/3.6)));for(let i=0;i<=nl;i++){const t=i/nl;for(let j=0;j<=nw;j++){const s=j/nw;for(let e=0;e<3;e++){const g=a[e]+(b[e]-a[e])*t,h=d[e]+(c[e]-d[e])*t;q.p.push(g+(h-g)*s)}q.u.push(u0+(u1-u0)*s,v0+(v1-v0)*t)}}for(let i=0;i<nl;i++)for(let j=0;j<nw;j++){const o=k+i*(nw+1)+j,p=o+nw+1;q.i.push(o,p,p+1,o,p+1,o+1)}},
  /* une entrée de cour, d’un point à l’autre */allee(n,x0,z0,x1,z1,w,y=.012){const l=Math.hypot(x1-x0,z1-z0)||1,nx=(z1-z0)/l*w/2,nz=-(x1-x0)/l*w/2;this.quad(n,[x0-nx,y,z0-nz],[x1-nx,y,z1-nz],[x1+nx,y,z1+nz],[x0+nx,y,z0+nz],0,l/(w*2))},
  /* une bande de points : rangées de même longueur, sommets partagés (donc rond) */bande(n,R,s=.36){const q=de(n),k=q.p.length/3,m=R[0].length;for(const r of R)for(const p of r){q.p.push(...p);q.u.push(p[0]*s+p[1]*s*.6,p[2]*s+p[1]*s*.6)}for(let i=1;i<R.length;i++)for(let j=1;j<m;j++){const a=k+(i-1)*m+j-1,b=a+1,c=a+m,d=c+1;q.i.push(a,b,c,b,d,c)}},
  cuire(mats,vers){for(const[n,q]of L){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));const I=q.i,P=q.p;/* tout doit regarder en haut */for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2])<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,mats[n]);o.receiveShadow=true;o.name='sol-'+n;if(n==='banc'){o.userData.hiver=true;o.visible=SAISON.value<.5}vers.add(o)}L.clear()}}}
/* la coupe d’un vrai banc de neige : raide côté rue (la gratte l’a tassé), en pente douce côté cour */
const COUPE=[[0,0],[.16,.52],[.46,.93],[.86,1],[1.35,.74],[1.95,.34],[2.75,0]];
const h3=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
/* p : le centre de la rue ; N : la normale ; c : le bord (±1) ; H : la hauteur à chaque point (0 = rien) */
export function bancDeNeige(ajoute,p,N,hw,c,H,gr=0){for(let i=0;i<H.length;){if(!H[i]){i++;continue}let j=i;while(j<H.length&&H[j])j++;const a=Math.max(0,i-1),b=Math.min(H.length-1,j);let R=[],cas=null;for(let k=a;k<=b;k++)for(const f of k<b?[0,.5]:[0]){const k1=Math.min(b,k+1),X=p[k][0]+(p[k1][0]-p[k][0])*f,Z=p[k][1]+(p[k1][1]-p[k][1])*f,nx=N[k][0]+(N[k1][0]-N[k][0])*f,nz=N[k][1]+(N[k1][1]-N[k][1])*f,u=(H[k]||0)+((H[k1]||0)-(H[k]||0))*f,e=u>.02?1:0,g=h3(k+f+gr,c),h=u*(.82+.36*g);
   R.push(COUPE.map(([x,y],q)=>{const r=h3(k*7+f*3+q,gr+c),d=(hw-.04+(x+(q&&q<6?(r-.5)*.22:0)+(q?(g-.5)*.25:0))*(.45+.55*Math.min(1,u*2.4)))*c;return[X+nx*d,q===0||q===6||!e?-.012:h*y*(.90+.2*r),Z+nz*d]}));
   /* change de case aux 200 m, en gardant la dernière rangée pour pas faire de trou */const ca=Math.floor(X/200)+','+Math.floor(Z/200);if(cas===null)cas=ca;if(ca!==cas&&R.length>1){ajoute(R[0][3],R);R=[R.at(-1)];cas=ca}}
  if(R.length>1)ajoute(R[0][3],R);i=j}}

/* les grandes plaques d’asphalte usée : croisements, ronds de virage, stationnements. Les bords se fondent dans ce qu’y a en dessous */
export function plaques(sorte='stat'){let P=[],C=[],U=[],I=[];const m=rueMat(sorte);m.transparent=true;m.vertexColors=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;m.name='plaque';
 const pt=(x,y,z,a)=>{P.push(x,y,z);C.push(1,1,1,a);U.push(x*.115,z*.115);return P.length/3-1};
 return{rond(x,z,r0,r1){const n=22,R=[r0*.5,r0,r0+(r1-r0)*.45,r1],A=[1,1,.55,0],c=pt(x,.042,z,1),o=P.length/3;for(let i=0;i<4;i++)for(let j=0;j<n;j++){const a=j/n*6.2832,w=i>1?1+.10*Math.sin(a*5+x)+.07*Math.sin(a*9+z):1;pt(x+Math.sin(a)*R[i]*w,.042,z+Math.cos(a)*R[i]*w,A[i])}for(let j=0;j<n;j++){const b=(j+1)%n;I.push(c,o+j,o+b);for(let i=0;i<3;i++)I.push(o+i*n+j,o+(i+1)*n+j,o+(i+1)*n+b,o+i*n+j,o+(i+1)*n+b,o+i*n+b)}},
  /* un stationnement : on le coupe en carreaux pour qu’il suive la pente */terrain(p,y_=.012){const S=6;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,z]of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}
   const couper=(Q,k,v,s)=>{const o=[];for(let i=0;i<Q.length;i++){const A=Q[i],B=Q[(i+1)%Q.length],da=(A[k]-v)*s,db=(B[k]-v)*s;if(da>=0)o.push(A);if(da*db<0){const t=da/(da-db);o.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t])}}return o};
   const T=THREE.ShapeUtils.triangulateShape(p.map(q=>new THREE.Vector2(q[0],q[1])),[]);for(const t of T)for(let i=Math.floor(a/S);i<=b/S;i++)for(let j=Math.floor(c/S);j<=d/S;j++){let Q=t.map(k=>p[k]);Q=couper(Q,0,i*S,1);if(Q.length>2)Q=couper(Q,0,i*S+S,-1);if(Q.length>2)Q=couper(Q,1,j*S,1);if(Q.length>2)Q=couper(Q,1,j*S+S,-1);if(Q.length<3)continue;const o=Q.map(q=>pt(q[0],y_,q[1],1));for(let k=1;k<o.length-1;k++)I.push(o[0],o[k],o[k+1])}},
  finir(g){if(!I.length)return;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if((P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2])<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,4));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));q.setIndex(I);const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.name='sol-plaque';o.renderOrder=-2;g.add(o);P=[];C=[];U=[];I=[]}}}
