/* La vraie physique des machines de bois : 4x4, côte à côte, 4 roues, 3 roues pis motoneiges.
   Un vrai corps en trois dimensions : il monte, il descend, il saute, il penche, il peut verser. Une suspension par roue, un moteur qui pousse sur les roues (pas sur le char),
   des différentiels, pis des pneus qui s’enfoncent pis qui creusent selon le sol.
   Écrit ici au complet, d’après des travaux publics : Bekker (l’enfoncement selon la pression), Wong et Reece (la résistance du sol tassé), Janosi et Hanamoto
   (la traction monte avec le glissement : 1 - exp(-glissement / K)). Aucune librairie : ça roule sur un vieux portable pis sur un téléphone.
   Repère du char : X = à gauche, Y = en haut, Z = en avant. Une unité de vitesse = 6,2 km/h au cadran. */
import {ttDe} from './banque.js?v=2701021332';
export const G0=7.9;/* la gravité du jeu : la même échelle que la prise des pneus en balade */
const bo=(v,a,b)=>v<a?a:v>b?b:v,PI=Math.PI,H=Math.hypot;
/* ce qui change d’une sorte de machine à l’autre.
   deb : débattement ; aff : ce que la suspension est écrasée au repos ; f : sa vivacité (tours par seconde) ; am : l’amortisseur (compression, détente) ; barre : la barre stabilisatrice ;
   hcg : hauteur du centre de gravité (part de la hauteur) ; pil : ce que le corps du chauffeur peut déplacer ; axe : essieu d’en arrière barré ; bal : pneu ballon */
const SORTES={
 vtt:{deb:.22,aff:.075,f:1.75,am:[.42,.62],barre:.25,hcg:.60,pil:[.15,.20],ar:1,bra:.60},
 quad:{deb:.22,aff:.075,f:1.70,am:[.42,.62],barre:.30,hcg:.58,pil:[.14,.18],ar:1,bra:.60},
 vttsport:{deb:.30,aff:.10,f:1.55,am:[.36,.58],barre:.20,hcg:.55,pil:[.20,.28],ar:1,bra:.62},
 vttcourse:{deb:.32,aff:.10,f:1.60,am:[.40,.62],barre:.25,hcg:.54,pil:[.20,.28],ar:1,bra:.62},
 /* anti : le chauffeur d’un 3 roues sort le cul du banc dans le virage, il empêche la roue d’en dedans de lever (le wheelie, lui, change pas) ; ar : l’essieu d’en arrière est barré juste à moitié, sinon ça refuse de virer */vtt3sport:{deb:.24,aff:.085,f:1.70,am:[.32,.50],barre:0,hcg:.60,pil:[.24,.26],ar:.45,anti:.56,bra:.66},
 vtt3travail:{deb:.15,aff:.06,f:1.95,am:[.26,.40],barre:0,hcg:.60,pil:[.22,.22],ar:.45,anti:.58,bra:.64},
 neige:{deb:.28,aff:.09,f:1.55,am:[.42,.62],barre:.35,hcg:.50,pil:[.22,.24],ar:1,bra:.60},
 cote:{deb:.34,aff:.11,f:1.45,am:[.40,.62],barre:.45,hcg:.47,pil:[.02,.02],bra:.62},
 truck:{deb:.32,aff:.12,f:1.35,am:[.36,.55],barre:.30,hcg:.46,pil:[0,0],bra:.60}};
export const sorteDe=c=>SORTES[c]?c:/^moto(neige|sport|travail|ancienne)/.test(c)?'neige':/^cote/.test(c)?'cote':'truck';
/* les trois vieux 4x4 de la banque (Coureur des bois 78, Grand-père levé, Vieux de l’armée) aussi */export const machine3Peut=c=>/^(vtt|quad|cote_|trail_|toutterrain|vus|camion|gratte)/.test(c)||/^moto(neige|sport|travail|ancienne)$/.test(c)||!!ttDe(c);

