// La vallée : tout est dessiné par le code (aucune photo, aucun modèle à télécharger).
window.faireScene=function(T,toile,o){
 const TEL=()=>innerWidth<760;
 let graine=7;const rnd=()=>{graine=(graine*16807)%2147483647;return graine/2147483647},entre=(a,b)=>a+(b-a)*rnd();
 const lis=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mel=(a,b,t)=>a+(b-a)*t;
 const hz=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
 const bruit=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mel(mel(hz(i,j),hz(i+1,j),a),mel(hz(i,j+1),hz(i+1,j+1),a),b)};
 const fbm=(x,y,n=4)=>{let s=0,a=.5;for(let k=0;k<n;k++){s+=a*bruit(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
 const rn=new T.WebGLRenderer({canvas:toile,antialias:true,powerPreference:"high-performance",preserveDrawingBuffer:!!o.garde});
 rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.shadowMap.autoUpdate=false;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,1500);sc.fog=new T.FogExp2(0xffffff,.0032);
 const soleil=new T.DirectionalLight(0xffffff,3),ciel=new T.HemisphereLight(0xffffff,0xffffff,1);sc.add(soleil,soleil.target,ciel);
 soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);Object.assign(soleil.shadow.camera,{left:-150,right:150,top:130,bottom:-130,near:1,far:620});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.35;soleil.target.position.set(42,0,-62);

 // ---------- le terrain ----------
 // ---------- la vraie carte : distance à la rivière, à la rue et au bon côté, précalculée sur une grille ----------
 const dSeg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],L=u*u+v*v||1,t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/L));return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)};
 const rues=COIN.rues.map(q=>{const p=[];q.p.forEach((a,i)=>{if(!i)return p.push(a);const b=q.p[i-1],n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/3));for(let k=1;k<=n;k++)p.push([mel(b[0],a[0],k/n),mel(b[1],a[1],k/n)])});for(let t=0;t<3;t++)for(let i=1;i<p.length-1;i++)p[i]=[(p[i-1][0]+p[i][0]*2+p[i+1][0])/4,(p[i-1][1]+p[i][1]*2+p[i+1][1])/4];return{n:q.n,p}});
 const GX=-440,GZ=-600,PAS=4,GL=222,GH=182,gR=new Float32Array(GL*GH),gC=new Float32Array(GL*GH).fill(999),gS=new Float32Array(GL*GH);
 {const E=COIN.eau,V=COIN.riv;for(let j=0;j<GH;j++)for(let i=0;i<GL;i++){const x=GX+i*PAS,z=GZ+j*PAS;let d=1e9,dd=false;for(let k=0,m=E.length-1;k<E.length;m=k++){const a=E[k],b=E[m];d=Math.min(d,dSeg(x,z,a,b));if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])dd=!dd}gR[j*GL+i]=dd?-d:d;
   let dm=1e9,c=0;for(let k=1;k<V.length;k++){const q=dSeg(x,z,V[k-1],V[k]);if(q<dm){dm=q;c=(V[k][0]-V[k-1][0])*(z-V[k-1][1])-(V[k][1]-V[k-1][1])*(x-V[k-1][0])}}gS[j*GL+i]=c>0?1:-1}
  for(const q of rues)for(const a of q.p){const i0=Math.round((a[0]-GX)/PAS),j0=Math.round((a[1]-GZ)/PAS);for(let j=Math.max(0,j0-9);j<=Math.min(GH-1,j0+9);j++)for(let i=Math.max(0,i0-9);i<=Math.min(GL-1,i0+9);i++){const k=j*GL+i;gC[k]=Math.min(gC[k],Math.hypot(GX+i*PAS-a[0],GZ+j*PAS-a[1]))}}}
 // la petite île, du côté gauche de la rivière
 const ILE=[-15,-62,6,16];
 for(let j=0;j<GH;j++)for(let i=0;i<GL;i++){const u=(GX+i*PAS-ILE[0]),v=(GZ+j*PAS-ILE[1]),a=-.22,X=(u*Math.cos(a)-v*Math.sin(a))/ILE[2],Z=(u*Math.sin(a)+v*Math.cos(a))/ILE[3];const d=(1-Math.hypot(X,Z))*ILE[2];gR[j*GL+i]=Math.max(gR[j*GL+i],d)}
 const lire=(g,x,z)=>{const u=Math.min(GL-1.001,Math.max(0,(x-GX)/PAS)),v=Math.min(GH-1.001,Math.max(0,(z-GZ)/PAS)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*GL+i;return mel(mel(g[k],g[k+1],a),mel(g[k+GL],g[k+GL+1],a),b)};
 const cote=(()=>{const g=COIN.repere;return Math.sign(lire(gS,g[0],g[1]))})(),R=(x,z)=>lire(gR,x,z),Ru=(x,z)=>lire(gC,x,z),D=(x,z)=>lire(gS,x,z)*cote>0;
 function H(x,z){
  const a=R(x,z),b=Math.max(0,a),dr=D(x,z),lit=lis(-3.2,3.4,a)*3-1.7,dep=dr?150+18*bruit(z*.02,3):8+10*bruit(z*.025,8);
  const mont=lis(dep,dep+170,b),fin=lis(-300,-560,z),g=fbm(x*.0085+3,z*.0085+5,4);
  const cote2=dr?lis(2.4+2.2*bruit(z*.09,2),7.6+1.6*bruit(z*.13,5),b)*(6.4+2.2*bruit(z*.05,7))+(fbm(x*.28,z*.28,2)-.4)*2.2*lis(2.5,4.5,b)*lis(10,7.5,b):0;
  let h=lit+cote2+b*(dr?.035:.05)+mont*(12+66*g)+fin*(6+54*fbm(x*.007+9,z*.004+2,4))*lis(0,60,b);
  h+=(fbm(x*.07,z*.07,3)-.45)*(1.3+4.5*mont)*lis(2,12,b);
  const pl=1.5+cote2+b*.035+mont*(12+66*fbm(x*.0085+3,z*.0085+5,2));return mel(mel(h,pl,.9),h,lis(3,8.5,Ru(x,z)));
 }
 const foret=(x,z)=>{const b=R(x,z),dr=D(x,z),t=fbm(x*.021+40,z*.021+11,3)+.12;if(b<0)return 0;if(!dr)return lis(3.5,9,b)*lis(.22,.40,t);return Math.max(lis(150,185,b)*lis(.3,.5,t),lis(12,20,Ru(x,z))*lis(3,8,b)*lis(.36,.55,fbm(x*.04+4,z*.04,3)+.12)*.95,lis(1.5,4,b)*lis(17,10,b)*lis(6,9,Ru(x,z))*.75)};
 // les plages de galets, larges par bouts, comme sur la vraie rivière
 const gravier=(x,z)=>{const b=R(x,z);return lis(-4,-1,b)*lis(2.6+5.5*bruit(z*.055+3,D(x,z)?1:6),1.2+3.5*bruit(z*.055+3,D(x,z)?1:6),b)};
 const NX=220,NZ=230,geo=new T.BufferGeometry(),P=[],I=[];
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const u=i/NX*2-1,z=80-660*Math.pow(j/NZ,1.7),x=10+(u*.32+u*u*u*.68)*430;P.push(x,H(x,z),z);if(i<NX&&j<NZ){const k=j*(NX+1)+i;I.push(k,k+1,k+NX+1,k+1,k+NX+2,k+NX+1)}}
 geo.setAttribute("position",new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();geo.setAttribute("color",new T.Float32BufferAttribute(new Float32Array(P.length),3));
 const uS={hv:{value:1},cb:{value:new T.Color()}},mSol=new T.MeshLambertMaterial({vertexColors:true});
 mSol.onBeforeCompile=q=>{q.uniforms.hv=uS.hv;q.uniforms.cb=uS.cb;q.vertexShader=q.vertexShader.replace("#include <common>","#include <common>\nattribute float foret;varying float vF;varying vec3 vW;").replace("#include <begin_vertex>","#include <begin_vertex>\nvF=foret;vW=position;");
  q.fragmentShader=q.fragmentShader.replace("#include <common>","#include <common>\nuniform float hv;uniform vec3 cb;varying float vF;varying vec3 vW;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float relief=0.;").replace("#include <lights_lambert_pars_fragment>","#include <lights_lambert_pars_fragment>\nvec3 bosse(vec3 N,float h,float f){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-f*g);}").replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\nnormal=bosse(normal,relief,1.);")
   .replace("#include <color_fragment>",`#include <color_fragment>
{float dz=length(vW.xz-vec2(4.,66.));vec2 p=vec2(vW.x+vW.z*.35,vW.z*.62+vW.y*.55-vW.x*.2);float k=nn(p*.62)*.6+nn(p*1.5+4.)*.4;float cime=smoothstep(.36,.70,k);float f=smoothstep(.12,.55,vF)*smoothstep(115.,200.,dz);
vec3 ar=mix(cb*.55,mix(cb*1.35,vec3(.80,.87,.95),hv*.42),cime);diffuseColor.rgb=mix(diffuseColor.rgb,ar,f*.9);
float d2=nn(vW.xz*.55+vW.y*vec2(.5,.4))*.6+nn(vW.xz*1.6+vW.y*vec2(1.3,1.1))*.4;float pr2=smoothstep(110.,15.,dz)*(1.-f);diffuseColor.rgb*=1.-(1.-f)*(d2-.35)*mix(.42,.10,hv)*smoothstep(130.,20.,dz);vec2 pz=vW.xz+vW.y*vec2(.83,.61);float h3=nn(pz*3.7)*.5+nn(pz*9.)*.3+nn(pz*21.)*.2;diffuseColor.rgb*=1.+(h3-.5)*mix(.55,.05,hv)*pr2;relief=(mix(h3*.14+d2*.14,d2*.10,hv))*pr2;
float gr=smoothstep(.1,.6,-vF)*smoothstep(150.,50.,dz);if(gr>0.){vec2 pc=vW.xz*1.9,ic=floor(pc),fc=fract(pc);float m1=9.,ci=0.;for(int yy=-1;yy<=1;yy++)for(int xx=-1;xx<=1;xx++){vec2 g2=vec2(float(xx),float(yy));vec2 o2=g2+.5+(vec2(hh(ic+g2),hh(ic+g2+17.))-.5)*.8-fc;float dd=dot(o2,o2);if(dd<m1){m1=dd;ci=hh(ic+g2+5.);}}float pi2=smoothstep(.42,.1,sqrt(m1));relief+=pi2*.20*gr*(1.-.6*hv);diffuseColor.rgb*=mix(1.,mix(.52,.78+.55*ci,pi2),gr*(hv>.5?.35:1.));}
if(hv>.5){float g=hh(floor(vW.xz*9.));diffuseColor.rgb+=step(.9965,g)*.8*smoothstep(75.,20.,dz)*(1.-f);}}`)};
 {const F=new Float32Array(P.length/3);for(let i=0;i<F.length;i++){const x=P[i*3],z=P[i*3+2],g=gravier(x,z);F[i]=g>.05?-g:foret(x,z)}geo.setAttribute("foret",new T.BufferAttribute(F,1))}
 const sol=new T.Mesh(geo,mSol);sol.receiveShadow=true;sc.add(sol);
 const C=h=>new T.Color(h);
 const SAISONS={
  hiver:{sol:[C(0xf4f8fd),C(0xdfe9f4)],bois:C(0x52697a),roc:C(0x8f9bab),route:C(0xc3cbd6),toit:1,sapin:1,feuille:null},
  ete:{sol:[C(0x76903f),C(0x587a38)],bois:C(0x2c4f2c),roc:C(0x77716a),route:C(0x6d6c6b),toit:0,sapin:0,feuille:[0x587b38,0x6f8b3c,0x48702f,0x7f9446,0x5f8544,0x3f6530]},
  automne:{sol:[C(0xa8975a),C(0x8c8a4c)],bois:C(0x7d5a34),roc:C(0x7a726a),route:C(0x6d6c6b),toit:0,sapin:0,feuille:[0xd9622b,0xe59a2e,0xb8402a,0xd6b03c]}};

 // ---------- rubans : le chemin et la rivière ----------
 function ruban(p0,l){const p=[],ix=[],bo=[];p0.forEach((a,n)=>{const b=p0[Math.max(0,n-1)],c=p0[Math.min(p0.length-1,n+1)],u=c[0]-b[0],v=c[1]-b[1],L=Math.hypot(u,v)||1;for(let q=0;q<=4;q++){const s=(q/4*2-1)*l,x=a[0]-v/L*s,z=a[1]+u/L*s;p.push(x,H(x,z)+.17,z);bo.push(q/2-1);if(n&&q<4){const k=n*5+q;ix.push(k-5,k-4,k,k-4,k+1,k)}}});
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("bord",new T.Float32BufferAttribute(bo,1));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}return g}
 const mRoute=new T.MeshLambertMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 mRoute.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace("#include <common>","#include <common>\nattribute float bord;varying float vB;varying vec3 vP;").replace("#include <begin_vertex>","#include <begin_vertex>\nvB=bord;vP=position;");q.fragmentShader=q.fragmentShader.replace("#include <common>","#include <common>\nvarying float vB;varying vec3 vP;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{float b=abs(vB),n1=nn(vP.xz*.7),n2=nn(vP.xz*9.);float tr=smoothstep(.22,.10,abs(b-.47));diffuseColor.rgb*=.86+.18*n1+.12*(n2-.5)-tr*.10;float ac=smoothstep(.80,.90,b+(n1-.5)*.16);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.42,1.32,1.18)*(.72+.5*n2),ac);}")};
 for(const q of rues){const m=new T.Mesh(ruban(q.p,q.n&&/Avenue/.test(q.n)?3:2.3),mRoute);m.receiveShadow=true;sc.add(m)}
 const mir=new T.WebGLRenderTarget(768,432,{type:T.HalfFloatType}),camM=new T.PerspectiveCamera(),planEau=[new T.Plane(new T.Vector3(0,1,0),-.05)],sansPlan=[];camM.matrixAutoUpdate=false;
 const uE={mir:{value:mir.texture},ecran:{value:new T.Vector2(1,1)},t:{value:0},haut:{value:C(0)},bas:{value:C(0)},sol:{value:new T.Vector3()},sc:{value:C(0)},glace:{value:1},nuit:{value:0},au:{value:0},fen:{value:0},fog:{value:C(0)},dens:{value:.0032}};
 const gE=new T.PlaneGeometry(420,720,105,180).rotateX(-Math.PI/2).translate(20,0,-240);{const q=gE.attributes.position,u=gE.attributes.uv;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);u.setXY(i,R(x,z),D(x,z)?1:0)}}
 const eau=new T.Mesh(gE,new T.ShaderMaterial({uniforms:uE,
  vertexShader:"varying vec3 w;varying vec2 u;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`precision highp float;varying vec3 w;varying vec2 u;uniform float t,glace,nuit,dens,au,fen;uniform vec3 haut,bas,sol,sc,fog;uniform sampler2D mir;uniform vec2 ecran;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float o(vec2 p){return n(p)*.6+n(p*2.3+5.)*.4;}
// les roches du fond, vues à travers l'eau
vec3 galets(vec2 p){vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 c=g+.5+(vec2(h(i+g),h(i+g+31.))-.5)*.75-f;float d=dot(c,c);if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}float k=h(id+7.),t0=.10+.34*h(id+13.);float b=smoothstep(.0,.10,t0-sqrt(d1)*.8+.12);return mix(vec3(.36,.33,.26),mix(vec3(.30,.27,.22),vec3(.66,.64,.58),k*k)*(1.12-.5*sqrt(d1)),b);}
void main(){float d0=length(cameraPosition-w),loin=smoothstep(170.,20.,d0);vec2 q=vec2(w.x*.42+n(w.xz*.09)*2.,w.z*.13+t*.34);vec2 e1=vec2(.07,0.);float a=o(q),ax=o(q+e1)-o(q-e1);vec2 q2=q*vec2(2.6,3.4)+vec2(3.,t*.35);float b=o(q2),bx=o(q2+e1)-b;
vec2 rid=vec2(ax*.8+bx*.55,(b-.5)*.22+(a-.5)*.16)*loin;vec3 N=normalize(vec3(rid.x,1.,rid.y)),V=normalize(cameraPosition-w);float f=clamp(.07+.93*pow(1.-max(dot(N,V),0.),3.4),0.,1.);
vec2 uv=gl_FragCoord.xy/ecran;uv.x=1.-uv.x;uv+=vec2(rid.x*.055,-abs(rid.y)*.07);vec3 re=pow(max(texture2D(mir,clamp(uv,.002,.998)).rgb,0.),vec3(.4545));
float jour=mix(1.,.24,nuit),pr=smoothstep(0.,15.,-u.x);vec2 pg=w.xz+vec2(n(w.xz*.7),n(w.xz*.7+9.))*1.3+rid*2.2;vec3 fond=mix(galets(pg*.95),galets(pg.yx*.36+4.),smoothstep(.45,.62,n(w.xz*.13)))*(.72+.5*n(w.xz*.21))*mix(vec3(1.08,.95,.76),vec3(.62,.40,.20),.15+.85*smoothstep(0.,9.,-u.x));float ca=pow(1.-abs(o(w.xz*.55+rid*3.+t*.12)-.5)*2.,9.);fond+=ca*.16*(1.-pr);
vec3 pf=mix(vec3(.30,.17,.07),vec3(.115,.072,.042),smoothstep(0.,.7,pr));vec3 c=mix(fond,pf,clamp(.10+pr*.86+(1.-loin)*.25,0.,.95))*jour*mix(vec3(1.),bas*1.15,.25);
c=mix(c,re*mix(vec3(.96,.86,.72),vec3(1.),smoothstep(.2,.75,f)),clamp(f*mix(1.12,1.25,nuit),mix(.12,.30,nuit),.94));
vec3 R=reflect(-V,N);R.y=abs(R.y);float g=pow(max(dot(R,normalize(sol)),0.),110.);c+=sc*g*.34;{float rp=smoothstep(-36.,-48.,w.z)*smoothstep(-94.,-80.,w.z)*smoothstep(-11.,-18.,w.x),rl=smoothstep(-4.2,-.6,u.x)*smoothstep(150.,40.,d0)*.55;float fo=max(rp,rl);if(fo>.01){float vt=t*mix(1.1,3.4,rp);vec2 rq=vec2(w.x*.75+n(vec2(w.x*.3,w.z*.2+vt*.2))*1.6,w.z*.26+vt*.62);float e0=n(rq)*.5+n(rq*vec2(2.3,2.9)+vec2(vt*.12,vt*.4))*.32+n(rq*vec2(6.,7.)+vt*.7)*.18;float deb=sin(w.z*1.15+n(w.xz*.45)*5.+sin(t*1.7+w.x)*.5)*.5+.5;float ec=smoothstep(mix(.62,.47,rp),mix(.80,.70,rp),e0+deb*.13*rp);float br2=n(vec2(w.x*4.,w.z*2.2+vt*1.9))*.5+.5;
c=mix(c,mix(vec3(.62,.60,.52),bas,.3)*mix(1.,.3,nuit),rp*.38*(1.-ec));c=mix(c,vec3(.95,.97,.97)*br2*mix(1.,.36,nuit),fo*ec*.92);}}
c+=vec3(1.)*smoothstep(.71,.80,b)*smoothstep(.52,.74,a)*.22*mix(1.,.3,nuit)*loin;
if(u.x>4.5)discard;float bord=.62+(u.x+3.6)*.055+(n(w.xz*.16)-.5)*.34+(n(w.xz*.7)-.5)*.10;float ic=smoothstep(.60,.63,bord)*glace;vec3 gl=mix(mix(vec3(.80,.89,.96),vec3(.97),n(w.xz*.5)),bas,.28);gl=mix(gl,vec3(.24,.33,.52)*(.85+.3*n(w.xz*.5)),nuit);c=mix(c*(1.-.35*glace*smoothstep(.5,.61,bord)),gl,ic);c+=(1.-glace)*smoothstep(-1.4,-.2,u.x+(n(w.xz*.9+t*.4)-.5)*1.6)*.20*jour;
float d=length(cameraPosition-w);c=mix(fog,c,exp(-dens*dens*d*d));gl_FragColor=vec4(c,1.);}`}));sc.add(eau);

 // ---------- les arbres ----------
 function epinette(etages,cotes,neige){
  const p=[],n=[],c=[],vert=C(0x1f4437),vert2=C(0x2f5b45),bl=C(0xf6faff);
  for(let e=0;e<etages;e++){const f=e/etages,y0=.12+.80*f,yh=y0+(1.18-f*.3)/etages+.1,r=(1-f)*.27+.045;
   for(let k=0;k<cotes;k++){const A=[];for(const q of[0,1]){const an=((k+q)/cotes+e*.13)*Math.PI*2,rr=r*(((k+q)%cotes)%2?1:.74);A.push([Math.cos(an)*rr,y0-(((k+q)%cotes)%2?.035:0),Math.sin(an)*rr])}
    for(const v of[[0,yh,0],A[1],A[0]]){p.push(...v);const L=Math.hypot(v[0],v[2])||1,ex=v===A[0]||v===A[1];n.push(ex?v[0]/L*.8:0,ex?.6:1,ex?v[2]/L*.8:0);const lg=ex&&(Math.abs(Math.hypot(v[0],v[2])-r)<.001),cc=neige?(ex?vert2.clone().lerp(bl,etages>3?(lg?.82:.10):(lg?.60:.26)):vert.clone().lerp(bl,e===etages-1?.8:.16)):(ex?vert2:vert);c.push(cc.r,cc.g,cc.b)}
    // dessous sombre : donne la profondeur entre les étages
    if(etages>3)for(const v of[[0,y0+.05,0],A[0],A[1]]){p.push(...v);n.push(0,-1,0);c.push(vert.r*.5,vert.g*.5,vert.b*.5)}}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("normal",new T.Float32BufferAttribute(n,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));return g}
 const mArbre=new T.MeshLambertMaterial({vertexColors:true}),pres=[],loin=[],feuillus=[],maisonsXZ=[];
 const libre=(x,z,m)=>R(x,z)>2.5&&Ru(x,z)>m&&!maisonsXZ.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]);

 // ---------- les maisons ----------
 const murs=[],fen=[],neigeT=[],toits=[],fumees=[],halos=[],tas=[];
 const tri=(L,g,col)=>L.push([g.index?g.toNonIndexed():g,C(col)]);
 function unir(L){const p=[],n=[],c=[];for(const[g,col]of L){g.computeVertexNormals();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(col.r,col.g,col.b)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("normal",new T.Float32BufferAttribute(n,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));return g}
 const bte=(l,h,p,x,y,z)=>new T.BoxGeometry(l,h,p).translate(x,y,z);
 function pignon(l,h,p,ep,y){ // toit à deux versants, avec épaisseur
  const s=new T.Shape();s.moveTo(-l/2,0);s.lineTo(0,h);s.lineTo(l/2,0);s.lineTo(l/2,-ep);s.lineTo(0,h-ep*1.15);s.lineTo(-l/2,-ep);s.closePath();return new T.ExtrudeGeometry(s,{depth:p,bevelEnabled:false}).translate(0,y,-p/2)}
 const MAISONS=[];
 function maison(x,z,rot,col,toit,L=6.4,D=7.6,h=3.1,galerie=true){MAISONS.push({x,z,r:rot,L,D,k:galerie?0:1});
  const y=H(x,z)-.1,M=new T.Matrix4().makeRotationY(rot).setPosition(x,y,z),a=(l,g,c)=>tri(l,(g.index?g.toNonIndexed():g).applyMatrix4(M),c),ht=2.7;
  a(murs,bte(L+.3,.9,D+.3,0,.1,0),0x7b8087);a(murs,bte(L,h,D,0,h/2+.4,0),col);
  const s=new T.Shape();s.moveTo(-L/2,0);s.lineTo(0,ht);s.lineTo(L/2,0);s.closePath();a(murs,new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false}).translate(0,h+.4,-D/2),col);
  a(toits,pignon(L+1.1,ht+.45,D+1,.2,h+.2),toit);a(neigeT,pignon(L+1.2,ht+.5,D+1.1,.42,h+.62),0xf8fbff);
  const car=(x,y,zz,l,h2,c)=>{if(c){a(murs,bte(.16,h2,.07,x,y,zz),0xf4f4f0);a(murs,bte(.16,.07,l,x,y,zz),0xf4f4f0)}else{a(murs,bte(.07,h2,.16,x,y,zz),0xf4f4f0);a(murs,bte(l,.07,.16,x,y,zz),0xf4f4f0)}};
  for(const q of[-1,1])for(const Z of[-D*.27,D*.2])car(q*(L/2+.08),2.1,Z,1.2,1.2,1);
  for(const q of[-1,1]){const X=q*L*.25;car(X,2.2,D/2+.08,1.1,1.3);a(murs,bte(1.42,1.62,.1,X,2.2,D/2+.03),0xffffff);a(fen,bte(1.1,1.3,.1,X,2.2,D/2+.08),0xffffff)}
  a(murs,bte(1.1,1.2,.1,0,h+1.45,D/2+.03),0xffffff);a(fen,bte(.8,.9,.1,0,h+1.45,D/2+.08),0xffffff);
  for(const q of[-1,1])for(const Z of[-D*.27,D*.2]){a(murs,bte(.1,1.5,1.5,q*(L/2+.03),2.1,Z),0xffffff);a(fen,bte(.1,1.2,1.2,q*(L/2+.08),2.1,Z),0xffffff)}
  // porte, planches de coin, bordures de toit, gouttières
  a(murs,bte(1.12,2.2,.08,0,1.5,D/2+.03),0xf6f5f0);a(murs,bte(.92,2.05,.12,0,1.45,D/2+.04),[0x7d2f28,0x2f4a5c,0x4a5a3a,0x2b2f34][Math.abs(col)%4]);a(fen,bte(.5,.62,.14,0,1.95,D/2+.05),0xffffff);a(murs,bte(.07,.07,.2,.34,1.42,D/2+.06),0xd8c078);
  for(const q of[-1,1])for(const e of[-1,1]){a(murs,bte(.16,h,.16,q*L/2,h/2+.4,e*D/2),0xf6f5f0);const lr=Math.hypot(L/2+.55,ht+.45),ar=Math.atan2(ht+.45,L/2+.55);a(murs,new T.BoxGeometry(lr,.24,.07).rotateZ(-q*ar).translate(q*(L/2+.55)/2,h+.02+(ht+.45)/2,e*(D/2+.52)),0xf6f5f0)}
  for(const q of[-1,1])a(murs,bte(.14,.13,D+1,q*(L/2+.58),h+.05,0),0xe9e9e4);
  if(galerie){a(murs,bte(L,.25,1.9,0,.75,D/2+.9),0xb9a78d);for(const q of[-1,-.33,.33,1])a(murs,bte(.14,2.2,.14,q*(L/2-.12),1.9,D/2+1.7),0xffffff);a(toits,bte(L+.4,.14,2.2,0,3.05,D/2+1),toit);a(neigeT,bte(L+.5,.3,2.3,0,3.25,D/2+1),0xf8fbff)}
  a(murs,bte(.8,2.1,.8,L*.24,h+ht-.1,-D*.18),0x8c4a3c);a(neigeT,bte(.95,.2,.95,L*.24,h+ht+1,-D*.18),0xf8fbff);
  fumees.push(new T.Vector3(L*.24,h+ht+1.2,-D*.18).applyMatrix4(M));halos.push([new T.Vector3(0,2,D/2+1.2).applyMatrix4(M),7.5]);for(const q of[-1,1])halos.push([new T.Vector3(q*(L/2+2.4),2,0).applyMatrix4(M),0,2,9]);maisonsXZ.push([x,z,9.5]);
 }
 // garage collé, et maison moderne à toit plat et pierre
 function garage(x,z,rot,col,toit,L,D,c){const y=H(x,z)-.1,M=new T.Matrix4().makeRotationY(rot).setPosition(x,y,z),X=c*(L/2+2.1),a=(l,g,k)=>tri(l,(g.index?g.toNonIndexed():g).applyMatrix4(M),k);
  a(murs,bte(4.2,2.7,5.4,X,1.7,.6),col);a(toits,bte(4.7,.2,5.9,X,3.12,.6),toit);a(neigeT,bte(4.8,.36,6,X,3.36,.6),0xf8fbff);a(murs,bte(2.9,2.1,.1,X,1.5,3.36),0xf2f2ee);for(let k=0;k<3;k++)a(murs,bte(2.9,.05,.12,X,1+k*.52,3.37),0xb9bcc0)}
 function moderne(x,z,rot){const y=H(x,z)-.1,M=new T.Matrix4().makeRotationY(rot).setPosition(x,y,z),a=(l,g,k)=>tri(l,(g.index?g.toNonIndexed():g).applyMatrix4(M),k);
  a(murs,bte(8.6,3,6.6,0,1.9,0),0x8d8a84);a(murs,bte(4.6,3,6,-1.7,4.7,-.2),0x3c4349);a(murs,bte(1,5.6,1,2.6,3.1,1.6),0x9b7a58);
  for(const[l,p2,X,Y,Z]of[[9.2,7.2,0,3.5,0],[5.2,6.6,-1.7,6.3,-.2]]){a(toits,bte(l,.22,p2,X,Y,Z),0x2b3036);a(neigeT,bte(l+.05,.34,p2+.05,X,Y+.26,Z),0xf8fbff)}
  a(fen,bte(3,1.9,.1,-2,2,3.33),0xffffff);a(fen,bte(1.3,1.3,.1,1.2,2.3,3.33),0xffffff);a(fen,bte(3.4,1.3,.1,-1.7,4.9,2.83),0xffffff);a(fen,bte(.1,1.4,3.2,-4.33,2.1,0),0xffffff);a(fen,bte(.1,1.4,3.2,4.33,2.1,0),0xffffff);a(murs,bte(.95,2.1,.1,2.7+.9,1.5,3.35),0xb23b2e);
  halos.push([new T.Vector3(-1,2,5).applyMatrix4(M),7.5]);maisonsXZ.push([x,z,10])}
 const COUL=[0xa63b30,0xe8e5dc,0x4a6f8f,0xc98a4b,0x8b9295,0xf1efe8,0x6b4a3a,0x5f7f86,0xd8cdb4],TOIT=[0x3a4048,0x5a3a34,0x37505a];
 let ci=0;const plan2=[];
 // une maison blanche et deux garages de toile
 {const[x0,z0]=COIN.repere,x=x0-13,z=z0+3;maison(x,z,Math.PI/2,0xf6f5f1,0x3a4048,8,9.4,3.4);
  for(const k of[0,1]){const g=new T.CylinderGeometry(2,2,6.6,14,1,false,0,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2);const X=x+3+k*4.6,Z=z+11.5;g.scale(1,1.25,1);g.translate(X,H(X,Z)-.15,Z);tri(murs,g,0xe9ecef)}
  maisonsXZ.push([x+5,z+11,11],[x+4,z,13])}
 // les autres : les bâtiments de la carte, puis des maisons du genre du coin le long des vraies rues
 const face=(x,z)=>{let m=1e9,o=[0,1];for(const q of rues)for(const a of q.p){const d=Math.hypot(a[0]-x,a[1]-z);if(d<m){m=d;o=[a[0]-x,a[1]-z]}}return Math.atan2(o[0],o[1])};
 const poser=(x,z)=>{if(maisonsXZ.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+6.5)||R(x,z)<13||Ru(x,z)<8.2)return;const an=face(x,z)+entre(-.1,.1),k=ci++;if(k%7===4){moderne(x,z,an);return}const L=entre(6.4,8),De=entre(7.4,9.4),c=COUL[k*4%9],t=TOIT[k%3];maison(x,z,an,c,t,L,De,entre(2.9,3.6),k%4!==1);if(k%3===1)garage(x,z,an,c,t,L,De,k%2?1:-1)};
 for(const b of COIN.bat)if(Math.max(b[2],b[3])<20)poser(b[0],b[1]);
 for(const q of rues){if(!q.n||/Calvaire|Colline|Prés/.test(q.n))continue;const av=/Avenue/.test(q.n);let s2=5,cot=1;for(let i=1;i<q.p.length-1;i++){const a=q.p[i-1],b=q.p[i],c=q.p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);s2+=L;if(s2<(av?13:10.5))continue;s2=0;cot=-cot;if(Math.hypot(b[0]-3,b[1]-66)<34)continue;const u=c[0]-a[0],v=c[1]-a[1],l=Math.hypot(u,v)||1,e=entre(11,14);poser(b[0]-v/l*e*cot,b[1]+u/l*e*cot)}}
 // le stationnement en haut de la côte, que quelqu'un souffle l'hiver
 const ENTREE=(()=>{const a=[16.4,24.5],b=[15.2,13.5],n=15,u=(b[0]-a[0])/n,v=(b[1]-a[1])/n,P2=t=>[a[0]+u*t,a[1]+v*t],l=[];for(let t=0;t<=15;t++)l.push(P2(t));for(const t of[1,5,9,13]){const q=P2(t);maisonsXZ.push([q[0],q[1],3.4])}return{l,u,v,P2}})();
 {const m=new T.Mesh(ruban(ENTREE.l,1.7),mRoute);m.receiveShadow=true;sc.add(m)}
 (function eglise(){const z=-196,x=104,y=H(x,z)-.1,M=new T.Matrix4().makeRotationY(-.42).scale(new T.Vector3(1.25,1.25,1.25)).setPosition(x,y,z),a=(l,g,c)=>tri(l,(g.index?g.toNonIndexed():g).applyMatrix4(M),c),L=9,D=18,h=6.4;
  a(murs,bte(L+.4,1,D+.4,0,.2,0),0x7b8087);a(murs,bte(L,h,D,0,h/2+.5,0),0xcdc3b2);const s=new T.Shape();s.moveTo(-L/2,0);s.lineTo(0,5);s.lineTo(L/2,0);s.closePath();a(murs,new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false}).translate(0,h+.5,-D/2),0xcdc3b2);
  a(toits,pignon(L+1.2,5.6,D+.9,.22,h+.2),0x8fa1ab);a(neigeT,pignon(L+1.3,5.65,D+1,.42,h+.62),0xf8fbff);
  a(murs,bte(3.6,13.5,3.6,0,7.2,D/2+.6),0xcdc3b2);a(toits,bte(4.1,.4,4.1,0,14,D/2+.6),0x8fa1ab);a(murs,bte(2.7,2.6,2.7,0,15.4,D/2+.6),0xcdc3b2);a(fen,bte(1.1,1.7,2.8,0,15.4,D/2+.6),0xffffff);a(fen,bte(2.8,1.7,1.1,0,15.4,D/2+.6),0xffffff);
  a(toits,new T.ConeGeometry(2.15,8.6,8).translate(0,21,D/2+.6),0xa9b8c0);a(toits,bte(.16,1.9,.16,0,26,D/2+.6),0xd9c27a);a(toits,bte(1.05,.16,.16,0,26.2,D/2+.6),0xd9c27a);
  a(murs,bte(1.9,3,.2,0,2,D/2+2.45),0x8c3b2c);a(fen,new T.CylinderGeometry(.85,.85,.12,18).rotateX(Math.PI/2).translate(0,6.4,D/2+2.45),0xffffff);
  for(const q of[-1,1])for(let k=0;k<4;k++)a(fen,bte(.12,3,1.1,q*(L/2+.06),3.8,-D*.36+k*D*.22),0xffffff);
  halos.push([new T.Vector3(0,3,D/2+4).applyMatrix4(M),12]);maisonsXZ.push([x,z,14]);})();
 const M=(L,mat,o2)=>{const m=new T.Mesh(unir(L),mat);m.castShadow=true;m.receiveShadow=true;sc.add(m);return m},mV=new T.MeshLambertMaterial({vertexColors:true});
 const mMur=new T.MeshLambertMaterial({vertexColors:true});mMur.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace("#include <common>","#include <common>\nvarying float vY;varying float vN;").replace("#include <begin_vertex>","#include <begin_vertex>\nvY=position.y;vN=abs(normal.y);");q.fragmentShader=q.fragmentShader.replace("#include <common>","#include <common>\nvarying float vY;varying float vN;").replace("#include <color_fragment>","#include <color_fragment>\n{float g=fract(vY*3.6);float w=fwidth(vY*3.6);diffuseColor.rgb*=1.22*(1.-.30*(1.-smoothstep(0.,.16,g))*step(vN,.3)*(1.-smoothstep(.25,.6,w)));}")};
 const mToit=new T.MeshLambertMaterial({vertexColors:true});mToit.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vP;varying float vN;").replace("#include <begin_vertex>","#include <begin_vertex>\nvP=position;vN=abs(normal.y);");q.fragmentShader=q.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vP;varying float vN;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}").replace("#include <color_fragment>","#include <color_fragment>\n{float ry=vP.y*4.6,l=floor(ry),fx=(vP.x+vP.z)*1.5+hh(vec2(l,3.))*2.;float w=fwidth(ry),de=1.-smoothstep(.25,.7,w);float to=hh(vec2(floor(fx),l));float b=smoothstep(0.,.18,fract(ry))*mix(1.,smoothstep(0.,.08,fract(fx)),.6);diffuseColor.rgb*=1.35*mix(1.,mix(.55,.82+.36*to,b),de*step(.2,vN));}")};
 M(murs,mMur);M(toits,mToit);const uVi={value:0};const neigeToits=M(neigeT,mV),mFen=new T.MeshBasicMaterial({color:0xffffff}),vitres=(mFen.onBeforeCompile=q=>{q.uniforms.nu=uVi;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float nu;varying vec3 vP;').replace('#include <color_fragment>','#include <color_fragment>\nfloat rf=smoothstep(.35,.65,sin(vP.y*1.9+vP.x*.8+vP.z*.6)*.5+.5);diffuseColor.rgb*=mix(.55+.75*rf,.86+.14*rf,nu);')},new T.Mesh(unir(fen),mFen));sc.add(vitres);

 // lampadaires
 const lamp=[];for(const q of rues){if(!q.n||/Calvaire/.test(q.n))continue;let c=1;for(let i=6;i<q.p.length-2;i+=9){c=-c;const a=q.p[i],b=q.p[i+1],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)||1,nx=-v/l*c,nz=u/l*c,x=a[0]+nx*3.6,z=a[1]+nz*3.6,y=H(x,z);if(z<-330||x>240)continue;const g=bte(1.6,.12,.12,-.7,0,0).rotateY(Math.atan2(-nz,nx)).translate(x,y+5.1,z);lamp.push([new T.CylinderGeometry(.09,.13,6.4,8).toNonIndexed().translate(x,y+3.2,z),C(0x6f5d4a)],[g.toNonIndexed(),C(0x3b4149)]);halos.push([new T.Vector3(x-nx*1.4,y+4.9,z-nz*1.4),5.2,1]);halos.push([new T.Vector3(x-nx*1.7,y+.3,z-nz*1.7),0,2])}}
 M(lamp,mV);

 // semer la forêt
 for(const q of[[-17,-73,9],[-14.5,-68,11],[-17.5,-62,9],[-14,-57,8],[-12.5,-62,7.5],[-16.5,-66,8.5],[-13,-52,6.5]])pres.push([q[0],H(q[0],q[1])-.3,q[1],q[2],rnd()*6]);
 for(const q of[[14,4,5],[15.5,-3,7],[13,-9,6],[18,-1,5.4]])if(R(q[0],q[1])>2&&Ru(q[0],q[1])>4.5)pres.push([q[0],H(q[0],q[1])-.3,q[1],q[2],rnd()*6]);
 const T0=q=>Math.hypot(q[0]-3,q[1]-66);
 for(let k=0;k<90000&&loin.length<6800;k++){const z=70-Math.pow(rnd(),.75)*430,x=entre(-210,300);if(!libre(x,z,9)||rnd()>foret(x,z))continue;const y=H(x,z);if(y>90)continue;const d=T0([x,z]);if(d<26)continue;(d<95?pres:loin).push([x,y-.25,z,entre(7.4,14.6)*(d<95?1:1.05),rnd()*6.3,.80])}
 for(let k=0;k<6000&&feuillus.length<330;k++){const z=entre(34,-220),x=entre(-40,150);if(R(x,z)<60&&T0([x,z])>22&&libre(x,z,6.5))feuillus.push([x,H(x,z)-.1,z,entre(6.4,11.5),rnd()*6])}
 const inst=(g,L,mat)=>{const m=new T.InstancedMesh(g,mat,L.length),q=new T.Object3D();L.forEach((a,i)=>{q.position.set(a[0],a[1],a[2]);q.rotation.y=a[4];{const e=a[5]||1;q.scale.set(a[3]*entre(.85,1.12)*e,a[3]*(a[6]||1),a[3]*entre(.85,1.12)*e)};q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;sc.add(m);return m};
 // chaque arbre est une image détaillée (accueil/arbres.webp, fabriquée pour ce site) qui fait face à la caméra
 const tex=new T.Texture(o.arbres);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
 const uB={hv:{value:0}},affiches=[],coucou=(L,larg,cel,force)=>{const g=new T.PlaneGeometry(larg,1).translate(0,.5,0),q=new T.Object3D(),ce=new Float32Array(L.length*4),m0=new T.MeshLambertMaterial({map:tex,alphaTest:.05,alphaToCoverage:true,side:T.DoubleSide});
  m0.onBeforeCompile=k=>{k.uniforms.hv=uB.hv;k.vertexShader=k.vertexShader.replace("#include <common>","#include <common>\nattribute vec4 cel;uniform float hv;").replace("#include <uv_vertex>","#include <uv_vertex>\nvMapUv=cel.xy+vec2(uv.x,uv.y)*cel.zw+vec2(hv*"+force.toFixed(1)+",0.);")
   .replace("#include <beginnormal_vertex>","vec2 vd=normalize(cameraPosition.xz-instanceMatrix[3].xz);vec3 vr=vec3(vd.y,0.,-vd.x);vec3 objectNormal=normalize(vr*(uv.x-.5)*1.5+vec3(0.,.85,0.)+vec3(vd.x,0.,vd.y)*.45);").replace("#include <begin_vertex>","vec3 transformed=vr*position.x+vec3(0.,position.y,0.);");
   k.fragmentShader=k.fragmentShader.replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\nnormal*=faceDirection;").replace("#include <alphatest_fragment>","float al=smoothstep(.24,.62,diffuseColor.a);if(al<.04)discard;diffuseColor.a=al;");if(!force&&!coucou.b)k.fragmentShader=k.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.rgb*=mix(.42,1.25,smoothstep(0.,.17,vMapUv.y));")};
  const m=new T.InstancedMesh(g,m0,L.length),bl=new T.Color();L.forEach((a,i)=>{q.position.set(a[0],a[1],a[2]);q.scale.setScalar(a[3]);q.updateMatrix();m.setMatrixAt(i,q.matrix);const k=cel(a,i);ce.set([k[0]+.002,k[1]+.002,k[2]-.004,k[3]-.004],i*4);m.setColorAt(i,bl.setScalar(.80+.35*bruit(a[0]*.31,a[2]*.31+i*.13)))});
  g.setAttribute("cel",new T.InstancedBufferAttribute(ce,4));m.frustumCulled=false;sc.add(m);affiches.push(m);return m};
 const gP=[epinette(6,10,true),epinette(6,10,false)],aP=inst(gP[1],pres,mArbre);
 // feuillus : boule de feuilles l'été, branches nues l'hiver
 const br=[];(function(){const t=(a,b,r)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r*.55,r,d.length(),5).translate(0,d.length()/2,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())).translate(a.x,a.y,a.z);br.push([g.toNonIndexed(),C(0xd8d4cc).lerp(C(0x6d5f55),r<.02?.6:.25)])};const V=(x,y,z)=>new T.Vector3(x,y,z);t(V(0,0,0),V(.02,.62,0),.035);for(let k=0;k<9;k++){const an=k*2.4,y=.3+k*.045,a=V(.01,y,0),b=V(Math.cos(an)*(.3-k*.017),y+.3,Math.sin(an)*(.3-k*.017));t(a,b,.016);const m=a.clone().lerp(b,.55);t(m,m.clone().add(V(Math.cos(an+1)*.12,.16,Math.sin(an+1)*.12)),.009);t(m,m.clone().add(V(Math.cos(an-1)*.12,.18,Math.sin(an-1)*.12)),.009)}})();
 const nus=inst(unir(br),feuillus,mV);
 const boule=(function(){const p=[],n=[],c=[];for(let k=0;k<330;k++){const an=rnd()*6.283,v=rnd()*2-1,r=Math.pow(rnd(),.42),s=Math.sqrt(1-v*v),lob=.82+.34*Math.sin(an*3+v*4);const y=.63+v*r*.35,la=.30*(1-.35*Math.max(0,v))*lob,x=Math.cos(an)*s*r*la,z=Math.sin(an)*s*r*la;const N=new T.Vector3(x*2.4,(y-.55)*1.5,z*2.4).normalize(),t=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),u=new T.Vector3().crossVectors(N,t).normalize(),w=new T.Vector3().crossVectors(N,u).applyAxisAngle(u,(rnd()-.5)*1.5),g=.040+rnd()*.045,cl=.62+.5*r*(.6+.4*rnd());
   const A=[[-1,-.5],[1,-.6],[.5,.9],[-.6,1]].map(q=>[x+(u.x*q[0]+w.x*q[1])*g,y+(u.y*q[0]+w.y*q[1])*g,z+(u.z*q[0]+w.z*q[1])*g]);for(const i of[0,1,2,0,2,3]){p.push(...A[i]);n.push(N.x,N.y,N.z);c.push(cl,cl,cl)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("normal",new T.Float32BufferAttribute(n,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));return g})();
 const feuilles=inst(boule,feuillus,new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}));
 // les vieux modèles simples ne servent plus qu'à faire les ombres
 const ombres=[aP,nus,feuilles];for(const m of ombres){m.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});m.visible=false}
 const tous=pres.map(a=>[a[0],a[1]-.1,a[2],a[3]*1.10]).concat(loin.map(a=>[a[0],a[1]-.1,a[2],a[3]*1.10])).sort((a,b)=>b[2]-a[2]),vu=coucou(tous,.5,(a,i)=>[((i*7+(a[0]*3|0))%4+4)%4*.125,.5,.125,.5],.5),fe=coucou(feuillus.map(a=>[a[0],a[1]-.05,a[2],a[3]*1.12]),.80,(a,i)=>[i%4*.125,.1875,.125,.3125],.5);

 // ---------- halos, fumée, neige ----------
 function rond(d){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);d.forEach(([s,a])=>g.addColorStop(s,"rgba(255,255,255,"+a+")"));x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
 const doux=rond([[0,1],[.18,.55],[.45,.16],[1,0]]),bouffe=rond([[0,.7],[.5,.32],[1,0]]);
 const mHalo=new T.SpriteMaterial({map:doux,color:0xffb45e,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:true}),mFlaque=new T.MeshBasicMaterial({map:doux,color:0xffa552,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12});
 const flq=[];for(const[p,r,g,k9]of halos){if(g===1||r>8){const s=new T.Sprite(mHalo);s.position.copy(p);s.scale.setScalar(r);sc.add(s)}if(g!==1){const k=k9||(g===2?17:15);flq.push(new T.PlaneGeometry(k,k).rotateX(-Math.PI/2).translate(p.x,H(p.x,p.z)+.35,p.z))}}
 {const p=[],u=[],ix=[];flq.forEach((g,n)=>{p.push(...g.attributes.position.array);u.push(...g.attributes.uv.array);ix.push(...Array.from(g.index.array,i=>i+n*4))});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);sc.add(new T.Mesh(g,mFlaque))}
 const mFum=[],fum=[];fumees.filter(p=>Math.hypot(p.x-3,p.z-66)<190).forEach((p,i)=>{if(i%3||i>21)return;for(let k=0;k<6;k++){const mt=new T.SpriteMaterial({map:bouffe,transparent:true,depthWrite:false,opacity:0}),s=new T.Sprite(mt);sc.add(s);fum.push([s,p,k/6+i*.07]);mFum.push(mt)}});
 const NF=2600,fp=new Float32Array(NF*3),fs=new Float32Array(NF);for(let i=0;i<NF;i++){fp[i*3]=rnd();fp[i*3+1]=rnd();fp[i*3+2]=rnd();fs[i]=rnd()}
 const gF=new T.BufferGeometry();gF.setAttribute("position",new T.BufferAttribute(fp,3));gF.setAttribute("s",new T.BufferAttribute(fs,1));
 const uF={t:{value:0},q:{value:.6},px:{value:1},co:{value:C(0xffffff)},vent:{value:.6}};
 const flocons=new T.Points(gF,new T.ShaderMaterial({uniforms:uF,transparent:true,depthWrite:false,
  vertexShader:`attribute float s;uniform float t,q,px,vent;varying float a;void main(){vec3 b=vec3(90.,46.,100.);vec3 p=position*b;p.y-=t*(2.2+s*2.4);p.x+=sin(t*.6+s*40.)*1.3+t*vent*(1.+s);p.z+=cos(t*.5+s*25.)*.8;p=mod(p,b);p+=vec3(-37.,-6.,-42.);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp((.10+.13*s)*(1.+.7*smoothstep(.6,1.,q))*px/-v.z,1.3,9.*px/800.);a=step(position.x*.37+s*.63,q)*smoothstep(1.5,7.,-v.z)*mix(.95,.5,s);}`,
  fragmentShader:"uniform vec3 co;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(co,a*smoothstep(.5,.12,d));}"}));flocons.frustumCulled=false;sc.add(flocons);

 // ---------- la déneigeuse qui passe ----------
 const trajet=(rues.find(q=>/Parent/.test(q.n||''))||rues[0]).p.filter(a=>a[1]<62&&a[0]<78);let capG=0;
 const cyl=(r1,l,x,y,z,n=20)=>new T.CylinderGeometry(r1,r1,l,n).rotateZ(Math.PI/2).translate(x,y,z),pencher=(g,ax,ay,az,x,y,z)=>g.rotateX(ax).rotateY(ay).rotateZ(az).translate(x,y,z);
 const cam2=[],JN=0xf2b71f,NR=0x23272c;(function(){const a=(g,c)=>cam2.push([g.index?g.toNonIndexed():g,C(c)]),b=(l,h,p)=>new T.BoxGeometry(l,h,p);
  // roues à crampons, jantes jaunes
  for(const x of[-1.15,1.15])for(const z of[-1.75,1.55]){a(cyl(.86,.62,x,.86,z,22),NR);a(cyl(.46,.66,x,.86,z,16),JN);a(cyl(.16,.72,x,.86,z,10),0x6b7076);for(let k=0;k<14;k++){const an=k/14*6.283;a(b(.66,.12,.13).rotateX(-an).translate(x,.86+Math.sin(an)*.87,z+Math.cos(an)*.87),0x15181b)}}
  // arrière : moteur, contrepoids, grille, échappement
  a(b(1.75,.95,2.1).translate(0,1.55,-2.15),JN);a(b(1.95,.55,.5).translate(0,1.05,-3.2),NR);a(b(1.4,.7,.06).translate(0,1.6,-3.22),0x3a3f45);for(let k=0;k<5;k++)a(b(1.3,.05,.08).translate(0,1.33+k*.13,-3.24),0x70767c);a(cyl(.07,.9,0,0,0,10).rotateZ(Math.PI/2).translate(.5,2.4,-2.1),0x4b5056);
  // cabine vitrée
  a(b(1.6,.5,1.45).translate(0,1.75,-.55),NR);a(b(1.42,1.15,1.28).translate(0,2.55,-.55),0x26384a);for(const x of[-.75,.75])for(const z of[-1.2,.1])a(b(.1,1.25,.1).translate(x,2.55,z),JN);a(b(1.75,.14,1.65).translate(0,3.2,-.5),JN);
  // garde-boue, articulation, châssis avant
  for(const x of[-1.15,1.15]){a(b(.7,.08,1.5).translate(x,1.82,-1.75),JN);a(b(.7,.08,1.2).translate(x,1.8,1.55),JN)}a(b(.7,.7,1).translate(0,1.1,.35),NR);a(b(1.25,.85,1.5).translate(0,1.25,1.4),JN);
  // bras et vérins
  for(const x of[-.55,.55]){a(b(.2,.38,2.5).rotateX(.40).translate(x,1.45,2.5),JN);a(cyl(.08,1.5,0,0,0,10).rotateY(Math.PI/2).rotateX(.16).translate(x*.55,1.65,2.35),0xb9bec4)}a(b(1.5,.18,.18).translate(0,1.05,3.45),NR);
  // la gratte : lame courbe, d'angle, couteau d'acier et ailes
  const lame=new T.CylinderGeometry(1.05,1.05,4.6,14,1,true,-.62,1.24);{const m=lame.index.array;const inv=Array.from(m);for(let i=0;i<inv.length;i+=3){const t=inv[i];inv[i]=inv[i+1];inv[i+1]=t}const g=lame.toNonIndexed(),g2=new T.BufferGeometry(),q=[];for(const i of inv){const at=lame.attributes.position;q.push(at.getX(i),at.getY(i),at.getZ(i))}g2.setAttribute("position",new T.Float32BufferAttribute(q,3));for(const w of[g,g2])a(w.rotateZ(Math.PI/2).rotateY(Math.PI).rotateY(-.42).translate(.1,.95,5.05),w===g?0xe08a1a:0xc97612)}
  a(b(4.6,.14,.1).rotateY(-.42).translate(.02,.24,4.32),0x8d949b);for(const q of[-1,1])a(b(.08,1.25,.75).rotateY(-.42).translate(q*2.1+.05,.85,4.3+q*.93),0xe08a1a);
  // phares et gyrophare
  for(const x of[-.6,.6]){a(b(.26,.2,.14).translate(x,3.38,.3),NR);a(b(.2,.14,.05).translate(x,3.38,.39),0xfff6d8)}a(cyl(.13,.22,0,0,0,10).rotateZ(Math.PI/2).translate(0,3.38,-.8),0xff8a1c)})();
 const pick=[];(function(){const a=(g,c)=>pick.push([g.index?g.toNonIndexed():g,C(c)]),b=(l,h,p,x,y,z)=>new T.BoxGeometry(l,h,p).translate(x,y,z),R1=0x9b2f28;for(const x of[-.85,.85])for(const z of[-1.6,1.6]){a(cyl(.42,.28,x,.42,z,18),NR);a(cyl(.23,.3,x,.42,z,12),0xaab0b6)}
  a(b(1.9,.55,5,0,.8,0),R1);a(b(1.85,.35,1.5,0,1.2,1.75),R1);a(b(1.75,.75,1.75,0,1.45,.15),0x22303d);a(b(1.8,.1,1.6,0,1.86,.1),R1);for(const x of[-.88,.88])a(b(.1,.4,2,x,1.25,-1.6),R1);a(b(1.8,.4,.1,0,1.25,-2.5),R1);a(b(1.95,.2,.15,0,.62,2.55),0xb8bdc3);a(b(1.95,.2,.15,0,.62,-2.55),0xb8bdc3);for(const x of[-.7,.7]){a(b(.35,.2,.05,x,1.02,2.52),0xfff3cf);a(b(.25,.25,.05,x,1,-2.53),0xd0342a)}})();
 const deneig=new T.Mesh(unir(cam2),mV);sc.add(deneig);const phare=new T.Sprite(new T.SpriteMaterial({map:doux,color:0xfff0c8,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));phare.position.set(0,3.4,.6);phare.scale.setScalar(3.4);const gyro=new T.Sprite(new T.SpriteMaterial({map:doux,color:0xff8a1c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));gyro.position.set(0,3.5,-.8);const poudre=new T.Sprite(new T.SpriteMaterial({map:bouffe,color:0xffffff,transparent:true,opacity:.55,depthWrite:false}));poudre.position.set(2.9,1,4);poudre.scale.set(5,2.6,1);deneig.add(phare,gyro,poudre);deneig.castShadow=true;deneig.scale.setScalar(1.08);const lueur=new T.Mesh(new T.PlaneGeometry(15,17).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:doux,color:0xffe2ae,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}));lueur.position.set(0,.45,8.5);deneig.add(lueur);const lireAuto=(b,o0)=>{const[nv,nf]=new Uint32Array(b.slice(o0,o0+8)),V=new Int16Array(b.slice(o0+8,o0+8+nv*6)),N=new Int8Array(b,o0+8+nv*6,nv*3),F=new Uint16Array(b.slice(o0+8+nv*9,o0+8+nv*9+nf*6)),K=new Uint8Array(b,o0+8+nv*9+nf*6,nf*3),p=new Float32Array(nf*9),n=new Float32Array(nf*9),c=new Float32Array(nf*9),x=new T.Color();
  for(let i=0;i<nf;i++){x.setRGB(K[i*3]/255,K[i*3+1]/255,K[i*3+2]/255,T.SRGBColorSpace);for(let k=0;k<3;k++){const v=F[i*3+k],e=i*9+k*3;for(let m=0;m<3;m++){p[e+m]=V[v*3+m]/8000;n[e+m]=N[v*3+m]/127}c[e]=x.r;c[e+1]=x.g;c[e+2]=x.b}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(n,3));g.setAttribute("color",new T.BufferAttribute(c,3));let f=o0+8+nv*9+nf*9;f+=(-f%4+4)%4;return[g,f]};
 const mAuto=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:70,specular:0x3a3f45});let auto;
 if(o.autos){const[g1,f1]=lireAuto(o.autos,0),[g2]=lireAuto(o.autos,f1);auto=new T.Mesh(g1,mAuto);auto.castShadow=true;
  // des VUS dans les entrées
  MAISONS.filter(m=>!m.k&&Math.hypot(m.x-3,m.z-66)<150).slice(0,9).forEach((m,i)=>{if(i%2)return;const c=i%4?1:-1,ux=Math.cos(m.r),uz=-Math.sin(m.r),vx=Math.sin(m.r),vz=Math.cos(m.r),x=m.x+ux*c*(m.L/2+2.5)+vx*2.2,z=m.z+uz*c*(m.L/2+2.5)+vz*2.2;if(Ru(x,z)<4.5)return;const q=new T.Mesh(g2,mAuto);q.position.set(x,H(x,z)+.06,z);q.rotation.y=m.r;q.scale.setScalar(1.12);q.castShadow=q.receiveShadow=true;sc.add(q)})}
 else auto=new T.Mesh(unir(pick),mV);
 auto.scale.setScalar(1.15);sc.add(auto);
 // l'été : le 4 roues et son conducteur (modèle de julio.mnn, CC BY 4.0, allégé)
 const quad=new T.Group();sc.add(quad);if(o.quad){const b=o.quad,[nv,nf]=new Uint32Array(b,0,2),V=new Int16Array(b,8,nv*3),F=new Uint16Array(b.slice(8+nv*6,8+nv*6+nf*6)),K=new Uint8Array(b,8+nv*6+nf*6,nf*3),p=new Float32Array(nf*9),c=new Float32Array(nf*9),x=new T.Color();
  for(let i=0;i<nf;i++){x.setRGB(K[i*3]/255,K[i*3+1]/255,K[i*3+2]/255,T.SRGBColorSpace);for(let k=0;k<3;k++){const v=F[i*3+k];for(let m=0;m<3;m++)p[i*9+k*3+m]=V[v*3+m]/10000;c[i*9+k*3]=x.r;c[i*9+k*3+1]=x.g;c[i*9+k*3+2]=x.b}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("color",new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));quad.add(m);
  const L=[],a=(q,k)=>L.push([q.index?q.toNonIndexed():q,C(k)]),up=new T.Vector3(0,1,0),mb=(p0,p1,r0,k)=>{const A=new T.Vector3(...p0),B2=new T.Vector3(...p1),d=B2.clone().sub(A),l=d.length();a(new T.CapsuleGeometry(r0,l,4,10).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate((A.x+B2.x)/2,(A.y+B2.y)/2,(A.z+B2.z)/2),k)};
  for(const q of[-1,1]){mb([q*.12,.86,-.22],[q*.33,.80,.18],.088,0x2c3138);mb([q*.33,.80,.18],[q*.34,.44,.10],.070,0x2c3138);a(new T.SphereGeometry(.1,10,8).scale(.8,.6,1.45).translate(q*.34,.38,.16),0x17181a);mb([q*.22,1.34,-.10],[q*.36,1.14,.10],.062,0x3d434b);mb([q*.36,1.14,.10],[q*.32,1.10,.36],.052,0xd8c21c);a(new T.SphereGeometry(.058,8,6).translate(q*.32,1.10,.39),0x17181a)}
  mb([0,.92,-.24],[0,1.30,-.12],.185,0x3d434b);a(new T.BoxGeometry(.30,.07,.02).rotateX(.3).translate(0,1.22,.085),0xe6d21a);mb([0,1.42,-.08],[0,1.48,-.06],.06,0xd9a684);a(new T.SphereGeometry(.155,18,14).scale(.92,1.02,1.08).translate(0,1.63,-.03),0xe2d01c);a(new T.SphereGeometry(.142,14,10).scale(.86,.52,.9).translate(0,1.64,.055),0x14181d);a(new T.BoxGeometry(.12,.05,.12).translate(0,1.55,.10),0x24282d);
  const h=new T.Mesh(unir(L),mV);quad.add(h);m.castShadow=h.castShadow=true;quad.scale.setScalar(1.3)}
 const surRoute=(ob,s0,voie)=>{const L=trajet.length-2,u=((s0%(L*2))+L*2)%(L*2),i=u<L?u:L*2-u,k=Math.min(L-1,i|0),a=trajet[k],b=trajet[k+1],w=i-k,sg=u<L?1:-1,ux=(b[0]-a[0])*sg,uz=(b[1]-a[1])*sg,l=Math.hypot(ux,uz)||1,x=mel(a[0],b[0],w)-uz/l*voie,z=mel(a[1],b[1],w)+ux/l*voie;ob.position.set(x,H(x,z)+.17,z);const vise=Math.atan2(ux,uz);let dv=vise-(ob.userData.c??vise);dv=Math.atan2(Math.sin(dv),Math.cos(dv));ob.userData.c=(ob.userData.c??vise)+(Math.abs(dv)>2?dv:dv*.12);ob.rotation.y=ob.userData.c};



 // ---------- le bord de l'eau : roches, truites et pêcheur ----------
 const gRo=[1,6].map(det=>{const g=new T.IcosahedronGeometry(1,det),q=g.attributes.position,S=new Map();for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),pl=Math.max(0,Math.max(x*.6+z*.8,-x*.8+z*.2+y*.55,x*.35-z*.9+y*.25)-.72)*.75,k=.78+.42*bruit(x*1.7+7,y*1.9+z*1.3+3)+(det>2?.16*(fbm(x*5+3,y*5+z*4+9,3)-.45):0)-pl;q.setXYZ(i,x*k,y*k*.70,z*k)}g.computeVertexNormals();const n=g.attributes.normal,cl=i=>[q.getX(i),q.getY(i),q.getZ(i)].map(v=>v.toFixed(3)).join();for(let i=0;i<q.count;i++){const c=cl(i),v=S.get(c)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);S.set(c,v)}for(let i=0;i<q.count;i++){const v=S.get(cl(i)),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g});
 const BOSSE="vec3 bosse(vec3 N,float h,float f){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-f*g);}",BRUIT="float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}";
 const mRoc=new T.MeshLambertMaterial({color:0xffffff});mRoc.onBeforeCompile=k=>{k.uniforms.hv=uB.hv;k.vertexShader=k.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vM;varying vec3 vNm;").replace("#include <project_vertex>","#include <project_vertex>\nvM=(instanceMatrix*vec4(position,1.)).xyz;vNm=normalize(mat3(instanceMatrix)*normal);");
  k.fragmentShader=k.fragmentShader.replace("#include <common>","#include <common>\nuniform float hv;varying vec3 vM;varying vec3 vNm;"+BRUIT).replace("#include <lights_lambert_pars_fragment>","#include <lights_lambert_pars_fragment>\n"+BOSSE).replace("#include <color_fragment>","#include <color_fragment>\nfloat g1=nn(vM.xz*1.3+vM.y*1.1)*.60+nn(vM.xy*3.1+vM.z*1.7)*.28+nn(vM.zy*7.+vM.x*4.)*.12;float ny=normalize(vNm).y;vec3 pi3=mix(vec3(.30,.28,.26),vec3(.56,.52,.48),smoothstep(.25,.75,g1));pi3=mix(pi3,vec3(.36,.39,.27),smoothstep(.55,.72,nn(vM.xz*1.7+4.))*smoothstep(.1,.7,ny)*.45*(1.-hv));pi3*=mix(.42,1.,smoothstep(-.05,.35,vM.y));float ng=hv*smoothstep(.30,.52,ny+(g1-.5)*.5)*smoothstep(-.1,.25,vM.y);diffuseColor.rgb=mix(diffuseColor.rgb*pi3,vec3(.93,.96,1.),ng);").replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\nnormal=bosse(normal,g1*(1.-ng*.7),.30);")};
 const LR=[];for(const q of[[7.5,1,3.4,1.5],[10,-3,4,1.7],[8,-8,3,1.3],[11.5,3,3.6,1.6],[6.2,7,2.3,1.2],[9.5,9,3,1.5],[13,-8,3.2,1.5],[4,-15,2.6,1.2],[6.5,-19,3.2,1.4],[-34,6,2.6,1],[-36,-4,2.2,1],[-31,17,2.8,1.1]]){let x=q[0],k=0;const s2=q[0]>0?.4:-.4;while(R(x,q[1])<(q[0]>0?2.2:.3)&&k++<90)x+=s2;LR.push([x,H(x,q[1])+.1,q[1],q[2],rnd()*6,1,q[3]])}
 for(let k=0;k<40000&&LR.length<1250;k++){const z=60-Math.pow(rnd(),.7)*260,x=entre(-75,80),b=R(x,z);const rap=z<-42&&z>-84&&x<-16;if(b<(rap?-14:-3.4)||b>5||(b<-3.4&&rnd()>.25)||(b>2.6&&rnd()>gravier(x,z)+.12))continue;const g=Math.pow(rnd(),3);LR.push([x,H(x,z)*(b<0?.5:1)+(b<0?-.1:.05),z,.26+g*(b<-1.5?1.1:1.8),rnd()*6])}
 const LG=LR.filter(a=>a[3]>.95),LP=LR.filter(a=>a[3]<=.95),TON=[0xffffff,0xffe2cc,0xf6cfb6,0xdcdad6,0xc3beb8,0xfff0e0],roches=[inst(gRo[1],LG,mRoc),inst(gRo[0],LP,mRoc)];roches.forEach((m,k)=>{m.receiveShadow=true;(k?LP:LG).forEach((a,i)=>m.setColorAt(i,C(TON[i*5%6])))});
 const LH=[];for(let k=0;k<30000&&LH.length<2600;k++){const z=48-Math.pow(rnd(),.8)*130,x=entre(-60,60),b=R(x,z);if(b<.8||b>13||Ru(x,z)<4||rnd()>.35+.9*bruit(x*.2,z*.2)-gravier(x,z)*.8)continue;LH.push([x,H(x,z)-.05,z,entre(.6,1.35),rnd()*6])}
 const herbes=coucou(LH,1.333,(a,i)=>[i%8*.125,0,.125,.1875],0),mHerbe=herbes.material;
 const LB=[];for(let k=0;k<40000&&LB.length<760;k++){const z=50-Math.pow(rnd(),.8)*170,x=entre(-70,120),b=R(x,z);if(b<4.2||Ru(x,z)<3.6||T0([x,z])<16)continue;const pente=D(x,z)&&b<15?1:.10;if(rnd()>pente*(.35+bruit(x*.16,z*.16))||maisonsXZ.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]-3.4))continue;const h=entre(2.0,4.6);LB.push([x,H(x,z)-h*.40,z,h,rnd()*6])}
 // des arbustes au pied des maisons
 for(const m of MAISONS)for(let k=0;k<5;k++){const h=entre(1.5,2.3),a=m.r,ux=Math.cos(a),uz=-Math.sin(a),vx=Math.sin(a),vz=Math.cos(a),c=(k-2)*m.L*.25,x=m.x+ux*c+vx*(-m.D/2-.9),z=m.z+uz*c+vz*(-m.D/2-.9);if(Math.hypot(x-3,z-66)<150)LB.push([x,H(x,z)-h*.40,z,h,rnd()*6])}
 coucou.b=1;const buissons=coucou(LB,.80,(a,i)=>[i%4*.125,.1875,.125,.3125],0);

 // la truite : dos olive, flanc doré, ventre pâle, queue et nageoires
 const gT=(function(){const p=[],c=[],N=12,S=[[-1,.02,.04],[-.78,.07,.12],[-.45,.13,.23],[0,.17,.29],[.45,.15,.25],[.8,.09,.16],[1,.02,.04]];const co=a=>{const y=Math.sin(a);return y>.35?C(0x4e5a34):y>-.35?C(0xc99a4a):C(0xf0e3cd)};
  for(let i=1;i<S.length;i++)for(let k=0;k<N;k++){const f=(s,a)=>[Math.cos(a)*s[1],Math.sin(a)*s[2],s[0]],a=k/N*6.283,b=(k+1)/N*6.283,A=f(S[i-1],a),B=f(S[i-1],b),D2=f(S[i],a),E=f(S[i],b);for(const v of[A,D2,B,B,D2,E]){p.push(...v)}const q=co((a+b)/2);for(let m=0;m<6;m++)c.push(q.r,q.g,q.b)}
  for(const t of[[[0,0,-.92],[0,.34,-1.38],[0,0,-1.18]],[[0,0,-.92],[0,-.34,-1.38],[0,0,-1.18]],[[0,.26,.1],[0,.46,-.18],[0,.24,-.32]],[[0,-.24,-.1],[0,-.42,-.32],[0,-.2,-.42]]]){for(const o2 of[[0,1,2],[2,1,0]])for(const i of o2){p.push(...t[i]);const q=C(0xb4652f);c.push(q.r,q.g,q.b)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g})();
 const truites=new T.Group();sc.add(truites);const TR=[],anneau=new T.RingGeometry(.82,1,40).rotateX(-Math.PI/2),SPOT=[];for(let k=0;k<4000&&SPOT.length<60;k++){const z=entre(28,-60),x=entre(-32,30);if(R(x,z)<-5)SPOT.push([x,z])}
 for(let k=0;k<4;k++){const m=new T.Mesh(gT,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.scale.setScalar(1.15);const an=[0,1].map(()=>{const q=new T.Mesh(anneau,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));truites.add(q);return q}),gt=[];for(let j=0;j<9;j++){const q=new T.Sprite(new T.SpriteMaterial({map:doux,color:0xeaf6ff,transparent:true,opacity:0,depthWrite:false}));q.scale.setScalar(.34+rnd()*.3);truites.add(q);gt.push([q,rnd()*6.3,.5+rnd()*1.2,1.6+rnd()*2.2])}truites.add(m);TR.push({m,an,gt,p:k*1.55,c:5.2+k*1.3})}
 // un bonhomme : jambes, manteau, bras pliés, tête, chapeau ou tuque
 function bonhomme(L,c,hiver){const a=(g,k)=>L.push([g.index?g.toNonIndexed():g,C(k)]),up=new T.Vector3(0,1,0),mb=(p0,p1,r0,k)=>{const A=new T.Vector3(...p0),B=new T.Vector3(...p1),d=B.clone().sub(A),l=d.length();a(new T.CapsuleGeometry(r0,l,4,10).applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2),k)};
  for(const q of[-1,1]){mb([q*.11,.12,.02],[q*.12,.50,.04],.075,c.bas);mb([q*.12,.50,.04],[q*.10,.90,0],.09,c.bas);a(new T.SphereGeometry(.1,10,8).scale(.85,.55,1.5).translate(q*.11,.05,.07),0x23221f);mb([q*.23,1.42,0],[q*.28,1.16,.08],.062,c.haut);mb([q*.28,1.16,.08],[q*.12,1.12,.40],.052,c.haut);a(new T.SphereGeometry(.055,8,6).translate(q*.11,1.12,.45),hiver?0x2a2d31:0xd9a684)}
  a(new T.CapsuleGeometry(.20,.40,6,14).scale(1.05,1,.72).translate(0,1.18,0),c.haut);if(c.veste)a(new T.CapsuleGeometry(.205,.26,6,14).scale(1.07,1,.78).translate(0,1.22,0),c.veste);mb([0,1.50,0],[0,1.58,.01],.06,0xd9a684);a(new T.SphereGeometry(.125,16,12).scale(.88,1.1,.98).translate(0,1.72,.02),0xdba986);a(new T.SphereGeometry(.02,6,5).translate(0,1.71,.145),0xcf9676);
  if(hiver){a(new T.SphereGeometry(.137,14,10,0,6.3,0,1.6).translate(0,1.76,.0),c.tete);a(new T.SphereGeometry(.04,8,6).translate(0,1.91,0),0xffffff);a(new T.TorusGeometry(.10,.035,8,14).rotateX(Math.PI/2).translate(0,1.55,.01),c.tete)}else{a(new T.CylinderGeometry(.105,.135,.12,16).translate(0,1.84,.01),c.tete);a(new T.CylinderGeometry(.24,.26,.02,20).translate(0,1.785,.02),c.tete)}}
 // les pêcheurs, avec leur ligne à l'eau
 const peche=new T.Group();sc.add(peche);const PE=[];for(const[x0,z,c,cap,dx,dz]of[[9,16,{bas:0x5b6149,haut:0x8c4338,veste:0xa58a57,tete:0x7d7a55},-1.82,-9.5,-3],[-46,-14,{bas:0x39506b,haut:0x5f7a52,veste:0x54605a,tete:0xb9a679},1.5,10,2],[1,-42,{bas:0x4a4a45,haut:0x2f6f8f,veste:0x8a7a52,tete:0x4c5a3f},-1.75,-7.5,3]]){let x=x0;const pas=x0<-20?.4:.4,sens=x0<-20?-1:1;if(x0<-20){x=-30;while(R(x,z)<0&&x>-70)x-=pas}else for(let k=0;k<200&&R(x,z)<.4;k++)x+=pas*sens;
  const y=Math.max(.1,H(x,z)),g=new T.Group(),L=[];bonhomme(L,c,false);L.push([new T.BoxGeometry(.5,.28,.3).toNonIndexed().translate(.75,.14,-.2),C(0x2f6f8f)],[new T.BoxGeometry(.5,.05,.3).toNonIndexed().translate(.75,.3,-.2),C(0xe8e6df)]);const m=new T.Mesh(unir(L),mV);m.castShadow=true;g.add(m);
  const canne=new T.Mesh(new T.CylinderGeometry(.010,.03,3.4,6).translate(0,1.6,0),new T.MeshLambertMaterial({color:0x3a2a1c}));canne.position.set(0,1.1,.45);g.add(canne);const q=new T.BufferGeometry();q.setAttribute("position",new T.Float32BufferAttribute(new Float32Array(24*3),3));const li=new T.Line(q,new T.LineBasicMaterial({color:0xf4f8ff,transparent:true,opacity:.6}));li.frustumCulled=false;peche.add(li);
  g.position.set(x,y+.05,z);g.scale.setScalar(1.35);g.rotation.y=cap;peche.add(g);PE.push({g,canne,li,x:x+dx,z:z+dz,p:PE.length*2.1})}
 // des kayaks qui descendent : un par le milieu, un autre par les rapides à gauche de l'île
 const kayaks=new T.Group();sc.add(kayaks);const KA=[];(function(){
  const coque=k=>{const p=[],ix=[],N=22,M=12;for(let i=0;i<=N;i++){const u=i/N*2-1,w=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.3)),.62)*.40,rel=Math.pow(Math.abs(u),3)*.30;for(let j=0;j<M;j++){const a=j/M*6.283;p.push(Math.cos(a)*w,.12+rel+Math.sin(a)*(Math.sin(a)>0?.14:.17)*(.35+.65*w/.40),u*2.05)}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,b,a+M,b,b+M,a+M)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const q=g.toNonIndexed(),c=[],A=q.attributes.position,x=new T.Color(),bl=C(0xf2efe6);for(let i=0;i<A.count;i++){x.copy(C(k));if(A.getY(i)<.02)x.lerp(bl,.7);c.push(x.r,x.g,x.b)}q.setAttribute("color",new T.Float32BufferAttribute(c,3));return q};
  [[0xd9381e,0x2563a8,0xf2f2ee,0],[0xf0b61c,0xd8571f,0x24324a,1],[0x1f8a70,0xc23b2f,0xf0b61c,0]].forEach(([c1,c2,c3,voie],n)=>{const g=new T.Group(),m=new T.Mesh(coque(c1),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=false;g.add(m);
   const corps=new T.Group();corps.position.set(0,.18,-.12);g.add(corps);const L=[],a=(q,k)=>L.push([q.index?q.toNonIndexed():q,C(k)]);a(new T.TorusGeometry(.30,.04,8,20).rotateX(Math.PI/2).scale(1,1,1.35).translate(0,.08,0),0x17191d);a(new T.CapsuleGeometry(.17,.36,6,14).scale(1.05,1,.75).translate(0,.40,0),0x26354a);a(new T.CapsuleGeometry(.185,.20,6,14).scale(1.1,1,.85).translate(0,.40,0),c2);a(new T.SphereGeometry(.115,14,10).scale(.9,1.1,1).translate(0,.80,.01),0xdba986);a(new T.SphereGeometry(.135,14,8,0,6.3,0,1.5).translate(0,.83,0),c3);const h=new T.Mesh(unir(L),mV);corps.add(h);
   const rame=new T.Group();rame.position.set(0,.46,.40);corps.add(rame);const Q=[],b=(q,k)=>Q.push([q.index?q.toNonIndexed():q,C(k)]);b(new T.CylinderGeometry(.018,.018,2.1,8).rotateZ(Math.PI/2),0x2b2b30);for(const e of[-1,1]){b(new T.SphereGeometry(.13,10,6).scale(1.7,.75,.14).translate(e*1.16,0,0),0xf2c200);b(new T.CapsuleGeometry(.05,.40,4,8).rotateX(-1.15).rotateY(e*.35).translate(e*.24,.05,-.20),0x26354a)}rame.add(new T.Mesh(unir(Q),mV));
   const sil=new T.Mesh(new T.PlaneGeometry(2.6,7,1,1).rotateX(-Math.PI/2).translate(0,0,-3.6),new T.MeshBasicMaterial({map:doux,color:0xffffff,transparent:true,opacity:.34,depthWrite:false}));sil.position.y=.05;g.add(sil);g.scale.setScalar(1.35);kayaks.add(g);
   // le parcours : on suit le creux de la rivière
   const pts=[];for(let z=52;z>-190;z-=5){let mieux=null,val=1;for(let x=-75;x<80;x+=1){if(voie&&z<-34&&z>-90&&x>ILE[0]-6)continue;if(!voie&&z<-34&&z>-90&&x<ILE[0]+5)continue;const v2=R(x,z);if(v2<val){val=v2;mieux=x}}if(mieux!==null)pts.push(new T.Vector3(mieux,0,z))}
   for(let k=0;k<6;k++)for(let i=1;i<pts.length-1;i++)pts[i].x=(pts[i-1].x+pts[i].x*2+pts[i+1].x)/4;const cv=new T.CatmullRomCurve3(pts);KA.push({g,corps,rame,sil,cv,L:cv.getLength(),voie,dep:[14,52,110][n]})})})();
 const kd=new T.Vector3(),kp=new T.Vector3();function pagayer(t){for(const k of KA){const s2=(t*3.4+k.dep)%(k.L+35);k.g.visible=s2<k.L*.995;if(!k.g.visible)continue;const u=s2/k.L;k.cv.getPointAt(u,kp);k.cv.getTangentAt(u,kd);const vif=k.voie&&kp.z<-40&&kp.z>-84?1:0,y=t*2.6+k.dep;k.g.position.set(kp.x+Math.sin(t*.4+k.dep)*.6,-.02+Math.sin(t*(1.7+vif*3)+k.dep)*(.05+vif*.20),kp.z);k.g.rotation.set(Math.sin(t*(1.3+vif*2.6)+k.dep)*(.02+vif*.13),Math.atan2(kd.x,kd.z)+Math.sin(t*.7+k.dep)*(.06+vif*.12),Math.sin(t*(1.1+vif*2))*(.03+vif*.10));k.rame.rotation.z=Math.sin(y)*.58;k.rame.rotation.y=Math.cos(y)*.42;k.corps.rotation.y=Math.cos(y)*.18;k.sil.material.opacity=(.22+vif*.25)*(1-.6*uE.nuit.value)}}
 // la souffleuse dans l'entrée
 const souffle=new T.Group();sc.add(souffle);const jet=[];(function(){const L=[];bonhomme(L,{bas:0x2b3340,haut:0x2f6d49,tete:0xc23b2f},true);const a=(g,k)=>L.push([g.index?g.toNonIndexed():g,C(k)]),b=(l,h,p,x,y,z)=>new T.BoxGeometry(l,h,p).translate(x,y,z),OR=0xd8571f;
  a(b(.95,.50,.40,0,.30,1.55),OR);a(b(1,.06,.46,0,.56,1.56),OR);for(const q of[-1,1])a(b(.05,.56,.55,q*.48,.29,1.62),OR);for(let k=0;k<7;k++)a(new T.TorusGeometry(.17,.028,6,12).rotateY(Math.PI/2+.35*(k<3?1:-1)).translate(-.39+k*.13,.24,1.75),0x9aa0a6);
  a(b(.46,.34,.55,0,.52,1.05),0x24282d);a(b(.40,.16,.42,0,.76,1.04),0x3a4047);a(new T.CylinderGeometry(.05,.05,.12,10).translate(.12,.88,1.0),0xc9ced3);for(const q of[-1,1]){a(cyl(.21,.14,q*.32,.21,1.0,16),0x1c1e21);a(cyl(.09,.16,q*.32,.21,1.0,10),0xd9dde0);const t=new T.CylinderGeometry(.022,.022,.95,8).rotateX(-.92).translate(q*.24,.86,.68);a(t,0x2b2f34)}a(b(.62,.04,.04,0,1.12,.42),0x2b2f34);a(b(.46,.14,.10,0,1.10,.52),0x24282d);
  a(new T.CylinderGeometry(.085,.11,.55,12).translate(0,.86,1.42),OR);a(new T.CylinderGeometry(.07,.09,.30,12).rotateZ(-.95).translate(.12,1.18,1.42),OR);const m=new T.Mesh(unir(L),mV);m.castShadow=true;souffle.add(m);souffle.scale.setScalar(1.35);
  for(let k=0;k<34;k++){const q=new T.Sprite(new T.SpriteMaterial({map:bouffe,color:0xffffff,transparent:true,opacity:0,depthWrite:false}));sc.add(q);jet.push([q,k/34,rnd(),rnd()])}})();
 const pj=new T.Vector3(),vj=new T.Vector3();function souffler(t){const v=souffle.visible;if(v){const L=11,u=(t*.62)%(L*2),av=u<L,d=2+(av?u:L*2-u),q=ENTREE.P2(d);souffle.position.set(q[0],H(q[0],q[1])+.16,q[1]);souffle.rotation.y=Math.atan2(ENTREE.u,ENTREE.v);souffle.updateMatrixWorld();pj.set(.25,1.32,1.42).applyMatrix4(souffle.matrixWorld);vj.set(1,0,.1).transformDirection(souffle.matrixWorld)}
  const n=.35+.65*(1-uE.nuit.value);for(const[q,k,r1,r2]of jet){q.visible=v;if(!v)continue;const w=(t*.85+k)%1,T2=w*1.35;q.position.set(pj.x+vj.x*T2*4.6+(r1-.5)*T2*1.0,Math.max(H(pj.x+vj.x*T2*4.6,pj.z+vj.z*T2*4.6),pj.y+T2*3.4-T2*T2*3.3)+(r2-.5)*T2*.5,pj.z+vj.z*T2*4.6+(r2-.5)*T2*1.0);q.scale.setScalar(.28+w*1.55);q.material.opacity=.85*(1-w)*Math.min(1,w*9+.3);q.material.color.setScalar(n)}}
 function vivre(t){
  peche.visible=truites.visible&&uE.nuit.value<.5;souffler(t);
  kayaks.visible=peche.visible;if(kayaks.visible)pagayer(t);
  if(!truites.visible)return;
  for(const q of TR){const n=Math.floor((t+q.p)/q.c),u=((t+q.p)%q.c)/1.25,s=SPOT[(n*17+Math.round(q.p*9))%SPOT.length],an=n*2.3+q.p,dx=Math.cos(an)*1.7,dz=Math.sin(an)*1.7;
   q.m.visible=u<1;if(u<1){const y=Math.sin(u*Math.PI)*2.5-.35;q.m.position.set(s[0]+dx*(u*2-1),y,s[1]+dz*(u*2-1));q.m.rotation.set(0,0,0);q.m.rotation.order="YXZ";q.m.rotation.y=Math.atan2(dx,dz);q.m.rotation.x=-Math.cos(u*Math.PI)*1.05;q.m.rotation.z=Math.sin(t*22)*.13}
   q.an.forEach((r2,i)=>{const v=(u-i*.93)*1.25/1.9;r2.visible=v>0&&v<1;if(r2.visible){r2.position.set(s[0]+dx*(i*2-1),.05+i*.01,s[1]+dz*(i*2-1));r2.scale.setScalar(.3+v*3.4);r2.material.opacity=.7*(1-v)}});
   q.gt.forEach(([g,b,vx,vy],i)=>{const w=u*1.25-(i%2?1.12:.04);g.visible=w>0&&w<.8;if(g.visible){const e=i%2?1:-1;g.position.set(s[0]+dx*e+Math.cos(b)*vx*w,Math.max(0,.1+vy*w-4.2*w*w),s[1]+dz*e+Math.sin(b)*vx*w);g.material.opacity=.9*(1-w/.8)}})}
  const bt=new T.Vector3();for(const f of PE){const y=t+f.p,k=.62+Math.sin(y*.8)*.05+Math.pow(Math.max(0,Math.sin(y*.37)),14)*Math.sin(y*9)*.12;f.canne.rotation.x=k;f.g.updateMatrixWorld();const b=f.canne.localToWorld(bt.set(0,3.3,0)),a=f.li.geometry.attributes.position,fx=f.x+Math.sin(y*.3)*.5,fz=f.z+Math.cos(y*.23)*.5;for(let i=0;i<24;i++){const u=i/23;a.setXYZ(i,mel(b.x,fx,u),mel(b.y,.03,u)-Math.sin(u*Math.PI)*.7,mel(b.z,fz,u))}a.needsUpdate=true}
 }

 // ---------- le ciel ----------
 const uC={lin:{value:0},haut:{value:C(0)},bas:{value:C(0)},sol:{value:new T.Vector3()},sc:{value:C(0)},et:{value:0},t:{value:0},au:{value:0},nu:{value:.4},lune:{value:new T.Vector3(.10,.135,-1).normalize()}};
 const voute=new T.Mesh(new T.SphereGeometry(1200,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:uC,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:`precision highp float;varying vec3 d;uniform vec3 haut,bas,sol,sc,lune;uniform float et,t,au,nu,lin;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f3(vec2 p){return n(p)*.55+n(p*2.1+7.)*.29+n(p*4.3+3.)*.16;}
void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(bas,haut,pow(smoothstep(0.,.62,y),.72));
float s=max(dot(r,normalize(sol)),0.);float jr=smoothstep(.0,.5,haut.g);c+=sc*(pow(s,1400.)*.9+pow(s,60.)*mix(.30,.14,jr)+pow(s,7.)*mix(.20,.05,jr));
vec2 p=r.xz/(y+.16);float cl=smoothstep(.46,.86,f3(p*.75+vec2(t*.006,0.)))*nu*smoothstep(.02,.2,y);c=mix(c,mix(bas*1.08+sc*.12,vec3(dot(bas,vec3(.33))),.15),cl*.75);
if(et>.01){vec2 g=vec2(atan(r.x,-r.z),r.y)*78.;vec2 i=floor(g);float k=h(i);vec2 o=fract(g)-.5-(vec2(h(i+3.),h(i+9.))-.5)*.6;float st=step(.945,k)*smoothstep(.13*(.45+h(i+5.)),0.,length(o));c+=st*et*(1.-cl)*(.6+.4*sin(t*1.7+k*90.))*smoothstep(.03,.2,r.y);
 float m=dot(r,lune);c+=vec3(1.,.97,.88)*(smoothstep(.99984,.99989,m)*(.70+.42*f3(r.xy*120.))+pow(max(m,0.),900.)*.22+pow(max(m,0.),40.)*.09)*et;
 if(au>.01){float x=atan(r.x,-r.z);float v=0.;for(int k2=0;k2<2;k2++){float K=float(k2);float w=.112+.05*K+.09*(n(vec2(x*2.2+K*5.+t*.03,t*.05))-.5)+.05*sin(x*3.4+K*2.+t*.07);float e=r.y-w;float ra=.45+.55*n(vec2(x*34.+K*9.+e*3.,t*.3))*(.5+.5*n(vec2(x*110.,t*.5)));float tr=smoothstep(.30,.74,n(vec2(x*2.6+t*.035+K*4.,K*3.+.5)));v+=smoothstep(-.015,.03,e)*exp(-max(e,0.)*(13.-3.*K))*ra*tr*1.5;}
  c+=mix(vec3(.16,.95,.58),vec3(.48,.32,.95),smoothstep(.17,.36,r.y))*v*au*.62;}}
c+=(h(gl_FragCoord.xy)-.5)/200.;if(lin>.5)c=pow(max(c,0.),vec3(2.2));gl_FragColor=vec4(c,1.);}`}));voute.renderOrder=-1;sc.add(voute);

 // ---------- l'heure : du creux de la nuit au plein jour ----------
 const ETAPES=[ // hauteur du soleil, zénith, horizon, lumière, force, ombre du ciel, ombre du sol, force, fenêtres
  [-16,0x050d22,0x1b3558,0x8fb0ea,1.05,0x3a5a92,0x1a2b48,1.0,1],
  [-7,0x142a58,0x6a5f86,0x9aa8e0,.75,0x5a70ac,0x343d63,1.25,1],
  [-1,0x3b5a94,0xf0a07c,0xff9a5c,1.1,0x8492c4,0x6a5a72,1.5,.95],
  [5,0x5b86bf,0xfbc994,0xffb878,2.7,0x9fb4dc,0x8d8290,1.45,.45],
  [14,0x4a8ad0,0xcfe3f3,0xffeed2,3.0,0xb4cdee,0x97a2b2,1.55,.04],
  [40,0x3f86d6,0xcfe6f8,0xfffaf0,3.3,0xb9d2f0,0x9aa6b4,1.6,0]];
 const A=new T.Color(),B=new T.Color();const col=(cible,e,f,t,i)=>cible.copy(A.setHex(ETAPES[e][i],T.LinearSRGBColorSpace)).lerp(B.setHex(ETAPES[f][i],T.LinearSRGBColorSpace),t);
 let et={h:12,saison:"hiver",neige:.55,jour:355},fenF=0;
 function soleilA(h,jour){const dec=-23.44*Math.cos((jour+10)/365*2*Math.PI)*Math.PI/180,la=47*Math.PI/180,ha=(h-11.75)*15*Math.PI/180;const el=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(ha))*180/Math.PI;return{el,ha}}
 function regler(n){
  Object.assign(et,n);const jourS={hiver:355,ete:190,automne:275}[et.saison],{el,ha}=soleilA(et.h,jourS);let e=0;while(e<ETAPES.length-2&&el>ETAPES[e+1][0])e++;const f=e+1,t=Math.min(1,Math.max(0,(el-ETAPES[e][0])/(ETAPES[f][0]-ETAPES[e][0])));
  const S=v=>v.convertSRGBToLinear(),V=i=>mel(ETAPES[e][i],ETAPES[f][i],t);
  col(uC.haut.value,e,f,t,1);col(uC.bas.value,e,f,t,2);const tp=et.saison==='hiver'?lis(.62,.95,et.neige):0,gr=mel(.80,.17,lis(1,-9,el));{const G=new T.Color().setRGB(gr*.93,gr*.98,gr*1.06);uC.haut.value.lerp(G.clone().multiplyScalar(.86),tp);uC.bas.value.lerp(G,tp)}uE.haut.value.copy(uC.haut.value);uE.bas.value.copy(uC.bas.value);uE.fog.value.copy(uC.bas.value);
  sc.fog.color.copy(uC.bas.value);S(sc.fog.color);sc.fog.density=uE.dens.value=et.saison==="hiver"?mel(.0021,.0062,lis(.55,1,et.neige)):.0024;
  col(soleil.color,e,f,t,3);S(soleil.color);soleil.intensity=V(4)*(1-.72*tp);soleil.color.lerp(C(0xffffff),tp*.7);col(ciel.color,e,f,t,5);S(ciel.color);col(ciel.groundColor,e,f,t,6);S(ciel.groundColor);ciel.intensity=V(7)*(1+.25*tp);
  const nuit=lis(-3,-9,el);const an=Math.sin(ha*.62),d=new T.Vector3(an*1.25+.12,Math.max(.24,Math.sin(Math.max(el,2)*Math.PI/180)*1.25),-.75);
  if(el<-4.5)d.set(.75,.62,-.5);d.normalize();soleil.position.copy(soleil.target.position).addScaledVector(d,230);
  const vis=new T.Vector3(an*1.0+.1,Math.sin(el*Math.PI/180)*1.0+.055,-1).normalize();uC.sol.value.copy(vis);uE.sol.value.copy(el<-4.5?uC.lune.value:vis);
  col(uC.sc.value,e,f,t,3);uC.sc.value.multiplyScalar(lis(-9,1,el)*(1-tp));uE.sc.value.copy(uC.sc.value);if(el<-4.5)uE.sc.value.setRGB(.5,.56,.62);
  uC.et.value=lis(-5,-12,el)*(1-.55*lis(.6,1,et.neige));uC.au.value=lis(-9,-15,el)*(1-lis(.55,.95,et.neige));uC.nu.value=.35+.65*et.neige;uE.nuit.value=nuit;
  fenF=V(8);uE.au.value=uC.au.value;uE.fen.value=fenF*nuit;mFen.color.copy(C(0x2b3848).lerp(C(0x7f96ab),1-nuit).lerp(C(0xffc873),fenF)).multiplyScalar(1+fenF*.35);uVi.value=fenF;mHalo.opacity=fenF*.62;mFlaque.opacity=fenF*.42;phare.material.opacity=.15+fenF*.85;lueur.material.opacity=fenF*.55;
  uF.co.value.setRGB(1,1,1).lerp(C(0x9fb6dc),nuit*.6);mFum.forEach(m=>m.color.copy(soleil.color).lerp(C(0xffffff),.6).multiplyScalar(mel(1,.42,nuit)));poudre.material.color.setScalar(mel(1,.5,nuit));
  if(n.saison||!regler.pret){habiller();regler.pret=1}
  rn.shadowMap.needsUpdate=true;aRefaire=true;
 }
 function habiller(){
  const s=SAISONS[et.saison],hv=et.saison==="hiver",c=geo.attributes.color,n=geo.attributes.normal,q=new T.Color();
  for(let i=0;i<c.count;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];q.copy(s.sol[0]).lerp(s.sol[1],fbm(x*.05,z*.05,3));const f=foret(x,z),loin2=lis(90,230,Math.hypot(x-4,z-66));q.lerp(s.bois,f*(hv?.30+.45*loin2:.55+.3*loin2)*(.65+.7*bruit(x*.09,z*.09)));if(et.saison==="automne"&&f>.2)q.lerp(C([0xc7602c,0xd39a35,0x8f4a2a,0x40603a][Math.floor(bruit(x*.06+9,z*.06)*4)%4]),.5*f);q.lerp(s.roc,lis(.86,.62,n.getY(i))*(hv?.62:.42)*(.6+.6*bruit(x*.4,z*.4+y)));const gv=gravier(x,z);if(gv>0)q.lerp(C(0xb79d8a).lerp(C(0x8c8079),bruit(x*.5,z*.5)),gv*(hv?.16:1));c.setXYZ(i,q.r,q.g,q.b)}
  c.needsUpdate=true;mRoute.color.copy(s.route);uS.hv.value=hv?1:0;uS.cb.value.copy(C(hv?0x35525a:et.saison==='ete'?0x3a6b34:0x8a5a2c));neigeToits.visible=hv;uB.hv.value=hv?1:0;uE.glace.value=hv?1:0;deneig.visible=hv;souffle.visible=hv;auto.visible=quad.visible=!hv;peche.visible=truites.visible=!hv;herbes.visible=!hv;mHerbe.color.setHex(et.saison==='ete'?0x7c9149:0xcfae62);
  feuillus.forEach((a,i)=>fe.setColorAt(i,hv?q.setHex(0xffffff):q.setHex(s.feuille[i*7%s.feuille.length]).multiplyScalar(et.saison==='ete'?1.42:1.55)));fe.instanceColor.needsUpdate=true;buissons.visible=!hv;if(s.feuille)LB.forEach((a,i)=>buissons.setColorAt(i,q.setHex(s.feuille[i*5%s.feuille.length]).multiplyScalar(et.saison==='ete'?1.18:1.3)));buissons.instanceColor.needsUpdate=true;
  flocons.visible=hv;mFum.forEach(m=>m.visible=et.saison!=="ete");
 }

 // ---------- la caméra ----------
 let compte=0,aRefaire=true;const but=new T.Vector3(),pos=new T.Vector3();let mx=0,my=0,sx=0,sy=0,entree=0,entVoulu=0,ratio=Math.min(devicePixelRatio||1,1.5);
 function taille(){const l=toile.clientWidth||innerWidth,h=toile.clientHeight||innerHeight;rn.setPixelRatio(ratio);rn.setSize(l,h,false);cam.aspect=l/h;const tel=TEL();cam.fov=tel?52:36;if(tel)cam.setViewOffset(l,h,0,h*.215,l,h);else cam.setViewOffset(l,h,-l*(o.decale||.13),0,l,h);cam.updateProjectionMatrix();uF.px.value=h*ratio;uE.ecran.value.set(rn.domElement.width,rn.domElement.height);aRefaire=true}
 function placer(t){sx+=(mx-sx)*.04;sy+=(my-sy)*.04;entree+=(entVoulu-entree)*.035;const v=entree,tel=TEL();
  pos.set(mel(tel?3:-1,8,v)+Math.sin(t*.06)*1.3+sx*3,mel(tel?24:22,11,v)+Math.sin(t*.09)*.35-sy*1.6,mel(tel?70:66,14,v));but.set(mel(tel?8:24,38,v)+sx*1.5,mel(5,6,v),mel(-55,-90,v));cam.position.copy(pos);cam.lookAt(but)}
 function image(t){
  uE.t.value=uC.t.value=t;uF.t.value=t;uF.q.value=et.neige;uF.vent.value=.4+et.neige*3.2;placer(t);voute.position.copy(cam.position);
  for(const[s,p,k]of fum){const u=(t*.075+k)%1;s.position.set(p.x+u*u*5+Math.sin(u*7+k*9)*.35,p.y+u*8.5,p.z-u*1.5);s.scale.setScalar(.9+u*4.6);s.material.opacity=.42*Math.sin(Math.min(1,u*5)*1.57)*(1-u)*(1-u*.4)}
  {const L=trajet.length-2,u=(t*.62+4)%(L*2),i=u<L?u:L*2-u,k=Math.min(L-1,i|0),a=trajet[k],b=trajet[k+1],w=i-k,x=mel(a[0],b[0],w),z=mel(a[1],b[1],w),sg=u<L?1:-1;deneig.position.set(x,H(x,z)+.15,z);const vise=Math.atan2((b[0]-a[0])*sg,(b[1]-a[1])*sg);let dv=vise-capG;dv=Math.atan2(Math.sin(dv),Math.cos(dv));capG+=Math.abs(dv)>2?dv:dv*.12;deneig.rotation.y=capG}const f=Math.pow(Math.max(0,Math.sin(t*6)),4);gyro.scale.setScalar(1.5+f*5);gyro.material.opacity=.3+.7*f;poudre.scale.set(5+Math.sin(t*9)*.6,2.6+Math.sin(t*13)*.4,1);if(auto.visible){surRoute(auto,t*1.0+30,1.05);surRoute(quad,t*1.0+4,1.05);quad.position.y+=Math.abs(Math.sin(t*7))*.03;quad.rotation.x=Math.sin(t*5.3)*.012}vivre(t);
  const om=rn.shadowMap.needsUpdate;if(om){aP.visible=true;nus.visible=et.saison==='hiver';feuilles.visible=!nus.visible}if(aRefaire||++compte>=10)miroir();rn.render(sc,cam);if(om)for(const m of ombres)m.visible=false}
 // la rivière reflète la vraie scène ; on refait l'image aux 10 passages, ça ménage les petits ordis
 const mA=new T.Matrix4(),mF=new T.Matrix4().makeScale(-1,1,1),mR=new T.Matrix4().makeScale(1,-1,1);
 function miroir(){compte=0;aRefaire=false;cam.updateMatrixWorld();mA.copy(cam.matrixWorld).invert();mA.premultiply(mF).multiply(mR);camM.matrix.copy(mA).invert();camM.matrixWorldNeedsUpdate=true;camM.projectionMatrix.copy(cam.projectionMatrix);camM.projectionMatrix.elements[8]*=-1;camM.projectionMatrixInverse.copy(camM.projectionMatrix).invert();
  const vf=flocons.visible;flocons.visible=false;eau.visible=false;uC.lin.value=1;voute.position.set(cam.position.x,-cam.position.y,cam.position.z);rn.clippingPlanes=planEau;rn.setRenderTarget(mir);rn.clear();rn.render(sc,camM);rn.setRenderTarget(null);rn.clippingPlanes=sansPlan;voute.position.copy(cam.position);uC.lin.value=0;eau.visible=true;flocons.visible=vf}
 const arret=new AbortController(),sg={signal:arret.signal};addEventListener("resize",()=>{taille();if(o.fige&&o.fige())image(dern)},sg);taille();
 addEventListener("pointermove",e=>{if(e.pointerType==="mouse"){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},sg);
 let dern=20;
 return{regler,image:t=>{dern=t;image(t)},etat:et,entrer:v=>{entVoulu=v?1:0},caler:()=>{entree=entVoulu},ratio:v=>{if(v)ratio=v,taille();return ratio},infos:()=>rn.info.render,
  // rendre la mémoire de la carte graphique dès qu'on est entré dans le site
  detruire(){arret.abort();sc.traverse(m=>{if(m.geometry)m.geometry.dispose();const l=m.material;if(l){if(l.map)l.map.dispose();l.dispose()}});soleil.shadow.dispose&&soleil.shadow.dispose();mir.dispose();tex.dispose();rn.dispose();rn.forceContextLoss()}};
};
