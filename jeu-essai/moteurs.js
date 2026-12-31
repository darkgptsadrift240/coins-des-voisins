/* Des moteurs simulés, pas des enregistrements : chaque cylindre crache sa bouffée dans son tuyau, ça se mélange dans le collecteur,
   ça résonne dans l’échappement pis ça sort par le silencieux. On « cuit » une boucle par régime, une avec les gaz pis une sans.
   Tout est calculé ici, dans un fil à part : aucun fichier à télécharger. Marche aussi sous Node pour les essais. */
/* feu : le moment de chaque explosion dans le cycle (0 à 1 = deux tours) ; lp : longueur des tuyaux ; lm : la ligne ; rau : raucité ; clair : jusqu’où ça monte */
const egal=n=>Array.from({length:n},(_,i)=>i/n);
export const MOTEURS={
 quatre:{feu:egal(4),lp:[.42,.45,.43,.47],lm:2.7,rau:.55,clair:4200,creux:.10,bas:850,haut:7400,adm:.5,turbo:0},
 quatreT:{feu:egal(4),lp:[.24,.27,.25,.28],lm:2.9,rau:.62,clair:3000,creux:.12,bas:880,haut:7200,adm:.75,turbo:1},
 rotatif:{feu:egal(4),lp:[.36,.39,.36,.39],lm:2.2,rau:1,clair:6200,creux:.42,bas:1050,haut:8600,adm:.55,turbo:.8,court:.62},
 sixplat:{feu:egal(6),lp:[.3,.36,.33,.3,.36,.33],lm:2.1,rau:.5,clair:4600,creux:.09,bas:900,haut:7000,adm:.6,turbo:1},
 /* le V8 à vilebrequin en croix : chaque rangée tousse à intervalles inégaux, c’est ça le gargouillement */
 v8:{feu:[0,.125,.25,.375,.5,.625,.75,.875],rang:[0,1,1,0,1,0,0,1],lp:[.45,.55,.5,.62,.48,.58,.53,.65],lm:3.1,rau:.7,clair:3100,creux:.14,bas:720,haut:6000,adm:.5,turbo:0},
 v6:{feu:egal(6),rang:[0,1,0,1,0,1],lp:[.35,.42,.38,.45,.36,.41],lm:3,rau:.45,clair:2700,creux:.08,bas:750,haut:6200,adm:.4,turbo:0},
 /* le six en ligne : ben doux, ben rond ; pis les six qui poussent avec un turbo */
 six:{feu:egal(6),lp:[.36,.38,.40,.39,.37,.38],lm:2.9,rau:.34,clair:3300,creux:.06,bas:760,haut:6800,adm:.5,turbo:0},
 sixT:{feu:egal(6),lp:[.24,.26,.28,.27,.25,.26],lm:3,rau:.46,clair:3400,creux:.08,bas:820,haut:7800,adm:.7,turbo:1},
 v6T:{feu:egal(6),rang:[0,1,0,1,0,1],lp:[.28,.33,.30,.35,.29,.32],lm:2.9,rau:.46,clair:2900,creux:.08,bas:780,haut:6900,adm:.6,turbo:.9},
 /* les p’tits moteurs : skidoos, 4 roues, 3 roues. Eux autres passent jamais dans un tuyau de char (voir « petit moteur », plus bas).
    tp : 2 ou 4 temps ; imp : le coup dans le tuyau (montée, descente, en millisecondes) ; pot : les retours d’onde du pot [ms, force] ; ton : ce qui résonne [Hz, finesse, force] ; eq : graves → aigus, en décibels */
 /* un skidoo moderne : deux cylindres, deux temps, un pot accordé. Ça « braille », pis au ralenti ça fait ring-ding-ding */
 deuxtemps:{p:1,tp:2,feu:[0,.25,.5,.75],pas:[1,.80,1,.80],imp:[.16,.85],pot:[[3.25,-.54],[5.05,.30]],ton:[[265,3,.55],[610,4,.85],[1180,5,.95],[1950,6,.62],[3100,6,.34]],eq:[-24,-7,0,-1.5,-8],rate:.30,souffle:.55,rape:2.3,rau:.9,creux:.4,clair:5200,bas:1550,haut:8300,turbo:0,sifle:1},
 /* un vieux skidoo refroidi à l’air : moins de tours, plus sec, les ailettes qui tintent */
 deuxtempsV:{p:1,tp:2,feu:[0,.5],imp:[.20,1.25],pot:[[4.3,-.50],[7.1,.30]],ton:[[210,3,.6],[470,4,.95],[930,5,.9],[1640,7,.55],[2600,8,.4]],eq:[-20,-5,0,-3,-10],rate:.34,souffle:.35,rape:1.7,tinte:.5,rau:.9,creux:.5,clair:4200,bas:1250,haut:6700,turbo:0,sifle:.7},
 /* un 2 temps de course : un seul gros cylindre qui claque */
 deuxtemps1:{p:1,tp:2,feu:[0,.5],imp:[.17,1.0],pot:[[3.5,-.50],[5.6,.27]],ton:[[300,3,.5],[720,4,.9],[1350,5,1],[2300,6,.6],[3400,6,.35]],eq:[-22,-7,0,-1,-7],rate:.32,souffle:.45,rape:2.5,rau:1,creux:.45,clair:5600,bas:1500,haut:8600,turbo:0},
 /* un 4 roues : un gros piston, quatre temps. Pout-pout-pout, pas de ronron. Graves et aigus calés sur un vrai quad enregistré (BigSoundBank, CC0) */
 un:{vrai:1,p:1,tp:4,feu:[0],imp:[.55,3.0],pot:[[5.4,-.52],[10.9,.24]],ton:[[96,1.1,.30],[190,1.6,.45],[390,2.6,.85],[780,3.5,.75],[1550,4.5,.42]],eq:[-2.6,0,-2,-10.6,-17.8],pente:[-1.6,0,.6,1.2,1.4],rate:.05,souffle:.34,rape:1.5,mec:.5,rau:.8,creux:.2,clair:3600,bas:1550,haut:8200,turbo:0},
 /* un 4 roues ou un 3 roues sport : le même gros piston, plus nerveux (choisi par Fred à l’oreille) */
 unJ:{p:1,tp:4,feu:[0],imp:[.55,3.0],pot:[[5.4,-.52],[10.9,.24]],ton:[[96,1.1,.30],[190,1.6,.45],[390,2.6,.85],[780,3.5,.75],[1550,4.5,.42]],eq:[-2.6,0,-2,-10.6,-17.8],pente:[-1.6,0,.6,1.2,1.4],rate:.05,souffle:.34,rape:1.5,mec:.5,rau:.8,creux:.2,clair:3600,bas:1450,haut:8600,turbo:0},
 /* un 4 roues de course : le même gros piston, mais le pot ouvert pis ben plus de tours */
 unS:{p:1,tp:4,feu:[0],imp:[.36,2.1],pot:[[4.1,-.54],[8.3,.28]],ton:[[125,1.1,.28],[260,1.8,.5],[560,3,.95],[1150,4,.85],[2200,5,.5]],eq:[-5,0,-1,-7,-14.5],pente:[-1.8,-.4,.8,2,2.8],rate:.07,souffle:.40,rape:2.2,mec:.35,rau:1,creux:.25,clair:4800,bas:1600,haut:9600,turbo:0},
 /* un côte à côte : deux gros pistons décalés, ça galope */
 bi:{p:1,tp:4,feu:[0,.375],pas:[1,.90],imp:[.42,2.2],pot:[[5.0,-.50],[9.4,.26]],ton:[[105,1.1,.32],[215,1.7,.5],[430,2.8,.9],[900,3.6,.7],[1750,4.5,.4]],eq:[-6,0,-1,-7,-17],rate:.05,souffle:.40,rape:1.6,mec:.4,rau:.8,creux:.18,clair:4000,bas:1200,haut:8600,turbo:.5}};
