/* Le vrai ciel au-dessus du village : où sont la lune, les planètes pis les étoiles à cette date-là, à cette heure-là.
   Formules publiques (Meeus, éléments orbitaux du JPL) ; étoiles, constellations pis objets de Messier : d3-celestial d’Olaf Frohn (BSD). Précis à une fraction de degré, en masse pour viser. */
const R=Math.PI/180,D=180/Math.PI,m360=a=>((a%360)+360)%360,sd=a=>Math.sin(a*R),cd=a=>Math.cos(a*R),td=a=>Math.tan(a*R);
/* le village, arrondi : 47° nord, 71° ouest */
export const LAT=47,LON=-71.2;
export const jd=t=>t/864e5+2440587.5;
export const siecles=t=>(jd(t)-2451545)/36525;
export const temps=t=>m360(280.46061837+360.98564736629*(jd(t)-2451545)+LON);/* l’heure des étoiles, en degrés */
/* ascension droite et déclinaison → hauteur et direction (0 = nord, 90 = est) */
export function altaz(ra,de,t){const h=temps(t)-ra,a=Math.asin(sd(de)*sd(LAT)+cd(de)*cd(LAT)*cd(h))*D,z=Math.atan2(-cd(de)*sd(h),sd(de)*cd(LAT)-cd(de)*cd(h)*sd(LAT))*D;return{alt:a,az:m360(z)}}
/* les étoiles bougent un peu depuis l’an 2000 */
export function precession(ra,de,t){const a=siecles(t)*100;return[m360(ra+(3.075+1.336*sd(ra)*td(Math.max(-80,Math.min(80,de))))*15*a/3600),de+20.04*cd(ra)*a/3600]}
const obliq=T=>23.4393-.0130*T,equat=(l,b,T)=>{const e=obliq(T);return[m360(Math.atan2(sd(l)*cd(e)-td(b)*sd(e),cd(l))*D),Math.asin(sd(b)*cd(e)+cd(b)*sd(e)*sd(l))*D]};
export function soleil(t){const T=siecles(t),M=357.5291+35999.0503*T,L=280.4665+36000.7698*T,C=(1.9146-.0048*T)*sd(M)+.02*sd(2*M),l=m360(L+C-.0057),[ra,de]=equat(l,0,T);return{ra,de,l,b:0,r:1.00014-.01671*cd(M)-.00014*cd(2*M)}}
/* la lune : les plus gros termes ; une petite correction parce qu’on la regarde du sol pis pas du centre de la terre */
export function lune(t){const T=siecles(t),Lp=218.3165+481267.8813*T,Dm=297.8502+445267.1115*T,M=357.5291+35999.0503*T,Mp=134.9634+477198.8676*T,F=93.2721+483202.0175*T;
 const l=Lp+6.2888*sd(Mp)+1.2740*sd(2*Dm-Mp)+.6583*sd(2*Dm)+.2136*sd(2*Mp)-.1851*sd(M)-.1143*sd(2*F)+.0588*sd(2*Dm-2*Mp)+.0572*sd(2*Dm-M-Mp)+.0533*sd(2*Dm+Mp)+.0458*sd(2*Dm-M)-.0409*sd(M-Mp)-.0347*sd(Dm)-.0304*sd(M+Mp);
 const b=5.1281*sd(F)+.2806*sd(Mp+F)+.2777*sd(Mp-F)+.1732*sd(2*Dm-F)+.0554*sd(2*Dm-Mp+F)+.0463*sd(2*Dm-Mp-F)+.0326*sd(2*Dm+F)+.0172*sd(2*Mp+F);
 const km=385001-20905*cd(Mp)-3699*cd(2*Dm-Mp)-2956*cd(2*Dm)-570*cd(2*Mp)+246*cd(2*Dm-2*Mp)-152*cd(2*Dm-M-Mp),[ra,de]=equat(m360(l),b,T),s=soleil(t);
 const el=Math.acos(Math.max(-1,Math.min(1,cd(b)*cd(l-s.l))))*D,ph=180-el-.1468*sd(el),croit=sd(l-s.l)>0;return{ra,de,l:m360(l),b,km,ph,frac:(1+cd(ph))/2,croit,dia:2*Math.asin(1737.4/km)*D*3600,el,/* la hauteur vue du sol */sol(a){const p=Math.asin(6378/km)*D;return{alt:a.alt-p*cd(a.alt),az:a.az}}}}
