D='/home/claude/drift/jeu-essai/'
Q="?v=2612280323'"
t=open(D+'grandgarage.js',encoding='utf-8').read()
def r(a,b,c=1):
    global t
    n=t.count(a);assert n==c,(n,a[:120]);t=t.replace(a,b)
r("import {coque} from './motoneige.js"+Q+";","import {coque} from './motoneige.js"+Q+";\nimport {brasier} from './brasier.js"+Q+";")
# --- le coin mécanique au fond : dyno à gauche, lift à droite, l'allée reste libre
r("FOND=11.5,","FOND=22,XD=-5.2,XL=5.4,")
r("ZD=D-DEV-5.4;","ZD=-D+16.2;ZL=-D+16.4;")
r("DY=null,ZD=0,","DY=null,ZD=0,ZL=0,LI=null,et=null,")
i=t.index(" function banc(t,al,no){");j=t.index(" /* l’écran : les deux courbes")
s=t[i:j]
s=s.replace("t.b(m('peint','#3b4047',{metalness:.55,roughness:.45}),2.9,.024,5.9,0,.012,z);","t.b(m('peint','#3b4047',{metalness:.55,roughness:.45}),2.9,.024,5.9,XD,.012,z);")
s=s.replace(".16,.006,.42,s*1.52,",".16,.006,.42,XD+s*1.52,").replace(".10,.05,5.9,s*1.64,",".10,.05,5.9,XD+s*1.64,")
s=s.replace("o.position.set(0,-.085,z+e+d)","o.position.set(XD,-.085,z+e+d)").replace("2.36,.004,.02,0,.027,z+e+d*1.7)","2.36,.004,.02,XD,.027,z+e+d*1.7)")
s=s.replace("A.c('acier',.05,.05,.06,s*1.2,.05,z+e,0,0,0,14)","A.c('acier',.05,.05,.06,XD+s*1.2,.05,z+e,0,0,0,14)")
s=s.replace("A.c('jnoir',.52,.52,.30,0,","A.c('jnoir',.52,.52,.30,XD,").replace("A.c('creux',.46,.46,.02,0,","A.c('creux',.46,.46,.02,XD,").replace("A.M(0,.62,z-3.93)","A.M(XD,.62,z-3.93)").replace("A.b('fond',.10,.40,.02,Math.sin","A.b('fond',.10,.40,.02,XD+Math.sin")
s=s.replace("V3(s*.42,.05,z-4.1),V3(s*.30,.32,z-4.1)","V3(XD+s*.42,.05,z-4.1),V3(XD+s*.30,.32,z-4.1)").replace("A.b('acier',.98,.05,.40,0,.03,z-4.1)","A.b('acier',.98,.05,.40,XD,.03,z-4.1)").replace("OB.push([-.55,.55,z-4.35,z-3.85,1.15])","OB.push([XD-.55,XD+.55,z-4.35,z-3.85,1.15])")
s=s.replace("const cx=2.95,","const cx=XD+2.75,").replace("o.position.set(0,3.42,z-4.75)","o.position.set(XD,3.0,z-4.75)").replace("t.b(no,3.66,2.12,.07,0,3.42,z-4.80);for(const s of[-1,1])t.b(al,.04,H-4.45,.04,s*1.4,(H+4.45)/2,z-4.80);","t.b(no,3.66,2.12,.07,XD,3.0,z-4.80);for(const s of[-1,1])t.b(al,.05,H-4.05,.05,XD+s*1.4,(H+4.05)/2,z-4.80);")
assert s.count("XD")>=19,s.count("XD")
t=t[:i]+s+t[j:]
r("const w=p.d[0],a=new THREE.Vector3(2.8,1.0,ZD-1.35),b=new THREE.Vector3(Math.min(1.15,w+.05),.62,ZD-.55)","const w=p.d[0],V=(x,y,z)=>new THREE.Vector3(XD+x,y,z),a=V(2.6,1.0,ZD-1.35),b=V(Math.min(1.15,w+.05),.62,ZD-.55)")
r("[a,new THREE.Vector3(2.45,.55,ZD-1.0),new THREE.Vector3(1.75,.06,ZD-.75),new THREE.Vector3(1.35,.10,ZD-.62),b,new THREE.Vector3(w*.62,.66,ZD-.45)]","[a,V(2.25,.55,ZD-1.0),V(1.75,.06,ZD-.75),V(1.35,.10,ZD-.62),b,V(w*.62,.66,ZD-.45)]")
r("p.x=0;p.z=ZD;p.cap=PI;p.dyno=true;","p.x=XD;p.z=ZD;p.cap=PI;p.dyno=true;")
r("p.g.position.set(0,0,ZD);","p.g.position.set(XD,0,ZD);")
r("k.aller(X0+3.6,ZD+2.4,-2.2);","k.aller(X0+XD+3.4,ZD+2.6,-2.3);")
r("Math.abs(p.z-ZD)<7)","p.z<-D+FOND+4)")
# trois courbes : origine, avant, maintenant
r("Object.assign(DY,{p,run:0,fait:false,av:null,cur:courbes(p.cle,regl(p.cle),pieces(p.cle))})","Object.assign(DY,{p,run:0,fait:false,av:null,or:courbes(p.cle,{},{}),cur:courbes(p.cle,regl(p.cle),pieces(p.cle))})")
r("M=Math.max(...cur.L.map(q=>Math.max(q[1],q[2])),...(d.av?","M=Math.max(...[cur,d.or].flatMap(C=>C.L.map(q=>Math.max(q[1],q[2]))),...(d.av?")
r("if(d.av){trait(d.av,1,'#ff9d5c99',1e9,1);trait(d.av,2,'#6fc3ff99',1e9,1)}","const orig=stock(p.cle);if(!orig){x.globalAlpha=.75;trait(d.or,1,'#c9b08a',1e9,2);trait(d.or,2,'#8fb0c4',1e9,2);x.globalAlpha=1}if(d.av){trait(d.av,1,'#ff9d5c99',1e9,1);trait(d.av,2,'#6fc3ff99',1e9,1)}")
r("x.lineWidth=ti?2.5:4.5;","x.lineWidth=ti===2?2:ti?2.5:4.5;");r("x.setLineDash(ti?[9,8]:[]);","x.setLineDash(ti===1?[9,8]:[]);")
i=t.index("  else if(d.fait){const f=cur.f,g=d.av?.f,");j=t.index("else{L(0,'État','prêt');")
t=t[:i]+"""  else if(d.fait){const f=cur.f,g=d.av?.f,o=d.or.f,un=[['Puissance','hp',' ch',1,'#ff9d5c'],['Couple','couple',' lb-pi',1,'#6fc3ff'],['0 à 100','t100',' s',-1,'#fff'],['Pointe','vmax',' km/h',1,'#fff']],e=(a,b,s)=>{if(!a||!b)return'';const q=Math.round((a-b)*10)/10;return q?(q>0?'+':'−')+vf(Math.abs(q)):'pareil'};un.forEach(([n,q,u,s,co],i)=>{const y=88+i*82;tx(n,c,y,18,'#8fa2b8','left',600);tx(f[q]?vf(f[q])+u:'—',w-26,y+2,27,co,'right',900);let y2=y+27;if(!orig){tx('origine '+vf(o[q]??'—'),c,y2,15,'#c9b08a','left',600);tx(e(f[q],o[q],s),w-26,y2,16,(f[q]-o[q])*s>0?'#7fe0a0':(f[q]-o[q])*s<0?'#ff8f7a':'#8fa2b8','right',800);y2+=20}if(g){tx('- - avant '+vf(g[q]??'—'),c,y2,15,'#9fb0c3','left',600);tx(e(f[q],g[q],s),w-26,y2,16,(f[q]-g[q])*s>0?'#7fe0a0':(f[q]-g[q])*s<0?'#ff8f7a':'#8fa2b8','right',800)}});tx('Pics : '+cur.picH+' et '+cur.picT+' tr/min',c,430,15.5,'#8fa2b8','left',600);tx('Rouge : '+cur.rouge+' tr/min',c,452,15.5,'#8fa2b8','left',600)}"""+t[j:]
r("const nomVersion=c=>{","const stock=c=>ici(c)==='[][]',nomVersion=c=>{")
# le tableau dans le panneau
r("if(d.fait){const f=d.cur.f,L=[d.cur.moteur+","if(d.fait){const f=d.cur.f,o=d.or.f,g=d.av?.f,T=el('div',null,'av');T.style.gridTemplateColumns=g?'1.1fr 1fr 1fr 1fr':'1.2fr 1fr 1fr';const v=(n,u)=>n?String(n).replace('.',',')+u:'—';T.append(el('span',''),el('em','D’origine'));if(g)T.append(el('em','Avant'));T.append(el('em','Maintenant'));for(const[n,q,u]of[['Puissance','hp',' ch'],['Couple','couple',' lb-pi'],['Poids','kg',' kg'],['0 à 100','t100',' s'],['80 à 120','rep',' s'],['Pointe','vmax',' km/h'],['Freinage','frein',' m'],['Tenue','g',' g']]){T.append(el('span',n),el('span',v(o[q],u)));if(g)T.append(el('span',v(g[q],u)));T.append(el('strong',v(f[q],u)))}c.append(T);const L=[d.cur.moteur+")
# --- le lift
r(" /* ---------- la fiche au mur ---------- */",""" /* ---------- le lift : réparer, débosseler, laver ---------- */
 function lift(t,al,no){const A=formes(),z=ZL,ja=m('peint','#e2b21c'),bl=m('peint','#1c5fb0'),bf=m('peint','#134680');for(const s of[1,-1]){t.b(bl,.34,3.6,.30,XL+s*1.72,1.8,z).b(bf,.44,.08,.55,XL+s*1.72,.04,z).b(no,.10,3.3,.02,XL+s*1.545,1.8,z+.06).b(ja,.36,.18,.32,XL+s*1.72,.55,z);OB.push([XL+s*1.72-.2,XL+s*1.72+.2,z-.2,z+.2,3.6])}t.b(bl,3.8,.16,.24,XL,3.62,z);for(const e of[-1,1])t.b(ja,4.4,.008,.10,XL,.006,z+e*2.95).b(ja,.10,.008,6.0,XL+e*2.2,.006,z);
  const u=tas();for(const s of[1,-1]){u.b(bl,.26,.34,.40,s*1.60,.10,0);for(const q of[1,-1]){const a=q*.62;u.b(m('peint','#e6e9ec'),1.15,.09,.12,s*(1.60-.50),.12,q*.42,s*a).c(no,.075,.075,.06,s*.66,.17,q*.86,14)}}const bras=u.finir();bras.position.set(XL,0,z);G.add(bras);
  /* la lampe de travail, le bac à vidange, la pancarte */t.b(m('lum','#f7fbff',{emissiveIntensity:1.6}),.10,.06,1.6,XL+1.50,2.6,z).c(m('peint','#c22a22'),.28,.22,.16,XL+2.6,.60,z-2.2,18).c(al,.03,.03,.55,XL+2.6,.30,z-2.2,10).b(no,.42,.05,.42,XL+2.6,.03,z-2.2);const pa=toile(512,96,(x,w,h)=>{x.fillStyle='#134680';x.fillRect(0,0,w,h);ecrit(x,'🔧 RÉPARATIONS',w/2,h*.54,54,'#fff',w-30,'900')}),mp=new THREE.MeshStandardMaterial({map:pa,roughness:.6,emissive:'#ffffff',emissiveMap:pa,emissiveIntensity:.7});mp.name='neon';t.p(mp,2.6,.49,XL,4.05,z+.14).b(no,2.7,.56,.05,XL,4.05,z+.10);A.mailles(G,!petit);et=brasier(scene,true);LI={bras,p:null,haut:0,but:0,job:null}}
 const usures=c=>{const L=[];for(const p of P)if(p.cle===c&&p.g)L.push(p.g.userData.int);for(const g of items.dehors)if(g.userData.cle===c&&g.userData.int)L.push(g.userData.int);return L.map(i=>i.userData.usure).filter(Boolean)};
 const etatDe=c=>{const e=[],u=usures(c)[0]?.etat?.();if(moteurMort(c))e.push('💥 moteur sauté');if(u){if(u.d?.length)e.push('🔨 '+u.d.length+' bosse'+(u.d.length>1?'s':''));if(u.g>.15)e.push('✏️ graffigné');if(u.s>.25)e.push('💩 sale')}return e};
 function quitterLift(){const p=LI?.p;if(!p)return;LI.p=null;LI.haut=LI.but=0;LI.job=null;LI.bras.position.y=0;[p.x,p.z,p.cap]=p.base;p.base=null;p.lift=false;if(p.g){p.g.position.set(p.x,0,p.z);p.g.rotation.y=p.cap}drap(p,p.i)}
 async function monterLift(p){if(occ||!LI||visite||LI.p===p)return;if(DY?.p===p)descendre();occ=true;finModif(true);try{await k.noircir(async()=>{if(k.auto()){const o=k.auto();k.debarquer();if(o.userData.pret)k.rendrePret();else{scene.remove(o);const i=items.dehors.indexOf(o);if(i>=0)items.dehors.splice(i,1)}}quitterLift();p.occ=true;p.base=[p.x,p.z,p.cap];p.x=XL;p.z=ZL;p.cap=0;p.lift=true;await chargerIci(p);LI.p=p;LI.haut=0;LI.but=1.15;k.aller(X0+XL-3.2,ZL+2.6,2.3);k.son('lift')})}finally{occ=false}modifier(p,'rep')}
 /* un char amené au poste se charge tout de suite, même si on était loin */
 async function chargerIci(p){if(!p.g||p.etat!==2){file=null;if(!p.g)sortirDuSol(p);file=p;for(let i=0;i<160&&p.etat!==2;i++){suivreFile(.06);await new Promise(r=>setTimeout(r,60))}}if(p.g){p.g.position.set(p.x,0,p.z);p.g.rotation.y=p.cap;p.g.visible=true}p.u=1;p.but=1;drap(p,p.i)}
 function travailler(q){if(!LI?.p||LI.job)return;LI.job={q,t:0,n:0};peindre()}
 function majLift(dt){if(!LI)return;et?.maj(dt,k.rendu.domElement.height||600);const p=LI.p;if(!p)return;LI.haut+=Math.max(-dt*.42,Math.min(dt*.42,LI.but-LI.haut));LI.bras.position.y=LI.haut;if(p.g)p.g.position.y=LI.haut;const j=LI.job;if(!j)return;j.t+=dt;if((j.n-=dt)<0){j.n=.30+Math.random()*.3;const a=Math.random()*PI*2,v=new THREE.Vector3(X0+p.x+Math.sin(a)*p.d[0],LI.haut+.35+Math.random()*.5,p.z+Math.cos(a)*p.d[1]*.85);if(j.q==='laver'){for(let i=0;i<3;i++)et?.mousse(v.x,v.y+.2,v.z);k.son('eau2')}else{for(let i=0;i<9;i++)et?.eclat(v);k.son('cle')}}if(j.t>(j.q==='tout'?4.2:3)){const c=p.cle,U=usures(c);if(j.q==='moteur'||j.q==='tout')reparerMoteur(c);if(j.q==='tole'||j.q==='tout')for(const u of U)u.laver?.();if(j.q==='laver')for(const u of U)(u.rincer||u.laver)?.call(u);habiller(c);LI.job=null;k.sauver();k.ding?.();dire({moteur:'🔧 Moteur neuf !',tole:'🔨 Plus une bosse, plus une graffigne',laver:'🧽 Propre comme un sou neuf',tout:'✨ Comme neuf au complet'}[j.q],3000);if(modif===p)peindre()}}
 /* ---------- la fiche au mur ---------- */""")
