/* Le territoire de chasse : 1,2 km sur 1,2 km de vraie forêt laurentienne. Montagne au nord-ouest, lac, étang de castor, ruisseau, champ abandonné, coupe forestière, camp.
   Une scène à part : quand t’es dedans, rien du village roule, pis quand t’es au village, rien d’ici roule. */
import * as THREE from 'three';
import {chargerArbres,uArbre} from './arbres.js?v=2701020818';
import {coniferes,opaque_} from './conifere.js?v=2701020818';
import {voute,fondu,regler,matEau,roche,matRoche} from './nature.js?v=2701020818';
import {meteo} from './meteo.js?v=2701020818';
export const L=1200,D2=L/2,PAS=2,NG=L/PAS+1,BORD=560;
const PI=Math.PI,borne=(x,a,b)=>x<a?a:x>b?b:x,S=(a,b,x)=>{const t=borne((x-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
export const h2=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const bz=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let f=x-i,g=z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=h2(i,j),b=h2(i+1,j),c=h2(i,j+1),d=h2(i+1,j+1);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g};
export const fbm=(x,z,n=4)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*bz(x,z);t+=a;a*=.5;x=x*2.03+17.1;z=z*2.03+5.7}return s/t};
/* ---------- la carte du coin ---------- */
export const LAC={x:-190,z:-150,rx:128,rz:84,n:13},ETANG={x:270,z:-270,rx:50,rz:38,n:21},CHAMP={x:165,z:190,r:92},COUPE={x:-330,z:250,r:120},CAMP={x:38,z:52};
/* le poste de tir de loin : le cran au nord-ouest du lac. On tire vers le sud-ouest : pas de sentier ni de camp en avant, une côte pour arrêter les balles */export const LOIN={x:-260,z:-280,dx:-.258819,dz:.965926,D:[[200,2.2,.15],[300,-2.4,.20],[400,2.6,.25],[500,-3,.30],[600,1,.40]]};
/* le ruisseau : de l’étang au lac, pis du lac vers le bas du territoire ; [x,z,niveau] */
const RU=[[[238,-250,21],[200,-222,20.4],[150,-232,19.2],[104,-206,18],[58,-214,16.8],[10,-190,15.4],[-34,-184,14.2],[-76,-168,13]],[[-84,-108,13],[-46,-74,12.5],[-22,-28,12],[-52,14,11.4],[-28,62,10.9],[-60,112,10.4],[-34,166,9.9],[-72,226,9.3],[-46,292,8.7],[-92,360,8.1],[-64,430,7.4],[-104,500,6.8],[-90,600,6]],/* le ruisselet du camp : il part de la butte de l’est, frôle la clairière pis tombe dans l’autre par une coulée */[[104,6,26.4],[84,20,25.2],[70,33,22.9],[60,45,19.9],[57,57,18.95],[48,69,18.75],[32,75,18.5],[14,69,18.05],[-4,60,17.0],[-18,55,14.3],[-29,56,11.7],[-39,61,10.9]]];
/* on arrondit les coins */const lisser=P=>{let Q=P;for(let t=0;t<3;t++){const R=[Q[0]];for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1];R.push(a.map((v,k)=>v*.75+b[k]*.25),a.map((v,k)=>v*.25+b[k]*.75))}R.push(Q.at(-1));Q=R}return Q};
export const RUS=RU.map(lisser);const LARG=[1.7,3.4];
/* les sentiers : le camp, le champ, le lac, la coupe, l’étang */
export const SENTIERS=[[[38,52],[70,78],[104,120],[140,160],[165,190]],[[38,52],[14,30],[-4,2],[-14,-40],[-40,-96],[-64,-86],[-78,-70],[-120,-52],[-170,-52],[-226,-50],[-290,-80]],[[-120,-52],[-160,10],[-210,80],[-262,150],[-330,250]],[[38,52],[86,20],[128,-40],[170,-110],[214,-180],[262,-222]],[[165,190],[90,260],[24,330],[-20,380]]].map(p=>lisser(p.map(q=>[...q,0])));
function pres(P,x,z){let m=1e9,k=0,n=0,cx=0,cz=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=borne(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),X=a[0]+dx*t-x,Z=a[1]+dz*t-z,d=X*X+Z*Z;if(d<m){m=d;n=a[2]+(b[2]-a[2])*t;const q=Math.sqrt(l);cx=dx/q;cz=dz/q;k=i}}return[Math.sqrt(m),n,cx,cz,k]}
/* une grille grossière des distances : le ruisseau pis les sentiers, pour pas tout recalculer */
const ov=(o,x,z)=>{const dx=(x-o.x)/o.rx,dz=(z-o.z)/o.rz,r=Math.hypot(dx,dz)||1e-6,a=Math.atan2(dz,dx);return(r-(1+.16*Math.sin(a*3+o.x)+.09*Math.sin(a*5+1.3)+.05*Math.sin(a*9+o.z)))*Math.min(o.rx,o.rz)};/* < 0 : dans l’eau, en mètres à peu près */
export const lacA=(x,z)=>ov(LAC,x,z),etangA=(x,z)=>ov(ETANG,x,z);
function brut(x,z){let h=15+30*fbm(x/330+4,z/330+9,3)+9*fbm(x/95+31,z/95,3)-7+1.5*fbm(x/23,z/23+7,2);/* la montagne du nord-ouest, la butte de l’est */
 h+=52*Math.pow(Math.max(0,1-Math.hypot((x+430)/300,(z+440)/260)),1.4)+26*Math.pow(Math.max(0,1-Math.hypot((x-430)/230,(z-60)/210)),1.5)+20*Math.pow(Math.max(0,1-Math.hypot((x+470)/170,(z-20)/190)),1.6);return h}
