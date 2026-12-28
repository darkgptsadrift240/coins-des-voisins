import re
P='/home/claude/drift/jeu-essai/'
def lire(n): return open(P+n).read()
def ecrire(n,s): open(P+n,'w').write(s)
def R(s,a,b,n=1):
    c=s.count(a); assert c==n,(c,a[:140]); return s.replace(a,b)
s=lire('grandgarage.js')
s=R(s,"import {sections,PLAN,SECTIONS} from './sections.js?v=2612280323';","import {sections,PLAN,SECTIONS,BAIE} from './sections.js?v=2612280323';\nimport {chemin,conducteur} from './valet.js?v=2612280323';")
s=R(s,"const PI=Math.PI,X0=920,W=10.6,H=5.4,FOND=PLAN.fond,XD=-5.2,XL=5.4,DEV=8.2,LIBRES=8,PENCHE=.32,LP=4.6,HP=3.5,",
"""/* la salle est plus large que longue : la grande porte au milieu, les chars tout le tour, deux îlots de petites machines, les sections côte à côte dans le fond */
const PI=Math.PI,X0=920,W=36,H=6.0,FOND=PLAN.bande,XD=PLAN.X.dyno,XL=PLAN.X.lift,PAS=3.45,PENCHE=.16,LP=4.6,HP=3.5,NF=7/* places de chaque bord de la porte */,PI_=2.95,XI=8.3/* les îlots */,ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),""")
s=R(s,"D=30,ouvre=0,","D=19.2,ZI=3,AL=null,VA=null,CAM=null,vite_=false,ouvre=0,")
# ---- ranger
i=s.index(" function ranger(){");j=s.index(" const dansPlace=")
s=s[:i]+r""" function ranger(){const L=[...VEHICULES].filter(c=>defs[c]),R=RANGEES.map(()=>[]);for(const c of L)R[RANGEES.findIndex(r=>r[2].test(c))].push(c);P=[];VIDES=[];const B=[];
  /* à droite de la porte : les autos, les camions ; à gauche : le drift, la trail, les autres. Sur les îlots : les quatre roues, les motoneiges. S’il en rentre d’autres, la salle s’allonge toute seule */const cotes=[[1,[0,2]],[-1,[1,3,6]]],iles=[[-1,4],[1,5]],plus=Math.max(...cotes.map(([,q])=>q.reduce((a,i)=>a+R[i].length,0))),nS=Math.max(6,plus+1-NF);D=(FOND+.7+6.4+nS*PAS)/2;AL={Z:[-D+FOND+4.4,D-5.7-3.7],X:[-(W-5.8-3.7),0,W-5.8-3.7],x1:W-9.2,zl:.8,R:4.3};ZI=(AL.Z[0]+AL.Z[1])/2;SE.placer(D);ZD=-D+PLAN.Z.dyno;ZL=-D+PLAN.Z.lift;
  const mur=(s,n)=>n<NF?{x:s*(LP/2+2.6+PAS*(n+.5)),z:D-3.05,cap:s*(PI-PENCHE)*-1,f:[s*(LP/2+2.6+PAS*(n+.5)),2.5,D-.035,PI]}:{x:s*(W-3.05),z:D-6.4-PAS*(n-NF+.5),cap:-s*(PI/2+PENCHE),f:[s*(W-.035),2.5,D-6.4-PAS*(n-NF+.5),-s*PI/2]};
  for(const[s,Q]of cotes){let n=0;for(const i of Q){const cs=R[i];if(!cs.length)continue;const n0=n;for(const c of cs)P.push({cle:c,s,...mur(s,n++),d:GABARIT(c),u:0,occ:true,g:null,etat:0,coul:RANGEES[i][1]});/* le nom de la rangée, sur le mur, au milieu de ses places */let[a,b]=[n0,n-1];if(a<NF&&b>=NF)NF-a>=b-NF+1?b=NF-1:a=NF;const p=mur(s,a),q=mur(s,b);B.push([RANGEES[i][0],RANGEES[i][1],(p.f[0]+q.f[0])/2,(p.f[2]+q.f[2])/2,p.f[3]])}while(n<NF+nS)VIDES.push({s,...mur(s,n++),cle:''})}
  for(const[s,i]of iles){const cs=R[i],nI=Math.max(4,Math.ceil((cs.length+1)/2)),place=n=>{const j=n>>1,r=n%2?1:-1;return{x:s*(XI+PI_*(j+.5)),z:ZI+r*1.78,cap:r>0?0:PI,ile:1}};for(let n=0;n<nI*2;n++){const q=place(n),z=Math.cos(q.cap);q.f=[q.x+1.44*s,1.02,q.z+z*1.36,z>0?0:PI,-.62];if(n<cs.length)P.push({cle:cs[n],s,...q,d:GABARIT(cs[n]),u:0,occ:true,g:null,etat:0,coul:RANGEES[i][1]});else VIDES.push({s,...q,cle:'moto'})}B.push([RANGEES[i][0],RANGEES[i][1],s*(XI+PI_*nI/2),ZI,0,1,nI])}
  return B}
"""+s[j:]
# ---- batir : murs, lampes
s=R(s,"nz=Math.max(3,Math.round(D*2/5.2));","nz=Math.max(3,Math.round(D*2/5.4)),nx=9;")
s=R(s,"lampes:[3,nz]","lampes:[nx,nz]")
s=R(s,"for(let i=0;i<nz;i++)for(let j=0;j<3;j++){const x=(j+.5-1.5)*W*2/3,","for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){const x=(j+.5-nx/2)*W*2/nx,")
s=R(s,"for(const x of[-W*.52,W*.52])t.c(ch,.16,.16,D*2-.6,x,H-.62,0,12,PI/2);","for(const x of[-W*.72,-W*.30,W*.30,W*.72])t.c(ch,.16,.16,D*2-.6,x,H-.62,0,12,PI/2);")
s=R(s,"const l=D*2-FOND+1.4;","const l=D*2-FOND;")
# lignes
i=s.index("for(const s of[-1,1])t.p(li,.09,D*2-DEV-FOND");j=s.index("  /* au mur, au-dessus de chacun : sa fiche technique")
s=s[:i]+r"""{const x=W-6.15,z0=-D+FOND+.7,z1=D-6.15,xp=LP/2+2.6;for(const s of[-1,1])t.p(li,.09,z1-z0,s*x,.006,(z0+z1)/2,0,-PI/2).p(li,x-xp,.09,s*(x+xp)/2,.006,z1,0,-PI/2)}
  for(const p of[...P,...VIDES]){const l=p.ile?3.2:5.6,sx=Math.sin(p.cap),cz=Math.cos(p.cap),dl=p.ile?PI_/2-.12:1.64;for(const e of[-1,1])t.p(lb,.07,l,p.x+e*dl*cz,.007,p.z-e*dl*sx,p.cap,-PI/2)}
  /* le milieu des allées, en pointillé */for(const z of AL.Z)for(let x=-AL.X[2]+1;x<AL.X[2];x+=3.4)if(Math.abs(x)>3)t.p(lb,1.5,.11,x,.008,z,0,-PI/2);for(const x of AL.X)for(let z=AL.Z[0]+2.6;z<AL.Z[1]-1.5;z+=3.4)t.p(lb,.11,1.5,x,.008,z,0,-PI/2);for(let z=AL.Z[1]+2.6;z<D-2;z+=3)t.p(lb,.12,1.5,0,.008,z,0,-PI/2);
  /* les deux îlots : un tapis foncé, un tour de lumière, une colonne à chaque bout */const tap=new THREE.MeshStandardMaterial({color:'#23272d',roughness:.55});tap.name='prix';const leI=new THREE.MeshStandardMaterial({color:'#ffdcab',emissive:'#ffdcab',emissiveIntensity:1.7,roughness:.5});leI.name='neon';for(const b of banderoles)if(b[5]){const w=PI_*b[6]+.5,h=7.0,x=b[2],s=Math.sign(x);t.p(tap,w,h,x,.004,ZI,0,-PI/2);for(const e of[-1,1])t.b(leI,w,.012,.05,x,.008,ZI+e*h/2).b(leI,.05,.012,h,x+e*w/2,.008,ZI).b(m('peint','#0f1114',{metalness:.55,roughness:.35}),.30,H,.30,x+e*(w/2+.02),H/2,ZI).b(leI,.03,3.0,.03,x+e*(w/2+.18),1.7,ZI);for(const e of[-1,1])OB.push([x+e*(w/2+.02)-.16,x+e*(w/2+.02)+.16,ZI-.16,ZI+.16,H]);void s}
"""+s[j:]
s=R(s,"t.f(ma,g,p.s*(W-.035),2.42,p.z,-p.s*PI/2);t.b(no,.04,1.68,2.46,p.s*(W-.012),2.42,p.z)});","{const[x,y,z,ry,rx]=p.f;if(rx){g.scale(.50,.50,1);const n=Math.cos(ry);t.f(ma,g,x,y,z,ry,rx).b(no,1.26,.86,.03,x,y-.018,z-n*.022,ry,rx).b(no,.05,.86,.05,x,.43,z-n*.05).b(no,.42,.02,.30,x,.012,z-n*.05)}else t.f(ma,g,x,y,z,ry).b(no,2.46,1.68,.04,x-Math.sin(ry)*.022,y,z-Math.cos(ry)*.022,ry)}});")
s=R(s,"for(const p of VIDES)t.p(ml,1.7,.64,p.s*(W-.03),2.42,p.z,-p.s*PI/2)}","for(const p of VIDES)if(!p.ile)t.p(ml,1.7,.64,p.f[0],2.42,p.f[2],p.f[3])}")
i=s.index("for(const[n,c,z]of banderoles){");j=s.index("  /* le fond : l’établi")
s=s[:i]+r"""{const lw=768,A=toile(lw*2,96*Math.ceil(banderoles.length/2),(x,w,h)=>{banderoles.forEach(([n,c],i)=>{const X=(i%2)*lw,Y=(i>>1)*96;x.fillStyle='#12161c';x.fillRect(X,Y,lw,96);x.fillStyle=c;x.fillRect(X,Y+84,lw,12);ecrit(x,n,X+lw/2,Y+43,56,'#fff',lw-40,'900')})}),ma=new THREE.MeshStandardMaterial({map:A,roughness:.6,emissive:'#ffffff',emissiveMap:A,emissiveIntensity:.8}),ra=Math.ceil(banderoles.length/2);ma.name='neon';banderoles.forEach(([n,c,x,z,ry,ile],i)=>{const g=()=>{const g=new THREE.PlaneGeometry(4.6,.575),u=g.attributes.uv;for(let q=0;q<4;q++)u.setXY(q,(i%2+u.getX(q))/2,1-((i>>1)+1-u.getY(q))/ra);return g};if(ile){const y=4.05;for(const e of[0,PI])t.f(ma,g(),x,y,z+(e?-.03:.03),e);t.b(no,4.7,.65,.05,x,y,z);for(const s of[-1,1])t.b(al,.02,H-y-.3,.02,x+s*2.1,(H+y+.3)/2,z)}else t.f(ma,g(),x-Math.sin(ry)*-.03,4.35,z+Math.cos(ry)*.03,ry).b(no,4.7,.65,.04,x-Math.sin(ry)*.0,4.35,z,ry)})}
"""+s[j:]
# le fond : etabli etc. deplacés de +22.5 dans l’atelier
i=s.index("const zf=-D;t.b(bo,5.6,.09,.85,-5.6,.95,zf+.5)");j=s.index("  /* la grande porte vue d’en dedans")
bloc=s[i:j]
bloc=R(bloc,"const zf=-D;t.b(bo,5.6,.09,.85,-5.6,.95,zf+.5).b(m('peint','#4b5159'),5.4,.08,.7,-5.6,.30,zf+.5);for(const x of[-8.2,-5.6,-3.0])","const zf=-D,xa=16.6;t.b(bo,5.6,.09,.85,xa,.95,zf+.5).b(m('peint','#4b5159'),5.4,.08,.7,xa,.30,zf+.5);for(const x of[xa-2.6,xa,xa+2.6])")
bloc=R(bloc,"OB.push([-8.5,-2.7,zf,zf+1.0,1.0]);t.b(m('peint','#c98a3a'),5.6,1.5,.04,-5.6,2.05,zf+.04);for(let i=0;i<16;i++){const x=-8.2+i*.35,","OB.push([xa-2.9,xa+2.9,zf,zf+1.0,1.0]);t.b(m('peint','#c98a3a'),5.6,1.5,.04,xa,2.05,zf+.07);for(let i=0;i<16;i++){const x=xa-2.6+i*.35,")
bloc=bloc.replace("x,2.55-h/2,zf+.08)","x,2.55-h/2,zf+.11)").replace("x,2.4-h,zf+.08)","x,2.4-h,zf+.11)")
bloc=R(bloc,"t.b(ro,.34,.22,.16,-4.0,1.10,zf+.5);","t.b(ro,.34,.22,.16,xa+1.6,1.10,zf+.5);const xm=25.3-.06;")
bloc=R(bloc,"pn(W-.6,.12+i*.21,zf+.7+c*.78);OB.push([W-1.05,W,zf+.2,zf+3.6,1.1]);for(let r=0;r<2;r++){t.b(al,.05,.05,3.4,W-.2,2.4+r*.95,zf+2.1).b(al,.05,.05,3.4,W-.7,2.4+r*.95,zf+2.1);for(let i=0;i<9;i++)t.f(no,new THREE.TorusGeometry(.25,.09,9,20),W-.45,2.78+r*.95,zf+.6+i*.37,0,0)}",
 "pn(xm-.6,.12+i*.21,zf+2.9+c*.78);OB.push([xm-1.05,xm,zf+2.4,zf+5.8,1.1]);t.b(al,.05,.05,3.4,xm-.2,2.0,zf+4.3).b(al,.05,.05,3.4,xm-.7,2.0,zf+4.3);for(const e of[-1.6,1.6])t.b(al,.55,.04,.04,xm-.42,1.97,zf+4.3+e).b(al,.04,2.0,.04,xm-.12,1.0,zf+4.3+e);for(let i=0;i<9;i++)t.f(no,new THREE.TorusGeometry(.25,.09,9,20),xm-.45,2.38,zf+2.8+i*.37,0,0);")
