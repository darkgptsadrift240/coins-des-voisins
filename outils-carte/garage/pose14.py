import re
P='/home/claude/drift/jeu-essai/'
def lire(n): return open(P+n).read()
def ecrire(n,s): open(P+n,'w').write(s)
def R(s,a,b,n=1):
    c=s.count(a); assert c==n,(c,a[:110]); return s.replace(a,b)
s=lire('sections.js')
s=R(s,"/* les mesures partent du mur du fond, en mètres */\nexport const PLAN={fond:47,lave:39.6,meca:27.4,montre:15,portails:[45.6,33.4,20.7],XL:-6.6,XP:6.6,R:3.3};",
"""/* les sections sont côte à côte sur le mur du fond, face à la grande allée. bande : leur profondeur. X : leur milieu, murs : ce qui les sépare */
export const PLAN={bande:10.6,R:3.3,X:{lave:-28.4,pein:-20.2,dyno:-11.9,montre:0,lift:12.6},Z:{lave:5.3,pein:5.3,dyno:5.55,montre:6.1,lift:7.0},murs:[-24.3,-16.1,-7.7,7.7,25.3],XL:-28.4,XP:-20.2};
/* jusqu’où la caméra pis le char ont le droit d’aller dans chaque section */
export const BAIE={lave:[-32.6,-24.3],pein:[-24.3,-16.1],dyno:[-16.1,-7.7],montre:[-7.7,7.7],lift:[7.7,18.6]};""")
# la coquille : on la refait au complet
i=s.index(" /* ---------- la coquille");j=s.index(" /* ---------- le lave-auto ---------- */")
s=s[:i]+r""" /* toutes les pancartes sur une seule grande feuille : un seul dessin */
 function affiches(t,L){const larg=1536,hl=128,co=2,lw=larg/co,ra=Math.ceil(L.length/co),A=toile(larg,ra*hl,(x,a,b)=>{x.fillStyle='#07090c';x.fillRect(0,0,a,b);L.forEach((q,i)=>{const X=(i%co)*lw,Y=Math.floor(i/co)*hl,w=Math.min(lw,hl*q.w/q.h);q.uv=[X/larg,1-(Y+hl)/(ra*hl),w/larg,1/ra];x.save();x.beginPath();x.rect(X,Y,w,hl);x.clip();x.fillStyle=q.fond||'#0b0d11';x.fillRect(X,Y,w,hl);x.shadowColor=q.c;x.shadowBlur=20;ecrit(x,q.n,X+w/2,Y+hl*.54,q.p||74,q.c,w-26,'900');x.shadowBlur=0;ecrit(x,q.n,X+w/2,Y+hl*.54,q.p||74,q.t||'#ffffff',w-26,'900');x.restore()})}),ma=new THREE.MeshStandardMaterial({map:A,roughness:.5,emissive:'#ffffff',emissiveMap:A,emissiveIntensity:.95});ma.name='neon';for(const q of L){const g=new THREE.PlaneGeometry(q.w,q.h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,q.uv[0]+u.getX(i)*q.uv[2],q.uv[1]+u.getY(i)*q.uv[3]);t.f(ma,g,q.x,q.y,q.z,q.ry||0,q.rx||0)}}

 /* ---------- la coquille : la bande du fond, pierre graphite, cloisons de verre, grande poutre lumineuse avec le nom des sections ---------- */
 function coquille(G,LU_,no,OB){LU=LU_;const t=tas(),ma=pierre(),nr=m('peint','#0f1114',{metalness:.55,roughness:.35}),F=PLAN.bande,zp=zf+F;led=neon('#ffdcab',1.7);
  /* le plancher noir poli, avec le trou du plateau */{const s=new THREE.Shape();s.moveTo(-W,-zf);s.lineTo(W,-zf);s.lineTo(W,-zp);s.lineTo(-W,-zp);s.closePath();const h=new THREE.Path();h.absarc(PLAN.X.montre,-(zf+PLAN.Z.montre),PLAN.R+.02,0,PI*2,true);s.holes.push(h);const g=new THREE.ShapeGeometry(s,110),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2.4,u.getY(i)/2.4);g.rotateX(-PI/2);const o=new THREE.Mesh(g,LU.autreSol(m('vinyle','#2a2f36',{roughness:.22}),1.05));o.receiveShadow=true;o.name='sol-noir';G.add(o);S.sol=o.material}
  t.b(led,W*2,.012,.05,0,.007,zp+.02);
  /* les murs de pierre : le fond, pis les deux bouts */t.p(ma,W*2,4.3,0,2.15,zf+.018).b(led,W*2,.035,.03,0,4.33,zf+.03).b(nr,W*2,.09,.05,0,.045,zf+.03);for(let i=1;i<24;i++){const x=-W+i*W/12;if(PLAN.murs.some(q=>Math.abs(q-x)<.4)||Math.abs(x)<4)continue;t.b(nr,.10,4.28,.03,x,2.15,zf+.03).b(led,.022,3.9,.02,x,2.15,zf+.052)}
  for(const s of[-1,1]){t.p(ma,F,4.3,s*(W-.022),2.15,zf+F/2,-s*PI/2);t.b(led,.03,.035,F,s*(W-.03),4.33,zf+F/2).b(nr,.05,.09,F,s*(W-.03),.045,zf+F/2)}
  /* les cloisons de verre, leur poteau d’en avant */const vi=verre();for(const x of PLAN.murs){t.p(vi,F-.5,3.1,x,1.62,zf+F/2-.2,PI/2).b(nr,.10,.09,F-.4,x,.05,zf+F/2-.1).b(nr,.10,.08,F-.4,x,3.20,zf+F/2-.1);for(let i=1;i<4;i++)t.b(nr,.08,3.1,.07,x,1.62,zf+i*(F-.5)/4);t.b(nr,.36,4.2,.36,x,2.1,zp-.18);for(const s of[-1,1])t.b(led,.03,3.7,.03,x+s*.19,2.0,zp-.18);OB.push([x-.06,x+.06,zf,zp-.36,3.2],[x-.19,x+.19,zp-.37,zp+.01,4.2])}
  for(const s of[-1,1])t.b(nr,.30,4.2,.36,s*(W-.15),2.1,zp-.18);
  /* la grande poutre */t.b(nr,W*2,.92,.40,0,4.62,zp-.20).b(led,W*2,.03,.06,0,4.145,zp+.01).b(led,W*2,.03,.06,0,5.095,zp+.01);
  const n=(a,c,x,w)=>({n:a,c,x,y:4.62,z:zp+.012,w,h:.62}),so=(a,c,x,w)=>({n:a,c,t:c,fond:'#23272d',x,y:.009,z:zp+1.15,w,h:.66,rx:-PI/2,p:86});
  affiches(t,[n('🧽  LAVE-AUTO','#7fd0ff',PLAN.X.lave,4.3),n('🎨  PEINTURE','#ffb27a',PLAN.X.pein,4.0),n('📈  DYNO','#7fe0a0',PLAN.X.dyno,3.0),n('🔩  MÉCANIQUE','#ffd35a',PLAN.X.lift,4.3),n('🧰  ATELIER','#d7dde4',21.6,3.4),n('🛋️  SALON','#ffc878',W-5.2,3.3),so('LAVE-AUTO','#7fd0ff',PLAN.X.lave,3.4),so('PEINTURE','#ffb27a',PLAN.X.pein,3.2),so('DYNO','#7fe0a0',PLAN.X.dyno,2.0),so('MONTRE','#ffe0a8',PLAN.X.montre,2.6),so('MÉCANIQUE','#ffd35a',PLAN.X.lift,3.4)]);
  const r=t.finir({ombre:false});while(r.children.length)G.add(r.children[0]);
  /* les p’tits panneaux qui te guident quand tu rentres au volant : AVANCE, pis ARRÊTE */{const T_=toile(512,128,(x,a,b)=>{for(const[i,n_,c1]of[[0,'▲ AVANCE','#35e07a'],[1,'■ ARRÊTE','#ff4a3a']]){x.fillStyle='#0a0c10';x.fillRect(i*256,0,256,b);x.strokeStyle=c1;x.lineWidth=5;x.strokeRect(i*256+7,7,242,b-14);x.shadowColor=c1;x.shadowBlur=18;ecrit(x,n_,i*256+128,b*.54,44,c1,220,'900');x.shadowBlur=0}}),q=new THREE.MeshBasicMaterial({map:T_,toneMapped:false,fog:false});S.guide={};for(const c_ of['lave','pein','dyno','lift']){const L=[0,1].map(i=>{const g=new THREE.PlaneGeometry(1.5,.75),u=g.attributes.uv;for(let e=0;e<4;e++)u.setX(e,(i+u.getX(e))/2);const o=new THREE.Mesh(g,q);o.position.set(PLAN.X[c_]+(c_==='dyno'?-2.9:0),c_==='pein'?3.75:c_==='dyno'?1.5:c_==='lift'?4.55:3.5,zf+(c_==='pein'?PLAN.Z.pein+4.86:c_==='lift'?PLAN.Z.lift+.3:c_==='dyno'?.7:.3));o.visible=false;G.add(o);return o});S.guide[c_]=L}}}

"""+s[j:]
# lave-auto
s=R(s,"cx=PLAN.XL,cz=zf+PLAN.lave,bl=neon('#38b6ff',1.9)","cx=PLAN.X.lave,cz=zf+PLAN.Z.lave,bl=neon('#38b6ff',1.9)")
s=R(s,"OB.push([-W,-W+1.0,z-.5,z+.45,1.0]);for(let i=0;i<4;i++)","OB.push([-W,-W+1.0,z-.5,z+.45,1.0]);for(let i=0;i<4;i++)")
# peinture
s=R(s,"cx=PLAN.XP,cz=zf+PLAN.lave,w=5.8,l=9.4","cx=PLAN.X.pein,cz=zf+PLAN.Z.pein,w=5.8,l=9.4")
s=R(s,".p(vi,w,h-.1,cx,h/2,cz+l/2);t.p(bc",";t.p(bc")
s=R(s,"for(const s of[-1,1])OB.push([cx-w/2,cx+w/2,cz+s*l/2-.08,cz+s*l/2+.08,h]);","OB.push([cx-w/2,cx+w/2,cz-l/2-.08,cz-l/2+.08,h]);const obP=[cx-w/2,cx+w/2,cz+l/2-.08,cz+l/2+.08,h];OB.push(obP);")
s=R(s,"  a.position.set(cx,0,cz-4.3);g.add(a);S.pein={g,a,ir,cx,cz,p:null,job:null,z:-4.3,choix:null}}",
"""  /* la porte de verre en trois panneaux : elle monte toute seule quand un char arrive, pis elle ferme pour peinturer */const PO=[];for(let i=0;i<3;i++){const o=new THREE.Group(),hp=(h-.16)/3,u=tas();u.p(vi,w-.2,hp-.06,0,0,0).b(nr,w-.16,.06,.05,0,hp/2-.03,0).b(nr,w-.16,.05,.05,0,-hp/2+.025,0);for(const e of[-1,0,1])u.b(nr,.05,hp,.05,e*(w/2-.10),0,0);const r_=u.finir({ombre:false});while(r_.children.length)o.add(r_.children[0]);o.position.set(cx,.06+hp*(i+.5),cz+l/2+(i-1)*.055);o.userData={y0:.06+hp*(i+.5),y1:.06+hp*2.5};g.add(o);PO.push(o)}
  a.position.set(cx,0,cz-4.3);g.add(a);S.pein={g,a,ir,cx,cz,p:null,job:null,z:-4.3,choix:null,PO,po:0,obP,obX:[obP[0],obP[1]],zp:cz+l/2}}""")
