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
 un:{feu:[0],lp:[.5],lm:.9,rau:.8,clair:3600,creux:.2,bas:1300,haut:7800,adm:.6,turbo:0},
 deuxtemps:{feu:[0,.25,.5,.75],lp:[.6,.62,.6,.62],lm:.8,rau:.9,clair:5200,creux:.4,bas:1500,haut:8000,adm:.5,turbo:0,court:.55}};
export const REGIMES=[0,.13,.28,.45,.64,.84,1.0];
const hasard=g=>()=>(g=(g*16807)%2147483647)/2147483647;
/* ---------- les empreintes d’échappement : comment un vrai tuyau répond à un coup sec ---------- */
/* Enregistrements du projet engine-sim d’Ange Yaghi (licence MIT), raccourcis pis ramenés à 32 kHz. Sans elles, on retombe sur le tuyau calculé. */
let ECH=null;export function poserEmpreintes(b){const n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));ECH={};for(const h of H){const q=new Int16Array(b,4+n+h.o,h.l),f=new Float64Array(h.l);let e=0;for(let i=0;i<h.l;i++){f[i]=q[i]/32768;e+=f[i]*f[i]}const g=1/Math.sqrt(e);for(let i=0;i<h.l;i++)f[i]*=g;ECH[h.n]={f,S:new Map()}}}
let arrive_=null;export const empreintes=()=>arrive_||(arrive_=(async()=>{if(ECH)return;try{const r=await fetch(new URL('./m/son/ech.bin',import.meta.url));if(!r.ok)throw r.status;poserEmpreintes(await r.arrayBuffer())}catch(e){ECH=null}})());
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}for(let l=2;l<=n;l<<=1){const a=2*Math.PI/l*(inv?1:-1),h=l>>1,C=new Float64Array(h),S=new Float64Array(h);for(let k=0;k<h;k++){C[k]=Math.cos(a*k);S[k]=Math.sin(a*k)}for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const u=i+k,v=u+h,x=re[v]*C[k]-im[v]*S[k],y=re[v]*S[k]+im[v]*C[k];re[v]=re[u]-x;im[v]=im[u]-y;re[u]+=x;im[u]+=y}}if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
/* x passe dans le tuyau ; boucle : la fin se raccorde au début */
function passer(x,nom,enBoucle=true){const E=ECH[nom],M=E.f.length,N=x.length,L=enBoucle?N+M:N;let n=1;while(n<L+M)n<<=1;let S=E.S.get(n);if(!S){const a=new Float64Array(n),b=new Float64Array(n);a.set(E.f);fft(a,b);S=[a,b];E.S.set(n,S)}const re=new Float64Array(n),im=new Float64Array(n);for(let i=0;i<L;i++)re[i]=enBoucle?x[((i-M)%N+N)%N]:x[i];fft(re,im);for(let i=0;i<n;i++){const a=re[i]*S[0][i]-im[i]*S[1][i];im[i]=re[i]*S[1][i]+im[i]*S[0][i];re[i]=a}fft(re,im,true);const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=re[i+(enBoucle?M:0)];return o}
/* quel tuyau pour quel moteur, selon le silencieux */
const TUYAU={v8:['doux','moyen','fort'],v6:['doux','doux','moyen'],sixplat:['moyen','moyen','fort'],quatreT:['civil','moyen','moyen'],quatre:['civil','civil','moyen'],rotatif:['moyen','fort','fort'],un:['civil','moyen','moyen'],deuxtemps:['civil','civil','moyen']};
/* une boucle parfaitement refermée : le hasard se répète à chaque tour de boucle, pis on roule un tour à vide avant d’enregistrer */
/* chaque char a son petit accord à lui : des tuyaux un peu plus longs, un moteur plus ou moins rauque, une zone rouge à lui */
export function accord(nom,char=''){const E=MOTEURS[nom];if(!char)return E;let h=7;for(const c of char)h=(h*31+c.charCodeAt(0))%9973;const v=i=>((h*(i*17+3))%997)/997*2-1;return{...E,lp:E.lp.map((l,i)=>l*(1+.16*v(1)+.05*v(5+i))),lm:E.lm*(1+.20*v(2)),rau:Math.max(.3,E.rau*(1+.28*v(3))),clair:E.clair*(1+.24*v(4)),haut:E.haut*(1+.05*v(9)),bas:E.bas*(1+.07*v(8))}}
export function boucle(nom,part,charge,pot=0,sr=32000,duree=1.15,char=''){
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
/* de la tôle : un coup sourd, des partiels de métal, des débris */
export function tole(sr=32000,g=1){const r=hasard(3100+g*171),N=Math.round(sr*.9),o=new Float32Array(N);const M=Array.from({length:22},()=>{const f=150+r()**1.7*4300;return{f:f*2*Math.PI/sr,d:sr*(.02+.16*r()*300/(f+120)+.012),a:(.35+r()*.65)*Math.pow(260/(f+180),.55),p:r()*6}});let b=0,c=0;const deb=Array.from({length:9},()=>[Math.floor(sr*(.05+r()*.5)),(900+r()*3800)*2*Math.PI/sr,sr*(.004+r()*.012),r()*.22]);
 for(let i=0;i<N;i++){let s=0;for(const m of M)s+=m.a*Math.sin(m.f*i+m.p)*Math.exp(-i/m.d);const n=r()*2-1;b+=(n-b)*.25;c+=(b-c)*.02;s=s*.30+Math.sin(2*Math.PI*(58*i/sr+6*(1-Math.exp(-i/(sr*.03)))))*1.5*Math.exp(-i/(sr*.055))+(b-c)*2.6*Math.exp(-i/(sr*.028))+n*.7*Math.exp(-i/(sr*.007));for(const [t,f,d,a] of deb){const u=i-t;if(u>=0&&u<d*7)s+=a*Math.sin(f*u)*Math.exp(-u/d)}o[i]=Math.tanh(s*.7)*Math.min(1,i/12)}return o}
/* la clé à chocs des puits */
export function cle(sr=32000){const r=hasard(777),N=Math.round(sr*1.05),o=new Float32Array(N);let ph=0,b=0,h=0;for(let i=0;i<N;i++){const t=i/N,v=t<.12?t/.12:t>.86?Math.max(0,(1-t)/.14):1,f=26*(.55+.45*v);ph+=f/sr;const u=(ph%1)/f*sr,n=r()*2-1;b+=(n-b)*.4;h+=(b-h)*.03;const c=t>.2&&t<.9?Math.exp(-u/(sr*.0045))*(Math.sin(u*.62)+Math.sin(u*.97)*.7+Math.sin(u*.23)*1.1):0;o[i]=Math.tanh(c*.8+(b-h)*.32*v+Math.sin(i*2*Math.PI*(1500+900*v)/sr*1)*.03*v)*.8*Math.min(1,v*2)}return o}

/* ---------- dans le fil à part ---------- */
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=async({data:{id,quoi,nom,pot,vite,char}})=>{await empreintes();const env=[],rep=(cle,d,x={})=>{postMessage({id,cle,d,...x},[d.buffer])};
 if(quoi==='moteur'){(vite?[1,3,5]:[0,1,2,3,4,5,6]).forEach(i=>{for(const c of vite?[1]:[1,0]){const b=boucle(nom,REGIMES[i],c,pot,32000,vite?.8:1.15,char);rep('m',b.d,{rpm:b.rpm,i,c})}});postMessage({id,cle:'fini'})}
 else{rep('av',crissement('av'));rep('ar',crissement('ar'));rep('route',surface('route'));rep('grains',surface('grains'));rep('neige',surface('neige'));rep('souffle',surface('souffle'));rep('vibreur',surface('vibreur'));for(let i=0;i<4;i++)rep('pet'+i,petarade(32000,i+1));for(let i=0;i<3;i++)rep('tole'+i,tole(32000,i+1));for(let i=0;i<6;i++)rep('pouf'+i,pouf(32000,i+1));for(let i=0;i<6;i++)rep('crac'+i,crac(32000,i+1));rep('garg',gargouille());rep('cle',cle());postMessage({id,cle:'fini'})}};