r("await souffle();banc(t,al,no);","await souffle();banc(t,al,no);lift(t,al,no);")
r("p.occ=true;p.base=[p.x,p.z,p.cap];p.x=XD;","if(LI?.p===p)quitterLift();p.occ=true;p.base=[p.x,p.z,p.cap];p.x=XD;")
i=t.index("if(!p.g){file=null;file=p;sortirDuSol(p);");j=t.index("Object.assign(DY,{p,run:0")
t=t[:i]+"await chargerIci(p);"+t[j:]
r("if(p.dyno){p.occ=true;p.dist=0;continue}","if(p.dyno||p.lift){p.occ=true;p.dist=0;continue}")
r("if(DY?.p)veut.add(DY.p);","if(DY?.p)veut.add(DY.p);if(LI?.p)veut.add(LI.p);")
r("includes(p))&&!p.dyno","includes(p))&&!p.dyno&&!p.lift")
r("finModif(true);descendre();","finModif(true);descendre();quitterLift();et?.vider?.();")
r("if(DY?.p===p)descendre();occ=true;try{const g=k.creer(","if(DY?.p===p)descendre();if(LI?.p===p)quitterLift();occ=true;try{const g=k.creer(")
r("if(DY?.p){majDyno(dt);if(DY.run)copierEcran()}","majLift(dt);if(DY?.p){majDyno(dt);if(DY.run)copierEcran()}")
r("if(!pts.size&&!modif.dyno)","if(!pts.size&&!modif.dyno&&!modif.lift)")
r("cy=.62,s=Math.sin(orb.a)","cy=.62+(q.lift?LI.haut:0),s=Math.sin(orb.a)")
r("if(p.dyno){/* de trois quarts arrière","if(p.lift){orb.ba=orb.a=-.7;orb.bd=orb.d=6.2;orb.be=orb.e=.10}if(p.dyno){/* de trois quarts arrière")
r("['cons','🎯 Conseils'],['dyno','📈 Dyno']]","['cons','🎯 Conseils'],['dyno','📈 Dyno'],['rep','🔩 Réparer']]")
r("  else if(page==='pein'){const cu=","""  else if(page==='rep'){const E=etatDe(cle),sur=LI?.p===p,j=LI?.job;c.append(el('b','État : '+(E.length?'':'impeccable ✨')));if(E.length){const d=el('div',null,'f');for(const e of E)d.append(Object.assign(el('span',e),{style:'background:#ffffff14;border-radius:9px;padding:6px 10px;font-size:13px'}));c.append(d)}
   if(!sur){c.append(el('div','Monte-le sur le lift : tu tournes autour, tu regardes en dessous, pis tu répares.'));const b=el('button','⬆️ Mettre sur le lift');b.id='glift';b.onclick=()=>monterLift(p);c.append(b)}
   const g_=el('div',null,'li'),bt=(n,q,id)=>{const b=el('button',n);b.id=id;b.disabled=!!j;b.onclick=()=>{if(sur)travailler(q);else monterLift(p).then(()=>setTimeout(()=>travailler(q),900))};g_.append(b)};bt('🔧 Réparer le moteur','moteur','grmot');bt('🔨 Débosseler et peinturer','tole','grtol');bt('🧽 Laver','laver','grlav');bt('✨ Tout remettre à neuf','tout','grtout');c.append(g_);if(j)c.append(el('div','⏳ Ça travaille…'));
   if(sur){const l=el('div',null,'li'),u=el('button',LI.but>.3?'⬇️ Descendre le lift':'⬆️ Monter le lift');u.id='gliftb';u.onclick=()=>{LI.but=LI.but>.3?0:1.55;k.son('lift');peindre()};const x=el('button','🅿️ Le remettre à sa place');x.id='gliftx';x.disabled=!!j;x.onclick=async()=>{finModif(true);await k.noircir(async()=>quitterLift());tScan=0};l.append(u,x);c.append(l)}}
  else if(page==='pein'){const cu=""")