export const H=new Float32Array(NG*NG),BI=new Uint8Array(NG*NG*4);/* BI : bois, herbe, vase, eau (profondeur ×40) */
export const NIV=new Float32Array(NG*NG);/* le niveau de l’eau à cet endroit, -99 si y en a pas */
let faitTout=false;
export async function creuser(avance){if(faitTout)return;for(let j=0;j<NG;j++){const z=j*PAS-D2;if(j%60===0){avance?.(j/NG);await new Promise(r=>setTimeout(r))}for(let i=0;i<NG;i++){const x=i*PAS-D2,k=j*NG+i;let h=brut(x,z),n=-99,vase=0;
   /* autour de l’eau, le terrain descend doucement vers le bord */for(const[o,f]of[[LAC,7],[ETANG,2.4]]){const d=ov(o,x,z);if(d<70){const fond=o.n-.12-Math.min(f,Math.max(0,-d)*.20)+(d>0?d*.07+.10:0);h=mix(fond,h,S(1,70,d));if(d<3)n=o.n;vase=Math.max(vase,S(o===ETANG?20:5,0,Math.abs(d)))}}
   for(let r=0;r<2;r++){const P=RUS[r],x0=r?-150:-90,x1=r?20:260;if(x<x0||x>x1||(r?z<-125:z>-150||z<-290))continue;const[d,nv]=pres(P,x,z);if(d<46){const w=LARG[r]*(.8+.5*bz(x/17,z/17)),fond=nv-.10-Math.max(0,(1-d/w))*(r?.85:.5)+(d>w?(d-w)*.12:0);const lib=n>-90?0:1;h=mix(Math.min(fond,h),h,Math.max(S(w+.4,46,d),lib?0:1));if(d<w+2.5&&n<-90)n=nv;vase=Math.max(vase,S(w+3,w-.5,d))}}
   {const d=Math.hypot(x-CHAMP.x,z-CHAMP.z);h=mix(20.5+1.2*fbm(x/60,z/60,2),h,S(CHAMP.r*.62,CHAMP.r*1.5,d))}{const d=Math.hypot(x-CAMP.x,z-CAMP.z);h=mix(19.2,h,S(11,62,d))}
   if(x>-44&&x<110&&z>0&&z<82){const[d,nv]=pres(RUS[2],x,z),w=1.25+.35*bz(x/9,z/9),R=7+Math.max(0,h-nv)*1.75;if(d<R){const fond=nv-.10-Math.max(0,1-d/w)*.40+(d>w?(d-w)*.10:0);h=mix(Math.min(fond,h),h,S(w+.3,R,d));if(d<w+1.8&&n<-90)n=nv;vase=Math.max(vase,S(w+1.6,w-.4,d))}}
   H[k]=h;NIV[k]=n;const eau=n>-90?Math.max(0,n-h):0,cl=clairiere(x,z);BI[k*4]=255*borne(1-cl,0,1);BI[k*4+1]=255*cl;BI[k*4+2]=255*Math.max(vase,eau>0?1:0);BI[k*4+3]=Math.min(255,eau*40)}}
 /* les sentiers : un peu tapés, sans herbe */for(const P of SENTIERS)for(const p of P){for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const i=Math.round((p[0]+D2)/PAS)+a,j=Math.round((p[1]+D2)/PAS)+b;if(i<0||j<0||i>=NG||j>=NG)continue}}
 faitTout=true;avance?.(1)}
