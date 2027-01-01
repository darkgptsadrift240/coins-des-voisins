/* L’arrêt aux puits, tout seul. Tu rentres dans la voie (ou tu demandes le pit n’importe où sur la piste) : le char va se stationner à la bonne place,
   l’équipe fait ce que t’as cliqué, pis il ressort. Toi, t’as juste à cliquer. */
import {GOMMES} from './course.js?v=2701010908';
const bo=(v,a,b)=>v<a?a:v>b?b:v,doux=(a,b,x)=>{const t=bo((x-a)/((b-a)||1),0,1);return t*t*(3-2*t)},rond=a=>Math.atan2(Math.sin(a),Math.cos(a));
const JB=-13,VP=9.4;/* JB : ta place, comptée en pas de piste depuis la ligne ; VP : 58 km/h dans la voie */
/* o : tout ce que la course sait (T, X, jeu, autos, E, O, plan, service, dedans, duree(plan), demolition(), remorque(), partir(), montrer) */
export function pit(o){let A=null,veut=false,ouvert=false,detail=true,sig='',dit=false,tV=0;
 const css=document.createElement('style');css.textContent=`#pit{position:fixed;left:50%;top:calc(56px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:6;width:min(610px,95vw);box-sizing:border-box;padding:9px 12px;border-radius:16px;background:#0d1524ee;border:1px solid #ffffff2e;box-shadow:0 8px 28px #0008;color:#fff;font:600 14px/1.25 system-ui,sans-serif}#pit[hidden]{display:none!important}
#pit .h{display:flex;align-items:center;gap:8px;font-size:15px}#pit .h b{flex:1;font-weight:800}#pit .h small{display:block;font-weight:600;font-size:12.5px;color:#c9d3e6}
#pit .h em{font-style:normal;font-weight:800;font-size:15px;white-space:nowrap;padding:4px 9px;border-radius:9px;background:#ffffff18}
#pit .r{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:7px}#pit .r>span{width:86px;font-size:13px;color:#c9d3e6}
#pit button{min-height:40px;padding:7px 11px;font:700 14px system-ui,sans-serif;border-radius:10px;border:1px solid #ffffff2b;background:#22304a;color:#fff;cursor:pointer}#pit button.on{background:#e8792b;border-color:#ffb27a;color:#fff}#pit button i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;box-shadow:0 0 0 1px #0008}#pit button small{font-weight:600;font-size:12px;opacity:.9;margin-left:6px}#pit button.go{background:#167a43;border-color:#4bd18a}#pit button.rm{background:#8a2a1c;border-color:#ff9a7a}
#pit .b{height:10px;border-radius:5px;background:#ffffff22;overflow:hidden;margin-top:9px}#pit .b i{display:block;height:100%;width:0;background:#4bd18a}
@media(max-width:700px){#pit{top:calc(50px + env(safe-area-inset-top,0px));padding:7px 9px}#pit .r{gap:4px;margin-top:5px}#pit .r>span{width:100%;font-size:12px}#pit button{min-height:38px;padding:6px 7px;font-size:12.5px}#pit button i{margin-right:4px}#pit button small{margin-left:4px;font-size:11px}}
/* le panneau ouvert : rien par-dessus tes choix */body.aupit #toast,body.aupit #cirb{visibility:hidden!important}
body.tele #pit,body.apied #pit{display:none!important}
#cirx #cirpuits.pit{opacity:.95;background:#1e63c8;font-size:14px;font-weight:800;padding:5px 11px}#cirx #cirpuits.pit.oui{background:#e8792b}`;document.head.append(css);
 const el=(t,p,q={})=>{const x=document.createElement(t);Object.assign(x,q);p.append(x);return x},boite=el('div',document.body,{id:'pit',hidden:true});let barre=null,reste=null;
 const enCourse=()=>{const J=o.jeu();return!!J&&o.la()&&['course','essais'].includes(J.phase)&&!J.fini&&!(J.dep>0)&&!o.vue()},auto=()=>o.O().autopit!==0;
 /* un point de la piste : s en unités depuis la ligne, l de côté */
 function pos(s,l){const T=o.T(),q=((s/T.pas)%T.n+T.n)%T.n,i=Math.floor(q)%T.n,r=q-Math.floor(q),j=(i+1)%T.n,p=T.p[i],n=T.p[j],d=T.d[i],e=T.d[j],dx=d.x*(1-r)+e.x*r,dz=d.z*(1-r)+e.z*r;return{x:p.x*(1-r)+n.x*r+dz*l,z:p.z*(1-r)+n.z*r-dx*l,dir:Math.atan2(dx,dz),i}}
 function ou(){const T=o.T(),M=o.k.masse?.();if(!M||!T?.puits)return null;const x=M.x-o.X(),z=M.z,q=T.proche(x,z);if(!q)return null;const a=T.p[q.i],d=T.d[q.i],j=q.i>T.n/2?q.i-T.n:q.i;return{s:j*T.pas+bo((x-a.x)*d.x+(z-a.z)*d.z,-T.pas,T.pas),l:q.l,j,x,z,cap:M.cap,v:M.vx*Math.sin(M.cap)+M.vz*Math.cos(M.cap),ecart:rond(M.cap-Math.atan2(d.x,d.z))}}
 /* le chemin : des repères [où, de quel bord], pis on passe doucement de l’un à l’autre */
 const lat=s=>{const R=A.R;if(s<=R[0][0])return R[0][1];for(let i=1;i<R.length;i++)if(s<R[i][0])return R[i-1][1]+(R[i][1]-R[i-1][1])*doux(R[i-1][0],R[i][0],s);return R[R.length-1][1]};
 const nez=s=>{const a=pos(s-.4,lat(s-.4)),b=pos(s+.4,lat(s+.4));return Math.atan2(b.x-a.x,b.z-a.z)};
 function entrer(dem){const q=ou(),T=o.T();if(!q)return false;const p=T.pas,sb=JB*p,W=T.large/2,sg=Math.sign(T.puits.l);if(q.s>sb-7||Math.abs(q.ecart)>1.25)return false;const R=[[q.s,q.l]];
  if(dem&&q.s<-36*p){if(q.s<-45*p)R.push([-41*p,sg*(W-2)]);R.push([Math.max(-29.5*p,q.s+16),T.puits.l])}else{const e=q.s+Math.max(8,Math.abs(q.l-T.puits.l)*2.4);if(e<sb-13.2)R.push([e,T.puits.l])}
  if(R.length>1&&R[R.length-1][0]<sb-13)R.push([sb-13,T.puits.l]);R.push([sb-2.4,T.puits.lb]);
  A={ph:'entre',s:q.s,v:Math.max(1.5,q.v),R,k:1,cap:q.cap};const P=pos(A.s,lat(A.s));A.ex=q.x-P.x;A.ez=q.z-P.z;veut=false;ouvert=true;return true}
 /* quelqu’un en avant dans la voie : on ralentit derrière lui */
 function devant(vm){const T=o.T(),L=T.L,W=T.large/2;for(const a of o.autos()){if(a.perdu||!(a.stand||Math.abs(a.l)>W+3))continue;let s=((a.s%L)+L)%L;if(s>L/2)s-=L;const e=s-A.s;if(e>0&&e<14&&Math.abs(a.l-lat(bo(s,A.s,A.s+14)))<1.9)vm=Math.min(vm,Math.max(0,(e-4.8)*1.4))}return vm}
 const libre=()=>{const T=o.T(),L=T.L,W=T.large/2;return!o.autos().some(a=>{if(a.perdu||!(a.stand||Math.abs(a.l)>W+3)||Math.abs(a.l-T.puits.l)>2.4)return false;let s=((a.s%L)+L)%L;if(s>L/2)s-=L;return s-A.s>-10&&s-A.s<5})};
 /* appelé par la conduite, à chaque pas : où le char est rendu. null : c’est toi qui conduis */
 function pilote(dt){if(!A)return null;if(!enCourse()){A=null;return null}const T=o.T(),p=T.pas,sb=JB*p,S=o.service();let vm=0,av=A.v,m=5;
  if(A.ph==='place'){A.v=0;if(S?.fait){A.att=(A.att||0)+dt;if(libre()||A.att>5){const sg=Math.sign(T.puits.l);A.ph='sort';ouvert=false;A.R=[[A.s,T.puits.lb],[A.s+.3,T.puits.lb],[A.s+13,T.puits.l],[11*p,T.puits.l],[21.5*p,sg*(T.large/2-2.4)]]}}}
  if(A.ph==='entre'){const sE=-32*p;vm=A.s<sE?Math.min(Math.sqrt(VP*VP+17*(sE-A.s)),(T.vm?.[pos(A.s+4,0).i]||30)*.96):VP;vm=Math.min(devant(vm),Math.sqrt(10.4*Math.max(0,sb-A.s))+.1);m=A.v>VP+3?15:9}
  else if(A.ph==='sort')vm=devant(A.s<11*p?VP:17);
  A.v=A.v<vm?Math.min(vm,A.v+(A.ph==='sort'?5.2:6)*dt):Math.max(vm,A.v-m*dt);A.s+=A.v*dt;
  if(A.ph==='entre'&&sb-A.s<.05){A.s=sb;A.v=0;A.ph='place'}
  const P=pos(A.s,lat(A.s)),c=nez(A.s),c0=A.cap;A.cap+=rond(c-A.cap)*Math.min(1,dt*(A.k>.05?6:14));A.k*=Math.exp(-dt*3.4);if(A.ph==='place'&&A.v===0)A.cap+=rond(P.dir-A.cap)*Math.min(1,dt*10);
  const r={x:o.X()+P.x+A.ex*A.k,z:P.z+A.ez*A.k,cap:A.cap,v:A.v,dir:A.v>.4?bo(rond(nez(A.s+1.2)-c)/1.2*2.6/.52,-1,1):0,gaz:A.v>av+1e-4?.34:A.v>1&&A.ph!=='place'?.12:0,frein:A.v<av-1e-4?bo((av-A.v)/dt/16,.1,.8):0};void c0;
  if(A.ph==='sort'&&A.s>=21.5*p){A=null;o.montrer('🟢 À toi !','v',2.2);o.k.sons?.bip?.(1180,.25)}
  /* passé la ligne, si tu vires pour vrai, tu reprends le volant tout de suite */else if(A.ph==='sort'&&A.s>12*p&&o.vire()>.5){A=null}
  return r}
 /* ---------- le panneau ---------- */
 const G_=['t','m','d','p','g'],sec=v=>v.toFixed(v<9.95?1:0).replace('.',',')+' s';
 const etatD=()=>o.demolition();/* {mal : de 0 à 1, fini : avance pus} */
 function dessiner(){const J=o.jeu(),P=o.plan(),O=o.O(),S=o.service(),D=etatD(),serv=S&&!S.fait;boite.textContent='';barre=reste=null;const h=el('div',boite,{className:'h'}),b=el('b',h);
  if(serv){b.textContent='🔧 L’équipe travaille';{const q=el('small',b);reste=[el('span',q),el('span',q)]}const w=el('div',boite,{className:'b'});barre=el('i',w);if(S.d>4)el('button',h,{id:'pitgo',className:'go',textContent:'⏩ Repartir tout de suite',onclick:()=>o.partir()});return}
  b.textContent=A?'🅿️ Il va se stationner tout seul':veut?'🅿️ Au pit au prochain passage':'🅿️ Ton arrêt au pit';el('small',b,{textContent:A?'Clique ce que tu veux qu’on fasse.':veut?'Rendu là, le char y va tout seul. Continue à rouler.':'Le char y va tout seul, pis il se stationne à la bonne place.'});
  el('em',h,{textContent:'⏱️ '+sec(o.duree(P))});
  if(!A){if(veut){/* une fois demandé, ça prend juste une ligne : tu cours encore */el('button',h,{id:'pitplus',textContent:detail?'▴':'⚙️ Choisir',onclick:()=>{detail=!detail;sig=''}});el('button',h,{id:'pitnon',textContent:'✕',title:'Laisse faire',onclick:()=>annuler()})}else el('button',h,{id:'pitx',textContent:'✕',onclick:()=>{ouvert=false;sig=''}})}
  if(veut&&!A&&!detail)return;const rang=(n,L)=>{const r=el('div',boite,{className:'r'});el('span',r,{textContent:n});for(const[id,t,on,f,cl,s]of L){const x=el('button',r,{className:on?'on':'',onclick:()=>{x.blur();f();sig='';o.k.sons?.bip?.(700,.05,.12);maj_()}});x.dataset.pit=id;if(cl)el('i',x,{style:'background:'+cl});x.append(t);if(s)el('small',x,{textContent:s})}};
  rang('🛞 Pneus',[['g0','Garder',!P.pneus,()=>{P.pneus=false}],...G_.filter(g=>g!=='g'||O.gomme==='g').map(g=>['g'+g,GOMMES[g][0],P.pneus&&P.gomme===g,()=>{P.pneus=true;P.gomme=g},GOMMES[g][2]])]);
  if(O.essence)rang('⛽ Essence',[[0,'Rien'],[.5,'La moitié'],[1,'Le plein']].map(([v,t])=>['e'+v,t,P.essence===v,()=>{P.essence=v}]));
  if(O.degats&&D.mal>.02)rang('🔨 Réparer',[[0,'Rien'],[1,'Juste rouler'],[2,'Comme neuf']].map(([v,t])=>['r'+v,t,+P.reparer===v,()=>{P.reparer=v},null,v?'+ '+sec(Math.max(.1,o.duree({...P,reparer:v})-o.duree({...P,reparer:0}))):'']));
  if(A)return;const f=el('div',boite,{className:'r'});
  if(!A&&!veut&&auto()&&J.phase==='course')el('button',f,{id:'pitoui',className:'go',textContent:'🅿️ Rentrer au prochain passage',onclick:()=>demander(true)});
  if(!A&&J.phase==='course'&&!J.net&&(D.mal>.30||D.fini))el('button',f,{id:'pitrm',className:'rm',textContent:'🚜 Remorque-moi tout de suite',onclick:()=>{veut=false;sig='';o.remorque()}});if(!f.childElementCount)f.remove()}
 const cacher=()=>{sig='';boite.hidden=true;document.body.classList.remove('aupit')};
 const demander=v=>{veut=v;ouvert=true;detail=!v;sig='';if(v)o.montrer('🅿️ On t’attend au pit','b',2.4);maj_()},annuler=()=>{veut=false;ouvert=false;sig='';maj_()};
 function maj_(){const J=o.jeu(),S=o.service(),serv=!!S&&!S.fait,course=enCourse()&&J.phase==='course',voir=course&&(A&&A.ph!=='sort'||serv||ouvert&&!(S?.fait&&!veut)||!auto()&&o.dedans()&&!S?.fait);
  if(boite.hidden===voir){boite.hidden=!voir;document.body.classList.toggle('aupit',voir)}if(!voir){sig='';return}
  const D=etatD(),s=[A?.ph,veut,detail,serv,J.phase,D.mal>.02,D.mal>.30,D.fini,JSON.stringify(o.plan())].join();if(s!==sig){sig=s;dessiner()}
  if(serv&&barre){barre.style.width=(Math.min(1,S.t/S.d)*100).toFixed(1)+'%';const n=S.TR.length?S.TR[Math.min(S.TR.length-1,Math.floor(S.t/S.d*S.TR.length))][1]:S.pneus?'Pneus':'Essence',t=' · '+sec(Math.max(0,S.d-S.t));if(reste[0].textContent!==n&&reste[0].dataset.n!==n){reste[0].dataset.n=n;reste[0].textContent=n}if(reste[1].textContent!==t)reste[1].textContent=t}}
 return{pilote,ou,pos,get actif(){return!!A},get phase(){return A?.ph||null},get veut(){return veut},possible:()=>enCourse()&&o.jeu().phase==='course',
  /* le bouton 🅿️ : il montre le panneau ; encore une fois, il le referme */bouton(){if(A)return;if(ouvert)annuler();else{ouvert=detail=true;sig='';maj_()}},demander,annuler,oublier(){A=null;veut=ouvert=false;dit=false;cacher()},
  /* la remorque t’a mis à ta place : tu y restes jusqu’à la fin du service */place(){const T=o.T();A={ph:'place',s:JB*T.pas,v:0,R:[[JB*T.pas,T.puits.lb]],k:0,ex:0,ez:0,cap:T.boites[2].cap};ouvert=true;veut=false},
  maj(dt){{const c=o.jeu()?.phase==='course'&&!o.jeu().fini,b=o.bouton?.();if(b){const t=c?'🅿️ Pit':'🔧';if(b.textContent!==t){b.textContent=t;b.classList.toggle('pit',c);b.title=c?'Aller au pit (le char y va tout seul)':'Aux puits';b.setAttribute('aria-label',b.title)}if(c)b.classList.toggle('oui',veut||!!A)}}if(!enCourse()){if(A||veut||ouvert||!boite.hidden){A=null;veut=ouvert=false;cacher()}return}const J=o.jeu();
   if(!A&&auto()&&!o.service()){const q=(o.dedans()||veut)&&ou();
    if(q&&o.dedans()&&(J.phase==='course'||J.sorti))entrer(false);
    else if(q&&veut){const T=o.T(),p=T.pas,sE=-32*p,loin=Math.max(0,(q.v*q.v-VP*VP)/17)+10;if(q.s<-37*p&&q.s>-78*p&&(q.s>-43*p||sE-q.s<loin)&&Math.abs(q.l)<T.large/2+2)entrer(true)}}
   /* magané : on te le dit une fois, pas plus */if(J.phase==='course'&&!A&&!veut&&!dit){const D=etatD();if(D.mal>.30||D.fini){dit=true;o.montrer(D.fini?'🔨 Ton char avance pus : 🅿️ Pit':'🔨 T’es magané : 🅿️ Pit, il y va tout seul','j',5);if(D.fini){ouvert=true;sig=''}}}
   if((tV-=dt)<0||A){tV=.1;maj_()}}}}