bloc=R(bloc,"t.c(ro,.24,.24,.95,-W+.75,.42,zf+2.0,18,PI/2).b(no,.30,.28,.34,-W+.75,.80,zf+2.0);OB.push([-W,-W+1.2,zf+1.4,zf+2.6,1.0]);","t.c(ro,.24,.24,.95,8.6,.42,zf+1.6,18,PI/2).b(no,.30,.28,.34,8.6,.80,zf+1.6);OB.push([8.1,9.1,zf+1.0,zf+2.2,1.0]);")
bloc=R(bloc,"{const x=2.9;t.b(m('peint','#c93a2e'","{const x=24.4;t.b(m('peint','#c93a2e'")
bloc=R(bloc,"t.p(ma,4.9,1.43,-4.9,3.62,zf+.06)","t.p(ma,6.6,1.93,0,4.62,zf+FOND+.06).b(no,6.8,2.05,.08,0,4.62,zf+FOND+.012)")
s=s[:i]+bloc+s[j:]
# modeles deplacés
s=R(s,"pose('ph_metal_tool_chest',-1.7,0,zf+.55,0,1.05),pose('ph_metal_tool_chest',-.4,0,zf+.55,0,1.05),pose('ph_tool_cart',-3.4,0,zf+2.0,.5),pose('ph_steel_frame_shelves_03',1.0,0,zf+.35,0),pose('ph_boombox',-6.6,1.0,zf+.45,.2),pose('ph_spray_paint_bottles',-5.2,1.0,zf+.5,.3,1.2),pose('ph_spray_paint_bottles',-7.6,1.0,zf+.4,1.3,1.2),pose('ph_multi_cleaner_bottle',.9,.52,zf+.35),pose('ph_all_purpose_cleaner',1.3,1.03,zf+.35),pose('carton',1.0,1.03,zf+.35,.1,.7),pose('ph_modern_arm_chair_01',2.75,0,zf+3.7,1.45),pose('tondeuse',-9.3,0,zf+23.2,.9),pose('bmx',8.9,0,zf+8.9,-1.9)",
 "pose('ph_metal_tool_chest',20.3,0,zf+.60,0,1.05),pose('ph_metal_tool_chest',21.6,0,zf+.60,0,1.05),pose('ph_tool_cart',18.4,0,zf+2.6,.5),pose('ph_steel_frame_shelves_03',23.1,0,zf+.42,0),pose('ph_boombox',15.6,1.0,zf+.45,.2),pose('ph_spray_paint_bottles',17.0,1.0,zf+.5,.3,1.2),pose('ph_spray_paint_bottles',14.6,1.0,zf+.4,1.3,1.2),pose('ph_multi_cleaner_bottle',23.0,.52,zf+.42),pose('ph_all_purpose_cleaner',23.4,1.03,zf+.42),pose('carton',23.1,1.03,zf+.42,.1,.7),pose('ph_modern_arm_chair_01',22.6,0,zf+5.4,-1.2),pose('tondeuse',-W+3.9,0,D-1.3,2.4),pose('bmx',W-4.9,0,D-.75,-1.5)")