export function clairiere(x,z){const n=(fbm(x/26,z/26,2)-.5)*26;return Math.max(S(CHAMP.r+8,CHAMP.r-6,Math.hypot(x-CHAMP.x,z-CHAMP.z)+n),S(17,11,Math.hypot(x-CAMP.x,z-CAMP.z)+n*.25),.72*S(COUPE.r+8,COUPE.r-8,Math.hypot(x-COUPE.x,z-COUPE.z)+n),.9*S(26,10,etangA(x,z)+n*.3)*S(-2,2,etangA(x,z)))}
const lireG=(A,x,z,s=1,o=0)=>{const u=borne((x+D2)/PAS,0,NG-1.001),v=borne((z+D2)/PAS,0,NG-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*NG+i;return(A[k*s+o]*(1-f)+A[(k+1)*s+o]*f)*(1-g)+(A[(k+NG)*s+o]*(1-f)+A[(k+NG+1)*s+o]*f)*g};
export const hauteur=(x,z)=>lireG(H,x,z);
export const eauA=(x,z)=>{const i=Math.round(borne((x+D2)/PAS,0,NG-1)),j=Math.round(borne((z+D2)/PAS,0,NG-1)),n=NIV[j*NG+i];return n<-90?0:Math.max(0,n-hauteur(x,z))};/* profondeur, en mètres */
export const niveauEau=(x,z)=>{const i=Math.round(borne((x+D2)/PAS,0,NG-1)),j=Math.round(borne((z+D2)/PAS,0,NG-1));return NIV[j*NG+i]};
export const pente=(x,z)=>Math.hypot(hauteur(x+1.5,z)-hauteur(x-1.5,z),hauteur(x,z+1.5)-hauteur(x,z-1.5))/3;
export const sentierA=(x,z)=>{let m=1e9;for(const P of SENTIERS){const d=pres(P,x,z)[0];if(d<m)m=d}return m};
/* quel genre de coin c’est */
export function milieu(x,z){if(eauA(x,z)>.12)return lacA(x,z)<4?'lac':etangA(x,z)<4?'etang':'ruisseau';if(etangA(x,z)<26)return'marais';const c=Math.hypot(x-COUPE.x,z-COUPE.z);if(c<COUPE.r)return'coupe';if(Math.hypot(x-CHAMP.x,z-CHAMP.z)<CHAMP.r+4)return'champ';if(Math.hypot(x-CAMP.x,z-CAMP.z)<20)return'camp';if(lacA(x,z)<16)return'rive';const h=hauteur(x,z);if(h>58)return'sommet';const f=foretA(x,z);return f<.36?'erabliere':f<.60?'mixte':'sapiniere'}
/* 0 : feuillus, 1 : résineux */const foretA=(x,z)=>borne(fbm(x/140+50,z/140+20,3)*1.25-.12+S(42,66,hauteur(x,z))*.5+S(60,8,Math.min(lacA(x,z),etangA(x,z)))*.35,0,1);
/* les essences : [nom, forme 3D (0-2 feuillus, 3-5 résineux), hauteur, largeur] */
export const ESS={sapin:['Sapin baumier',4,13,4.3],epinette:['Épinette blanche',3,17,4.6],epinetten:['Épinette noire',3,11,2.6],pruche:['Pruche du Canada',5,18,5.6],cedre:['Thuya occidental (cèdre)',4,9,3.4],pin:['Pin blanc',5,24,6.6],meleze:['Mélèze laricin',5,14,4],erable:['Érable à sucre',0,18,9.5],erabler:['Érable rouge',1,15,8.4],hetre:['Hêtre à grandes feuilles',0,17,9],merisier:['Bouleau jaune (merisier)',1,18,9],bouleau:['Bouleau blanc',2,15,6.2],tremble:['Peuplier faux-tremble',2,17,6.4],frene:['Frêne noir',1,15,7]};
const CH={sapiniere:['sapin','sapin','sapin','epinette','epinette','bouleau','pruche','epinetten'],mixte:['sapin','epinette','bouleau','merisier','erabler','sapin','tremble','pruche','pin'],erabliere:['erable','erable','erable','hetre','merisier','erabler','sapin','frene'],sommet:['epinetten','sapin','epinette','bouleau'],rive:['cedre','sapin','epinette','bouleau','cedre','frene','pin'],marais:['epinetten','meleze','cedre','epinetten'],coupe:['tremble','bouleau','sapin','erabler','tremble'],champ:['sapin','tremble','bouleau']};
const TU=60,NT=L/TU;/* les carreaux */
export const TUILES=Array.from({length:NT*NT},(_,i)=>({i,x:(i%NT+.5)*TU-D2,z:((i/NT|0)+.5)*TU-D2,A:null,o:null,P:null}));
export const tuileA=(x,z)=>{const i=Math.floor((x+D2)/TU),j=Math.floor((z+D2)/TU);return i<0||j<0||i>=NT||j>=NT?null:TUILES[j*NT+i]};
/* les arbres d’un carreau : toujours les mêmes, à la même place. a = [x,z,h,w] + y,a,e,ess,r */
export function arbresDe(t){if(t.A)return t.A;const A=t.A=[],P=[],p=4.15,n=Math.round(TU/p);t.P=P;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const gx=t.x-TU/2+(i+.5)*TU/n,gz=t.z-TU/2+(j+.5)*TU/n,u=h2(gx*1.13,gz*.71),v=h2(gz*1.7,gx*.93),q=h2(gx*.37+9,gz*2.1),r=h2(gz*.41,gx*3.3),x=gx+(u-.5)*p*.92,z=gz+(v-.5)*p*.92;if(Math.hypot(x,z)>D2*1.02)continue;
   if(eauA(x,z)>.02||niveauEau(x,z)-hauteur(x,z)>-.18&&niveauEau(x,z)>-90)continue;const m=milieu(x,z),c=clairiere(x,z),s=sentierA(x,z);if(s<1.5||m==='camp'&&Math.hypot(x-CAMP.x,z-CAMP.z)<13)continue;
   const den=m==='champ'?.035:m==='coupe'?.42:m==='marais'?.22:m==='erabliere'?.56:m==='sommet'?.64:.80,creux=S(.60,.74,fbm(x/19+3,z/19,2));if(q>den*(1-.62*creux))continue;const K=CH[m]||CH.mixte,e=K[Math.floor(r*K.length)],E=ESS[e],g=h2(x*3.1,z*1.3);
   /* des jeunes, des moyens, des vieux */let k=.62+.62*g;if(q<den*.24)k=.12+.26*g;else if(q<den*.36)k=.34+.3*g;if(m==='coupe')k=g<.06?1:.12+.24*g;if(m==='sommet')k*=.62;if(m==='champ')k=.10+.24*g;const h=E[2]*k,w=E[3]*(k<.5?k*1.25:k)*(.9+.2*u)*(E[1]>2?.52:.92);const a=[x,z,h,w];a.y=hauteur(x,z)-.06;a.a=u*6.28;a.e=E[1];a.ess=e;a.r=h<3?0:Math.max(.05,h*.0125*(E[1]>2?.95:1.05));a.mort=h>6&&v>.965;A.push(a);
  }
  /* par terre : roches, troncs tombés, souches */for(let i=0;i<9;i++){const x=t.x+(h2(t.i*3.7,i)-.5)*TU,z=t.z+(h2(i*2.3,t.i)-.5)*TU,q=h2(t.i+i*.7,i*5.1),m=milieu(x,z);if(sentierA(x,z)<1.6||Math.hypot(x-CAMP.x,z-CAMP.z)<9)continue;const e=eauA(x,z);let g=null;if(m==='coupe')g=q<.75?'souche':q<.9?'tronc':'roche';else if(m==='ruisseau'||m==='rive')g=q<.8?'roche':'tronc';else if(m==='lac'||m==='etang')g=e<.6&&q<.5?'roche':null;else if(m!=='champ')g=q<.42?'roche':q<.86?'tronc':'souche';else if(q<.25)g='roche';if(g)P.push({g,x,z,y:hauteur(x,z),a:q*39%6.28,s:g==='roche'?.28+1.05*h2(x,z)**2.4:.6+.7*h2(z,x),v:Math.floor(h2(x*7,z)*3)})}
 return A}
export function autour(x,z,r){const S_=[],a=Math.floor((x-r+D2)/TU),b=Math.floor((x+r+D2)/TU),c=Math.floor((z-r+D2)/TU),d=Math.floor((z+r+D2)/TU);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)if(i>=0&&j>=0&&i<NT&&j<NT)S_.push(TUILES[j*NT+i]);return S_}
/* combien de bois entre deux points : 0 à découvert, 1 bouché ; l’hiver on voit plus loin dans les feuillus */
export function couvert(x0,z0,x1,z1,saison=2){const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/12));let s=0;for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,m=milieu(x,z);s+=({sapiniere:.115,mixte:.08,erabliere:saison===0?.030:.05,rive:.07,sommet:.07,marais:.05,coupe:.05,camp:.02,champ:.006,lac:0,etang:0,ruisseau:.02})[m]??.06}return 1-Math.exp(-s*1.05)}