# montre
s=R(s,"cx=0,cz=zf+PLAN.montre,R=PLAN.R","cx=PLAN.X.montre,cz=zf+PLAN.Z.montre,R=PLAN.R")
s=R(s,"x=cx+Math.sin(a)*4.3,z=cz+Math.cos(a)*4.3","x=cx+Math.sin(a)*3.95,z=cz+Math.cos(a)*3.95")
s=R(s,"const ze=zf+10.1,","const ze=zf+.62,")
# salon
s=R(s,"z0=zf+5.55,x0=5.0,","z0=zf+5.55,x0=W-5.6,")
s=R(s,"for(const[x,z]of[[1.15,zf+1.2],[W-.7,zf+5.0]])","for(const[x,z]of[[x0-3.9,zf+1.2],[W-.7,zf+5.0],[x0-3.9,zf+8.9]])")
# postes
i=s.index(" const POSTE={");j=s.index("\n",i)
s=s[:i]+""" /* où le char arrête : le nez vers le fond, sauf en montre. On le laisse de reculons si t’es rentré de même */const POSTE={lave:c_=>[S.lave.cx,S.lave.cz,dos(c_)],pein:c_=>[S.pein.cx,S.pein.cz,dos(c_)],montre:c_=>[S.montre.cx,S.montre.cz,c_===undefined?PI:c_],dyno:()=>[PLAN.X.dyno,zf+PLAN.Z.dyno,PI],lift:c_=>[PLAN.X.lift,zf+PLAN.Z.lift,dos(c_)]},dos=c_=>c_!==undefined&&Math.cos(c_)>0?0:PI,DEBOUT={lave:()=>[S.lave.cx+3.4,zf+PLAN.bande+1.5,-2.5],pein:()=>[S.pein.cx+3.4,zf+PLAN.bande+1.5,-2.5],montre:()=>[2.6,zf+PLAN.bande+1.4,-2.7],dyno:()=>[PLAN.X.dyno+3.2,zf+PLAN.bande+1.0,-2.5],lift:()=>[PLAN.X.lift-3.6,zf+PLAN.bande+1.0,2.6]};"""+s[j:]
# maj : distances, porte, guides
s=R(s,"const d=p.z-zf,R=petit?30:[70,56,46,38][Math.min(3,k.niveau?.()??0)];for(const[q,z]of[['lave',PLAN.lave],['pein',PLAN.lave],['montre',PLAN.montre],['salon',5]])S[q].g.visible=Math.abs(d-z)<R;",
"const R=petit?34:[90,70,52,44][Math.min(3,k.niveau?.()??0)];for(const[q,x]of[['lave',PLAN.X.lave],['pein',PLAN.X.pein],['montre',0],['salon',W-5]])S[q].g.visible=Math.hypot(p.x-X0-x,p.z-zf-5)<R;majPorte(dt,p);")
s=R(s," const GRIS=new THREE.Color('#9aa0a6')",""" /* la porte de la chambre : ouverte quand tu t’en viens avec un char ou à pied, fermée quand ça travaille */function majPorte(dt,p){const s=S.pein,d=Math.hypot(p.x-X0-s.cx,p.z-s.zp),v=!s.p&&!s.job&&d<9.5&&Math.abs(p.x-X0-s.cx)<6.5?1:0;if(v!==s.pv){s.pv=v;if(S.pret&&d<16)k.sonPorte?.()}S.pret=1;s.po+=Math.max(-dt/1.5,Math.min(dt/1.1,v-s.po));const u=sm(s.po);for(const o of s.PO)o.position.y=mel(o.userData.y0,o.userData.y1,u);s.obP[0]=s.po>.6?1e6:s.obX[0];s.obP[1]=s.po>.6?1e6+1:s.obX[1]}
 /* le panneau devant toi : avance, arrête */function guider(q,ok_){for(const c_ in S?.guide||{}){const[a,b]=S.guide[c_];a.visible=c_===q&&!ok_;b.visible=c_===q&&!!ok_}}
 const GRIS=new THREE.Color('#9aa0a6')""")
s=R(s,"POSTE,DEBOUT,poser,lever,","POSTE,DEBOUT,guider,ouverte:()=>S?.pein?.po>.85,poser,lever,")
s=R(s,"c.toit(p,z)+.36","c.toit(p,z*Math.cos(p.cap))+.36")
ecrire('sections.js',s)
