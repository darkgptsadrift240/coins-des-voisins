/* Les vrais dommages : ce qui plie, ce qui casse, pis ce que ça change quand tu conduis après.
   Un coup se mesure en m/s perdus d’un coup sec (delta-v). 4 m/s : un pare-chocs marqué ; 9 : le radiateur pis une roue croche ; 16 : le char est fini.
   Repère du char : a = -1 à droite … +1 à gauche ; b = +1 en avant … -1 en arrière. Roues : 0 avant gauche, 1 avant droite, 2 arrière gauche, 3 arrière droite. */
const bo=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=t=>{t=bo(t);return t*t*(3-2*t)};
export const NEUF=()=>({av:0,ar:0,ga:0,dr:0,roue:[0,0,0,0],susp:[0,0,0,0],pneu:[0,0,0,0],radia:0,moteur:0,boite:0,direction:0,echap:0,vitre:0,perdu:{},coups:0});
const R=[[1,.62],[-1,.62],[1,-.62],[-1,-.62]];
/* meca : à quel point la mécanique mange le coup (la tôle, elle, plie toujours pareil) ; renf : 0 rien, 1 cage pis barres, 2 blindé de derby (pèse plus) ; reel : 0,5 normal, 1 réaliste. Rend la liste de ce qui vient de casser */
export function choc(D,{a=0,b=1,dv=0,renf=0,reel=1,meca=1,hasard=Math.random}){const f=bo((dv-1.4)/15,0,1.4)*[1,.74,.52][renf]*reel,L=[];if(f<=.004)return{f:0,L};D.coups++;
 const l=Math.max(Math.abs(a),Math.abs(b),.01),A=a/l,B=b/l,av=sm((B-.35)/.6),ar=sm((-B-.35)/.6),co=sm((Math.abs(A)-.35)/.6),dire=(k,n)=>{if(!D.perdu[k]){D.perdu[k]=1;L.push([k,n])}};
 /* un devant déjà écrasé protège pus rien : le coup d’après rentre direct dans le radiateur pis le moteur */const mo=1-.80*D.av,mr=1-.65*D.ar;D.av=bo(D.av+f*1.05*av);D.ar=bo(D.ar+f*1.05*ar);if(A>0)D.ga=bo(D.ga+f*co*.9);else D.dr=bo(D.dr+f*co*.9);
 /* le radiateur est juste en arrière du pare-chocs */const r0=D.radia;D.radia=bo(D.radia+Math.max(0,f*av*(1-Math.abs(A)*.45)-.24*mo)*1.25*meca);if(r0<.12&&D.radia>=.12)L.push(['radia','💧 Le radiateur coule']);
 const m0=D.moteur;D.moteur=bo(D.moteur+(Math.max(0,f*av-.52*(.35+.65*mo))*.95+Math.max(0,f*ar-.95)*.2)*meca);if(m0<.25&&D.moteur>=.25)L.push(['moteur','⚙️ Le moteur a mangé un coup']);
 D.echap=bo(D.echap+f*ar*.8);if(f*ar>.42)dire('echap','🔊 L’échappement est décroché');D.boite=bo(D.boite+(Math.max(0,f-.72)*.5+Math.max(0,f*ar-.40*mr)*.35)*meca);
 /* les roues proches du coup : la suspension plie, la roue s’en va de travers */R.forEach(([x,z],i)=>{const p=bo(1-Math.hypot((A-x)*.80,(B-z)*1.10)/1.02),s=f*p;if(s<.05)return;const ro=D.roue[i],su=D.susp[i];D.susp[i]=bo(su+s*.95*meca);const sens=i<2?(B>.8?Math.sign(x)*-1:Math.sign(x)):Math.sign(x);D.roue[i]=bo(ro+sens*s*(.15+hasard()*.13)*meca,-.24,.24);if(!D.pneu[i]&&s>.34&&hasard()<(s-.2)*1.15*meca){D.pneu[i]=1;L.push(['pneu','🛞 Crevaison '+['avant gauche','avant droite','arrière gauche','arrière droite'][i]])}if(su<.45&&D.susp[i]>=.45)L.push(['susp','🔩 Suspension pliée '+(i<2?'en avant':'en arrière')])});
 D.direction=bo(D.direction+Math.max(0,f*av*Math.abs(A)-.35)*.8*meca);D.vitre=bo(D.vitre+Math.max(0,f-.18)*(av>.5?.8:.55));
 /* ce qui décolle */if(D.av>.34)dire('pcav','💥 Le pare-chocs d’avant vient de partir');if(D.ar>.34)dire('pcar','💥 Le pare-chocs d’arrière vient de partir');if(D.av>.50)dire('capot','🚗 Le capot est ouvert');if(D.ga>.15)dire('mirg','🪞 Un miroir de moins');if(D.dr>.15)dire('mird','🪞 Un miroir de moins');if(D.ar>.6)dire('coffre','🧳 Le coffre ferme pus');return{f,L}}
