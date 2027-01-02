/* La physique des chars en balade : la puissance contre l’air pis le poids, des pneus qui collent, glissent pis se replacent, le poids qui s’en va en avant quand tu freines.
   Modèle à deux essieux, formule « magique » des pneus en version simple (les travaux publics de Pacejka, pis la page de Marco Monster) : écrit ici au complet.
   Vitesses en unités du jeu : 1 unité = 6,2 km/h au cadran. */
const borne=(v,a,b)=>v<a?a:v>b?b:v,mel=(a,b,t)=>a+(b-a)*t;
import {reel,ECHELLE} from './specs.js?v=2701021059';
import {auSec} from './pneus.js?v=2701021059';
export const POINTE=13.5*2.87;const CENT=100/6.2,GE=9.81/ECHELLE;/* GE : un g, dans les mètres du jeu */
/* ce que les pièces donnent en puissance : moteur monté, turbo, puce */
export const puissance=(R,pf,kit=true,cle='')=>{const tu=pf.t||cle==='turbo';return[1,1.14,1.32][R.m||0]*(1+(cle==='turbo'?.13:.20)*(pf.t||0)+(tu?.04*(pf.e||0):0))*(1+.025*(pf.a||0))*(1+.02*(R.fi||0))*(1+.035*(pf.l||0))*(1+(tu?.075:.035)*(pf.i||0))*(1+.05*(pf.k||0))*(kit?1+.07*(R.pu||0):1)};
/* le calage : on cherche la puissance utile qui donne au char d’origine son vrai 0 à 100. A : ce que le moteur peut tirer en première, g : ce que les pneus motrices prennent */
const CAL=new Map();const cent=(A,P,D,but=CENT)=>{let v=0,t=0;while(v<but&&t<60){v+=(Math.min(A,P/Math.max(.5,v))-D*v*v)*.01;t+=.01}return t};
function caler(c,trac){const k=c+trac;if(CAL.has(k))return CAL.get(k);const[hp,,kg,wf,t100,vm,,g]=reel(c),moto=/^moto/.test(c),selle=/^(quad|vtt)/.test(c),pil=moto||selle?80:75,moy=CENT/t100,mot=moto?1.7:selle&&trac==='ar'?.92:trac==='4'?1:trac==='av'?wf-.04:1-wf+.07,G=g*GE,pr=Math.max(G*mot*1.06,moy*1.28),A=moy*(kg>2500?1.45:1.75),V=vm/6.2,/* l’air : ce que la vraie puissance pousse à la vraie pointe */Dr=hp*745.7*.84/(kg+pil)/ECHELLE**2/V**3,air=P=>Math.min(Dr,.93*P/V**3);const but=Math.min(CENT,V*.955);let a=.2,b=260;for(let i=0;i<44;i++){const P=(a+b)/2;cent(Math.min(A,pr),P,air(P),but)>t100?a=P:b=P}const P=(a+b)/2,o={P,A,pr,G,V,D:air(P),pil,kg,wf};CAL.set(k,o);return o}
/* tout ce qu’il faut pour un char : a0 = ce que les roues peuvent mettre à terre, P = la puissance, D = l’air, V = la pointe */
export function profil(cle,T,R={},pf={},kit=true,trac='ar'){const S=reel(cle),C=caler(cle,trac),H=puissance(R,pf,kit,cle),kg=C.kg*(1-(kit?.05*(R.po||0):0))*(1-.035*(pf.w||0))+[0,48,165][R.rf||0]/* les renforts pèsent */,al=(C.kg+C.pil)/(kg+C.pil),P=C.P*H*al,D=C.D*al*(kit?1+.035*(R.ap||0):1)*(1+.03*(pf.z||0)),rap=kit?[1,.90,1.12][R.rp||0]:1,Vp=C.V*Math.cbrt(P/C.P*C.D/D),V=Math.min(66,Vp*(rap>1?1.02:1),C.V*Math.pow(H,.36)*rap*1.01),
  G=C.G*auSec(R.gm||0)*(kit?[1,1.04,.90][R.pn||0]*(1+.015*(R.ap||0)):1)*(1+.075*(pf.q||0))*(1+.02*(pf.u||0))*(1-.02*(pf.c||0)),veut=C.A*Math.pow(H,.85)*al/rap,a0=Math.min(veut,C.pr*(G/C.G)*(1+.07*(pf.g||0))*(kit?[1,1.05,1.03][R.df||0]:1)),lag0=cle==='turbo'?.30:0;
 return{cle,H,/* la prise d’origine, pis ce que le différentiel ajoute : la vraie physique du bois s’en sert */G0:C.G,dif:(pf.g||0)+(kit?[0,.8,.5][R.df||0]:0),gs:auSec(R.gm||0),kg:Math.round(kg),hp:Math.round(S[0]*H),tq:S[1]*H,a0,P,D,V,Vp,G,trac,wf:C.wf,/* la décélération à fond, à 100 km/h */fr:CENT*CENT/(2*S[6]/ECHELLE)*(1+.09*(kit?R.fr||0:0))*(1+.09*(pf.f||0))*Math.pow(G/C.G,.8)*Math.pow(al,.25),/* ce que le turbo donne, pis le temps qu’il prend à souffler */lag:pf.t?(.15*pf.t)/(1+.15*pf.t)+.05*pf.t+lag0*.6:lag0,tau:pf.t||lag0?(.34+.24*(pf.t||1.6))/(1+.55*(pf.e||0)):1,appui:.0005*(pf.z||0)+(kit?.0003*(R.ap||0):0),roulis:1-.20*(pf.u||0),nitro:pf.n||0,veut}}
