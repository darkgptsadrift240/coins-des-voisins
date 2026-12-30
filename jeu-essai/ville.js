/* Le village des Flocons : tout est inventé. On y va par la rue, à pied ou en char.
   Tout est fusionné par matière pour rester léger sur un téléphone. */
import * as THREE from 'three';
import {SAISON} from './terrain.js?v=2612292101';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

/* les rues : [x1,x2,z1,z2] ; la première est celle devant chez vous */
const RUES_EO=[{z:12,nom:'rue des Flocons'},{z:58,nom:'rue de la Montagne'},{z:-34,nom:'rue des Érables'}];
const RUES_NS=[{x:70,nom:'rue du Lac'},{x:122,nom:'rue Principale'},{x:178,nom:'rue du Sucrier'}];
export const BORNES={x1:55,x2:210,z1:-66,z2:90};
export const PLACE=[122,20];
/* où on a le droit d’aller dehors : la cour, la rue pis le village */
export const permis=(x,z)=>(Math.abs(x)<9&&z>-8&&z<14.2)||(z>9.8&&z<14.2&&x>-55&&x<66)||dansVillage(x,z);
/* en char, la neige du bord de la rue se traverse : on cale, on ralentit, mais on passe */
export const permisAutoVille=(x,z)=>permis(x,z)||(z>6.2&&z<18.6&&x>-55&&x<66&&!(Math.abs(x)<9&&z<9.8));
export const neigeVille=(x,z)=>{if(SAISON.value>.5||dansVillage(x,z)||x<=-55||x>=66)return 0;if(Math.abs(x)<9&&z>-8&&z<12)return 0;const d=Math.abs(z-12)-2.15;return d<=0?0:Math.min(.62,d*.24)};
export const bloqueVillage=(x,z,m=0)=>x>50&&obstacles.some(o=>x>o.x1-m&&x<o.x2+m&&z>o.z1-m&&z<o.z2+m);
export const obstacles=[]; /* {x1,x2,z1,z2} : on ne passe pas au travers */
export const dansVillage=(x,z)=>x>BORNES.x1&&x<BORNES.x2&&z>BORNES.z1&&z<BORNES.z2;

let graine=41;const rnd=()=>(graine=(graine*16807)%2147483647)/2147483647,H=(a,b)=>a+rnd()*(b-a),au=L=>L[rnd()*L.length|0];