/* une crevaison sans coup : sur du verre, un vibreur, l’usure */
export const crever=(D,i)=>{D.pneu[i]=1};
/* ce que ça change au volant */
export function effets(D){const[a,b,c,d]=D.roue,[s0,s1,s2,s3]=D.susp,[p0,p1,p2,p3]=D.pneu;return{
 /* + : ça tire à gauche */tire:(a+b)*.42+(p0-p1)*.045+(c+d)*-.22,/* les deux roues d’avant qui se chicanent mangent de l’adhérence */
 g:[bo(1-.13*(s0+s1)-.21*(p0+p1)-1.1*Math.abs(a-b)*.5,.30,1),bo(1-.12*(s2+s3)-.21*(p2+p3)-1.1*Math.abs(c-d)*.5,.30,1)],
 P:bo(1-.52*D.moteur-.34*D.boite,.12,1),frein:bo(1-.10*(s0+s1+s2+s3)*.5-.10*(p0+p1+p2+p3)),/* l’air dans les morceaux qui pendent */air:1+.55*D.av+.18*D.ar+.12*(D.ga+D.dr)+(D.perdu.capot&&D.av<.8?.35:0),
 /* ça traîne, en m/s² */roule:.32*(p0+p1+p2+p3)+.9*(Math.abs(a)+Math.abs(b)+Math.abs(c)+Math.abs(d)),froid:bo(1-.94*D.radia,.05,1),jeu:D.direction*.5,/* la caisse penche du bord de la roue finie */penche:((p0+p2+s0+s2)-(p1+p3+s1+s3))*.010,pique:((p0+p1+s0+s1)-(p2+p3+s2+s3))*.008}}
/* une note pour les puits, l’assurance pis la fin de course */
export const caisseDe=D=>bo((D.av+D.ar+D.ga+D.dr)*.42);
export const mecaDe=D=>bo(D.moteur*.8+D.radia*.45+D.boite*.4+(D.susp[0]+D.susp[1]+D.susp[2]+D.susp[3])*.22+(D.pneu[0]+D.pneu[1]+D.pneu[2]+D.pneu[3])*.12+D.direction*.3);
/* fini : pus capable de rouler */
export const fini=D=>D.moteur>=.97||D.boite>=.95||D.susp[0]+D.susp[1]+D.susp[2]+D.susp[3]>=2.1||D.susp.filter(s=>s>.9).length>1&&D.pneu.filter(Boolean).length>1;
/* les vrais travaux d’un arrêt, avec le temps qu’une équipe prend. [clé, nom, secondes, faire] */
export function travaux(D){const T=[];if(D.pneu.some(Boolean))T.push(['pneus','Changer les pneus crevés',0]);const s=D.susp.filter(q=>q>.12).length;if(s)T.push(['susp','Bras de suspension'+(s>1?' ×'+s:''),14*s]);if(D.roue.some(q=>Math.abs(q)>.012))T.push(['roue','Redresser la direction',7]);if(D.radia>.08)T.push(['radia','Changer le radiateur',26]);if(D.moteur>.1)T.push(['moteur','Patcher le moteur',18+30*D.moteur]);if(D.av>.12||D.ar>.12||Object.keys(D.perdu).length)T.push(['caisse','Taper la carrosserie',6+10*Math.max(D.av,D.ar)]);return T}
export function reparer(D,quoi=null){const o=q=>!quoi||quoi.includes(q);if(o('pneus'))D.pneu=[0,0,0,0];if(o('susp'))D.susp=[0,0,0,0];if(o('roue')){D.roue=[0,0,0,0];D.direction=0}if(o('radia'))D.radia=0;if(o('moteur')){D.moteur=quoi?D.moteur*.35:0;D.boite=quoi?D.boite*.5:0}if(o('caisse')){D.av*=quoi?.45:0;D.ar*=quoi?.45:0;D.ga*=quoi?.45:0;D.dr*=quoi?.45:0;D.echap=0;D.vitre=0;if(!quoi)D.coups=0;D.perdu={}}return D}