export const REGIMES=[0,.13,.28,.45,.64,.84,1.0];
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;
/* ---------- les empreintes d’échappement : comment un vrai tuyau répond à un coup sec ---------- */
/* Enregistrements du projet engine-sim d’Ange Yaghi (licence MIT), raccourcis pis ramenés à 32 kHz. Sans elles, on retombe sur le tuyau calculé. */
let ECH=null;export function poserEmpreintes(b){const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));ECH={};for(const h of H){const q=new Int16Array(b,4+n+h.o,h.l),f=new Float64Array(h.l);let e=0;for(let i=0;i<h.l;i++){f[i]=q[i]/32768;e+=f[i]*f[i]}const g=1/Math.sqrt(e);for(let i=0;i<h.l;i++)f[i]*=g;ECH[h.n]={f,S:new Map()}}}
/* le vrai 4 roues enregistré (BigSoundBank, CC0) : sept bouts remis à régime constant, à lire en boucle */let QUAD=null;export function poserQuad(b){const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),D=new Int8Array(b,4+n);QUAD=H.m.map(h=>{const f=new Float32Array(h.l);for(let i=0;i<h.l;i++){const q=D[h.o+i]/127;f[i]=Math.sign(q)*(Math.pow(256,Math.abs(q))-1)/255}return{r:h.r,c:h.c,f,sr:H.sr,K:Math.round(h.l/H.sr*h.r/120)}})}
let quad_=null;export const vraiQuad=()=>quad_||(quad_=(async()=>{try{const r=await fetch(new URL('./m/son/quad.bin',import.meta.url));if(!r.ok)throw r.status;poserQuad(await r.arrayBuffer())}catch(e){QUAD=null}})());
function boucleVraie(E,part,charge,pot,sr){const rpm=E.bas+(E.haut-E.bas)*part,L=QUAD.filter(q=>q.c===(charge?1:0)||!charge&&rpm>6000&&q.r>7000),q=L.reduce((a,b)=>Math.abs(Math.log(b.r/rpm))<Math.abs(Math.log(a.r/rpm))?b:a),N=Math.round(q.K*120/rpm*sr),o=new Float32Array(N),M=q.f.length,f=q.f;for(let i=0;i<N;i++){const u=i/N*M,k=Math.floor(u),t=u-k,a=f[(k-1+M)%M],b=f[k%M],c=f[(k+1)%M],d=f[(k+2)%M];o[i]=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}
 /* le pot ouvert : plus de mordant ; sans gaz : le son se bouche un peu */const br=[0,.45,.95][pot],k=charge?1:1-Math.exp(-2*Math.PI*2600/sr);let lp=0,bl=0,e=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){lp+=(o[i]-lp)*k;if(!p)continue;const v=charge?o[i]:lp;bl+=(v-bl)*.13;o[i]=v+(v-bl)*br}for(const v of o)e+=v*v;const g=.17/Math.sqrt(e/N+1e-9);for(let i=0;i<N;i++){const v=o[i]*g*(1+br*.12),a=Math.abs(v);/* on garde les coups secs : on arrondit juste les plus hauts */o[i]=a<.62?v:Math.sign(v)*(.62+.34*Math.tanh((a-.62)/.34))}return{d:o,rpm,sr}}