/* ce que le différentiel change quand ça glisse. Les cinq premiers chars de drift partent avec un différentiel ouvert qui colle un peu plus ; les autres gardent leur façon d’avant tant que tu y touches pas */
const CINQ=new Set(['glisse','panda','rotor','turbo','roadster']);export const diffGlisse=(c,df)=>(CINQ.has(c)?[1.12,1,.86]:[1,.91,.79])[df||0];
/* l’accélération possible à une vitesse, le moteur donnant la part « pc » de sa puissance */
export const pousse=(F,v,pc=1,sup=1)=>Math.min(F.a0*Math.min(1.18,sup),F.P*pc*sup/Math.max(.5,v))-F.D*v*v;
/* les freins : un peu moins de mordant à basse vitesse, l’air aide en haut */
export const arret=(F,v)=>F.fr*(.95+.0045*v)+Math.min(1,F.D*v*v*.5);
/* pour les courses : la même mécanique ramenée à un seul chiffre */export const extra=pf=>Math.pow((1+.05*(pf.a||0))*(1+.05*(pf.l||0))*(1+.05*(pf.i||0))*(1+.06*(pf.k||0))*(1+(pf.t?.04*(pf.e||0):0))*(1+.05*(pf.w||0)),.42),collant=pf=>(1+.045*(pf.q||0))*(1+.015*(pf.u||0))*(1+.015*(pf.z||0));
/* la fiche : 0-100, pointe, reprise 80-120, freinage 100-0, tenue en g */
export function fiche(F){let v=0,t=0,t100=0,t80=0,t120=0;while(t<60&&v<20){const p=v/F.V;v+=pousse(F,v)*(p>.98?.2:1)*.01;t+=.01;if(!t80&&v*6.2>=80)t80=t;if(!t100&&v*6.2>=100)t100=t;if(!t120&&v*6.2>=120)t120=t;if(v>=F.V*.985)break}let d=0;v=CENT;while(v>0){d+=v*.01;v-=arret(F,v)*.01}
 return{hp:F.hp,kg:F.kg,couple:Math.round(F.tq),t100:t100?+t100.toFixed(1):null,rep:t120&&t80?+(t120-t80).toFixed(1):null,vmax:Math.round(F.V*6.2),frein:Math.round(d*ECHELLE),g:+(F.G/GE).toFixed(2)}}
