import re
P='/home/claude/drift/jeu-essai/'
def lire(n): return open(P+n).read()
def ecrire(n,s): open(P+n,'w').write(s)
def R(s,a,b,n=1):
    c=s.count(a); assert c==n,(c,a[:150]); return s.replace(a,b)
def bloc(s,a,b,neuf):
    i=s.index(a); j=s.index(b,i); return s[:i]+neuf+s[j:]
s=lire('grandgarage.js')
# --- dyno
s=bloc(s," function descendre(){"," function lancerDyno(){",""" const descendre=()=>{const p=DY?.p;if(p)liberer(p)},monterDyno=p=>amener(p,'dyno');
""")
# --- lift et postes
s=bloc(s," function quitterLift(){"," /* un char amené au poste se charge tout de suite",""" const quitterLift=()=>{const p=LI?.p;if(p)liberer(p)},monterLift=p=>amener(p,'lift');
""")
s=bloc(s," /* le char quitte le poste où il était */"," function travailler(q){",r""" /* ---------- passer d’une section à l’autre, sans jamais couper l’image ---------- */
 const ouEst=p=>p.dyno?'dyno':p.lift?'lift':p.poste||null,occupant=q=>q==='dyno'?DY?.p:q==='lift'?LI?.p:SE.poste(q)?.p,poseG=p=>{if(p.g){p.g.position.set(p.x,0,p.z);p.g.rotation.y=p.cap}},attendre=(f,ms=4000)=>new Promise(r=>{const t0=performance.now(),n=()=>f()||performance.now()-t0>ms?r():setTimeout(n,40);n()});
 /* le char quitte son poste, sans bouger */function detacher(p){if(DY?.p===p){const I=p.g?.userData.int;if(I){I.position.y=0;I.rotation.z=0}Object.assign(DY,{p:null,run:0,fait:false,son:null});brancher(null);p.dyno=false;dessinerEcran(true)}if(LI?.p===p){ME.annuler();LI.p=null;LI.haut=LI.but=0;LI.job=null;LI.bras.position.y=0;p.lift=false;if(p.g)p.g.position.y=0}if(p.poste){SE.lever(p.poste);p.poste=null}}
 /* pis il retourne à sa place d’un coup */const liberer=p=>{if(VA?.p===p)arreterVA();detacher(p);if(p.base){[p.x,p.z,p.cap]=p.base;p.base=null}poseG(p);drap(p,p.i)};
 async function baisser(p){if(LI?.p!==p||vite_)return;ME.annuler();LI.job=null;if(LI.haut<.03)return;LI.but=0;k.son('lift');await attendre(()=>LI.p!==p||LI.haut<.02,3600)}
 /* le char roule tout seul jusque-là. d : {x,z,cap,marche} ; voir : la caméra le suit ; glisse : juste se replacer drette */
 function rouler(p,d,{voir=true,glisse=false,porte=false}={}){if(VA)arreterVA();const de={x:p.x,z:p.z,cap:p.cap};let C=null;if(!glisse&&!vite_)for(const q of['nez','cul']){const L=chemin(AL,{...de,marche:q},d);if(L){C=conducteur(L);break}}if(vite_||!p.g||p.etat!==2||!glisse&&!C){[p.x,p.z,p.cap]=[d.x,d.z,d.cap];p.va=false;poseG(p);drap(p,p.i);return Promise.resolve()}
  return new Promise(fin=>{p.va=true;VA={p,C,voir,fin,d,de,t:0,porte:porte?3:0,tient:0,son:null,cam:null};if(voir){k.arret();k.montrerMoi(false)}})}
 function arreterVA(){const v=VA;if(!v)return;VA=null;const p=v.p;[p.x,p.z,p.cap]=[v.d.x,v.d.z,v.d.cap];p.va=false;poseG(p);drap(p,p.i);p.g?.userData.int.userData.lumieres?.(0,0,0);tScan=0;v.fin()}
 function majVA(dt){const v=VA;if(!v)return;const p=v.p,I=p.g?.userData.int.userData;if(!I)return arreterVA();v.t+=dt;if(v.C){if(v.porte>0){v.porte-=dt;if(!SE.ouverte())return camVA(dt);v.porte=0}
   /* si t’es dans le chemin, il attend */if(!v.voir&&v.tient<6){const j=k.position(),s=v.sens||1,x=X0+p.x+Math.sin(p.cap)*s*(p.d[1]+.8),z=p.z+Math.cos(p.cap)*s*(p.d[1]+.8);if(Math.hypot(j.x-x,j.z-z)<1.5){v.tient+=dt;return}}
   const[x,z,c,sens,ds,vol,vi]=v.C.avance(dt),fr=vi<(v.vi||0)-.02;v.sens=sens;[p.x,p.z,p.cap]=[x,z,c];I.rouler?.(ds,vol*.55);I.lumieres?.(1,0,fr||vi<.05);v.son={char:p.cle,pot:regl(p.cle).x||0,turbo:!!pieces(p.cle).t,mort:false,part:.10+.05*vi,gaz:fr?0:vi>.2?.28:.1,passe:false,coupe:false,vit:vi,glisse:0,sous:0,surface:'asphalte',vit2:0};v.vi=vi;if(v.C.fini)return arreterVA()}
  else{const u=sm(v.t/.95);p.x=v.de.x+(v.d.x-v.de.x)*u;p.z=v.de.z+(v.d.z-v.de.z)*u;p.cap=v.de.cap+ang(v.d.cap-v.de.cap)*u;if(v.t>.95)return arreterVA()}
  poseG(p);drap(p,p.i);if(v.voir){k.position().set(X0+p.x,0,p.z);camVA(dt)}}
 /* la caméra qui suit le char : en arrière, un peu de côté, douce */function camVA(dt){const v=VA;if(!v?.voir)return;const p=v.p;if(!v.cam){const c=CAM?.position,dx=c?c.x-X0-p.x:0,dz=c?c.z-p.z:6,dy=c?c.y-.7:2,d=Math.hypot(dx,dy,dz);v.cam={a:Math.atan2(dx,dz),e:Math.asin(borne(dy/Math.max(1,d),-.2,.9)),d:borne(d,3.4,13)}}const m_=v.cam,fond=p.z<-D+FOND+1,a=fond?.34:p.cap+PI-.40,f=r=>1-Math.exp(-dt*r);m_.a+=ang(a-m_.a)*f(1.9);m_.e+=(.27-m_.e)*f(1.6);m_.d+=((fond?7.0:7.8)-m_.d)*f(1.5)}
 /* le char que tu conduis devient celui du garage, à la même place, sans que ça paraisse */
 async function descendreDe(p,o){if(!p.base)p.base=[p.x,p.z,p.cap];p.occ=true;p.va=true;[p.x,p.z,p.cap]=[o.position.x-X0,o.position.z,ang(o.rotation.y)];if(p.etat===2&&p.g)p.g.userData.int.userData.habiller?.();await chargerIci(p);if(k.auto()===o){[p.x,p.z,p.cap]=[o.position.x-X0,o.position.z,ang(o.rotation.y)];poseG(p);drap(p,p.i);descendreMoi()}}
 async function installer(p,q){if(q==='dyno'){p.dyno=true;Object.assign(DY,{p,run:0,fait:false,av:null,vit:0,or:courbes(p.cle,{},{}),cur:courbes(p.cle,regl(p.cle),pieces(p.cle))});brancher(p);dessinerEcran(true)}else if(q==='lift'){p.lift=true;LI.p=p;LI.haut=0;LI.but=1.15;k.son('lift')}else{p.poste=q;await SE.poser(p,q)}const d=SE.DEBOUT[q]();k.aller(X0+d[0],d[1],d[2]);tScan=0}
 const pretes=()=>!visite&&SE.pret()&&DY&&LI,onglet=q=>q==='lift'?'rep':q;
 /* « amène-le au dyno » : il y va tout seul, que tu sois à pied ou au volant */
 async function amener(p,q){if(!p||occ||!pretes()||ouEst(p)===q)return;if(VA)arreterVA();occ=true;finModif(true);if(pano)fermerPano();let bon=false;try{const a=occupant(q),o=k.auto();if(a&&a!==p)liberer(a);if(o){const m_=P.find(c=>c.cle===o.userData.cle);if(m_===p)await descendreDe(p,o);else if(m_){await descendreDe(m_,o);liberer(m_)}}if(!o||P.find(c=>c.cle===o.userData.cle)!==p){p.occ=true;p.va=true;await chargerIci(p)}
   const de=ouEst(p);if(de==='lift')await baisser(p);if(!p.base)p.base=[p.x,p.z,p.cap];detacher(p);const[x,z,cap]=SE.POSTE[q]();await rouler(p,{x,z,cap,marche:'nez'},{porte:de==='pein'});if(la){await installer(p,q);bon=true}}catch(e){console.warn('valet',e)}finally{occ=false;p.va=false}if(bon)modifier(p,onglet(q))}
 /* t’es rentré dans la section au volant : ça commence là */
 async function prendreIci(q){const o=k.auto(),p=o&&P.find(c=>c.cle===o.userData.cle);if(!p||occ||!pretes())return;if(VA)arreterVA();occ=true;let bon=false;try{const a=occupant(q);if(a&&a!==p)liberer(a);k.arret();await descendreDe(p,o);const[x,z,cap]=SE.POSTE[q](p.cap);await rouler(p,{x,z,cap},{glisse:true});if(la){await installer(p,q);bon=true}}catch(e){console.warn('poste',e)}finally{occ=false;p.va=false}if(bon)modifier(p,onglet(q))}
 /* dans quelle section est ton char, pis est-ce qu’il est à la bonne place */
 function posteIci(){const o=k.auto();if(!o)return null;const x=o.position.x-X0,z=o.position.z,c=o.rotation.y;for(const q in PLAN.X){const dx=x-PLAN.X[q],dz=z+D-PLAN.Z[q];if(Math.abs(dx)<3.4&&z<-D+FOND+3.5){const e=q==='montre'?0:Math.min(Math.abs(ang(c-PI)),q==='dyno'?9:Math.abs(ang(c)));return{q,dx,bon:Math.abs(dx)<(q==='montre'?1.8:1.2)&&Math.abs(dz)<1.45&&e<.5}}}return null}
 /* le volant se place un peu tout seul quand t’arrives devant : c’est plus facile de rentrer */
 function aideBaie(dt){const o=k.auto(),i=o?posteIci():null;SE.guider(i?.q,i?.bon);if(!i||i.q==='montre'||occ||!k.tirer)return;const v=k.vitesse();if(Math.abs(v)<.25)return;const c=o.rotation.y,but=Math.cos(c)>0?0:PI,e=ang(but-c);if(Math.abs(e)>.62)return;k.tirer(-i.dx*Math.min(1,dt*Math.abs(v)*.42),0,but,dt*Math.min(2,Math.abs(v))*.9)}
 /* si on arrive au volant, on débarque */
 const descendreMoi=()=>{if(!k.auto())return;const o=k.auto();k.debarquer();if(o.userData.pret)k.rendrePret();else{scene.remove(o);const i=items.dehors.indexOf(o);if(i>=0)items.dehors.splice(i,1)}tScan=0};
 /* le remettre à sa place : il y retourne tout seul pendant que tu fais autre chose */
 const remettre=async p=>{if(!p.base){finModif(true);return}finModif(true);const de=ouEst(p);p.va=true;if(de==='lift')await baisser(p);detacher(p);const[x,z,cap]=p.base;await rouler(p,{x,z,cap,marche:'cul'},{voir:false,porte:de==='pein'});p.base=null;p.va=false;tScan=0};
""")
# --- scan / file
s=R(s,"if(p.dyno||p.lift||p.poste){p.occ=true;p.dist=0;continue}","if(p.dyno||p.lift||p.poste||p.va){p.occ=true;p.dist=0;continue}")
s=R(s,"for(const p of P)if(p.poste)veut.add(p);","for(const p of P)if(p.poste||p.va)veut.add(p);")
s=R(s,"&&!p.dyno&&!p.lift&&!p.poste)p.but=0","&&!p.dyno&&!p.lift&&!p.poste&&!p.va)p.but=0")
s=R(s,"w*1.32,1,l*1.16)}","w*1.32,1,l*1.16)}")
# --- embarquer, stationner
s=R(s,"async function embarquer(p,muet){if(occ||k.auto()||visite)return;finModif(true);liberer(p);occ=true;try{const g=k.creer(","async function embarquer(p,muet){if(occ||k.auto()||visite)return;if(VA?.p===p)arreterVA();finModif(true);occ=true;try{p.va=true;if(p.lift)await baisser(p);detacher(p);const g=k.creer(")
s=R(s,"p.occ=false;if(p.g)p.g.visible=false;p.u=0;drap(p,P.indexOf(p));g.visible=true;k.clac();k.monter(g);if(!muet)dire('🚪 Roule tranquillement jusqu’à la grande porte : elle ouvre toute seule.',4500)}finally{occ=false}}",
 "p.occ=false;if(p.g)p.g.visible=false;if(p.base){[p.x,p.z,p.cap]=p.base;p.base=null;poseG(p)}p.u=0;p.va=false;drap(p,P.indexOf(p));g.visible=true;k.clac();k.monter(g);if(!muet)dire(dejaV?'':'🚗 Rentre au volant dans la section que tu veux, ou sors par la grande porte.',4500);dejaV=1}finally{occ=false;p.va=false}}")