let arrive_=null;export const empreintes=()=>arrive_||(arrive_=(async()=>{if(ECH)return;try{const r=await fetch(new URL('./m/son/ech.bin',import.meta.url));if(!r.ok)throw r.status;poserEmpreintes(await r.arrayBuffer())}catch(e){ECH=null}})());
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}for(let l=2;l<=n;l<<=1){const a=2*Math.PI/l*(inv?1:-1),h=l>>1,C=new Float64Array(h),S=new Float64Array(h);for(let k=0;k<h;k++){C[k]=Math.cos(a*k);S[k]=Math.sin(a*k)}for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const u=i+k,v=u+h,x=re[v]*C[k]-im[v]*S[k],y=re[v]*S[k]+im[v]*C[k];re[v]=re[u]-x;im[v]=im[u]-y;re[u]+=x;im[u]+=y}}if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
/* x passe dans le tuyau ; boucle : la fin se raccorde au début */
function passer(x,nom,enBoucle=true){const E=ECH[nom],M=E.f.length,N=x.length,L=enBoucle?N+M:N;let n=1;while(n<L+M)n<<=1;let S=E.S.get(n);if(!S){const a=new Float64Array(n),b=new Float64Array(n);a.set(E.f);fft(a,b);S=[a,b];E.S.set(n,S)}const re=new Float64Array(n),im=new Float64Array(n);for(let i=0;i<L;i++)re[i]=enBoucle?x[((i-M)%N+N)%N]:x[i];fft(re,im);for(let i=0;i<n;i++){const a=re[i]*S[0][i]-im[i]*S[1][i];im[i]=re[i]*S[1][i]+im[i]*S[0][i];re[i]=a}fft(re,im,true);const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=re[i+(enBoucle?M:0)];return o}
/* quel tuyau pour quel moteur, selon le silencieux */
const TUYAU={v8:['doux','moyen','fort'],v6:['doux','doux','moyen'],sixplat:['moyen','moyen','fort'],quatreT:['civil','moyen','moyen'],quatre:['civil','civil','moyen'],rotatif:['moyen','fort','fort']};
/* une boucle parfaitement refermée : le hasard se répète à chaque tour de boucle, pis on roule un tour à vide avant d’enregistrer */
/* chaque char a son petit accord à lui : des tuyaux un peu plus longs, un moteur plus ou moins rauque, une zone rouge à lui */
export function accord(nom,char=''){const E=MOTEURS[nom];if(!char)return E;if(E.p){let h=7;for(const c of char)h=(h*31+c.charCodeAt(0))%9973;const v=i=>((h*(i*17+3))%997)/997*2-1,l=1+.09*v(1);return{...E,pot:E.pot.map(([t,a])=>[t*l,a]),ton:E.ton.map(([f,q,a],i)=>[f/l*(1+.03*v(4+i)),q,a*(1+.16*v(9+i))]),haut:E.haut*(1+.03*v(2)),bas:E.bas*(1+.05*v(3))}}let h=7;for(const c of char)h=(h*31+c.charCodeAt(0))%9973;const v=i=>((h*(i*17+3))%997)/997*2-1;return{...E,lp:E.lp.map((l,i)=>l*(1+.16*v(1)+.05*v(5+i))),lm:E.lm*(1+.20*v(2)),rau:Math.max(.3,E.rau*(1+.28*v(3))),clair:E.clair*(1+.24*v(4)),haut:E.haut*(1+.05*v(9)),bas:E.bas*(1+.07*v(8))}}
/* ---------- un petit moteur : skidoo, 4 roues, 3 roues ----------
   Chaque coup part dans un pot court, revient à l’envers pis à l’endroit (le pot accordé d’un 2 temps), fait résonner la tôle, pis sort sec. Pas de collecteur, pas de silencieux de char.
   part : le régime (0 à 1) ; charge : les gaz ouverts ou non ; pot : le silencieux choisi */