/* un pneu : la force selon l’angle de glisse ; ça monte, ça plafonne vers 8°, pis ça redescend un peu */
const B=13,C=1.42,pneu=a=>Math.sin(C*Math.atan(B*a));
/* un pas de conduite. e : v, lat (de travers, à l’essieu arrière), rot, volant (-1 à 1), L (empattement), G (adhérence), ax (accélération), fx (0-1 : ce que les roues motrices prennent), direct (vrai volant), aide (0-1)
   rend lat, rot, sous (l’avant qui tire tout droit), sur (l’arrière qui part), perte (vitesse mangée par les pneus) */
export function virer(e,F,dt){const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n,L=e.L,b=L*F.wf,a=L-b,u=Math.abs(e.v),sg=e.v<0?-1:1,G=e.G,/* le poids se promène */tr=borne(-e.ax/G*.20,-.16,.20),Nf=F.wf+tr,Nr=1-Nf,w=borne((u-2.6)/3.6,0,1);
 /* le braquage : aux flèches pis à la manette, on donne juste ce que les pneus d’en avant peuvent prendre */const geo=Math.atan(L*G/Math.max(1.5,u*u)),dm=e.direct?.74-.44*Math.min(1,u/14):Math.min(.76,geo*1.02+.128*w),d0=e.volant*dm;
 let lat=e.lat,rot=e.rot,S=0,U=0,pe=0;const k2=a*b*1.12;
 if(w>0&&sg>0)for(let i=0;i<n;i++){let vy=lat+b*rot;const uu=Math.max(2.6,u),sr=Math.atan2(vy-b*rot,uu),gf=e.gf??1,gr=e.gr??1,/* un bon chauffeur contrebraque tout seul un peu */d=d0-e.aide*borne(sr,-.5,.5)*.75,sf=Math.atan2(vy+a*rot,uu)-d;
   let mr=1,mf=1;if(F.trac==='ar')mr=Math.sqrt(1-Math.min(.80,e.fx*e.fx*.80));else if(F.trac==='av')mf=Math.sqrt(1-Math.min(.62,e.fx*e.fx*.62));else mr=mf=Math.sqrt(1-Math.min(.30,e.fx*e.fx*.30));if(e.main)mr*=.35;
   const Ff=-G*gf*Nf*mf*pneu(sf),Fr=-G*gr*Nr*mr*pneu(sr)*(1+.16*e.aide);vy+=(Ff*Math.cos(d)+Fr-rot*e.v)*h;rot+=(a*Ff*Math.cos(d)-b*Fr)/k2*h;
   /* l’antidérapage : si ça vire plus que demandé, ça freine la rotation */if(e.aide>0){const lim=Math.min(Math.abs(e.v/L*Math.tan(d0)),G/uu*1.02)+.03;if(Math.abs(rot)>lim)rot+=(Math.sign(rot)*lim-rot)*Math.min(1,h*9*e.aide)}
   lat=vy-b*rot;pe+=Math.abs(Ff*Math.sin(d))*h;S=Math.max(S,Math.abs(sr));U=Math.max(U,Math.abs(sf))}
 /* tout lentement : les roues roulent sans glisser */const rk=e.v/L*Math.tan(d0),rc=e.rot+(rk-e.rot)*Math.min(1,dt*12);if(w<=0||sg<0){rot=borne(rc,-G/Math.max(1.4,u),G/Math.max(1.4,u));lat=e.lat*Math.exp(-dt*12)}else if(w<1){rot=mel(rc,rot,w);lat*=Math.pow(w,dt*8)}
 return{lat,rot,sous:borne((U-.13)/.10,0,1)*w,sur:borne((S-.12)/.12,0,1)*w,derive:S,perte:pe}}
