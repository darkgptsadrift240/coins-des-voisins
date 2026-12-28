D='/home/claude/drift/jeu-essai/'
Q="?v=2612280323'"
def ouvre(f):
    global t,F_;F_=f;t=open(D+f,encoding='utf-8').read()
def ferme():open(D+F_,'w',encoding='utf-8').write(t)
def r(a,b,c=1):
    global t
    n=t.count(a);assert n==c,(F_,n,a[:140]);t=t.replace(a,b)
ouvre('trail.js');r("fond:['#3a3d41',.70,.2]}","fond:['#3a3d41',.70,.2],rouille:['#6a3d22',.92,.25]}");ferme()
ouvre('moteur3d.js');r("mo=new THREE.Group();mo.position.set(rot?0:.02,0,zm);","mo=new THREE.Group();mo.name='bloc';mo.position.set(rot?0:.02,0,zm);");ferme()
ouvre('glisse.js');r("p.add(tout);p.remove(reserve);pret={","p.add(tout);p.remove(reserve);p.userData.roues=roues;pret={");ferme()
ouvre('carrosses.js');r("p.userData.articuler=(t,u=1)=>{const lim=M.bras?.18:.10;","p.userData.roues=roues;p.userData.articuler=(t,u=1)=>{const lim=M.bras?.18:.10;");ferme()
ouvre('sauvegarde.js');r("'chezmoi_versions','chezmoi_garage',","'chezmoi_versions','chezmoi_garage','chezmoi_mecanique',");ferme()
ouvre('autos.js')
i=t.index("import {");t=t[:i]+"import {rouler as userMeca,effets as effetsMeca,cogner as cognerMeca} from './mecano.js"+Q+";\n"+t[i:]
r("const fichePhys=(c,T_,R_,pf,kit)=>{const q=c+'|'+","const fichePhys=(c,T_,R_,pf,kit)=>{const me=effetsMeca(c),q=c+(me?.cle||'')+'|'+")
r("if(q!==FIc){FIc=q;FI=profil(c,T_,R_,pf,kit,traction(c))}return FI};","if(q!==FIc){FIc=q;FI=profil(c,T_,R_,pf,kit,traction(c));/* une pièce fatiguée, ça se sent */if(me)FI={...FI,P:FI.P*me.p,a0:FI.a0*Math.min(me.g,1-(1-me.p)*.5),G:FI.G*me.g,fr:FI.fr*me.fr}}return FI};")
r("usure?.salir(Math.abs(v)*dt*(k.sale?.(auto.position.x)??.0007));","usure?.salir(Math.abs(v)*dt*(k.sale?.(auto.position.x)??.0007));userMeca(auto.userData.cle,Math.abs(v)*dt*6.2/3600,{f:t.r&&v>.5?FR:0,g:t.a?GAZ:0,d:glisse?Math.min(1,beta0*2.2):0,r:C_?2.2:1});")
ferme()
ouvre('grandgarage.js')
r("import {brasier} from './brasier.js"+Q+";","import {brasier} from './brasier.js"+Q+";\nimport {mecanique,listeMeca,usure as usureM,etatGeneral,aNeuf,activer} from './mecano.js"+Q+";")
r("LI.p=null;LI.haut=LI.but=0;LI.job=null;","ME.annuler();LI.p=null;LI.haut=LI.but=0;LI.job=null;")
r("const p=LI.p;if(!p)return;LI.haut+=","const p=LI.p;if(!p)return;ME.maj(dt);LI.haut+=")
r("if(j.q==='moteur'||j.q==='tout')reparerMoteur(c);","if(j.q==='moteur'||j.q==='tout')reparerMoteur(c);if(j.q==='tout')aNeuf(c);")
r("if(moteurMort(c))e.push('💥 moteur sauté');","if(moteurMort(c))e.push('💥 moteur sauté');{const q=listeMeca(c).filter(q=>usureM(c,q.k)>.6);if(q.length)e.push('⚠️ '+q.map(a=>a.n.toLowerCase()).slice(0,2).join(', ')+(q.length>2?'…':''))}")
r("ecrit(x,'Version : '+nomVersion(p.cle),X+lw/2,","ecrit(x,'Version : '+nomVersion(p.cle)+(visite?'':' · état '+etatGeneral(p.cle)+' %'),X+lw/2,")
i=t.index("  else if(page==='rep'){");j=t.index("  else if(page==='lave'){",i)
t=t[:i]+"""  else if(page==='rep'){const sur=LI?.p===p,j=LI?.job,mj=ME.actif(),occupe=!!(j||mj),eg=etatGeneral(cle),L=listeMeca(cle),us=usures(cle)[0]?.etat?.();
   {const h=el('div',null,'eg');h.append(el('b','État mécanique'),el('strong',eg+' %'));h.lastChild.style.color=teinteE(eg/100);c.append(h)}
   if(!sur){c.append(el('div','Monte-le sur le lift : tu vois en dessous, tu démontes, tu remplaces.'));const b=el('button','⬆️ Le mettre sur le lift','gros');b.id='glift';b.onclick=()=>monterLift(p);c.append(b)}
   if(occupe){const b=el('div',null,'barre'),i_=el('i');i_.style.width='0%';i_.id='gavance';b.append(i_);c.append(el('div',mj?mj.q.e+' '+mj.q.n+' : je démonte, je remplace, je revisse…'+(ME.reste()?' (encore '+ME.reste()+' après)':''):'⏳ Ça travaille…'),b)}
   const faire=f=>{if(sur)f();else monterLift(p).then(()=>setTimeout(f,700))},T=el('div',null,'pm');for(const q of L){const u=usureM(cle,q.k),v=Math.round((1-u)*100),r_=el('div',null,'pi'),n=el('span',q.e+' '+q.n),ba=el('div',null,'barre'),i_=el('i'),pc=el('em',v+' %'),b=el('button',u<.02?'Neuf':'Changer');i_.style.width=v+'%';i_.style.background=teinteE(1-u);ba.append(i_);pc.style.color=teinteE(1-u);b.dataset.piece=q.k;b.disabled=occupe||u<.02;b.onclick=()=>faire(()=>ME.changer(p,q.k));r_.append(n,b,ba,pc);T.append(r_)}c.append(T);
   const use=L.filter(q=>usureM(cle,q.k)>.35).map(q=>q.k),g_=el('div',null,'li'),bt=(n,id,ok_,f)=>{const b=el('button',n);b.id=id;b.disabled=occupe||!ok_;b.onclick=()=>faire(f);g_.append(b)};bt('🔧 Changer ce qui est usé'+(use.length?' ('+use.length+')':''),'gruse',use.length,()=>ME.toutChanger(p,use));bt('🔨 Débosseler et peinturer'+(us?.d?.length?' ('+us.d.length+')':''),'grtol',true,()=>travailler('tole'));bt('🧽 Laver ici','grlav',true,()=>travailler('laver'));bt('✨ Tout remettre à neuf','grtout',true,()=>travailler('tout'));c.append(g_);
   c.append(el('div','L’usure se sent au volant quand une pièce passe en bas de 65 % : moins de chevaux, moins de freins ou moins d’adhérence.'));
   if(sur){const l=el('div',null,'li'),u=el('button',LI.but>.3?'⬇️ Descendre le lift':'⬆️ Monter le lift');u.id='gliftb';u.disabled=occupe;u.onclick=()=>{LI.but=LI.but>.3?0:1.55;k.son('lift');peindre()};const x=el('button','🅿️ Le remettre à sa place');x.id='gliftx';x.disabled=occupe;x.onclick=async()=>{finModif(true);await k.noircir(async()=>quitterLift());tScan=0};l.append(u,x);c.append(l)}}
"""+t[j:]
r(" function modifier(p,pg='ver'){",""" const teinteE=v=>v>.65?'#7fe0a0':v>.4?'#ffcf5a':v>.2?'#ff9d5c':'#ff6b5a';
 const ME=mecanique({LI:()=>LI,X0,et:()=>et,son:q=>k.son(q),dire,ding:()=>k.ding?.(),rafraichir:()=>{if(modif)peindre()},apres:c=>{fiches(c);k.sauver()},vue:(a,e,d)=>{orb.ba=a;orb.be=e;orb.bd=d;k.son('lift')}});
 function modifier(p,pg='ver'){""")