export function petitMoteur(nom,part,charge,pot=0,sr=32000,duree=1.15,char=''){
 const E=accord(nom,char),rpm=E.bas+(E.haut-E.bas)*part,cyc=120/rpm,nc=E.feu.length,K=Math.max(6,Math.round(duree/cyc)),N=Math.round(K*cyc*sr),T=N/K,rnd=hasard(4021+Math.round(part*1000)*37+(charge?11:0)+nom.length*613),g=()=>(rnd()+rnd()+rnd()-1.5)*1.15,D=E.tp===2,x=new Float32Array(N),sf=new Float32Array(N),tin=new Float32Array(N);
 const bruit=new Float32Array(N);for(let i=0;i<N;i++)bruit[i]=rnd()*2-1;
 const mo=sr*E.imp[0]/1000*(charge?1:1.35),de=sr*E.imp[1]/1000*(charge?1:1.15)*(1.12-.30*part),bas=Math.max(0,1-part/.22);let plein=1;
 for(let k=0;k<K;k++)for(let c=0;c<nc;c++){
  /* un 2 temps sans gaz brûle un coup sur deux, quand ça y tente : c’est ça le ring-ding-ding */
  let a=(E.pas?.[c]??1)*(1+g()*(charge?.05+.07*(1-part):.13));
  const saute=D?(charge?.14*bas:E.rate*(.8+.35*bas)+.05*(1-part)):(charge?0:E.rate);
  if(rnd()<saute){a*=.10+.14*rnd();plein=Math.min(1.75,plein+.42)}else{a*=plein;plein=1}
  if(!charge)a*=D?.62:.40;
  const t0=((k+E.feu[c])*T+g()*T*(charge?.0016:.0055)*(1+1.5*bas)+N)%N,L=Math.ceil(mo+de*7);
  for(let u=0;u<L;u++){const i=(Math.floor(t0)+u)%N,v=u<mo?.5-.5*Math.cos(Math.PI*u/mo):Math.exp(-(u-mo)/de);x[i]+=a*v*(1+bruit[(i*3+c*7919)%N]*(charge?.30:.42)*E.rau)}
  /* la tôle, les ailettes, les soupapes : un p’tit choc à chaque coup */
  if(E.tinte||E.mec){const b=(E.tinte||0)*a+(E.mec||0)*.5*(.7+.6*rnd()),j=Math.floor(t0+T*(E.mec?.27:.0))%N;for(let u=0;u<14;u++)tin[(j+u)%N]+=b*(1-u/14)*(u&1?-1:1);if(E.mec){const j2=Math.floor(t0+T*.61)%N;for(let u=0;u<12;u++)tin[(j2+u)%N]+=b*.7*(1-u/12)*(u&1?-1:1)}}
  /* l’aspiration : les clapets d’un 2 temps, la boîte à air d’un 4 temps */
  const L2=Math.round(T/nc*(D?.72:.62)),j=Math.floor(t0+T/nc*(D?.38:.5));for(let u=0;u<L2;u++)sf[(j+u)%N]+=Math.sin(Math.PI*u/L2)*(charge?1:.22);
 }
 const ouvert=[1,1.35,1.8][pot],R=E.pot.map(([ms,am])=>({L:Math.max(4,Math.round(ms/1000*sr)),a:am*(charge?1:.72),f:0})),TON=E.ton.map(([f,q,a])=>{const w=2*Math.PI*f/sr,al=Math.sin(w)/(2*q),n=1+al;return{b:al/n,c:-2*Math.cos(w)/n,d:(1-al)/n,g:a*(f>900?(charge?1:.55)*(.55+.55*part)*ouvert**.5:1),x1:0,x2:0,y1:0,y2:0}});
 const y=new Float32Array(N),o=new Float32Array(N),asp=[D?1250:190,D?1.1:1.6].map(v=>v);const wA=2*Math.PI*asp[0]*(D?.7+.7*part:1)/sr,aA=Math.sin(wA)/(2*asp[1]),nA=1+aA;let ax1=0,ax2=0,ay1=0,ay2=0,dc=0,pv=0,hf=0,tb1=0,tb2=0,ty1=0,ty2=0;
 const wT=2*Math.PI*(E.tinte?2350:3000)/sr,aT=Math.sin(wT)/(2*(E.tinte?16:7)),nT=1+aT,k0=1-Math.exp(-2*Math.PI*(D?6200:3800)*ouvert/sr);
 /* deux tours : le premier remplit le pot, le deuxième s’enregistre, pis la fin se raccorde au début */
 for(let p=0;p<3;p++)for(let i=0;i<N;i++){
  let v=x[i];for(const q of R){const e=y[(i-q.L+N)%N];q.f+=(e-q.f)*(D?.52:.30);v+=q.a*q.f}y[i]=Math.max(-4,Math.min(4,v));
  let s=y[i];/* pleins gaz : l’onde se raidit, ça râpe */if(charge)s=Math.tanh(s*(.55+.5*E.rape*(.35+.65*part)))*1.15;
  dc+=(s-dc)*.006;const h=s-dc,d=h-pv;pv=h;let w=h*(D?.30:.22)+d*(D?2.6:3.4)*ouvert**.4;
  for(const q of TON){const r=q.b*h-q.b*q.x2-q.c*q.y1-q.d*q.y2;q.x2=q.x1;q.x1=h;q.y2=q.y1;q.y1=r;w+=r*q.g*1.5}
  const n=sf[i]*bruit[(i*5+37)%N]*(D?1:.35)+(D?0:sf[i]*.6),r=aA/nA*(n-ax2)+2*Math.cos(wA)/nA*ay1-(1-aA)/nA*ay2;ax2=ax1;ax1=n;ay2=ay1;ay1=r;w+=r*E.souffle*(D?1.0:.75);
  const tt=tin[i],z=aT/nT*(tt-tb2)+2*Math.cos(wT)/nT*ty1-(1-aT)/nT*ty2;tb2=tb1;tb1=tt;ty2=ty1;ty1=z;w+=z*(E.tinte?1.5:.8);
  hf+=(w-hf)*k0;if(p===2)o[i]=hf}
 /* l’équilibre : chaque sorte de moteur a le sien */
 {const co=[100,300,1000,3000].map(f=>1-Math.exp(-2*Math.PI*f/sr)),B=[0,0,0,0,0].map(()=>new Float32Array(N)),z=new Float64Array(8);for(let p=0;p<2;p++)for(let i=0;i<N;i++){let r=o[i];for(let b=0;b<4;b++){z[b*2]+=(r-z[b*2])*co[b];z[b*2+1]+=(z[b*2]-z[b*2+1])*co[b];const l=z[b*2+1];if(p)B[b][i]=l;r-=l}if(p)B[4][i]=r}
  const en=B.map(b=>{let e=0;for(const v of b)e+=v*v;return 10*Math.log10(e/N+1e-12)}),m=charge?0:-3,hh=[0,2,4][pot],pe=E.pente||[-3,D?-2:-1,0,D?3:4,D?4:5],but=[E.eq[0]+pe[0]*part,E.eq[1]+pe[1]*part,E.eq[2]+pe[2]*part+m*.3+hh*.4,E.eq[3]+m+pe[3]*part+hh,E.eq[4]+m*1.6+pe[4]*part+hh*1.3],ref=Math.max(...en.slice(1,3)),rb=Math.max(...but.slice(1,3)),G=en.map((v,b)=>10**(Math.max(-18,Math.min(D?14:20,((but[b]-rb)-(v-ref))*(D?.8:.95)))/20));for(let i=0;i<N;i++){let v=0;for(let b=0;b<5;b++)v+=B[b][i]*G[b];o[i]=v}}
 let e=0,mo_=0;for(const v of o)mo_+=v;mo_/=N;for(let i=0;i<N;i++){o[i]-=mo_;e+=o[i]**2}const gg=.17/Math.sqrt(e/N+1e-9);for(let i=0;i<N;i++)o[i]=Math.tanh(o[i]*gg*1.02)*.96;
 return{d:o,rpm,sr}}