export function machine3(k){/* k.haut(x,z) : le sol dur ; k.sol(x,z,s) : remplit s {mu,K,mou,cr,eau,glace,neige,rab} */
 /* ---- l’état ---- */
 let S=null,cle='',W=[],PTS=[],nW=0;
 const p=[0,0,0],v=[0,0,0],w=[0,0,0],q=[0,0,0,1],R=new Float64Array(9),I=[.4,.4,.2],cg=[0,.6,0],F=[0,0,0],T=[0,0,0],lean=[0,0],acc=[0,0,0];
 let L=1.4,B=.8,Hm=1,tour=0,enAir=0,tAir=0,vire=0,tVire=0,fx=0,fy=0,contacts=0,choc=0,chocMax=0,patine=0,creux=0,eau=0,ancre=null,delta=0,M=300,pente=0,dev=0,hold=0,atter=0,typeSol='';
 const matrice=()=>{const[x,y,z,s]=q;R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*s);R[2]=2*(x*z+y*s);R[3]=2*(x*y+z*s);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*s);R[6]=2*(x*z-y*s);R[7]=2*(y*z+x*s);R[8]=1-2*(x*x+y*y)};
 const norme=()=>{const n=1/(H(q[0],q[1],q[2],q[3])||1);q[0]*=n;q[1]*=n;q[2]*=n;q[3]*=n};
 /* ---- monter la machine : m = {roues:[{x,y,z,r,l,av}], l (demi-largeur), L (demi-longueur), H (hauteur)}, kg avec le chauffeur ---- */
 function monter(c,m,kg){cle=c;const st=sorteDe(c);S=SORTES[st];M=kg;Hm=m.H;W=[];
  if(st==='neige'){/* deux skis en avant, la chenille en trois appuis */const zs=m.L*.62,xs=m.l*.80;for(const s of[1,-1])W.push({x:s*xs,z:zs,r:.16,l:.17,av:true,ski:true,gr:-1});for(const z of[m.L*.05,-m.L*.32,-m.L*.68])W.push({x:0,z,r:.20,l:.40,av:false,chenille:true,gr:0});cg[1]=S.hcg*m.H*.92;cg[2]=-m.L*.04}
  else{for(const r of m.roues)W.push({x:r.x,z:r.z,r:r.r,l:r.l,av:r.av,gr:-1});cg[1]=S.hcg*m.H;cg[2]=0}
  nW=W.length;const av=W.filter(o=>o.av),ar=W.filter(o=>!o.av),za=av.reduce((s,o)=>s+o.z,0)/av.length,zr=ar.reduce((s,o)=>s+o.z,0)/ar.length;L=za-zr;B=Math.max(...W.map(o=>Math.abs(o.x)))*2;cg[0]=0;
  if(st!=='neige')cg[2]=zr+L*(m.wf??.49);
  const fa=(cg[2]-zr)/L,om=2*PI*S.f;
  for(const o of W){/* ce qu’un bris change (bris.js) : R = son vrai rayon, fm = sa prise, fc = ce qu’elle retient de plus, to = de combien elle est croche, mo = elle tire pus ; co = le plus gros coup reçu depuis l’image d’avant, fa = la plus grosse poussée */o.R=o.r;o.fm=1;o.fc=0;o.to=0;o.mo=false;o.co=o.fa=0;/* bo : à quel point ses crampons sont pleins de bouette */o.bo=0;o.part=o.av?fa/av.length:(1-fa)/ar.length;o.N0=o.part*G0;/* la raideur vient de la vivacité ; l’écrasement au repos suit */o.k=o.part*om*om;o.aff=o.N0/o.k;o.deb=S.deb;o.d1=2*S.am[0]*om*o.part;o.d2=2*S.am[1]*om*o.part;o.c=o.aff;o.c0=o.aff;o.N=o.N0;o.u=0;o.ang=0;o.e=0;o.cr=0;o.gli=0;o.sol={mu:.6,K:.12,mou:0,cr:.03,eau:0,neige:0,glace:0};o.ta=0;o.hx=o.hz=0;/* la pression au sol, comparée au 4 roues de travail */o.pr=o.part*M/((o.chenille?.46:o.ski?.60:o.r)*o.l)/(410*.25/(.295*.27))}
  const hh=m.H,l=m.L*2,b=m.l*2;I[0]=(hh*hh+l*l)/12*1.05;I[1]=(b*b+l*l)/12*1.10;I[2]=(b*b+hh*hh)/12*1.15;
  /* les coins de la carrosserie : le ventre, les pare-chocs, le guidon ou le toit */const by=st==='neige'?.16:Math.min(...W.map(o=>o.r))*.86,hy=m.H*.93,hl=S.pil[0]>.05?m.l*.62:m.l*.80;
  PTS=[[0,by,za*.72],[0,by,zr*.72],[b*.20,by,0],[-b*.20,by,0],[0,by*1.35,m.L*.96],[0,by*1.35,-m.L*.96],[hl,hy*.92,m.L*.18],[-hl,hy*.92,m.L*.18],[0,hy,-m.L*.15],[hl,hy*.62,-m.L*.70],[-hl,hy*.62,-m.L*.70],[hl*1.05,hy*.55,m.L*.70],[-hl*1.05,hy*.55,m.L*.70]].map(a=>({l:a,n:0}));
  B0={M,cg:[...cg],I:[...I],W:W.map(o=>({part:o.part,k:o.k,d1:o.d1,d2:o.d2,pr:o.pr}))};leger=1;return this_}
 /* du stock attaché dessus : le truck est plus pesant, son centre monte pis recule. La suspension reste la même, ça fait qu’elle s’écrase pour vrai ; les pneus calent plus ; pis dans le croche, ça verse plus vite.
    kg, y : la hauteur du stock, z : où il est sur la longueur. kg = 0 : déchargé */
 let B0=null,leger=1,sec=0,secM=0;function lester(kg=0,y=1.6,z=0){if(!B0||S===SORTES.neige)return;const M1=B0.M+kg,f=B0.M/M1,c1=(B0.cg[1]*B0.M+y*kg)/M1,c2=(B0.cg[2]*B0.M+z*kg)/M1,dy=c1-cg[1],dz=c2-cg[2];matrice();for(let i=0;i<3;i++)p[i]+=R[i*3+1]*dy+R[i*3+2]*dz;cg[1]=c1;cg[2]=c2;M=M1;leger=f;
  const av=W.filter(o=>o.av),ar=W.filter(o=>!o.av),zr=ar.reduce((s,o)=>s+o.z,0)/ar.length,fa=bo((c2-zr)/L,.22,.80),q=(a,b)=>a*a+b*b;W.forEach((o,i)=>{const b=B0.W[i];o.part=o.av?fa/av.length:(1-fa)/ar.length;o.N0=o.part*G0;o.k=b.k*f;o.d1=b.d1*f;o.d2=b.d2*f;o.pr=b.pr*(o.part/b.part)*(M1/B0.M)});
  I[0]=f*(B0.I[0]+q(c1-B0.cg[1],c2-B0.cg[2]))+(1-f)*(q(y-c1,z-c2)+.10);I[1]=f*(B0.I[1]+q(c2-B0.cg[2],0))+(1-f)*(q(z-c2,0)+.14);I[2]=f*(B0.I[2]+q(c1-B0.cg[1],0))+(1-f)*(q(y-c1,0)+.10)}
 /* déposer la machine sur le sol, à l’arrêt ou lancée */
 function poser(x,z,cap,v0=0){const s=Math.sin(cap),c=Math.cos(cap),h=(a,b)=>k.haut(x+a*c+b*s,z-a*s+b*c),za=L*.5,xa=B*.5,av=(h(xa,za)+h(-xa,za))/2,ar=(h(xa,-za)+h(-xa,-za))/2,ga=(h(xa,za)+h(xa,-za))/2,dr=(h(-xa,za)+h(-xa,-za))/2,t=-Math.atan2(av-ar,L),r=Math.atan2(ga-dr,B);
  /* cap, puis tangage, puis roulis */const e=(ax,a)=>{const s=Math.sin(a/2);return[ax===0?s:0,ax===1?s:0,ax===2?s:0,Math.cos(a/2)]},m=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],Q=m(m(e(1,cap),e(0,t)),e(2,r));q[0]=Q[0];q[1]=Q[1];q[2]=Q[2];q[3]=Q[3];norme();matrice();
  const y=(av+ar)/2+.01;p[0]=x+R[1]*cg[1]+R[2]*cg[2];p[1]=y+R[4]*cg[1]+R[5]*cg[2];p[2]=z+R[7]*cg[1]+R[8]*cg[2];v[0]=R[2]*v0;v[1]=R[5]*v0;v[2]=R[8]*v0;w[0]=w[1]=w[2]=0;for(const o of W){o.u=o.av&&o.ski?0:v0;o.c=o.c0=o.aff;o.e=o.cr=0;o.N=o.N0}lean[0]=lean[1]=0;ancre=null;tVire=0;tAir=0;enAir=0;tour=v0;delta=0;return this_}
 /* pendue au bout d’un crochet : la pose est imposée (y : la vraie hauteur du dessous), les roues pendent dans le vide */
 function tenir(x,y,z,cap,t,r,dt){const e=(ax,a)=>{const s=Math.sin(a/2);return[ax===0?s:0,ax===1?s:0,ax===2?s:0,Math.cos(a/2)]},m=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],Q=m(m(e(1,cap),e(0,t)),e(2,r));q[0]=Q[0];q[1]=Q[1];q[2]=Q[2];q[3]=Q[3];norme();matrice();p[0]=x+R[1]*cg[1]+R[2]*cg[2];p[1]=y+R[4]*cg[1]+R[5]*cg[2];p[2]=z+R[7]*cg[1]+R[8]*cg[2];v[0]=v[1]=v[2]=w[0]=w[1]=w[2]=0;for(const o of W){o.u*=Math.exp(-dt*1.5);o.e=o.cr=0;o.air=1;o.N=0;o.c+=-o.c*Math.min(1,dt*4)}lean[0]=lean[1]=0;ancre=null;tVire=tAir=enAir=tour=delta=contacts=patine=0;return this_}
 /* ---- un p’tit pas ---- */
 const V3=[0,0,0];
 function pas(h,c){F[0]=F[2]=0;F[1]=-G0;T[0]=T[1]=T[2]=0;matrice();
  const Ux=R[1],Uy=R[4],Uz=R[7],Fx0=R[2],Fy0=R[5],Fz0=R[8],Lx=R[0],Ly=R[3],Lz=R[6];let n=0,sx_=0,sy_=0,pat=0,cre=0,ea=0;
  /* le corps du chauffeur se penche : le poids bouge pour vrai */const ex=Lx*lean[0]+Fx0*lean[1],ey=Ly*lean[0]+Fy0*lean[1],ez=Lz*lean[0]+Fz0*lean[1];
  /* la barre stabilisatrice relie les deux roues d’un essieu */if(S.barre>0)for(let i=0;i<nW;i++){const a=W[i];a.ba=0;for(let j=0;j<nW;j++){const b=W[j];if(j!==i&&b.av===a.av&&b.x*a.x<0)a.ba=S.barre*a.k*(a.c0-b.c0)}}
  for(let i=0;i<nW;i++){const o=W[i],so=o.sol,la=o.x-cg[0],lb=o.R-o.aff-cg[1],lc=o.z-cg[2];
   /* le moyeu, la suspension toute détendue */const rx=Lx*la+Ux*lb+Fx0*lc,ry=Ly*la+Uy*lb+Fy0*lc,rz=Lz*la+Uz*lb+Fz0*lc,X=p[0]+rx,Y=p[1]+ry,Z=p[2]+rz;
   const de=(o.av?delta:0)+o.to,cd=Math.cos(de),sd=Math.sin(de);let hx=Fx0*cd+Lx*sd,hy=Fy0*cd+Ly*sd,hz=Fz0*cd+Lz*sd;const hl=H(hx,hz)||1,ax=hx/hl,az=hz/hl;
   /* le sol sous la roue : le milieu, en avant, en arrière, pis de chaque bord. Une grosse roue passe par-dessus les p’tits trous */const d=o.r*(o.chenille?1.2:.62),g0=k.haut(X,Z),gf=k.haut(X+ax*d,Z+az*d),gb=k.haut(X-ax*d,Z-az*d),gl=k.haut(X+az*.24,Z-ax*.24),gr=k.haut(X-az*.24,Z+ax*.24),fl=o.chenille||o.ski?o.r*.5:o.r*.2154;
   /* l’ornière : la roue tombe dans ce qui a déjà été creusé, pis les bords la ramènent dans le milieu */const or=so.orn||0,top=Math.max(g0,gf-fl,gb-fl,(gl+gr)*.5)-or,pl=bo((gf-gb)/(2*d),-2.2,2.2),/* les bords guident, mais jamais plus fort que ce que le pneu peut pousser : en tournant pour vrai, tu sors */gu=or>0?bo(((so.orn_d||0)-(so.orn_g||0))*1.29,-.62*so.mu,.62*so.mu):0,pt=bo((gl-gr)/.48+gu,-2.2,2.2);let nx=-pl*ax-pt*az,ny=1,nz=-pl*az+pt*ax;{const l=1/H(nx,1,nz);nx*=l;ny*=l;nz*=l}
   /* sur un madrier : ça cale pas */if(so.plat)o.e=o.cr=0;const un=Ux*nx+Uy*ny+Uz*nz;let c_=Uy>.2?(top-o.e+o.r-Y)/Uy:0;if(un<.25)c_=0;
   o.x_=X;o.z_=Z;o.air=c_<=0;
   if(o.air){o.c0=0;o.N=0;o.gli*=.9;/* en l’air, la roue tourne au vent */continue}
   if(c_>o.deb+.28)c_=o.deb+.28;
   /* la vitesse du moyeu contre le sol */const vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*nx+vy*ny+vz*nz,cv=-vn/Math.max(.4,un);
   if(cv>o.co&&c_>o.aff*1.15)o.co=cv;let s=o.k*c_+(cv>0?o.d1:o.d2)*cv+(o.ba||0);if(c_>o.deb){/* au fond : le caoutchouc, pis le pneu */s+=o.k*9*(c_-o.deb)+(cv>0?o.d1*2.2*cv:0);if(cv>1.2)choc=Math.max(choc,cv)}if(s<0)s=0;const mx=o.N0*14;if(s>mx)s=mx;o.c0=c_;o.N=s;if(s<=0)continue;n++;
   /* où ça touche, compté du centre de gravité (avec le corps penché) */const kx=rx+Ux*c_-nx*o.r-ex,ky=ry+Uy*c_-ny*o.r-ey,kz=rz+Uz*c_-nz*o.r-ez;
   /* les deux directions du pneu, collées au sol */const hn=hx*nx+hy*ny+hz*nz;let fxx=hx-nx*hn,fxy=hy-ny*hn,fxz=hz-nz*hn;{const l=1/(H(fxx,fxy,fxz)||1);fxx*=l;fxy*=l;fxz*=l}const lx=ny*fxz-nz*fxy,ly=nz*fxx-nx*fxz,lz=nx*fxy-ny*fxx;
   const wx=v[0]+w[1]*kz-w[2]*ky,wy=v[1]+w[2]*kx-w[0]*kz,wz=v[2]+w[0]*ky-w[1]*kx,va=wx*fxx+wy*fxy+wz*fxz,vl=wx*lx+wy*ly+wz*lz;o.va=va;
   let mu=so.mu*c.mu*o.fm*(1-o.bo*(so.nettoie?.09:.14))*(c.gon?(so.mou>0?(so.nettoie?1.01:1.10+.21*Math.min(1,so.mou/.06)):.92):1)*Math.pow(bo(s/o.N0,.25,4),-.10),K=so.K,mua=mu,mul=mu,u=o.u;
   if(o.ski){/* un ski glisse en long, mord en travers */const ne=so.neige||so.glace;u=va;mua=0;mul=ne?(so.glace?.42:1.05)*c.mu:.78;K=.09}
   else if(o.chenille){/* les crampons de la chenille */if(so.neige){mua=(so.glace?.42:.80)*c.mu;mul=(so.glace?.20:.36)*c.mu;K=so.mou>.12?.24:.13}else{mua=.62;mul=.40;K=.10}}
   const D=Math.max(Math.abs(u),Math.abs(va),1),gx=o.ski?0:(u-va)/D,gy=-vl/D,g=H(gx,gy)+1e-9,ex_=Math.exp(-g/K),fo=(1-ex_)*(1-(so.chute??.10)*bo((g-.30)/.9,0,1))*s,fo2=(g>.5&&so.nettoie?1+so.nettoie*bo((Math.abs(u)-3)/9,0,1):1);
   let Fa=mua*fo*fo2*gx/g,Fl=mul*fo*gy/g;/* pas plus que ce qu’il faut pour arrêter la glisse */{const m=Math.abs(vl)*o.part*.75/h;if(Math.abs(Fl)>m)Fl=Math.sign(Fl)*m}
   if(o.tq&&Math.abs(Fa)>o.fa)o.fa=Math.abs(Fa);
   /* rouler dans le mou, ça coûte : la roue pousse un bourrelet devant elle */const ee=o.e/o.r;let cr=o.fc+(c.gon?(so.mou>0?.008:.022)+.00022*va*va:0)+so.cr*(o.chenille?1.5:1)+(o.ski?(so.neige||so.glace?.035:.34):0)+.95*Math.pow(ee,1.7)*(o.chenille?.30:o.ski?.25:1);let Fr=cr*s+(so.eau?so.eau*(.35*Math.abs(va)+.11*va*va)*o.part*1.4:0);{const m=Math.abs(va)*o.part*.7/h;if(Fr>m)Fr=m}Fr*=-Math.sign(va);
   /* la roue : le moteur la tire, le frein la retient, le sol la retient aussi. Calculé d’un coup pour que ça vibre jamais */if(!o.ski){const mi=c.mi*(o.chenille?.9:1),dF=mua*s*ex_/(K*D)+.02;let u2=u+h*((o.tq||0)-Fa)/(mi+h*dF);const fb=o.fr||0;if(fb>0){const db=h*fb/(mi+h*dF);u2=Math.abs(u2)<=db?0:u2-Math.sign(u2)*db;/* roue barrée : la force vient de la glisse */}o.u=bo(u2,-70,70)}
   o.gli=o.ski?Math.abs(vl):H((o.u-va),vl);pat=Math.max(pat,o.ski?0:Math.abs(o.u-va)*(o.tq?1:.6));cre=Math.max(cre,o.e);if(so.eau)ea+=so.eau/nW;
   const A=Fa+Fr,fX=nx*s+fxx*A+lx*Fl,fY=ny*s+fxy*A+ly*Fl,fZ=nz*s+fxz*A+lz*Fl;F[0]+=fX;F[1]+=fY;F[2]+=fZ;T[0]+=ky*fZ-kz*fY;T[1]+=kz*fX-kx*fZ;T[2]+=kx*fY-ky*fX;if(S.anti){const q=S.anti*ky*Fl;T[0]-=q*lz;T[2]+=q*lx}sx_+=Fa;sy_+=Fl;
   /* le sol cède : la pression l’enfonce, la roue qui patine creuse, la vitesse fait flotter */{const pr=o.pr*(s/o.N0)*c.press,vit=Math.abs(va),bu=so.mou*.46*bo(Math.pow(Math.max(.05,pr),.62),0,1.75)/(1+vit*vit/(so.neige?55:120))*(1-.62*(c.tas||0))*(or>0?1-.70*Math.min(1,or/.16):1);/* tas : à force de brasser, le fond se tape */if(!o.ski)o.cr+=h*(1-.75*(c.tas||0))*bo(Math.abs(o.u-va)-1,0,9)*so.mou*.026*(so.creuse??1)*bo(pr,.3,1.6);o.cr*=Math.exp(-h*vit*1.7);const cap=Math.min(o.r*(o.chenille?1.2:.96),so.mou*1.25*(1-.55*(c.tas||0))),but=Math.min(cap,bu+o.cr);o.e+=(but-o.e)*Math.min(1,h*(but>o.e?7:4+vit*2))}}
  contacts=n;
  /* la carrosserie qui touche : le ventre sur une roche, le guidon dans le banc de neige, le toit quand ça verse */for(const a of PTS){const[a0,a1,a2]=a.l,la=a0-cg[0],lb=a1-cg[1],lc=a2-cg[2],kx=Lx*la+Ux*lb+Fx0*lc,ky=Ly*la+Uy*lb+Fy0*lc,kz=Lz*la+Uz*lb+Fz0*lc,X=p[0]+kx,Z=p[2]+kz,y=p[1]+ky,g=k.haut(X,Z)-y;a.n=0;if(g<=0)continue;const e=.22,nx0=(k.haut(X-e,Z)-k.haut(X+e,Z))/(2*e),nz0=(k.haut(X,Z-e)-k.haut(X,Z+e))/(2*e),l=1/H(nx0,1,nz0),nx=nx0*l,ny=l,nz=nz0*l,wx=v[0]+w[1]*kz-w[2]*ky,wy=v[1]+w[2]*kx-w[0]*kz,wz=v[2]+w[0]*ky-w[1]*kx,vn=wx*nx+wy*ny+wz*nz;let N=Math.min(60,190*Math.min(.35,g*ny)-9*vn);if(N<=0)continue;if(vn<-1.4)chocMax=Math.max(chocMax,-vn);a.n=N;const tx=wx-nx*vn,ty=wy-ny*vn,tz=wz-nz*vn,vt=H(tx,ty,tz),mu=(W[0].sol.neige?.22:.48),f=vt>1e-4?Math.min(mu*N,vt*.12/h)/vt:0,fX=nx*N-tx*f,fY=ny*N-ty*f,fZ=nz*N-tz*f;F[0]+=fX;F[1]+=fY;F[2]+=fZ;T[0]+=ky*fZ-kz*fY;T[1]+=kz*fX-kx*fZ;T[2]+=kx*fY-ky*fX}
  /* l’air */{const V=H(v[0],v[1],v[2]),d=c.D*V;F[0]-=d*v[0];F[1]-=d*v[1]*.6;F[2]-=d*v[2]}
  /* ce qui tire de l’extérieur : le câble du winch, une remorque */for(const tr_ of[c.tire,c.tire2])if(tr_){const[tx,ty,tz,lz2]=tr_,kx=Fx0*(lz2-cg[2])-Ux*(cg[1]-.45),ky=Fy0*(lz2-cg[2])-Uy*(cg[1]-.45),kz=Fz0*(lz2-cg[2])-Uz*(cg[1]-.45);F[0]+=tx;F[1]+=ty;F[2]+=tz;T[0]+=ky*tz-kz*ty;T[1]+=kz*tx-kx*tz;T[2]+=kx*ty-ky*tx}
  if(c.T){T[0]+=c.T[0];T[1]+=c.T[1];T[2]+=c.T[2]}
  fx+=(sx_-fx)*Math.min(1,h*9);fy+=(sy_-fy)*Math.min(1,h*9);patine+=(pat-patine)*Math.min(1,h*12);creux+=(cre-creux)*Math.min(1,h*8);eau+=(ea-eau)*Math.min(1,h*8);
  /* ce que la caisse vient de prendre (un quarantième de seconde de mémoire) : pareil à 30 ou à 120 images par seconde. C’est ça qui brise le stock */sec+=(H(F[0],F[1],F[2])-sec)*Math.min(1,h*42);if(sec>secM)secM=sec;
  /* on avance */for(let i=0;i<3;i++){v[i]+=F[i]*h}
  {/* la rotation, dans le repère du char */const a=Lx*T[0]+Ly*T[1]+Lz*T[2],b=Ux*T[0]+Uy*T[1]+Uz*T[2],c2=Fx0*T[0]+Fy0*T[1]+Fz0*T[2];let wa=Lx*w[0]+Ly*w[1]+Lz*w[2],wb=Ux*w[0]+Uy*w[1]+Uz*w[2],wc=Fx0*w[0]+Fy0*w[1]+Fz0*w[2];const g0=(I[2]-I[1])*wb*wc,g1=(I[0]-I[2])*wa*wc,g2=(I[1]-I[0])*wa*wb;wa+=h*(a-g0)/I[0];wb+=h*(b-g1)/I[1];wc+=h*(c2-g2)/I[2];/* l’air pis les frottements */const am=1-h*(n?.35:.55);wa=bo(wa*am,-9,9);wb=bo(wb*am,-9,9);wc=bo(wc*am,-9,9);w[0]=Lx*wa+Ux*wb+Fx0*wc;w[1]=Ly*wa+Uy*wb+Fy0*wc;w[2]=Lz*wa+Uz*wb+Fz0*wc}
  for(let i=0;i<3;i++)p[i]+=v[i]*h;
  {const x=q[0],y=q[1],z=q[2],s=q[3],a=w[0]*h*.5,b=w[1]*h*.5,d=w[2]*h*.5;q[0]+=a*s+b*z-d*y;q[1]+=b*s+d*x-a*z;q[2]+=d*s+a*y-b*x;q[3]-=a*x+b*y+d*z;norme()}}
 /* ---- une image de jeu : c = {gaz 0-1, frein 0-1, recul 0-1, main, dir -1..1, direct, A (poussée max), P (puissance), V (pointe), D (air), fr (freins), mu (gomme), trac 'ar'|'av'|'4', bar, centre, bas, mou, aide 0-1, tire} ---- */
 const TA=[0,0,0],CC={};
 function avancer(dt,c){if(!S||dt<=0)return this_;dt=Math.min(dt,.06);const n=Math.max(1,Math.ceil(dt/.0055)),h=dt/n;matrice();
  /* le sol sous chaque roue, une fois par image */for(const o of W)o.co=o.fa=0;for(const o of W)if(o.x_!==undefined)k.sol(o.x_,o.z_,o.sol,o);else k.sol(p[0],p[2],o.sol,o);typeSol=W[nW-1].sol.t||'';
  const Vf=v[0]*R[2]+v[1]*R[5]+v[2]*R[8],Vl=v[0]*R[0]+v[1]*R[3]+v[2]*R[6],yaw=w[0]*R[1]+w[1]*R[4]+w[2]*R[7],av=Math.abs(Vf),muA=(W[0].sol.mu+W[nW-1].sol.mu)*.5*c.mu;
  /* la direction : aux flèches pis à la manette, on donne ce que les pneus peuvent prendre, plus un peu */{const geo=Math.atan(L*G0*muA*1.25/Math.max(1.2,av*av)),m=c.direct?S.bra*(1-.45*Math.min(1,av/16)):Math.min(S.bra,geo+.045+(c.aide<.7?.05:0)),be=av>2?Math.atan2(Vl,Math.max(2,av)):0,ct=Vf>0?bo(be,-.6,.6)*.75*(c.aide??.5):0,but=bo(c.dir*m+ct,-S.bra,S.bra);delta+=(but-delta)*Math.min(1,dt*(c.direct?26:14))}
  /* le chauffeur bouge son poids : dans le virage, pis en avant quand ça grimpe */{const a=S.pil,lx=bo(fy/G0*.55,-1,1)*a[0],lz=(/* 3 roues : quand tu tournes sur le gaz, le poids s’en va sur la roue d’en avant, sinon elle glisse tout droit */S.anti&&Math.abs(c.dir)>.2&&c.gaz>.5&&!c.cabre?Math.max(.40*Math.min(1,Math.abs(c.dir)*1.4)*c.gaz,bo(fx/G0*.75,-1,1)):bo(fx/G0*.75*(c.cabre?-1.2:1),-1,1))*a[1]*(enAir?0:1),f=Math.min(1,dt*7);lean[0]+=(lx-lean[0])*f;lean[1]+=(lz-lean[1])*f}
  /* le moteur : la vitesse moyenne des roues qui tirent donne les tours */const mot=W.filter(o=>!o.ski&&(o.chenille||c.trac==='4'||c.trac==='ar'&&!o.av||c.trac==='av'&&o.av)),sT=mot.length||1;/* un arbre de roue cassé : cette roue-là tire pus, les autres gardent leur part */for(let i=mot.length-1;i>=0;i--)if(mot[i].mo)mot.splice(i,1);const sN=mot.length||1;let ub=0;for(const o of mot)ub+=o.u/sN;tour=ub;
  let A=0;const bas=c.bas,Vm=bas?c.vb||2.6:c.V;if(c.gaz>0){A=Math.min(c.A*(1+(bas?1.0:.45)*Math.exp(-Math.abs(ub)/2.4)),c.P/Math.max(.7,Math.abs(ub)))*c.gaz*bo((Vm*(.25+.75*c.gaz)-ub)/(.06*Vm+.15),0,1);if(ub<-.2)A+=1.5}
  if(A>0&&(c.aide??.5)>0){/* le pouce du chauffeur : aux flèches, il lâche un peu le gaz quand ça patine pour rien. Dans la bouette pis la neige folle, il laisse virer */const li=(1.6+.16*av)*(1+(1-(c.aide??.5))*1.1)+(W[nW-1].sol.mou>.1?9:0)+(c.fou?7:0),de=ub-Math.max(0,Vf)-li;if(de>0)A*=Math.max(.12,1-de/2.2)}
  if(c.recul>0&&Vf<.8&&!(c.gaz>0)){A=-Math.min(c.A*.75*(1+.5*Math.exp(-Math.abs(ub)/2)),c.P/Math.max(.7,Math.abs(ub)))*c.recul*bo((ub+(c.vr||3.2))/.6,0,1)}
  let fm=0;if(!c.gaz&&!(c.recul>0&&Vf<.8)){/* le moteur retient ; en p’tite vitesse, ça retient en masse */fm=(bas?2.4:.55)+.05*Math.abs(ub)*(bas?3:1)}else if(bas&&ub>Vm)fm=3*bo((ub-Vm)/.6,0,1);
  const fr=c.fr*c.frein;let nr=0;for(const o of W)if(!o.ski)nr++;
  for(const o of W){o.tq=0;o.fr=0;if(o.ski)continue;/* les freins : un peu plus en avant ; aux flèches, ils barrent pas */const pa=o.chenille?1/3:o.av?.58/Math.max(1,W.filter(a=>a.av).length):.42/Math.max(1,W.filter(a=>!a.av).length);let f=fr*pa*1.15;if(c.aide>.3&&f>0)f=Math.min(f,o.sol.mu*c.mu*Math.max(.02,o.N)*.94);if(c.main&&(!o.av||o.chenille))f=9*pa+2;o.fr=f}
  for(const o of mot){o.tq=A/sT;o.fr+=fm/sT}
  /* arrêté : le frein tient tout seul, même dans une côte */const vt=H(v[0],v[2]);hold=!c.gaz&&!(c.recul>0)&&vt<.45&&contacts>=2&&!c.tire?Math.min(1,hold+dt*4):0;
  /* ce qui aide : tenir debout, pas partir en toupie, se placer dans les airs */TA[0]=TA[1]=TA[2]=0;{const a=c.aide??.5;let mx=0,mz=0;if(contacts>=2){const e=.8,dx=(k.haut(p[0]+e,p[2])-k.haut(p[0]-e,p[2]))/(2*e),dz=(k.haut(p[0],p[2]+e)-k.haut(p[0],p[2]-e))/(2*e);mx=-dx;mz=-dz}const l=1/H(mx,1,mz),nx=mx*l,ny=l,nz=mz*l,U=[R[1],R[4],R[7]],Fw=[R[2],R[5],R[8]],Lf=[R[0],R[3],R[6]];
   /* l’écart de travers entre le char pis la côte */const cx=U[1]*nz-U[2]*ny,cy=U[2]*nx-U[0]*nz,cz=U[0]*ny-U[1]*nx,rl=cx*Fw[0]+cy*Fw[1]+cz*Fw[2],wr=w[0]*Fw[0]+w[1]*Fw[1]+w[2]*Fw[2],wp=w[0]*Lf[0]+w[1]*Lf[1]+w[2]*Lf[2];pente=Fw[1];dev=Lf[1];
   if(contacts>=1&&U[1]>.1){const li=.30-.12*a,ex=Math.abs(rl)>li?Math.sign(rl)*(Math.abs(rl)-li):0,t=I[2]*(ex*(26+60*a)*(.25+a)-wr*(.6+2.6*a));TA[0]+=Fw[0]*t;TA[1]+=Fw[1]*t;TA[2]+=Fw[2]*t;
    /* pas plus de virage que demandé ; pis si le derrière passe en avant, le chauffeur le rattrape */if(a>0&&Vf>2){const droit=Math.abs(c.dir)<.05,lm=droit?.02+(1-a)*.10:Math.min(Math.abs(Vf/L*Math.tan(Math.abs(c.dir)*S.bra)),G0*muA/Math.max(2.5,av)*1.15)+.12+(1-a)*.45;let t=0;if(Math.abs(yaw)>lm)t=(Math.sign(yaw)*lm-yaw)*(droit?11:8)*a*(c.main?.25:1);
      const be=Math.atan2(Vl,Vf),bm=.20+.42*(1-a)+(c.main?.55:0);if(Math.abs(be)>bm)t+=(be-Math.sign(be)*bm)*26*(.35+a)-yaw*3.2*a;t*=I[1];TA[0]+=U[0]*t;TA[1]+=U[1]*t;TA[2]+=U[2]*t}}
   else if(contacts===0){/* dans les airs : le gaz lève le nez, le frein le baisse, comme pour vrai ; pis ça se remet à plat tranquillement */const vv=H(v[0],v[1],v[2])||1,vise=bo(v[1]/vv,-.5,.35),t=I[0]*((c.gaz?-1.5*c.gaz:0)+(c.frein?1.9:0)-wp*1.1+(Fw[1]-vise)*3.2*a*(c.gaz||c.frein?.35:1)),t2=I[2]*(-wr*1.4-Lf[1]*5*a);TA[0]+=Lf[0]*t+Fw[0]*t2;TA[1]+=Lf[1]*t+Fw[1]*t2;TA[2]+=Lf[2]*t+Fw[2]*t2}}
  CC.mu=c.mu;CC.D=c.D;CC.mi=(c.mi||.055);CC.press=c.mou?.70:1;CC.gon=c.mou?1:0;CC.tas=c.tas||0;CC.tire=c.tire||null;CC.tire2=c.tire2||null;CC.T=TA;choc=0;chocMax=0;secM=0;
  const y0=v[1];
  for(let i=0;i<n;i++){pas(h,CC);
   /* les différentiels. Essieu barré : les deux roues virent ensemble. Pas barré : chacune son tour, mais la moyenne suit la boîte de transfert */const bAr=S.ar||c.bar||W[nW-1].chenille,bAv=c.bar&&c.trac==='4'&&!S.ar;const g=(f,b)=>{const L_=W.filter(o=>f(o)&&!o.mo);if(L_.length<2)return;if(b){let m=0;for(const o of L_)m+=o.u;m/=L_.length;const f=b===true?1:Math.min(1,b);for(const o of L_)o.u+=(m-o.u)*f}};
   g(ARR,bAr);if(bAv)g(AVA,true);
   if(c.trac==='4'&&!W[nW-1].chenille){let a=0,b=0,na=0,nb=0;for(const o of W)if(o.mo)continue;else if(o.av){a+=o.u;na++}else{b+=o.u;nb++}if(na&&nb){a/=na;b/=nb;const m=(a+b)/2;for(const o of W)if(!o.mo)o.u+=o.av?m-a:m-b}}
   if(hold>.2&&contacts>=2){/* collé où il est, si la côte est pas trop raide pour les pneus */const pe=H(R[2]?0:0,0),f=Math.exp(-h*26*hold);void pe;const g=Math.min(1,muA*1.05/Math.max(.02,Math.sqrt(Math.max(0,1-R[4]*R[4]))/Math.max(.2,R[4])));if(g>=1){v[0]*=f;v[2]*=f;if(Math.abs(v[1])<.6)v[1]*=1-(1-f)*.6;w[1]*=f;for(const o of W)o.u*=f;
    /* arrêté pour de bon : il reste à sa place. Avant, sur le travers d’un trou de bouette, il descendait tout seul de côté, d’un poil à la seconde, pis il sortait de ses traces */if(hold>=1&&H(v[0],v[2])<.09){if(!ancre)ancre=[p[0],p[2],cap()];p[0]=ancre[0];p[2]=ancre[1];v[0]=v[2]=0;{const da=Math.atan2(Math.sin(ancre[2]-cap()),Math.cos(ancre[2]-cap()));if(Math.abs(da)>1e-5&&Math.abs(da)<.2){tourne(da);matrice()}}const vi=w[0]*R[1]+w[1]*R[4]+w[2]*R[7];w[0]-=R[1]*vi;w[1]-=R[4]*vi;w[2]-=R[7]*vi;for(const o of W)o.u=0}else ancre=null}else ancre=null}else ancre=null;
   if(!isFinite(p[1]+v[0]+q[0]+w[0])){return poser(isFinite(p[0])?p[0]:sx0,isFinite(p[2])?p[2]:sz0,scap,0)}}
  matrice();acc[1]=(v[1]-y0)/dt;
  /* la bouette dans les crampons : tranquille, y se remplissent ; quand la roue vire vite, tout revole. Sur le dur, ça s’use en roulant ; dans l’eau, ça se lave */for(const o of W){if(o.ski||o.chenille)continue;const s=o.sol,u=Math.abs(o.u);if(o.air){o.bo=Math.max(0,o.bo-dt*.05*Math.max(0,u-4));continue}if(s.nettoie){const vi=6.5-3.6*bo((s.nettoie-.25)/.45,0,1);o.bo=bo(o.bo+dt*(.13*Math.min(3,u)*bo(1-(u-vi)/2,0,1)-.9*bo((u-vi)/4,0,1)),0,1)}else if(s.eau)o.bo=Math.max(0,o.bo-dt*(.25+.22*Math.min(4,u)));else o.bo=Math.max(0,o.bo-dt*u*(s.mou>.02?.045:.085))}
  /* les roues tournent */for(const o of W){o.ang=(o.ang+(o.air&&!o.tq?o.u*.995:o.u)*dt/o.r)%(PI*2);o.c+=(o.c0-o.c)*Math.min(1,dt*30)}
  if(contacts===0){tAir+=dt;if(tAir>.08)enAir=1}else{if(enAir)atter=tAir;else atter=0;enAir=0;tAir=0}
  /* viré à l’envers ou couché sur le côté */vire=R[4]<.35?1:0;tVire=vire&&H(v[0],v[1],v[2])<1.6?tVire+dt:vire?Math.max(0,tVire-dt):0;
  sx0=p[0];sz0=p[2];scap=cap();return this_}
 /* virer sur place, autour de la verticale */function tourne(d_){const s=Math.sin(d_/2),c=Math.cos(d_/2),[a,b,d,e]=q;q[0]=c*a+s*d;q[1]=c*b+s*e;q[2]=c*d-s*a;q[3]=c*e-s*b;norme()}
 const ARR=o=>!o.av,AVA=o=>o.av;let sx0=0,sz0=0,scap=0;
 /* le cap : tiré du nez, ou du dessous quand le nez pointe au ciel */function cap(){return Math.abs(R[5])<.94?Math.atan2(R[2],R[8]):Math.atan2(-Math.sign(R[5])*R[1],-Math.sign(R[5])*R[7])}
 const this_={monter,lester,get leger(){return leger},poser,avancer,get cle(){return cle},get roues(){return W},get p(){return p},get v(){return v},get w(){return w},get q(){return q},get R(){return R},get L(){return L},
  /* où est le dessous du char (entre les quatre roues), pis comment il penche : lacet, tangage, roulis dans l’ordre du jeu */
  pose(o={}){matrice();const c=cap(),s=Math.sin(c),k_=Math.cos(c);o.x=p[0]-(R[0]*cg[0]+R[1]*cg[1]+R[2]*cg[2]);o.y=p[1]-(R[3]*cg[0]+R[4]*cg[1]+R[5]*cg[2]);o.z=p[2]-(R[6]*cg[0]+R[7]*cg[1]+R[8]*cg[2]);o.cap=c;
   /* la rotation qui reste une fois le cap enlevé */const a=(i,j)=>i===0?k_*R[j]-s*R[6+j]:i===2?s*R[j]+k_*R[6+j]:R[3+j];o.m=[a(0,0),a(0,1),a(0,2),a(1,0),a(1,1),a(1,2),a(2,0),a(2,1),a(2,2)];return o},
  get etat(){return{v:v[0]*R[2]+v[1]*R[5]+v[2]*R[8],lat:v[0]*R[0]+v[1]*R[3]+v[2]*R[6],lacet:w[0]*R[1]+w[1]*R[4]+w[2]*R[7],tour,delta,contacts,enAir,tAir,atter,choc,chocMax,patine,creux,eau,pente,dev,vire,tVire,hold,secousse:secM,sol:typeSol,debout:R[4],lean:[...lean],fx,fy}},
  /* un coup de clutch, un nitro : les roues partent d’un coup */lancer(du,trac){for(const o of W)if(!o.ski&&(o.chenille||trac==='4'||trac==='ar'&&!o.av||trac==='av'&&o.av))o.u+=du},
  /* le monde a arrêté le char (un arbre, un mur) : nouvelle place, nouvelle vitesse */heurter(x,z,dcap,vf,vl,f=.3){ancre=null;const o=this.pose(),dx=x-o.x,dz=z-o.z;p[0]+=dx;p[2]+=dz;if(dcap){tourne(dcap);matrice()}const n=cap(),s=Math.sin(n),k_=Math.cos(n);v[0]=s*vf+k_*vl;v[2]=k_*vf-s*vl;for(let i=0;i<3;i++)w[i]*=f;for(const r of W)if(!r.ski)r.u=vf},
  pousser(ax,ay,az,wx=0,wy=0,wz=0){v[0]+=ax;v[1]+=ay;v[2]+=az;w[0]+=wx;w[1]+=wy;w[2]+=wz},
  /* remettre sur ses roues, à la même place */tenir,redresser(){const o=this.pose();return poser(o.x,o.z,o.cap,0)}};
 return this_}