/* une planète, vue d’ici */
const KE=(M,e)=>{let E=M+e*D*sd(M)*(1+e*cd(M));for(let i=0;i<6;i++)E-=(E-e*D*sd(E)-M)/(1-e*cd(E));return E};
function helio(p,T){const[a0,e0,i0,L0,W0,N0,da,de,di,dL,dW,dN]=p,a=a0+da*T,e=e0+de*T,i=i0+di*T,L=L0+dL*T,W=W0+dW*T,N=N0+dN*T,M=m360(L-W),w=W-N,E=KE(M>180?M-360:M,e),x=a*(cd(E)-e),y=a*Math.sqrt(1-e*e)*sd(E),X=(cd(w)*cd(N)-sd(w)*sd(N)*cd(i))*x+(-sd(w)*cd(N)-cd(w)*sd(N)*cd(i))*y,Y=(cd(w)*sd(N)+sd(w)*cd(N)*cd(i))*x+(-sd(w)*sd(N)+cd(w)*cd(N)*cd(i))*y,Z=sd(w)*sd(i)*x+cd(w)*sd(i)*y;return[X,Y,Z]}
const DIA={mer:6.74,ven:16.92,mar:9.36,jup:196.94,sat:165.6,ura:65.8,nep:62.2};/* diamètre en secondes d’arc à une unité astronomique */
export function planete(P,cle,t){const T=siecles(t);let g=helio(P[cle],T);const te=helio(P.ter,T);let d=Math.hypot(g[0]-te[0],g[1]-te[1],g[2]-te[2]);g=helio(P[cle],T-d*.0057755/36525);const x=g[0]-te[0],y=g[1]-te[1],z=g[2]-te[2],r=Math.hypot(...g),Rt=Math.hypot(...te);d=Math.hypot(x,y,z);const l=m360(Math.atan2(y,x)*D),b=Math.asin(z/d)*D,e=23.4393,ra=m360(Math.atan2(sd(l)*cd(e)-td(b)*sd(e),cd(l))*D),de=Math.asin(sd(b)*cd(e)+cd(b)*sd(e)*sd(l))*D,ph=Math.acos(Math.max(-1,Math.min(1,(r*r+d*d-Rt*Rt)/(2*r*d))))*D,[ra2,de2]=precession(ra,de,t),V_={mer:[-.36,.038],ven:[-4.34,.013],mar:[-1.51,.016],jup:[-9.25,.005],sat:[-8.9,.044],ura:[-7.15,.001],nep:[-6.9,0]}[cle];
 const o={cle,ra:ra2,de:de2,l,b,d,r,ph,frac:(1+cd(ph))/2,dia:DIA[cle]/d,mag:V_?V_[0]+5*Math.log10(r*d)+V_[1]*ph:9};if(cle==='sat'){const i=28.06,O=169.5+.0138*(T*100);o.B=Math.asin(sd(i)*cd(b)*sd(l-O)-cd(i)*sd(b))*D;o.mag-=2.6*Math.abs(sd(o.B))-1.25*sd(o.B)**2}return o}
/* les quatre grosses lunes de Jupiter : x en rayons de Jupiter (à l’ouest = +), y vers le nord, z>0 : en avant */
export function lunesJup(t){const d=jd(t)-2451545,V=172.74+.00111588*d,M=357.529+.9856003*d,N=20.02+.0830853*d+.329*sd(V),J=66.115+.9025179*d-.329*sd(V),A=1.915*sd(M)+.02*sd(2*M),B=5.555*sd(N)+.168*sd(2*N),K=J+A-B,Rr=1.00014-.01671*cd(M)-.00014*cd(2*M),r=5.20872-.25208*cd(N)-.00611*cd(2*N),De=Math.sqrt(r*r+Rr*Rr-2*r*Rr*cd(K)),psi=Math.asin(Rr/De*sd(K))*D,q=d-De/173,la=34.35+.083091*d+.329*sd(V)+B,DS=3.12*sd(la+42.8),DE=DS-2.22*sd(psi)*cd(la+22)-1.3*(r-De)/De*sd(la-100.5);let u=[163.8069+203.4058646*q,358.414+101.2916335*q,5.7176+50.234518*q,224.8092+21.48798*q].map(a=>a+psi-B);const G=331.18+50.310482*q,H=87.45+21.569231*q,c1=.473*sd(2*(u[0]-u[1])),c2=1.065*sd(2*(u[1]-u[2])),r_=[5.9057-.0244*cd(2*(u[0]-u[1])),9.3966-.0882*cd(2*(u[1]-u[2])),14.9883-.0216*cd(G),26.3627-.1939*cd(H)];u=[u[0]+c1,u[1]+c2,u[2]+.165*sd(G),u[3]+.843*sd(H)];return{L:u.map((a,i)=>({n:['Io','Europe','Ganymède','Callisto'][i],x:r_[i]*sd(a),y:-r_[i]*cd(a)*sd(DE),z:r_[i]*cd(a)})),/* où est la grande tache rouge */tache:m360(187.23+870.1869088*q+psi-B-72)}}
/* se lève quand, se couche quand : on regarde aux dix minutes */
export function lever(f,t,h=26){let a=f(t),L=null,C=null;for(let i=1;i<=h*6;i++){const b=f(t+i*6e5);if(a<0&&b>=0&&!L)L=t+i*6e5;if(a>=0&&b<0&&!C)C=t+i*6e5;a=b;if(L&&C)break}return{leve:L,couche:C}}
export const dirNom=az=>['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'][Math.round(m360(az)/45)%8];
let CIEL=null;export const chargerCiel=()=>CIEL||(CIEL=fetch(new URL('./m/ciel/ciel.json',import.meta.url)).then(r=>{if(!r.ok)throw r.status;return r.json()}).catch(e=>{CIEL=null;throw e}));