export function boucle(nom,part,charge,pot=0,sr=32000,duree=1.15,char=''){
 if(MOTEURS[nom].vrai&&QUAD)return boucleVraie(accord(nom,char),part,charge,pot,sr);
 if(MOTEURS[nom].p)return petitMoteur(nom,part,charge,pot,sr,duree,char);
 const E=accord(nom,char),rpm=E.bas+(E.haut-E.bas)*part,cyc=120/rpm,nc=E.feu.length,K=Math.max(4,Math.round(duree/cyc)),N=Math.round(K*cyc*sr),T=N/K,rnd=hasard(9973+Math.round(part*1000)*31+(charge?7:0)+nom.length*577),gauss=()=>(rnd()+rnd()+rnd()-1.5)*1.15;
 /* chaque explosion est un peu différente : au ralenti pis sans gaz, ça l’est pas mal plus */
 const irr=E.creux*(1.5-part*1.1)*(charge?1:1.9),biais=E.feu.map(()=>1+gauss()*.10),A=[],D=[];for(let k=0;k<K;k++)for(let c=0;c<nc;c++){let a=biais[c]*(1+gauss()*irr);if(!charge&&rnd()<.10+E.rau*.10)a*=1.9;if(E.creux>.3&&part<.2&&rnd()<.24)a*=.25;A.push(Math.max(.06,a)*(charge?1:.30));D.push(gauss()*T*.0012)}
 const bruit=new Float32Array(N);for(let i=0;i<N;i++)bruit[i]=rnd()*2-1;
 /* la bouffée : une montée sèche, une descente, pis la poussée du piston */
 const mont=sr*(.00030+.00022*(1-part))*(E.court||1),desc=sr*(.0016+.0011*(1-part))*(E.court||1),T4=T*.24;
 const c0=charge?520:440,rangs=E.rang?2:1,prim=E.lp.map(l=>new Float32Array(Math.max(4,Math.round(l*2/c0*sr)))),pi=prim.map(()=>0),pl=prim.map(()=>0);
 const ligne=[],li=[],ll=[],lh=[];for(let r=0;r<rangs;r++){ligne.push(new Float32Array(Math.round((E.lm*(1+r*.07))*2/(c0*.82)*sr)));li.push(0);ll.push(0);lh.push(0)}
 const libre=[1,1.55,2.3][pot],fc=Math.min(.86,1-Math.exp(-2*Math.PI*(charge?1:.55)*E.clair*libre*(.42+.58*part)/sr)),fc2=1-Math.exp(-2*Math.PI*(charge?1:.7)*E.clair*1.6*libre/sr),grave=[.62,.72,.8][pot],etouf=[.55,.3,.12][pot];
 const brut=ECH?new Float32Array(N):null;let bv=0,bl=0;let y1=0,y2=0,dc=0,hp=0,res1=0,res2=0,ad1=0,ad2=0,me=0,me2=0,sil=new Float32Array(Math.round(sr*.0021)),si=0,tur=0;const out=new Float32Array(N),wr=2*Math.PI*(118+30*part)/sr,qr=.95,wa=2*Math.PI*(240+260*part)/sr,qa=.965,ev=Array.from({length:nc},()=>0);
 const total=2*N;for(let n=0;n<total;n++){const i=n%N;let ram=[0,0],flux=0,asp=0;
  for(let c=0;c<nc;c++){let ph=i/T-E.feu[c],k=Math.floor(ph);let t=(ph-k)*T;k=((k%K)+K)%K;const q=k*nc+c;t-=D[q];if(t<0)t+=T;const a=A[q];
   let f=0;if(t<desc*7){const u=t/mont;f=u<1?u*u*(3-2*u):Math.exp(-(t-mont)/desc);f*=a}
   if(t<T4)f+=a*.16*Math.sin(Math.PI*t/T4);
   const tb=(t+T*.52)%T;if(tb<T4)asp+=Math.sin(Math.PI*tb/T4);
   /* le souffle turbulent qui vient avec la bouffée */const s=f*(1+bruit[(i*3+c*7919)%N]*(charge?.38:.5)*E.rau);flux+=f;
   /* le tuyau de ce cylindre-là : l’onde revient à l’envers */const P=prim[c],j=pi[c],ret=P[j];pl[c]+=(ret-pl[c])*.42;const x=s-pl[c]*.46;P[j]=x;pi[c]=j+1<P.length?j+1:0;ram[E.rang?E.rang[c]:0]+=x}
  let s=0;for(let r=0;r<rangs;r++){let x=ram[r];/* à pleins gaz, l’onde se raidit : c’est ça qui râpe */if(charge)x=Math.tanh(x*(.85+.5*E.rau))*(1+.18*x);const L=ligne[r],j=li[r],ret=L[j];ll[r]+=(ret-ll[r])*.30;const y=x-ll[r]*.60;L[j]=y;li[r]=j+1<L.length?j+1:0;s+=(rangs>1?(r?.8:1):1)*y}
  if(brut){bl+=(s-bl)*.012;if(n>=N)brut[i]=(s-bl)*.55+(s-bv)*(2.2+2.2*E.rau);bv=s}
  /* le silencieux : une chambre qui résonne, le reste passe tout droit */
  const j=si,ec=sil[j];sil[j]=s+ec*-.34;si=j+1<sil.length?j+1:0;const m=s*(1-etouf*.5)+ec*etouf*.8;y1+=(m-y1)*fc;y2+=(y1-y2)*fc2;
  const r0=m*.03+2*qr*Math.cos(wr)*res1-qr*qr*res2;res2=res1;res1=r0;
  /* dehors, on entend surtout les changements de pression */
  dc+=(y2-dc)*.0045;hp=y2-dc;const dy=hp-tur;tur=hp;
  /* l’admission, pis la quincaillerie */
  const an=(asp*.5+asp*bruit[(i*5+37)%N]*.9)*(charge?1:.22),a0=an*.09+2*qa*Math.cos(wa)*ad1-qa*qa*ad2;ad2=ad1;ad1=a0;
  me+=(bruit[(i*7+11)%N]-me)*.55;const mm=(me-me2)*Math.pow(Math.abs(Math.sin(Math.PI*nc*i/T)),14);me2=me;
  const v=hp*.62+dy*(1.6+1.7*E.rau)*libre**.35+r0*.055*grave+a0*.10*E.adm+mm*(.05+.05*part);if(n>=N)out[i]=v}
 /* le vrai tuyau par-dessus : c’est lui qui donne le corps */if(brut){const c=passer(brut,(TUYAU[nom]||TUYAU.quatre)[pot]),rms=a=>{let e=0;for(const v of a)e+=v*v;return Math.sqrt(e/a.length+1e-12)},a=rms(c),b=rms(out);for(let i=0;i<N;i++)out[i]=c[i]/a*.50+out[i]/b*.72}
 /* l’équilibre des graves pis des aigus, comme quand t’es debout à côté du char : on mesure cinq bandes pis on corrige doucement */{const co=[100,300,1000,3000].map(f=>1-Math.exp(-2*Math.PI*f/sr)),B=[0,0,0,0,0].map(()=>new Float32Array(N)),z=new Float64Array(8);for(let p=0;p<2;p++)for(let i=0;i<N;i++){let r=out[i];for(let b=0;b<4;b++){z[b*2]+=(r-z[b*2])*co[b];z[b*2+1]+=(z[b*2]-z[b*2+1])*co[b];const l=z[b*2+1];if(p)B[b][i]=l;r-=l}if(p)B[4][i]=r}
  const en=B.map(b=>{let e=0;for(const v of b)e+=v*v;return 10*Math.log10(e/N+1e-12)}),q=(charge?0:-4)+[0,2,4.5][pot],h=(E.rau-.6)*7,but=[-9-part*5+(rangs>1||nom==='un'?4:0)+(nom==='v8'?5.5+pot:nom==='v6'?2.5:brut?2:0),0,-5+5*part+q*.5,-12+8*part+q+h,-20+10*part+q*1.2+h],ref=Math.max(en[1],en[0]-6),g=en.map((v,b)=>10**(Math.max(-14,Math.min(brut?22:17,(but[b]-(v-ref))*(brut?1.0:.85)))/20));g[1]=1;for(let i=0;i<N;i++){let v=0;for(let b=0;b<5;b++)v+=B[b][i]*g[b];out[i]=v}}
 /* même force partout ; c’est le jeu qui dose après */let e=0,mx=0,moy=0;for(const v of out)moy+=v;moy/=N;for(let i=0;i<N;i++){out[i]-=moy;e+=out[i]**2}const g=.17/Math.sqrt(e/N+1e-9);for(let i=0;i<N;i++){const v=Math.tanh(out[i]*g*1.05)*.95;out[i]=v;mx=Math.max(mx,Math.abs(v))}
 return{d:out,rpm,sr}}