function toile(w,h,dessin,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');dessin(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}

export function village(scene,{epinettes}){
 const lots=new Map(),mats=new Map();
 const mat=(cle,opts)=>{if(!mats.has(cle))mats.set(cle,new THREE.MeshStandardMaterial(opts));return cle};
 const pose=(cle,g,x,y,z,ry=0,rx=0)=>{if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);if(g.index)g=g.toNonIndexed();(lots.get(cle)||lots.set(cle,[]).get(cle)).push(g)};
 const boite=(cle,w,h,d,x,y,z,ry)=>{const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<uv.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));uv.setXY(i,uv.getX(i)*(nx>.5?d:w)/2,uv.getY(i)*(ny>.5?d:h)/2)}pose(cle,g,x,y,z,ry)};
 /* matières */
 const bardeau=toile(128,128,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,128,128);for(let y=0;y<128;y+=16){x.fillStyle='#c9ccd0';x.fillRect(0,y,128,2);x.fillStyle='#eef0f2';x.fillRect(0,y+2,128,4)}},1,1);
 const brique=toile(128,128,(x)=>{x.fillStyle='#b9a99c';x.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const v=H(-14,14);x.fillStyle=`rgb(${150+v|0},${70+v*.6|0},${55+v*.5|0})`;x.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}},1.4,1.4);
 const MURS=['#e9e6df','#8a2f2a','#2f4f6b','#3f5f45','#c9a15a','#5c6066','#a8b9c4','#7a5338'].map((c,i)=>mat('mur'+i,{color:c,map:bardeau,roughness:.85}));
 MURS.push(mat('brique',{color:'#ffffff',map:brique,roughness:.9}));
 const TOIT=mat('toit',{color:'#2d3036',roughness:.8}),NEIGE=mat('neige',{color:SAISON.value>.5?'#6d8447':'#eef3fa',roughness:.9}),CADRE=mat('cadre',{color:'#f4f2ec',roughness:.6}),
  VITRE=mat('vitre',{color:'#22303f',roughness:.12,metalness:.6}),CHAUD=mat('chaud',{color:'#ffd9a0',emissive:'#ffb259',emissiveIntensity:1.1,roughness:.4}),
  PORTES=['#6e1f22','#1f3f5c','#20452f','#4a2f1c'].map((c,i)=>mat('porte'+i,{color:c,roughness:.45})),PIERRE=mat('pierre',{color:'#8d8f93',roughness:.95}),
  BOIS=mat('bois',{color:'#6b4a2f',roughness:.9}),ASPHALTE=mat('entree',{color:'#8b929c',roughness:.95}),METAL=mat('metal',{color:'#2a2d33',roughness:.45,metalness:.7}),
  ROUGE=mat('rouge',{color:'#b3211f',roughness:.5}),JAUNE=mat('jaune',{color:'#e8b21a',roughness:.5}),GLACE=mat('glace',{color:'#bfe0f2',roughness:.08,metalness:.25}),
  LAMPE=mat('lampe',{color:'#fff3cf',emissive:'#ffd98a',emissiveIntensity:2.2}),VERT=mat('vert',{color:'#1f4a2c',roughness:.9});

 /* le sol du village, pis les rues */
 const sol=new THREE.Mesh(new THREE.PlaneGeometry(BORNES.x2-35,BORNES.z2-BORNES.z1+50),new THREE.MeshStandardMaterial({color:'#e9eff7',roughness:.85}));
 sol.rotation.x=-Math.PI/2;sol.position.set((BORNES.x2+75)/2+.0,-.055,(BORNES.z1+BORNES.z2)/2);sol.receiveShadow=true;scene.add(sol);
 const chemin=(long)=>toile(256,256,(x)=>{x.fillStyle='#98a1ab';x.fillRect(0,0,256,256);for(let i=0;i<2500;i++){const v=125+rnd()*90|0;x.fillStyle=`rgba(${v},${v+5},${v+12},.35)`;x.fillRect(rnd()*256,rnd()*256,2+rnd()*8,1+rnd()*3)}
   for(const h of[62,100,156,194]){x.fillStyle='rgba(62,66,72,.45)';x.fillRect(0,h-6,256,12)}for(const h of[0,240]){const g=x.createLinearGradient(0,h,0,h+16);g.addColorStop(h?0:1,'rgba(238,242,247,0)');g.addColorStop(h?1:0,'#eef2f7');x.fillStyle=g;x.fillRect(0,h,256,16)}},long/5,1);
 const rue=(x,z,long,vertical,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(long,4.8),new THREE.MeshStandardMaterial({map:chemin(long),roughness:.9}));m.rotation.set(-Math.PI/2,0,vertical?Math.PI/2:0);m.position.set(x,y,z);m.receiveShadow=true;scene.add(m)};
 for(const r of RUES_EO){const x1=r.z===12?65:66,x2=BORNES.x2-12;rue((x1+x2)/2,r.z,x2-x1,false,.006)}
 for(const r of RUES_NS)rue(r.x,(BORNES.z1+BORNES.z2)/2,BORNES.z2-BORNES.z1-14,true,.012);

 /* une maison : (x,z) au milieu, face vers +z (ry=0) */
 function toit(x,z,ry,w,d,h,rise,cle){const f=new THREE.Shape();f.moveTo(-d/2-.35,0);f.lineTo(0,rise);f.lineTo(d/2+.35,0);f.closePath();
  const g=new THREE.ExtrudeGeometry(f,{depth:w+.5,bevelEnabled:false});g.translate(0,0,-(w+.5)/2);g.rotateY(Math.PI/2);pose(cle,g,x,h,z,ry);
  const a=Math.atan2(rise,d/2+.35),l=Math.hypot(rise,d/2+.35)*.94;
  for(const s of[-1,1]){const n=new THREE.BoxGeometry(w+.46,.11,l);n.rotateX(s*a);n.translate(0,rise/2+.09,s*(d/4+.17));pose(NEIGE,n,x,h,z,ry)}}
 const local=(x,z,ry,dx,dz)=>[x+dx*Math.cos(ry)+dz*Math.sin(ry),z-dx*Math.sin(ry)+dz*Math.cos(ry)];
 function fenetre(x,z,ry,dx,y,dz,w=1,h=.95){let [a,b]=local(x,z,ry,dx,dz);boite(CADRE,w+.16,h+.16,.06,a,y,b,ry);[a,b]=local(x,z,ry,dx,dz+.035);boite(rnd()<.55?CHAUD:VITRE,w,h,.03,a,y,b,ry);[a,b]=local(x,z,ry,dx,dz+.06);boite(CADRE,.05,h,.02,a,y,b,ry);boite(CADRE,w,.05,.02,a,y,b,ry);[a,b]=local(x,z,ry,dx,dz+.1);boite(NEIGE,w+.2,.07,.1,a,y-h/2-.08,b,ry)}
 function maison(x,z,ry){const w=H(5.6,7.6),d=H(4.4,5.4),etages=rnd()<.3?2:1,h=etages*2.5+.2,cle=au(MURS),rise=H(1.2,2);
  boite(PIERRE,w+.1,.3,d+.1,x,.15,z,ry);boite(cle,w,h,d,x,h/2+.2,z,ry);toit(x,z,ry,w,d,h+.2,rise,rnd()<.5?TOIT:ROUGE);
  const dp=au([-1,1])*w*.18;let [a,b]=local(x,z,ry,dp,d/2+.04);boite(CADRE,1.12,2.1,.05,a,1.25,b,ry);[a,b]=local(x,z,ry,dp,d/2+.07);boite(au(PORTES),.94,1.98,.05,a,1.2,b,ry);
  [a,b]=local(x,z,ry,dp,d/2+.55);boite(BOIS,1.9,.18,1,a,.12,b,ry);[a,b]=local(x,z,ry,dp+.66,d/2+.1);boite(LAMPE,.14,.22,.14,a,2.1,b,ry);
  for(let e=0;e<etages;e++){const y=1.55+e*2.5;fenetre(x,z,ry,-Math.sign(dp)*w*.27,y,d/2);if(e||Math.abs(dp)>1.3)fenetre(x,z,ry,dp,y+(e?0:-9),d/2)}
  for(const s of[-1,1]){const [fx,fz]=local(x,z,ry,s*w/2,0);fenetre(fx,fz,ry+s*Math.PI/2,0,1.55,0,1,.9)}
  [a,b]=local(x,z,ry,w*.3,-d*.2);boite('brique',.45,1.5,.45,a,h+rise*.75,b,ry);boite(NEIGE,.55,.12,.55,a,h+rise*.75+.8,b,ry);
  /* entrée pis boîte aux lettres */
  const cote=-Math.sign(dp)*(w/2+1.3);[a,b]=local(x,z,ry,cote,1.6);boite(ASPHALTE,2.3,.02,d+2.4,a,-.02,b,ry);
  [a,b]=local(x,z,ry,cote+1.4*Math.sign(cote),d/2+3);boite(BOIS,.1,1,.1,a,.5,b,ry);boite(au([ROUGE,METAL,JAUNE]),.28,.24,.42,a,1.08,b,ry);boite(NEIGE,.3,.07,.44,a,1.23,b,ry);
  const rot=Math.abs(Math.sin(ry))>.5,ow=(rot?d:w)/2+.25,od=(rot?w:d)/2+.25;obstacles.push({x1:x-ow,x2:x+ow,z1:z-od,z2:z+od})}

 /* les commerces pis l’église */
 function enseigne(x,z,ry,texte,fond,y,w){const t=toile(512,96,(c)=>{c.fillStyle=fond;c.fillRect(0,0,512,96);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(6,6,500,84);c.fillStyle='#fff';c.font='bold 46px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(texte,256,50,470)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*96/512),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m)}
 function commerce(x,z,ry,nom,couleur,w=10,d=6.5,mur=0){boite(PIERRE,w+.1,.3,d+.1,x,.15,z,ry);boite(MURS[mur],w,3.4,d,x,1.9,z,ry);boite(TOIT,w+.4,.3,d+.4,x,3.75,z,ry);boite(NEIGE,w+.3,.18,d+.3,x,3.98,z,ry);
  for(const dx of[-w*.28,w*.28]){fenetre(x,z,ry,dx,1.6,d/2,w*.3,1.7)}let [a,b]=local(x,z,ry,0,d/2+.05);boite(CADRE,1.3,2.3,.06,a,1.35,b,ry);boite(VITRE,1.1,2.15,.09,a,1.3,b,ry);
  [a,b]=local(x,z,ry,0,d/2+.45);boite(ROUGE,w*.9,.14,.95,a,2.82,b,ry);[a,b]=local(x,z,ry,0,d/2+.22);enseigne(a,b,ry,nom,couleur,3.34,Math.min(6,w*.7));
  const rot=Math.abs(Math.sin(ry))>.5,ow=(rot?d:w)/2+.3,od=(rot?w:d)/2+.3;obstacles.push({x1:x-ow,x2:x+ow,z1:z-od,z2:z+od})}
 function eglise(x,z){const cle='brique';boite(PIERRE,7.4,.5,12.4,x,.25,z);boite(cle,7,4.6,12,x,2.6,z);toit(x,z,Math.PI/2,12,7,4.9,3.2,TOIT);
  boite(cle,3,8.5,3,x,4.25,z+6.6);boite(CADRE,3.3,.25,3.3,x,8.6,z+6.6);const f=new THREE.ConeGeometry(2.1,4.6,4);pose(TOIT,f,x,11,z+6.6,Math.PI/4);boite(CADRE,.09,.9,.09,x,13.7,z+6.6);boite(CADRE,.5,.09,.09,x,13.85,z+6.6);
  boite(PORTES[3],1.5,2.6,.1,x,1.55,z+8.15);const r=new THREE.CircleGeometry(.62,24);pose(CHAUD,r,x,6.2,z+8.13);for(const s of[-1,1])for(const k of[-3.4,0,3.4]){boite(CADRE,.08,2.3,1,x+s*3.52,2.7,z+k);boite(CHAUD,.1,2.1,.8,x+s*3.54,2.7,z+k)}
  obstacles.push({x1:x-3.9,x2:x+3.9,z1:z-6.4,z2:z+8.3})}
 function patinoire(x,z){const g=new THREE.CircleGeometry(1,48);g.scale(11,7,1);pose(GLACE,g,x,.02,z,0,-Math.PI/2);
  for(let i=0;i<40;i++){const a=i/40*6.283;if(i%10===5)continue;boite(CADRE,1.6,.45,.14,x+Math.cos(a)*11.3,.22,z+Math.sin(a)*7.3,-Math.atan2(Math.cos(a)*7,-Math.sin(a)*11))}
  for(const s of[-1,1]){const gx=x+s*8;boite(ROUGE,.08,1.2,.08,gx,.6,z-.9);boite(ROUGE,.08,1.2,.08,gx,.6,z+.9);boite(ROUGE,.08,.08,1.88,gx,1.2,z);boite(CADRE,.04,1.1,1.8,gx+s*.6,.55,z)}
  enseigne(x,z-8.2,0,'Patinoire du village','#1f4d70',2.2,4.5);boite(BOIS,.14,2,.14,x-2.4,1,z-8.25);boite(BOIS,.14,2,.14,x+2.4,1,z-8.25)}

 /* placer tout ça le long des rues */
 commerce(108,2.5,0,'Dépanneur Chez Ginette','#8a1f1f');
 commerce(137,2.5,0,'Casse-croûte La Poutine','#b86a0a',9,6,4);
 commerce(108,22,Math.PI,'Quincaillerie du Coin','#1f5c38',11,6.5,2);
 commerce(160,48.5,0,'Caserne du village','#9a1414',11,7,1);
 commerce(88,48.5,0,'Bureau de poste','#1f3f6b',8,6,6);
 eglise(137,33);
 patinoire(150,-13);
 const libre=(x,z,m)=>!obstacles.some(o=>x>o.x1-m&&x<o.x2+m&&z>o.z1-m&&z<o.z2+m)&&!RUES_NS.some(r=>Math.abs(x-r.x)<m+2.6)&&!RUES_EO.some(r=>Math.abs(z-r.z)<m+2.6&&x>62)&&!(Math.abs(x-150)<13+m&&Math.abs(z+13)<9+m);
 for(const r of RUES_EO)for(let x=83;x<=196;x+=11.5)for(const s of[-1,1]){const z=r.z+s*(9.5+H(0,1.2));if(!libre(x,z,4.2))continue;maison(x+H(-.7,.7),z,s>0?Math.PI:0)}
 for(const r of RUES_NS)for(let z=-56;z<=80;z+=11.5)for(const s of[-1,1]){const x=r.x+s*9.6;if(x<59||!libre(x,z,4.4))continue;maison(x,z,s>0?-Math.PI/2:Math.PI/2)}

 /* lampadaires pis noms des rues */
 const lampadaire=(x,z,dx,dz)=>{boite(METAL,.14,4.2,.14,x,2.1,z);boite(METAL,Math.abs(dx)*1+.1,.08,Math.abs(dz)*1+.1,x+dx*.5,4.2,z+dz*.5);boite(LAMPE,.36,.16,.36,x+dx,4.08,z+dz);obstacles.push({x1:x-.12,x2:x+.12,z1:z-.12,z2:z+.12})};
 for(const r of RUES_EO)for(let x=78;x<196;x+=17)if(!RUES_NS.some(n=>Math.abs(x-n.x)<5))lampadaire(x,r.z-3.2,0,1);
 for(const r of RUES_NS)for(let z=-56;z<82;z+=17)if(!RUES_EO.some(n=>Math.abs(z-n.z)<5))lampadaire(r.x+3.2,z,-1,0);
 for(const a of RUES_NS)for(const b of RUES_EO){const x=a.x-3.3,z=b.z-3.3;boite(METAL,.08,2.7,.08,x,1.35,z);enseigne(x,z+.05,0,b.nom,'#14418b',2.78,1.9);enseigne(x+.05,z,Math.PI/2,a.nom,'#14418b',2.42,1.9)}
 enseigne(62,8.4,-Math.PI/2,'Village des Flocons','#14418b',1.9,3.6);boite(BOIS,.16,1.6,.16,62.1,.8,7.1);boite(BOIS,.16,1.6,.16,62.1,.8,9.7);
 /* sapins un peu partout */
 const arbres=[];for(let i=0;i<900&&arbres.length<150;i++){const x=H(58,BORNES.x2+6),z=H(BORNES.z1-8,BORNES.z2+8);if(libre(x,z,3.4)&&!(x<78&&Math.abs(z-12)<9))arbres.push([x,z,H(3,6.5),H(.9,1.5)])}
 epinettes(scene,arbres,false,true);

 for(const [cle,L] of lots){const g=mergeGeometries(L,false);const m=new THREE.Mesh(g,mats.get(cle));m.castShadow=!['neige','entree','glace'].includes(cle);m.receiveShadow=true;m.name='village-'+cle;scene.add(m);L.forEach(x=>x.dispose())}
 return{maisons:obstacles.length}}