r("L.push(['📈 Mettre sur le dyno',()=>monterDyno(q)])","L.push(['📈 Sur le dyno',()=>monterDyno(q)],['🔩 Sur le lift',()=>monterLift(q)])")
# choisir sa version debout devant le char
r("['📋 Versions',()=>modifier(q,'ver')],['🔧 Modifier',()=>modifier(q,'pein')]","['📋 Versions',()=>modifier(q,'ver')],['🔧 Modifier',()=>modifier(q,'pein')]")
r("if(moteurMort(q.cle))L.push(['🔩 Réparer le moteur',()=>{reparerMoteur(q.cle);k.clac();dire('🔧 Moteur neuf !')}])","const Vs=liste(q.cle),act=nomVersion(q.cle);if(Vs.length){L.push([(act==='d’origine'?'● ':'')+'D’origine',()=>mettreVersion(q.cle,null),act==='d’origine'?'ver on':'ver']);for(const v of Vs.slice(0,6))L.push([(v.n===act?'● ':'')+v.n,()=>mettreVersion(q.cle,v),v.n===act?'ver on':'ver'])}if(etatDe(q.cle).length)L.push(['🔩 Réparer',()=>modifier(q,'rep')])")
# --- le panneau : on le déplace, on le grossit
r("const pan=document.createElement('div');pan.id='ggar';pan.hidden=true;document.body.append(pan);","""const pan=document.createElement('div');pan.id='ggar';pan.hidden=true;document.body.append(pan);
 /* le panneau s’agrandit, se rapetisse pis se déplace ; il se souvient de sa place. Sur téléphone, on tire le haut pour le monter */
 const PG=lireJ('chezmoi_panneau',{}),large_=()=>innerWidth>innerHeight*1.1&&innerWidth>700,TA=[[340,.62],[460,.80],[640,.94]],borne=(v,a,b)=>Math.max(a,Math.min(b,v));
 function cadrer(){const s=pan.style;if(large_()){const w=borne(PG.w||400,300,innerWidth-40),h=borne(PG.h||innerHeight-20,220,innerHeight-16),x=borne(PG.x??innerWidth-w-10,4,innerWidth-w-4),y=borne(PG.y??10,4,innerHeight-Math.min(h,120));Object.assign(s,{left:x+'px',top:y+'px',right:'auto',bottom:'auto',width:w+'px',height:Math.min(h,innerHeight-y-6)+'px',maxHeight:'none',maxWidth:'none',margin:0});s.setProperty('--z',borne(w/400,.92,1.35))}else{Object.assign(s,{left:'6px',right:'6px',top:'auto',bottom:'6px',width:'auto',maxWidth:'none',margin:0,height:Math.round(innerHeight*borne(PG.v||.5,.26,.88))+'px',maxHeight:'none'});s.setProperty('--z',1)}}
 const gPG=()=>garderJ('chezmoi_panneau',PG);function taille_(d){if(large_()){const w=PG.w||400;let i=TA.findIndex(q=>q[0]>=w-20);if(i<0)i=2;i=borne(i+d,0,2);PG.w=TA[i][0];PG.h=Math.round(innerHeight*TA[i][1]);PG.x=innerWidth-PG.w-10;PG.y=10}else PG.v=borne((PG.v||.5)+d*.19,.3,.88);gPG();cadrer()}
 function poignees(t){const f=t.lastElementChild,g=document.createElement('span');g.className='pg';for(const[n,d,l]of[['➖',-1,'Rapetisser'],['➕',1,'Agrandir']]){const b=document.createElement('button');b.textContent=n;b.title=l;b.setAttribute('aria-label',l);b.dataset.taille=d;b.onclick=e=>{e.stopPropagation();taille_(d)};g.append(b)}t.insertBefore(g,f);t.onpointerdown=e=>{if(e.target.closest('button'))return;e.preventDefault();const x0=e.clientX,y0=e.clientY,r=pan.getBoundingClientRect(),v0=PG.v||.5;t.setPointerCapture(e.pointerId);t.onpointermove=q=>{if(large_()){PG.w=PG.w||r.width;PG.h=PG.h||r.height;PG.x=Math.round(r.left+q.clientX-x0);PG.y=Math.round(r.top+q.clientY-y0)}else PG.v=borne(v0-(q.clientY-y0)/innerHeight,.26,.88);cadrer()};t.onpointerup=t.onpointercancel=()=>{t.onpointermove=null;gPG()}};
  const c=document.createElement('div');c.className='coin';c.title='Tirer pour changer la grandeur';c.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const x0=e.clientX,y0=e.clientY,r=pan.getBoundingClientRect();c.setPointerCapture(e.pointerId);c.onpointermove=q=>{/* le coin du bas à gauche : le panneau est à droite, il s’ouvre vers l’image */const w=borne(r.width-(q.clientX-x0),300,innerWidth-40);PG.w=Math.round(w);PG.x=Math.round(r.right-w);PG.y=Math.round(r.top);PG.h=Math.round(r.height+q.clientY-y0);cadrer()};c.onpointerup=c.onpointercancel=()=>{c.onpointermove=null;gPG()}};pan.append(c);cadrer()}
 addEventListener('resize',()=>{if(!pan.hidden)cadrer()});""")