r("b.style.width=Math.round(SE.avance(modif)*100)+'%'}","b.style.width=Math.round(SE.avance(modif)*100)+'%'}else if(modif?.lift){const b=document.getElementById('gavance');if(b)b.style.width=Math.round((ME.actif()?ME.avance():LI.job?LI.job.t/(LI.job.q==='tout'?4.2:3):0)*100)+'%'}")
r("||SE.travaille(p);g.id='gembarquer'","||SE.travaille(p)||p.lift&&!!(LI.job||ME.actif());g.id='gembarquer'")
r("orb.be=Math.max(-.05,Math.min(1.0,orb.be+(e.clientY-q[1])*.004))","orb.be=Math.max(modif.lift?-.40:-.05,Math.min(1.0,orb.be+(e.clientY-q[1])*.004))")
r("y=cy+Math.sin(orb.e)*orb.d;x=Math.max(X0-W+.3","y=cy+Math.sin(orb.e)*orb.d;if(q.lift&&y<.35)y=.35;x=Math.max(X0-W+.3")
r("T+=dt;if(attente>0)attente-=dt;","T+=dt;if(attente>0)attente-=dt;if((tPat-=dt)<0){tPat=2;activer(patron())}")
r("let porteR=null;function porteRue()","let tPat=0,porteR=null;function porteRue()")
r("#ggar .gros{","#ggar .eg{display:flex;justify-content:space-between;align-items:baseline}#ggar .eg strong{font-size:1.7em}#ggar .pm{display:flex;flex-direction:column;gap:7px}#ggar .pi{display:grid;grid-template-columns:1fr 46px auto;gap:3px 8px;align-items:center;background:#ffffff0c;border-radius:10px;padding:7px 9px}#ggar .pi span{grid-column:1/3}#ggar .pi button{grid-row:1/3;grid-column:3;padding:8px 10px;min-width:74px}#ggar .pi em{font-style:normal;font-weight:800;text-align:right;font-size:12.5px}#ggar .gros{")
r("return{SE,","return{SE,ME,")
ferme()