/* une pétarade : une grosse bouffée toute seule dans le même tuyau */
export function petarade(sr=32000,g=5){const r=hasard(1000+g*733),N=Math.round(sr*.34),o=new Float32Array(N),L=new Float32Array(Math.round(sr*(.0085+r()*.004)));let j=0,l=0,a=0,b=0,p=0;const n=1+Math.floor(r()*3),t0=Array.from({length:n},(_,i)=>i*sr*(.028+r()*.03));for(let i=0;i<N;i++){let x=0;for(const t of t0){const u=i-t;if(u>=0)x+=Math.min(1,u/9)*Math.exp(-u/(sr*.0032))*(1+(r()*2-1)*.9)}l+=(L[j]-l)*.35;const y=Math.tanh(x*2.2)-l*.62;L[j]=y;j=(j+1)%L.length;a+=(y-a)*.34;b+=(a-b)*.004;const h=a-b;o[i]=(h*.55+(h-p)*2.1)*Math.min(1,(N-i)/(sr*.05));p=h}let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let i=0;i<N;i++)o[i]*=.8/m;return o}
/* le retour d’échappement : l’essence pas brûlée qui pète dans le tuyau. « pouf » : le gros coup sourd ; « crac » : une grappe de p’tits coups secs ; « gargouille » : ça roule en décélération */
export function pouf(sr=32000,g=1){const r=hasard(5100+g*617),N=Math.round(sr*.72),x=new Float32Array(N),n=1+(r()<.45?1:0),t0=Array.from({length:n},(_,i)=>[Math.round(sr*(.004+i*(.055+.07*r()))),i?.45+.3*r():1]);for(const[t,a]of t0)for(let i=t;i<N&&i<t+sr*.05;i++){const u=i-t;x[i]+=a*Math.min(1,u/7)*Math.exp(-u/(sr*.0046))*(1+(r()*2-1)*.75)}const c=ECH?passer(x,g%2?'fort':'moyen',false):x,o=new Float32Array(N);let m=0,l=0,p=0;for(let i=0;i<N;i++){const t=i/sr;l+=(c[i]-l)*.55;let v=l*(ECH?1:.8)+(x[i]-p)*.30;p=x[i];for(const[q,a]of t0){const u=t-q/sr;if(u>0)v+=a*.42*Math.sin(2*Math.PI*(52*u+2.6*(1-Math.exp(-u/.028))))*Math.exp(-u/.085)*Math.min(1,u*900)}o[i]=v}/* l’écho sur les maisons */const D=Math.round(sr*(.083+.05*r()));for(let i=N-1;i>=D;i--)o[i]+=o[i-D]*.20;for(let i=0;i<N;i++){o[i]=Math.tanh(o[i]*1.7)*Math.min(1,(N-i)/(sr*.15));m=Math.max(m,Math.abs(o[i]))}for(let i=0;i<N;i++)o[i]*=.88/m;return o}
export function crac(sr=32000,g=1){const r=hasard(7300+g*433),N=Math.round(sr*.80),x=new Float32Array(N),n=4+Math.floor(r()*6);let t=.004;for(let k=0;k<n;k++){const a=(.35+.65*r())*(1-k/n*.45),q=Math.round(t*sr),d=sr*(.0009+.0016*r());for(let i=q;i<N&&i<q+d*8;i++){const u=i-q;x[i]+=a*Math.min(1,u/4)*Math.exp(-u/d)*(1+(r()*2-1)*.8)}t+=.018+.055*r()*r()+(r()<.18?.07:0)}const c=ECH?passer(x,g%3?'fort':'moyen',false):x,o=new Float32Array(N);let m=0,b=0,p=0;for(let i=0;i<N;i++){b+=(c[i]-b)*.018;/* le claquement sec par-dessus */const v=c[i]*.9+b*1.3+(x[i]-p)*(ECH?.55:.2);p=x[i];o[i]=Math.tanh(v*1.8)*Math.min(1,(N-i)/(sr*.12));m=Math.max(m,Math.abs(o[i]))}for(let i=0;i<N;i++)o[i]*=.80/m;return o}
export function gargouille(sr=32000){const r=hasard(9091),N=sr*3,x=new Float32Array(N);for(let k=0;k<105;k++){const q=Math.floor(r()*N),a=r()**1.8,d=sr*(.0011+.0030*r());for(let u=0;u<d*7;u++)x[(q+u)%N]+=a*Math.min(1,u/5)*Math.exp(-u/d)*(1+(r()*2-1)*.8)}const c=ECH?passer(x,'fort'):x,o=new Float32Array(N);let l=0,b=0,e=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){l+=(c[i]-l)*.30;b+=(l-b)*.02;o[i]=l+b*1.4}for(const v of o)e+=v*v;const g=.17/Math.sqrt(e/N);for(let i=0;i<N;i++)o[i]=Math.tanh(o[i]*g);return o}
/* ondes qui se referment : un hasard lent qui revient à son point de départ */
const lent=(rnd,n)=>{const v=Array.from({length:n},()=>rnd()*2-1);return u=>{const x=u*n,i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return v[i%n]*(1-s)+v[(i+1)%n]*s}};
/* le caoutchouc qui colle pis qui lâche : une dent de scie qui tremble, avec du frottement autour */
export function crissement(genre,sr=32000){const r=hasard(genre==='av'?4711:8231),N=sr*2,o=new Float32Array(N),V=genre==='av'?[[1180,.5],[1395,.32],[1720,.2]]:[[655,.55],[760,.45],[905,.34],[1130,.2]],bruit=new Float32Array(N);for(let i=0;i<N;i++)bruit[i]=r()*2-1;
 const voix=V.map(([f,g])=>({n:Math.round(f*2),g,w:lent(r,26),w2:lent(r,74),a:lent(r,18),a2:lent(r,90)}));let b1=0,b2=0,c1=0,c2=0,lp=0,hh=0;const w=2*Math.PI*(genre==='av'?1500:980)/sr,q=.955,w3=2*Math.PI*2500/sr;
 for(let p=0;p<2;p++){for(let i=0;i<N;i++){const u=i/N;let s=0;for(const v of voix){const ph=(v.n*u+v.w(u)*1.9+v.w2(u)*.22)%1,x=ph<0?ph+1:ph,am=Math.max(0,.55+.5*v.a(u)+.35*v.a2(u));/* collé 70 % du temps, pis ça lâche */const d=x<.7?x/.7*2-1:1-(x-.7)/.3*2;s+=d*v.g*am}lp+=(s-lp)*(genre==='av'?.52:.36);const z=bruit[i],e=z*(.6+.4*voix[0].a2(u));const y=e*.12+2*q*Math.cos(w)*b1-q*q*b2;b2=b1;b1=y;const k=e*.10+2*.90*Math.cos(w3)*c1-.81*c2;c2=c1;c1=k;hh+=(z-hh)*.2;o[i]=lp*(genre==='av'?.34:.36)*(.75+.25*z)+y*.24+k*.26+(z-hh)*.05}}
 let e=0;for(const v of o)e+=v*v;const g=.2/Math.sqrt(e/N);for(let i=0;i<N;i++)o[i]=Math.tanh(o[i]*g);return o}
