D='/home/claude/drift/jeu-essai/'
def rep(f,L):
    t=open(D+f,encoding='utf-8').read()
    for a,b in L:
        n=t.count(a);assert n==1,(f,n,a[:100]);t=t.replace(a,b)
    open(D+f,'w',encoding='utf-8').write(t)
t=open(D+'grandgarage.js',encoding='utf-8').read()
# 1. la porte : la vraie, à gauche de la maison, face à la haie
i=t.index("/* la vraie porte, posée sur la façade");j=t.index("/* un panneau qui monte")
t=t[:i]+"""/* la vraie porte : celle du garage collé à gauche de la maison, du bord de la rue, face à la haie. Grise, cinq panneaux, comme elle est là ; elle roule vers le haut quand on arrive */
export const PORTE_RUE={x:-10.52,z:-15.63,a:-1.7103,l:2.24,h:2.06};
function faconPorte(l,h){return toile(512,Math.round(512*h/l),(x,w,hh)=>{const n=5,p=hh/n;x.fillStyle='#9aa0a5';x.fillRect(0,0,w,hh);for(let r=0;r<n;r++){const y=r*p,g=x.createLinearGradient(0,y,0,y+p);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.1,'rgba(255,255,255,.04)');g.addColorStop(.9,'rgba(0,0,0,.07)');g.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=g;x.fillRect(0,y,w,p);for(let i=0;i<4;i++){const X=w*(.03+i*.243),L=w*.211;x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=3;x.strokeRect(X,y+p*.18,L,p*.6);x.strokeStyle='rgba(255,255,255,.22)';x.strokeRect(X+3,y+p*.18+3,L-6,p*.6-6)}x.fillStyle='#1d1f22';x.fillRect(0,y+p-3,w,4)}x.fillStyle='#25272b';x.fillRect(w*.45,hh*.90,w*.10,hh*.02)})}
"""+t[j:]
i=t.index(" /* ---------- la porte sur la rue ---------- */");j=t.index(" /* ---------- les places ---------- */")
t=t[:i]+""" /* ---------- la porte sur la rue ---------- */
 let porteR=null;function porteRue(){if(porteR||!k.rue.pret())return porteR;const Q=PORTE_RUE,g=new THREE.Group();g.position.set(Q.x,k.rue.hauteur(OX+Q.x,Q.z),Q.z);g.rotation.y=Q.a;const L=Q.l,Hh=Q.h,bl=new THREE.MeshStandardMaterial({color:'#f1f1ee',roughness:.6}),no=new THREE.MeshStandardMaterial({color:'#23262b',roughness:.5}),B=(w,h,d,ma,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ma);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  for(const s of[-1,1])B(.11,Hh+.06,.13,bl,s*(L/2+.045),(Hh+.06)/2,.05);B(L+.2,.12,.14,bl,0,Hh+.09,.055);B(L+.1,.04,.42,new THREE.MeshStandardMaterial({color:'#8d9093',roughness:.9}),0,.015,.2);
  /* derrière la porte : le dedans du garage, éclairé */const td=new THREE.TextureLoader().load('m/garage_dedans.webp');td.colorSpace=THREE.SRGBColorSpace;const de=new THREE.Mesh(new THREE.PlaneGeometry(L,Hh),new THREE.MeshBasicMaterial({map:td}));de.position.set(0,Hh/2+.02,.035);g.add(de);
  const pa=rouleau(new THREE.MeshStandardMaterial({map:faconPorte(L,Hh),roughness:.5,metalness:.15}),L,Hh);pa.position.set(0,Hh/2+.02,.062);g.add(pa);
  /* une lanterne de chaque bord : on la trouve le soir */const ve=new THREE.MeshBasicMaterial({color:'#ffd58a'});for(const s of[-1,1]){B(.12,.21,.12,no,s*(L/2+.22),1.70,.09);const a=new THREE.Mesh(new THREE.BoxGeometry(.13,.12,.13),ve);a.position.set(s*(L/2+.22),1.69,.09);g.add(a)}
  k.rue.groupe.add(g);porteR={g,pa,u:0};return porteR}

"""+t[j:]
i=t.index(" const PR={x:OX+3.4");j=t.index(" const proche=p=>{")
t=t[:i]+""" const SI=Math.sin(PORTE_RUE.a),CO=Math.cos(PORTE_RUE.a),PR={x:OX+PORTE_RUE.x,z:PORTE_RUE.z},
  /* devant la porte : u = de côté, w = en s’éloignant */dev=(u,w)=>[PR.x+u*CO+w*SI,PR.z-u*SI+w*CO];
 const rRue=()=>{const[x,z]=dev(0,1.55),[vx,vz]=dev(0,.5),[cx,cz]=dev(.3,2.95);/* le char sort déjà un peu tourné vers la rue : y’a la haie en face */return{x,z,cap:PORTE_RUE.a,vx,vz,cx,cz,ccap:PORTE_RUE.a+.85}},rCour=()=>({x:-7.4,z:4.6,cap:0,vx:-7.4,vz:3.2,cx:-7.4,cz:7.0,ccap:0});
 const seuil=p=>{if(!patron())return null;if(k.surRue(p.x)&&k.rue.pret()){const d=Math.hypot(p.x-PR.x,p.z-PR.z);return d<9?{d,r:rRue(),q:'rue'}:null}if(Math.abs(p.x)<60){const d=Math.hypot(p.x+7.4,p.z-2.95);return d<5?{d,r:rCour(),q:'cour'}:null}return null};
"""+t[j:]
def r1(a,b):
    global t
    n=t.count(a);assert n==1,(n,a[:100]);t=t.replace(a,b)