s=bloc(s," function stationner(){"," const aCote=",""" let dejaV=0;async function stationner(){const o=k.auto();if(!o||occ)return;const p=P.find(q=>q.cle===o.userData.cle);if(!p){descendreMoi();return}if(VA)arreterVA();occ=true;try{k.arret();await descendreDe(p,o);const b=p.base,pres=Math.hypot(p.x-b[0],p.z-b[1])<1.8,e=Math.cos(p.cap-b[2]);if(pres&&Math.abs(e)>.8)await rouler(p,{x:b[0],z:b[1],cap:e>0?b[2]:ang(b[2]+PI)},{glisse:true});else await rouler(p,{x:b[0],z:b[1],cap:b[2],marche:'cul'});p.base=null;if(!la)return;k.montrerMoi(true);const a=aCote(p);k.aller(X0+a[0],a[1],Math.atan2(p.x-a[0],p.z-a[1]));tScan=0;scan(k.position());k.sauver()}catch(e){console.warn('stationner',e)}finally{occ=false;p.va=false}}
""")
s=R(s,"const s=Math.sin(p.cap),c=Math.cos(p.cap);return[p.x+s*(p.d[1]+1.25),p.z+c*(p.d[1]+1.25)]};","const s=Math.sin(p.cap),c=Math.cos(p.cap),r=p.d[1]+1.25,ok_=(x,z)=>Math.abs(x)<W-.5&&z<D-.6&&z>-D+.5;return ok_(p.x+s*r,p.z+c*r)?[p.x+s*r,p.z+c*r]:[p.x-s*r,p.z-c*r]};")
# --- pages
s=R(s,"x.onclick=async()=>{finModif(true);await k.noircir(async()=>descendre());tScan=0};c.append(x)","x.onclick=()=>remettre(p);c.append(x)")
s=R(s,"x.onclick=async()=>{finModif(true);await k.noircir(async()=>quitterLift());tScan=0};l.append(u,x)","x.onclick=()=>remettre(p);l.append(u,x)")
s=R(s,"vue:(a,e,d)=>{orb.ba=a;orb.be=e;orb.bd=d;k.son('lift')}","vue:(a,e,d)=>{orb.ba=orb.a+ang(a+(LI?.p?.cap||0)-orb.a);orb.be=e;orb.bd=d;k.son('lift')}")
# --- essai libre
s=R(s,"finModif(true);liberer(p);await embarquer(p,true);","await embarquer(p,true);")
# --- modifier : la caméra arrive en douceur
i=s.index("orb.ba=orb.a=Math.atan2(j.x-X0-p.x,j.z-p.z);");j=s.index("peindre();pan.hidden=false}",i)
s=s[:i]+"""{let a=Math.atan2(j.x-X0-p.x,j.z-p.z),d=Math.max(4.6,p.d[1]*2.35),e=.24;if(p.poste==='lave'){a=.52;d=6.6;e=.07}else if(p.poste==='pein'){a=-.40;d=5.6;e=.12}else if(p.lift){a=-.60;d=6.2;e=.10}else if(p.dyno){/* de trois quarts arrière, l’écran géant en vue */a=.46;d=6.6;e=.20}const c=CAM?.position,dx=c?c.x-X0-p.x:99,dz=c?c.z-p.z:99,dy=c?c.y-.62:0,l=Math.hypot(dx,dy,dz);if(l<14&&!vite_){orb.a=Math.atan2(dx,dz);orb.d=Math.max(3.4,l);orb.e=Math.asin(borne(dy/Math.max(1,l),-.3,1))}else{orb.a=a;orb.d=d;orb.e=e}orb.ba=orb.a+ang(a-orb.a);orb.bd=d;orb.be=e}"""+s[j:]
s=R(s,"function modifier(p,pg='ver'){if(!p||modif||visite)return;","function modifier(p,pg='ver'){if(!p||modif||visite||!la||p.va)return;")
# --- aller aux sections
i=s.index(" const oui_=q=>");j=s.index(" let pano='';",i)
s=s[:i]+""" const oui_=q=>q==='porte'?[0,D-2.7,PI]:q==='stat'?[0,AL.Z[1],0]:q==='salon'?[W-7.4,-D+8.4,2.7]:SE.DEBOUT[q]();
 function allerSection(q){const o=k.auto();if(o){if(occ)return;fermerPano();if(PLAN.X[q]!==undefined)amener(P.find(c=>c.cle===o.userData.cle),q);else if(q==='stat')stationner();return}const d=oui_(q);if(!d||occ)return;fermerPano();occ=true;k.noircir(async()=>{k.aller(X0+d[0],d[1],d[2]);tScan=0;scan(k.position())}).finally(()=>{occ=false})}
"""+s[j:]
s=R(s,"for(const[id,e,n,s]of SECTIONS){const b=el('button');","for(const[id,e,n,s]of SECTIONS){if(k.auto()&&/^(salon|porte)$/.test(id))continue;const b=el('button');")
s=R(s,"c.append(g);const b=el('button','📋 Choisir un char dans la liste')","c.append(g);if(k.auto()){c.append(el('div','Ton char y va tout seul. Tu peux aussi conduire toi-même : rentre dans la section, arrête quand le panneau devient rouge.'));return}const b=el('button','📋 Choisir un char dans la liste')")
# --- toucher la fiche
s=R(s,"const u=(p.s*(W-.04)-(ray.origin.x-X0))/ray.direction.x;if(u>0&&u<m_){const y=ray.origin.y+ray.direction.y*u,z=ray.origin.z+ray.direction.z*u;if(Math.abs(y-2.42)<.8&&Math.abs(z-p.z)<1.2){m_=u;b=p}}","const[fx,fy,fz,fa]=p.f,nx=Math.sin(fa),nz=Math.cos(fa),nd=ray.direction.x*nx+ray.direction.z*nz,u=((fx-ray.origin.x+X0)*nx+(fz-ray.origin.z)*nz)/nd;if(nd<0&&u>0&&u<m_){const x=ray.origin.x-X0+ray.direction.x*u,y=ray.origin.y+ray.direction.y*u,z=ray.origin.z+ray.direction.z*u;if(Math.hypot(x-fx,y-fy,z-fz)<(p.ile?.55:.95)){m_=u;b=p}}")
# --- actions
s=R(s,"actions(p){if(occ||modif||pano)return[];if(!la){","actions(p){if(VA?.voir&&VA.C)return[['⏩ Sauter le trajet',arreterVA,'lance']];if(occ||modif||pano)return[];if(!la){")
i=s.index("   if(k.auto()){const L=[];if(Math.abs(k.vitesse())<1.5)L.push(['🅿️");j=s.index("\n",i)
s=s[:i]+"""   if(k.auto()){const L=[],v=Math.abs(k.vitesse()),i=posteIci();if(i?.bon&&v<1.2&&!occupant(i.q))L.push([{lave:'🧽 Laver mon char ici',pein:'🎨 Peinturer mon char ici',dyno:'📈 Brancher sur le dyno',lift:'🔩 Lever sur le lift',montre:'✨ Mettre en montre'}[i.q],()=>prendreIci(i.q),'lance']);if(v<1.6)L.push(['🅿️ Le stationner à sa place',stationner],['🧭 L’amener à…',()=>ouvrirPano('sections')]);L.push(['🚪 Sortir dehors',sortir]);return L}"""+s[j:]
s=R(s,"else if(p.z<-D+PLAN.portails[2]-9&&!q)","else if(p.z<-D+FOND&&p.x-X0>25.3&&!q)")
# --- camera
s=R(s,"camera(cam,p){if(!la)return;if(modif){const q=modif,","""camera(cam,p){CAM=cam;if(!la)return;if(VA?.voir&&VA.cam){const q=VA.p,c=VA.cam,ce=Math.cos(c.e);cam.position.set(X0+borne(q.x+Math.sin(c.a)*c.d*ce,-W+.4,W-.4),borne(.7+Math.sin(c.e)*c.d,.5,H-.7),borne(q.z+Math.cos(c.a)*c.d*ce,-D+.4,D-.4));cam.lookAt(X0+q.x+Math.sin(q.cap)*.6,.85,q.z+Math.cos(q.cap)*.6);return}
   if(modif){const q=modif,BA=BAIE[ouEst(q)],bx=BA||[-W,W],""")