/* gazon et gravier (grains), neige qui craque (neige), air qui passe (souffle) : juste du bruit filtré, aucune note, sinon ça sonne comme des bulles.
   route : le grondement des pneus ; vibreur : les bosses du bord */
export function surface(genre,sr=32000){const N=sr*2,r=hasard(genre.length*991+7),o=new Float32Array(N);if(genre==='grains'||genre==='neige'){const nei=genre==='neige',n0=nei?1500:3400;for(let k=0;k<n0;k++){const i=Math.floor(r()*N),d=sr*(nei?.004+r()*.014:.0008+r()*.0035),a=(r()**2.6)*(nei?.55:.9),al=nei?.10+r()*.16:.34+r()*.4,m=Math.max(3,sr*.0006*(nei?3:1));let lp=0,l2=0;for(let n=0;n<d*5;n++){lp+=((r()*2-1)-lp)*al;l2+=(lp-l2)*.03;o[(i+n)%N]+=a*(lp-l2)*Math.exp(-n/d)*Math.min(1,n/m)*2.2}}
  const L=lent(r,14);let a=0,b=0,c=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){const z=r()*2-1;a+=(z-a)*(nei?.16:.42);b+=(a-b)*(nei?.012:.05);if(p)o[i]+=(a-b)*(nei?.42:.26)*(1+.22*L(i/N))}void c}
 else if(genre==='souffle'){const q=[0,0,0];const L=lent(r,9);for(let p=0;p<2;p++)for(let i=0;i<N;i++){const z=r()*2-1;q[0]=.99765*q[0]+z*.099;q[1]=.963*q[1]+z*.2965;q[2]=.57*q[2]+z*1.0527;o[i]=(q[0]+q[1]+q[2]+z*.1848)*(1+.08*L(i/N))}}
 else if(genre==='route'){const z=new Float32Array(N);for(let i=0;i<N;i++)z[i]=r()*2-1;let a=0,b=0,c=0,d=0;const L=lent(r,40);for(let p=0;p<2;p++)for(let i=0;i<N;i++){a+=(z[i]-a)*.15;b+=(a-b)*.10;c+=(b-c)*.006;d+=(z[i]-d)*.5;o[i]=(b-c)*3.2*(1+.25*L(i/N))+(d-a)*.09}}
 else{/* vingt bosses par seconde à vitesse normale */const P=sr/20;let a=0,b=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){const t=i%P,n=r()*2-1,x=Math.exp(-t/(sr*.006))*(1+n*.7)*(1+.12*Math.sin(Math.floor(i/P)*2.4))-Math.exp(-Math.abs(t-P*.5)/(sr*.005))*.6;a+=(x-a)*.12;b+=(a-b)*.008;o[i]=a-b}}
 let e=0;for(const v of o)e+=v*v;const g=.18/Math.sqrt(e/N);for(let i=0;i<N;i++)o[i]=Math.tanh(o[i]*g);return o}