s=R(s,"OB.push([-2.4,.3,zf,zf+1.0,1.1],[.5,1.6,zf,zf+.8,1.9],[-3.9,-2.9,zf+1.6,zf+2.4,.9],[2.25,3.25,zf+3.2,zf+4.2,.9]);","OB.push([19.6,22.3,zf,zf+1.05,1.1],[22.6,23.7,zf,zf+.85,1.9],[17.9,18.9,zf+2.2,zf+3.0,.9],[22.1,23.1,zf+4.9,zf+5.9,.9]);")
# reflets : une salle de grandeur normale suffit
i=s.index("/* ce que la peinture des chars réfléchit");j=s.index("catch(e){console.warn('reflets',e)}")
b=s[i:j];b=b.replace("(W*2,H,40)","(Wr*2,H,40)").replace("(W*2,40)","(Wr*2,40)").replace("(j-1)*W*2/3","(j-1)*Wr*2/3").replace("s*(W-.05)","s*(Wr-.05)").replace("try{const S=","try{const Wr=10.6,S=")
s=s[:i]+b+s[j:]
# le lift : poteaux plus larges, nez vers le fond
s=R(s,"t.b(bl,.34,3.6,.30,XL+s*1.72,1.8,z).b(bf,.44,.08,.55,XL+s*1.72,.04,z).b(no,.10,3.3,.02,XL+s*1.545,1.8,z+.06).b(ja,.36,.18,.32,XL+s*1.72,.55,z);OB.push([XL+s*1.72-.2,XL+s*1.72+.2,z-.2,z+.2,3.6])}t.b(bl,3.8,.16,.24,XL,3.62,z);",
 "t.b(bl,.34,3.6,.30,XL+s*1.86,1.8,z).b(bf,.44,.08,.55,XL+s*1.86,.04,z).b(no,.10,3.3,.02,XL+s*1.685,1.8,z+.06).b(ja,.36,.18,.32,XL+s*1.86,.55,z);OB.push([XL+s*1.86-.2,XL+s*1.86+.2,z-.2,z+.2,3.6])}t.b(bl,4.08,.16,.24,XL,3.62,z);")
