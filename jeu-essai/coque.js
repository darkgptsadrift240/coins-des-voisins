/* La coque : comment un kayak bouge. Chaque coup de pagaie tasse de l’eau, pis ça donne deux poussées : une qui fait avancer, une qui fait tourner.
   La coque glisse de côté avant de suivre son nez. Tu tiens ton virage : le kayakiste se penche, le bord mord dans l’eau, ça vire plus serré.
   Derrière une grosse roche, l’eau est calme : le nez rentre dedans, le courant pousse la queue, pis le kayak se revire tout seul.
   Pas de rendu ici, rien que du calcul (ça s’essaie sans navigateur). */
const borne=(v,a,b)=>v<a?a:v>b?b:v,doux=(a,b,v)=>{const t=borne((v-a)/(b-a),0,1);return t*t*(3-2*t)},angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* le calme derrière les roches, de 0 (plein courant) à 1 (l’eau dort). L : les grosses roches autour [{x,z,r}] ; dx, dz : où va le courant (longueur 1) */
export function calme(L,x,z,dx,dz){let m=0;for(const q of L){const a=x-q.x,b=z-q.z,s=a*dx+b*dz,R=q.r;if(s<-R*.1||s>2.2+R*5.5)continue;const n=Math.abs(a*dz-b*dx),c=doux(-R*.1,R*.9,s)*(1-doux(R*2.6,2.2+R*5.5,s))*(1-doux(R*.72+s*.02,R*1.38+.25,n));if(c>m)m=c}return m}
/* e : l’état du kayak (x, z, cap, v, w, ph, f) ; q : ce que tu demandes {tourne, av, re, el, vm} ; C : le courant {cx, cz} en plein milieu ; L : les roches ; T : l’heure. Rend le calme où t’es */
export function bouger(e,q,C,L,dt){const{tourne,av,re,el=1,vm=1}=q,vc=Math.hypot(C.cx,C.cz),dx=vc>.05?C.cx/vc:0,dz=vc>.05?C.cz/vc:0,fx=Math.sin(e.cap),fz=Math.cos(e.cap);e.u=e.u||0;e.pen=e.pen||0;
 /* les deux bouts du kayak, pis le milieu */const grosses=vc>.35&&L.length,ca=grosses?calme(L,e.x,e.z,dx,dz):0,nez=grosses?calme(L,e.x+fx*1.25,e.z+fz*1.25,dx,dz):0,queue=grosses?calme(L,e.x-fx*1.25,e.z-fz*1.25,dx,dz):0;
 /* le coup de pagaie : ça pousse quand la pelle est dans l’eau, pas entre les deux. En moyenne, pareil comme avant */const c=Math.sin(e.ph),pousse=.45+1.1*c*c,tn=Math.abs(tourne);
 e.v+=(av*3.45*el*(1-.14*tn)-re*3.4)*pousse*dt;e.v-=e.v*.50*dt;{const pt=5.3*(vm>1?1.42:vm);if(e.v>pt)e.v+=(pt-e.v)*Math.min(1,dt*1.8);e.v=Math.max(-1.4,e.v)}
 /* le penché : il vient quand tu tiens ton virage, pis faut avancer un peu */const vp=tourne*Math.min(1,Math.abs(e.v)/2.2);e.pen+=(vp-e.pen)*Math.min(1,dt*(Math.abs(vp)>Math.abs(e.pen)?1.7:4));const pn=Math.sign(e.pen)===Math.sign(tourne)?Math.abs(e.pen):0;
 /* tourner : un grand coup en demi-lune, plus serré quand t’es penché */const but=tourne*(1.15+Math.min(1,Math.abs(e.v)/3))*(.74+.52*c*c)*(1+.34*pn);/* chaque coup fait brasser le nez un brin (juste à l’œil : ça dévie pas) */e.lacet=-.034*e.f*(1-tn)*Math.cos(e.ph);e.w+=(but-e.w)*Math.min(1,dt*5);
 /* le nez dans l’eau calme, la queue dans le courant : ça se revire (pis l’inverse quand tu repars) */if(nez!==queue){const tr=C.cx*fz-C.cz*fx;e.vire=(queue-nez)*1.16*tr*.36}else e.vire=0;
 const dc=(e.w+e.vire)*dt;e.cap=angle(e.cap+dc);/* la vitesse reste dans son sens à elle : vue du nouveau nez, y en a un bout de côté */const co=Math.cos(dc),si=Math.sin(dc),v0=e.v,u0=e.u;e.u=u0*co-v0*si;e.v=v0*co+u0*si*.5;
 /* la coque freine ben plus de côté que dans le long ; penchée, elle mord */e.u*=Math.exp(-(4.3+2.8*pn)*dt);
 const k=1-1.16*ca,F=Math.sin(e.cap),G=Math.cos(e.cap);e.x+=(F*e.v+G*e.u+C.cx*k)*dt;e.z+=(G*e.v-F*e.u+C.cz*k)*dt;e.calme=ca;return ca}