r1("k.regarder({x:r.vx,z:r.vz,cap:0},o)","k.regarder({x:r.vx,z:r.vz,cap:r.cap},o)")
r1("k.aller(r.x,r.z,0)","k.aller(r.x,r.z,r.cap)")
r1("s.d<(k.auto()?8.5:5.2)?1:0","s.d<(k.auto()?(Math.abs(k.vitesse())<4?6.5:0):5.2)?1:0")
i=t.index("if(Math.abs(nx-PR.x)<1.25&&");j=t.index("{avance+=dt;",i)
t=t[:i]+"const u=(nx-PR.x)*CO-(nz-PR.z)*SI,w=(nx-PR.x)*SI+(nz-PR.z)*CO,vers=-(Math.sin(c)*SI+Math.cos(c)*CO);if(Math.abs(u)<1.2&&w<(a?.9:.7)&&w>-1.5&&vers>(a?.35:.5)&&(a?Math.abs(k.vitesse())>.2:bouge))"+t[j:]
open(D+'grandgarage.js','w',encoding='utf-8').write(t)
# 2. les bancs de neige devant la porte : dégagés
rep('quartier.js',[
 ("   if(!g.tex&&!g.glass)adoucir(P,No,n);","   if(!g.tex&&!g.glass)adoucir(P,No,n);\n   /* devant la vraie porte du garage : l’entrée est pelletée jusqu’à la rue */for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(x>-10.75||x<-13.1||y>1.1||y<.012)continue;const d=degage(x,z);if(d>0){pos[i*3+1]=y+(Math.min(y,.02)-y)*d;if(d>.5&&!g.glass){No[i*3]*=1-d;No[i*3+1]=127;No[i*3+2]*=1-d}}}"),
 ("export const surMaRue=","/* 1 = pelleté, 0 = la neige reste ; les bords descendent en pente */\nconst degage=(x,z)=>{const e=Math.abs(z+15.55+(x+10.5)*-.14)-1.55;return e<0?1:e>.7?0:1-e/.7};\nexport const surMaRue="),
 ("o+=n}mou=m})","o+=n}for(let j=0;j<1550;j++){const z=G.z0+(j+.5)*.2;if(z<-19||z>-12)continue;for(let i=0;i<826;i++){const x=G.x0+(i+.5)*.2;if(x>-10.7||x<-13.3)continue;const k_=j*826+i;if(m[k_]!==255)m[k_]=Math.round(m[k_]*(1-degage(x,z)))}}mou=m})"),
])