s=R(s,"x=Math.max(X0-W+.3,Math.min(X0+W-.3,x));z=Math.max(-D+.3,Math.min(D-.3,z));","x=Math.max(X0+bx[0]+.3,Math.min(X0+bx[1]-.3,x));z=Math.max(-D+.35,Math.min(D-.3,z));")
# --- maj
s=R(s,"if((tScan-=dt)<=0){tScan=.35;scan(p)}suivreFile(dt);majLift(dt);","majVA(dt);aideBaie(dt);if((tScan-=dt)<=0){tScan=.35;scan(p)}suivreFile(dt);majLift(dt);")
s=R(s,"v=a?(d<11&&Math.cos(a.rotation.y)>-.3?1:0)","v=a?(d<11&&Math.abs(p.x-X0)<7&&Math.cos(a.rotation.y)>-.3?1:0)")
s=R(s,"sonDyno:()=>la&&DY?.run?DY.son:null","sonDyno:()=>!la?null:VA?.voir&&VA.son?VA.son:DY?.run?DY.son:null,sauter:arreterVA,sansTrajet:v=>{vite_=v},trajet:()=>VA,posteIci,prendreIci")
s=R(s,"if((modif||pano)&&e.key==='Escape'){e.stopPropagation();modif?finModif():fermerPano()}","if(la&&VA?.voir&&/^(Escape|Enter| )$/.test(e.key)){e.stopPropagation();arreterVA();return}if((modif||pano)&&e.key==='Escape'){e.stopPropagation();modif?finModif():fermerPano()}")
s=R(s,"function fermer(){if(!la)return;finModif(true);for(const p of P)liberer(p);","function fermer(){if(!la)return;finModif(true);la=false;if(VA)arreterVA();for(const p of P)liberer(p);k.montrerMoi(true);la=true;")
ecrire('grandgarage.js',s)
# ---- mécano : tout en mesures du char
s=lire('mecano.js')
s=R(s,"scn=new THREE.Group();p.g.parent.add(scn);","scn=new THREE.Group();scn.position.set(p.x,0,p.z);scn.rotation.y=p.cap;p.g.parent.add(scn);scn.updateWorldMatrix(true,false);")
s=R(s,"X=p.x,Z=p.z,dehors=","X=0,Z=0,dehors=")
s=R(s,"new THREE.Vector3(c.X0+X+(R.L.x+R.s*.16)","new THREE.Vector3(X+(R.L.x+R.s*.16)")
s=R(s,"new THREE.Vector3(c.X0+A[0],A[1],A[2])","new THREE.Vector3(A[0],A[1],A[2])")
s=R(s,"if(et&&P)for(const v of P)for(let i=0;i<n;i++)et.eclat(v)","if(et&&P&&scn)for(const v of P){const w=v.clone().applyMatrix4(scn.matrixWorld);for(let i=0;i<n;i++)et.eclat(w)}")
ecrire('mecano.js',s)
s=lire('index.html')
s=R(s,"debarquer:()=>char_.debarquer(),monter:g=>char_.monter(g),creer:","debarquer:()=>char_.debarquer(),tirer:(...a)=>char_.tirer(...a),monter:g=>char_.monter(g),creer:")
ecrire('index.html',s)
