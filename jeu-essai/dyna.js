/* La physique des chars en balade : la puissance contre l’air pis le poids, des pneus qui collent, glissent pis se replacent, le poids qui s’en va en avant quand tu freines.
   Modèle à deux essieux, formule « magique » des pneus en version simple (les travaux publics de Pacejka, pis la page de Marco Monster) : écrit ici au complet.
   Vitesses en unités du jeu : 1 unité = 6,2 km/h au cadran. */
const borne=(v,a,b)=>v<a?a:v>b?b:v,mel=(a,b,t)=>a+(b-a)*t;
/* le poids (kg) pis la part du poids en avant. Le reste vient du tempérament de chaque char */
const KG={auto:1240,berline:1420,compacte:1080,hayon:1190,coupe:1390,familiale:1510,vus:1780,toutterrain:1690,fourgonnette:1950,camion:2050,gratte:2350,remorqueuse:4200,quad:290,vtt:340,vttsport:230,vttcourse:210,motoneige:260,motosport:235,mototravail:330,motoancienne:170,glisse:1290,panda:950,rotor:1270,turbo:1480};
import {APTITUDE,COTES} from './trail.js?v=2612280442';for(const c in APTITUDE)KG[c]=APTITUDE[c].kg;for(const c in COTES)KG[c]=COTES[c].kg;
export const POINTE=13.5*2.87;const ADH=14.8,ECH=.00118;
/* ce que les pièces donnent en puissance : moteur monté, turbo, puce */
export const puissance=(R,pf,kit=true)=>[1,1.28,1.66][R.m||0]*(1+.15*(pf.t||0)+(pf.t?.04*(pf.e||0):0))*(1+.05*(pf.a||0))*(1+.05*(pf.l||0))*(1+.05*(pf.i||0))*(1+.06*(pf.k||0))*(kit?1+.08*(R.pu||0):1);
/* tout ce qu’il faut pour un char : a0 = ce que les roues peuvent mettre à terre, P = la puissance, D = l’air, V = la pointe */
export function profil(cle,T,R={},pf={},kit=true,trac='ar'){const H=puissance(R,pf,kit),kg0=KG[cle]||1400,al=(kit?1+.08*(R.po||0):1)*(1+.05*(pf.w||0)),kg=kg0/al,a1=4.5*T.a*T.a,V1=POINTE*T.v,P1=.56*a1*V1,D=P1/Math.pow(1.14*V1,3)*(kit?1+.035*(R.ap||0):1)*(1+.03*(pf.z||0)),P=P1*H,Vp=Math.cbrt(P/D),rap=kit?[1,.88,1.14][R.rp||0]:1,/* le rapport long laisse le moteur aller au bout, le court plafonne avant mais tire plus fort */Vg=V1*Math.pow(H,.36)*rap,V=Math.min(52,Vp,Vg),G=ADH*T.d*(kit?[1,1.10,.90][R.pn||0]*(1+.02*(R.ap||0)):1)*(1+.055*(pf.q||0))*(1+.02*(pf.u||0)),mot=(1+.09*(pf.g||0))*(trac==='4'?1:trac==='av'?.60:.58),a0=Math.min(a1*Math.pow(H,.42)*al/Math.sqrt(rap),G*mot*(trac==='ar'?1.12:1)*.98);
 return{cle,H,kg:Math.round(kg),hp:Math.round(P1*ECH*kg0*H),a0,P:P*al,D:D*al,V,Vp,G,trac,wf:trac==='av'?.60:trac==='4'?.53:.51,fr:19*T.b*(1+.085*(kit?R.fr||0:0))*(1+.09*(pf.f||0)),/* ce que le turbo donne, pis le temps qu’il prend à souffler */lag:pf.t?(.15*pf.t)/(1+.15*pf.t)+.05*pf.t:0,tau:pf.t?(.28+.22*pf.t)/(1+.55*(pf.e||0)):1,appui:.0009*(pf.z||0)+(kit?.0005*(R.ap||0):0),roulis:1-.20*(pf.u||0),nitro:pf.n||0,veut:a1*Math.pow(H,.42)*al/Math.sqrt(rap)}}
