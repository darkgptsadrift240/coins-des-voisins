import re
D='/home/claude/drift/jeu-essai/'
Q="?v=2612280323'"
def ouvre(f):
    global t,F_;F_=f;t=open(D+f,encoding='utf-8').read()
def ferme():open(D+F_,'w',encoding='utf-8').write(t)
def r(a,b,c=1):
    global t
    n=t.count(a);assert n==c,(F_,n,a[:140]);t=t.replace(a,b)
ouvre('dyna.js')
i=t.index("/* le poids (kg) pis la part du poids en avant.");j=t.index("export const POINTE=")
t=t[:i]+"import {reel,ECHELLE} from './specs.js"+Q+";\n"+t[j:]
r("ADH=14.8,ECH=.00118;","CENT=100/6.2,GE=9.81/ECHELLE;/* GE : un g, dans les mètres du jeu */")
i=t.index("export const puissance=");j=t.index("/* pour les courses : la même mécanique ramenée",i)
t=t[:i]+"""export const puissance=(R,pf,kit=true,cle='')=>{const tu=pf.t||cle==='turbo';return[1,1.14,1.32][R.m||0]*(1+(cle==='turbo'?.13:.20)*(pf.t||0)+(tu?.04*(pf.e||0):0))*(1+.025*(pf.a||0))*(1+.035*(pf.l||0))*(1+(tu?.075:.035)*(pf.i||0))*(1+.05*(pf.k||0))*(kit?1+.07*(R.pu||0):1)};
/* le calage : on cherche la puissance utile qui donne au char d’origine son vrai 0 à 100. A : ce que le moteur peut tirer en première, g : ce que les pneus motrices prennent */
const CAL=new Map();const cent=(A,P,D)=>{let v=0,t=0;while(v<CENT&&t<60){v+=(Math.min(A,P/Math.max(.5,v))-D*v*v)*.01;t+=.01}return t};
function caler(c,trac){const k=c+trac;if(CAL.has(k))return CAL.get(k);const[,,kg,wf,t100,vm,,g]=reel(c),moto=/^moto/.test(c),selle=/^(quad|vtt)/.test(c),pil=moto||selle?80:75,moy=CENT/t100,mot=moto?1.7:selle&&trac==='ar'?.92:trac==='4'?1:trac==='av'?wf-.04:1-wf+.07,G=g*GE,pr=Math.max(G*mot*1.06,moy*1.28),A=moy*(kg>2500?1.45:1.75),V=vm/6.2;let a=.2,b=600;for(let i=0;i<44;i++){const P=(a+b)/2;cent(Math.min(A,pr),P,P/V**3)>t100?a=P:b=P}const P=(a+b)/2,o={P,A,pr,G,V,D:P/V**3,pil,kg,wf};CAL.set(k,o);return o}
/* tout ce qu’il faut pour un char : a0 = ce que les roues peuvent mettre à terre, P = la puissance, D = l’air, V = la pointe */
export function profil(cle,T,R={},pf={},kit=true,trac='ar'){const S=reel(cle),C=caler(cle,trac),H=puissance(R,pf,kit,cle),kg=C.kg*(1-(kit?.05*(R.po||0):0))*(1-.035*(pf.w||0)),al=(C.kg+C.pil)/(kg+C.pil),P=C.P*H*al,D=C.D*al*(kit?1+.035*(R.ap||0):1)*(1+.03*(pf.z||0)),rap=kit?[1,.90,1.12][R.rp||0]:1,Vp=Math.cbrt(P/D),V=Math.min(66,Vp,C.V*Math.pow(H,.36)*rap*1.01),
  G=C.G*(kit?[1,1.04,.90][R.pn||0]*(1+.015*(R.ap||0)):1)*(1+.075*(pf.q||0))*(1+.02*(pf.u||0))*(1-.02*(pf.c||0)),veut=C.A*Math.pow(H,.85)*al/rap,a0=Math.min(veut,C.pr*(G/C.G)*(1+.07*(pf.g||0))*(kit?[1,1.05,1.03][R.df||0]:1)),lag0=cle==='turbo'?.30:0;
 return{cle,H,kg:Math.round(kg),hp:Math.round(S[0]*H),tq:S[1]*H,a0,P,D,V,Vp,G,trac,wf:C.wf,/* la décélération à fond, à 100 km/h */fr:CENT*CENT/(2*S[6]/ECHELLE)*(1+.05*(kit?R.fr||0:0))*(1+.05*(pf.f||0))*Math.pow(G/C.G,.8)*Math.pow(al,.25),/* ce que le turbo donne, pis le temps qu’il prend à souffler */lag:pf.t?(.15*pf.t)/(1+.15*pf.t)+.05*pf.t+lag0*.6:lag0,tau:pf.t||lag0?(.34+.24*(pf.t||1.6))/(1+.55*(pf.e||0)):1,appui:.0005*(pf.z||0)+(kit?.0003*(R.ap||0):0),roulis:1-.20*(pf.u||0),nitro:pf.n||0,veut}}
/* l’accélération possible à une vitesse, le moteur donnant la part « pc » de sa puissance */
export const pousse=(F,v,pc=1,sup=1)=>Math.min(F.a0*Math.min(1.18,sup),F.P*pc*sup/Math.max(.5,v))-F.D*v*v;
/* les freins : un peu moins de mordant à basse vitesse, l’air aide en haut */
export const arret=(F,v)=>F.fr*(.965+.0045*v)+F.D*v*v;
"""+t[j:]
i=t.index("/* la fiche : 0-100, pointe");j=t.index("/* un pneu : la force selon",i)
t=t[:i]+"""/* la fiche : 0-100, pointe, reprise 80-120, freinage 100-0, tenue en g */
export function fiche(F){let v=0,t=0,t100=0,t80=0,t120=0;while(t<60&&v<20){const p=v/F.V;v+=pousse(F,v)*(p>.98?.2:1)*.01;t+=.01;if(!t80&&v*6.2>=80)t80=t;if(!t100&&v*6.2>=100)t100=t;if(!t120&&v*6.2>=120)t120=t;if(v>=F.V*.985)break}let d=0;v=CENT;while(v>0){d+=v*.01;v-=arret(F,v)*.01}
 return{hp:F.hp,kg:F.kg,couple:Math.round(F.tq),t100:t100?+t100.toFixed(1):null,rep:t120&&t80?+(t120-t80).toFixed(1):null,vmax:Math.round(F.V*6.2),frein:Math.round(d*ECHELLE),g:+(F.G/GE).toFixed(2)}}
"""+t[j:]
r("sr=Math.atan2(vy-b*rot,uu),","sr=Math.atan2(vy-b*rot,uu),gf=e.gf??1,gr=e.gr??1,")
r("const Ff=-G*Nf*mf*pneu(sf),Fr=-G*Nr*mr*pneu(sr)*(1+.16*e.aide);","const Ff=-G*gf*Nf*mf*pneu(sf),Fr=-G*gr*Nr*mr*pneu(sr)*(1+.16*e.aide);")
ferme()
ouvre('dyno.js')
print(re.findall(r"import[^\n]*dyna[^\n]*",t)[:2],re.findall(r"M_S=[^,;]*",t))
r("fr=Math.min(F.fr+.42*v,F.G*1.45*(1+F.appui*v*v))","fr=arret(F,v)*.92")
t=t.replace("pousse,","pousse,arret,",1) if "pousse," in t else t
r("pu:['d’origine','+20 %','+40 %','+60 %']","pu:['d’origine','+7 %','+14 %','+21 %']")
ferme()
ouvre('autos.js')
print(re.findall(r"import[^\n]*dyna[^\n]*",t)[:2])
ferme()