s=R(s,"u.b(bl,.26,.34,.40,s*1.60,.10,0);for(const q of[1,-1]){const a=q*.62;u.b(m('peint','#e6e9ec'),1.15,.09,.12,s*(1.60-.50)","u.b(bl,.26,.34,.40,s*1.74,.10,0);for(const q of[1,-1]){const a=q*.62;u.b(m('peint','#e6e9ec'),1.32,.09,.12,s*(1.74-.56)")
s=R(s,"t.b(m('lum','#f7fbff',{emissiveIntensity:1.6}),.10,.06,1.6,XL+1.50,2.6,z)","t.b(m('lum','#f7fbff',{emissiveIntensity:1.6}),.10,.06,1.6,XL+1.62,2.6,z)")
s=R(s,"XL+2.6,.60,z-2.2,18)","XL+3.4,.60,z-2.2,18)");s=R(s,"XL+2.6,.30,z-2.2,10)","XL+3.4,.30,z-2.2,10)");s=R(s,"XL+2.6,.03,z-2.2)","XL+3.4,.03,z-2.2)")
# machines
s=R(s,"{const x=-9.4,z=zf+31.9,q=","{const x=-W+2.0,z=D-2.3,q=")
s=R(s,"{const x=9.0,z=zf+24.0;A.b('bois'","{const x=W-2.5,z=D-3.5;A.b('bois'")
s=s.replace("-W+.42,y,zf+8.6)","-W+.42,y,D-2.9)").replace("-W+.55,y,zf+8.5)","-W+.55,y,D-3.0)").replace("y-.30,zf+8.6+d)","y-.30,D-2.9+d)").replace("y-.24,zf+8.6+d)","y-.24,D-2.9+d)")
ecrire('grandgarage.js',s)
print('ok',s.count('zf+8.6'),s.count('PLAN.fond'),s.count('PLAN.lave'),s.count('PLAN.portails'))