/* l’accélération possible à une vitesse, le moteur donnant la part « pc » de sa puissance */
export const pousse=(F,v,pc=1,sup=1)=>Math.min(F.a0*Math.min(1.25,sup),F.P*pc*sup/Math.max(.5,v))-F.D*v*v;
/* pour les courses : la même mécanique ramenée à un seul chiffre */export const extra=pf=>Math.pow((1+.05*(pf.a||0))*(1+.05*(pf.l||0))*(1+.05*(pf.i||0))*(1+.06*(pf.k||0))*(1+(pf.t?.04*(pf.e||0):0))*(1+.05*(pf.w||0)),.42),collant=pf=>(1+.045*(pf.q||0))*(1+.015*(pf.u||0))*(1+.015*(pf.z||0));
/* la fiche : 0-100, pointe, reprise 80-120, freinage 100-0, tenue en g */
export function fiche(F){let v=0,t=0,t100=0,t80=0,t120=0;while(t<60&&v<20){const p=v/F.V;v+=pousse(F,v)*(p>.98?.2:1)*.01;t+=.01;if(!t80&&v*6.2>=80)t80=t;if(!t100&&v*6.2>=100)t100=t;if(!t120&&v*6.2>=120)t120=t;if(v>=F.V*.985)break}let d=0;v=100/6.2;while(v>0){d+=v*.01;v-=Math.min(F.fr+.42*v,F.G*1.45)*.01}
 return{hp:F.hp,kg:F.kg,couple:Math.round(F.hp*(1.02+.10*((F.H||1)-1))),t100:t100?+t100.toFixed(1):null,rep:t120&&t80?+(t120-t80).toFixed(1):null,vmax:Math.round(F.V*6.2),frein:Math.round(d),g:+(F.G/ADH*.92).toFixed(2)}}
/* un pneu : la force selon l’angle de glisse ; ça monte, ça plafonne vers 8°, pis ça redescend un peu */
const B=13,C=1.42,pneu=a=>Math.sin(C*Math.atan(B*a));
/* un pas de conduite. e : v, lat (de travers, à l’essieu arrière), rot, volant (-1 à 1), L (empattement), G (adhérence), ax (accélération), fx (0-1 : ce que les roues motrices prennent), direct (vrai volant), aide (0-1)
   rend lat, rot, sous (l’avant qui tire tout droit), sur (l’arrière qui part), perte (vitesse mangée par les pneus) */
export function virer(e,F,dt){const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n,L=e.L,b=L*F.wf,a=L-b,u=Math.abs(e.v),sg=e.v<0?-1:1,G=e.G,/* le poids se promène */tr=borne(-e.ax/G*.20,-.16,.20),Nf=F.wf+tr,Nr=1-Nf,w=borne((u-2.6)/3.6,0,1);
 /* le braquage : aux flèches pis à la manette, on donne juste ce que les pneus d’en avant peuvent prendre */const geo=Math.atan(L*G/Math.max(1.5,u*u)),dm=e.direct?.74-.44*Math.min(1,u/14):Math.min(.76,geo*1.02+.128*w),d0=e.volant*dm;
 let lat=e.lat,rot=e.rot,S=0,U=0,pe=0;const k2=a*b*1.12;
 if(w>0&&sg>0)for(let i=0;i<n;i++){let vy=lat+b*rot;const uu=Math.max(2.6,u),sr=Math.atan2(vy-b*rot,uu),/* un bon chauffeur contrebraque tout seul un peu */d=d0-e.aide*borne(sr,-.5,.5)*.75,sf=Math.atan2(vy+a*rot,uu)-d;
   let mr=1,mf=1;if(F.trac==='ar')mr=Math.sqrt(1-Math.min(.80,e.fx*e.fx*.80));else if(F.trac==='av')mf=Math.sqrt(1-Math.min(.62,e.fx*e.fx*.62));else mr=mf=Math.sqrt(1-Math.min(.30,e.fx*e.fx*.30));if(e.main)mr*=.35;
   const Ff=-G*Nf*mf*pneu(sf),Fr=-G*Nr*mr*pneu(sr)*(1+.16*e.aide);vy+=(Ff*Math.cos(d)+Fr-rot*e.v)*h;rot+=(a*Ff*Math.cos(d)-b*Fr)/k2*h;
   /* l’antidérapage : si ça vire plus que demandé, ça freine la rotation */if(e.aide>0){const lim=Math.min(Math.abs(e.v/L*Math.tan(d0)),G/uu*1.02)+.03;if(Math.abs(rot)>lim)rot+=(Math.sign(rot)*lim-rot)*Math.min(1,h*9*e.aide)}
   lat=vy-b*rot;pe+=Math.abs(Ff*Math.sin(d))*h;S=Math.max(S,Math.abs(sr));U=Math.max(U,Math.abs(sf))}
 /* tout lentement : les roues roulent sans glisser */const rk=e.v/L*Math.tan(d0),rc=e.rot+(rk-e.rot)*Math.min(1,dt*12);if(w<=0||sg<0){rot=borne(rc,-G/Math.max(1.4,u),G/Math.max(1.4,u));lat=e.lat*Math.exp(-dt*12)}else if(w<1){rot=mel(rc,rot,w);lat*=Math.pow(w,dt*8)}
 return{lat,rot,sous:borne((U-.13)/.10,0,1)*w,sur:borne((S-.12)/.12,0,1)*w,derive:S,perte:pe}}