r("t.append(f);pan.append(t);const o=el('div',null,'o');","t.append(f);pan.append(t);poignees(t);const o=el('div',null,'o');")
r("t.append(f);pan.append(t);const c=el('div',null,'corps');pan.append(c);\n","t.append(f);pan.append(t);poignees(t);const c=el('div',null,'corps');pan.append(c);\n")
i=t.index("@media(min-aspect-ratio:11/10){#ggar{");j=t.index("`;document.head.append(css);",i)
t=t[:i]+"""#ggar{box-sizing:border-box;font-size:calc(14px*var(--z,1))}#ggar button{font-size:calc(13.5px*var(--z,1))!important}#ggar .av,#ggar .co{font-size:calc(13px*var(--z,1))}#ggar small,#ggar .co small{font-size:calc(12.5px*var(--z,1))!important}#ggar .t{cursor:move;touch-action:none;user-select:none;margin:-4px -4px 0;padding:4px}#ggar .t b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ggar .pg{display:flex;gap:4px}#ggar .pg button{padding:7px 9px;min-width:0}#ggar .corps{flex:1;overscroll-behavior:contain}#ggar .coin{position:absolute;left:0;bottom:0;width:26px;height:26px;cursor:nesw-resize;touch-action:none;background:linear-gradient(225deg,transparent 50%,#ffb43b99 50%,#ffb43b99 58%,transparent 58%,transparent 68%,#ffb43b99 68%,#ffb43b99 76%,transparent 76%);border-bottom-left-radius:15px}@media(max-width:700px){#ggar .coin{display:none}#ggar .t::before{content:'';position:absolute;left:50%;top:5px;width:46px;height:4px;margin-left:-23px;border-radius:2px;background:#ffffff55}#ggar{padding-top:15px}}#vact button.ver{font-size:13px;padding:8px 12px;border-radius:99px}#vact button.ver.on{background:#c2541b;border-color:#f08a4b}
"""+t[j:]
r("return{temps:()=>temps,","return{monterLift,travailler,lift:()=>LI,etatDe,temps:()=>temps,")
open(D+'grandgarage.js','w',encoding='utf-8').write(t)
t=open(D+'index.html',encoding='utf-8').read()
a="son:q=>pro.sons?.[q]?.(),sonPorte:"
assert t.count(a)==1
t=t.replace(a,"son:q=>{const s=pro.sons;if(!s)return;if(q==='lift'||q==='eau2'){const b=s.boucle(q==='lift'?'hydraulique':'eau');b?.vol(q==='lift'?.35:.3);setTimeout(()=>b?.fin(),q==='lift'?2600:420)}else s[q]?.()},sonPorte:")
open(D+'index.html','w',encoding='utf-8').write(t)