/* une chenille à 10 mètres par seconde : un crampon tous les 64 mm, pis les p’tites roues qui roulent dedans. Le jeu la fait tourner plus ou moins vite */
export function chenille(sr=32000){const r=hasard(6421),NC=312,N=Math.round(sr*NC/156),o=new Float32Array(N),br=new Float32Array(N);for(let i=0;i<N;i++)br[i]=r()*2-1;const pas=N/NC,un=[1,.72,.9,.66,1.05,.8,.7,.95];for(let k=0;k<NC;k++){const a=un[k%8]*(.75+.5*r()),q=Math.round(k*pas+(r()-.5)*pas*.10);for(let u=0;u<pas*1.6;u++){const i=(q+u+N)%N;o[i]+=a*Math.min(1,u/6)*(Math.exp(-u/(sr*.0011))*(.6+.9*br[(i*3+k*91)%N])+.35*Math.sin(2*Math.PI*340*u/sr)*Math.exp(-u/(sr*.0022)))}}let l=0,b=0,l2=0,e=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){const x=o[i]+br[i]*.05;l+=(x-l)*.42;l2+=(l-l2)*.55;b+=(l2-b)*.03;if(p)br[i]=l2-b}for(const v of br)e+=v*v;const g=.17/Math.sqrt(e/N);for(let i=0;i<N;i++)br[i]=Math.tanh(br[i]*g);return br}
/* de la tôle : un coup sourd, des partiels de métal, des débris */
export function tole(sr=32000,g=1){const r=hasard(3100+g*171),N=Math.round(sr*.9),o=new Float32Array(N);const M=Array.from({length:22},()=>{const f=150+r()**1.7*4300;return{f:f*2*Math.PI/sr,d:sr*(.02+.16*r()*300/(f+120)+.012),a:(.35+r()*.65)*Math.pow(260/(f+180),.55),p:r()*6}});let b=0,c=0;const deb=Array.from({length:9},()=>[Math.floor(sr*(.05+r()*.5)),(900+r()*3800)*2*Math.PI/sr,sr*(.004+r()*.012),r()*.22]);
 for(let i=0;i<N;i++){let s=0;for(const m of M)s+=m.a*Math.sin(m.f*i+m.p)*Math.exp(-i/m.d);const n=r()*2-1;b+=(n-b)*.25;c+=(b-c)*.02;s=s*.30+Math.sin(2*Math.PI*(58*i/sr+6*(1-Math.exp(-i/(sr*.03)))))*1.5*Math.exp(-i/(sr*.055))+(b-c)*2.6*Math.exp(-i/(sr*.028))+n*.7*Math.exp(-i/(sr*.007));for(const [t,f,d,a] of deb){const u=i-t;if(u>=0&&u<d*7)s+=a*Math.sin(f*u)*Math.exp(-u/d)}o[i]=Math.tanh(s*.7)*Math.min(1,i/12)}return o}
/* la clé à chocs des puits */
export function cle(sr=32000){const r=hasard(777),N=Math.round(sr*1.05),o=new Float32Array(N);let ph=0,b=0,h=0;for(let i=0;i<N;i++){const t=i/N,v=t<.12?t/.12:t>.86?Math.max(0,(1-t)/.14):1,f=26*(.55+.45*v);ph+=f/sr;const u=(ph%1)/f*sr,n=r()*2-1;b+=(n-b)*.4;h+=(b-h)*.03;const c=t>.2&&t<.9?Math.exp(-u/(sr*.0045))*(Math.sin(u*.62)+Math.sin(u*.97)*.7+Math.sin(u*.23)*1.1):0;o[i]=Math.tanh(c*.8+(b-h)*.32*v+Math.sin(i*2*Math.PI*(1500+900*v)/sr*1)*.03*v)*.8*Math.min(1,v*2)}return o}

/* ---------- dans le fil à part ---------- */
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=async({data:{id,quoi,nom,pot,vite,char}})=>{await empreintes();if(quoi==='moteur'&&MOTEURS[nom]?.vrai)await vraiQuad();const env=[],rep=(cle,d,x={})=>{postMessage({id,cle,d,...x},[d.buffer])};
 if(quoi==='moteur'){(vite?[1,3,5]:[0,1,2,3,4,5,6]).forEach(i=>{for(const c of vite?[1]:[1,0]){const b=boucle(nom,REGIMES[i],c,pot,32000,vite?.8:1.15,char);rep('m',b.d,{rpm:b.rpm,i,c})}});postMessage({id,cle:'fini'})}
 else{rep('av',crissement('av'));rep('ar',crissement('ar'));rep('route',surface('route'));rep('grains',surface('grains'));rep('neige',surface('neige'));rep('chenille',chenille());rep('souffle',surface('souffle'));rep('vibreur',surface('vibreur'));for(let i=0;i<4;i++)rep('pet'+i,petarade(32000,i+1));for(let i=0;i<3;i++)rep('tole'+i,tole(32000,i+1));for(let i=0;i<6;i++)rep('pouf'+i,pouf(32000,i+1));for(let i=0;i<6;i++)rep('crac'+i,crac(32000,i+1));rep('garg',gargouille());rep('cle',cle());postMessage({id,cle:'fini'})}};
