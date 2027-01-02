/* Le drift : les traces, la neige qui lève, les points, pis la piste sur le lac gelé. */
import {plus} from './monnaie.js?v=2701020818';
import * as THREE from 'three';

export const LX=1600;
export const surLac=x=>x>1200&&x<2000;
/* la piste : un tracé inventé, fermé, avec des grandes courbes pis une épingle */
const PTS=[[0,-46],[38,-50],[66,-34],[62,-8],[34,2],[30,24],[54,40],[40,58],[4,54],[-22,34],[-50,44],[-72,22],[-60,-6],[-68,-32],[-38,-52]],LARGE=8.2,N=420;
const courbe=new THREE.CatmullRomCurve3(PTS.map(([x,z])=>new THREE.Vector3(x,0,z)),true,'centripetal'),axe=courbe.getSpacedPoints(N).slice(0,N);
const dirs=axe.map((p,i)=>axe[(i+1)%N].clone().sub(axe[(i+N-1)%N]).normalize());
export const DEPART_L={x:LX+axe[8].x,z:axe[8].z,cap:Math.atan2(dirs[8].x,dirs[8].z)};
let ici=0; /* on cherche autour de la dernière place : presque gratuit */
function proche(x,z){x-=LX;let bi=ici,bd=(axe[ici].x-x)**2+(axe[ici].z-z)**2;for(let k=-14;k<=14;k++){const i=(ici+k+N)%N,d=(axe[i].x-x)**2+(axe[i].z-z)**2;if(d<bd){bd=d;bi=i}}
 if(bd>120)for(let i=0;i<N;i+=2){const d=(axe[i].x-x)**2+(axe[i].z-z)**2;if(d<bd){bd=d;bi=i}}ici=bi;return{i:bi,d:Math.sqrt(bd)}}
const CLE='chezmoi_drift';
const memoire=()=>{try{const m=JSON.parse(localStorage.getItem(CLE));return{defi:+m.defi||0,coup:+m.coup||0}}catch(e){return{defi:0,coup:0}}};

export function drift(k){
const {scene,epinettes,dire,$}=k;
/* ---------- le lac ---------- */
let groupe=null;
let g_=77;const rnd=()=>(g_=(g_*16807)%2147483647)/2147483647,H=(a,b)=>a+rnd()*(b-a);
function batir(){if(groupe)return;groupe=new THREE.Group();groupe.position.x=LX;scene.add(groupe);
 const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...o}),L=new THREE.TextureLoader();
 const met=(g,m,x=0,y=0,z=0,ombre=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=ombre;o.receiveShadow=true;groupe.add(o);return o};
 const rep=(t,n)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n,n);t.anisotropy=4;return t};
 const mn=rep(L.load('m/neige.jpg'),60);mn.colorSpace=THREE.SRGBColorSpace;
 const sol=met(new THREE.PlaneGeometry(520,520),M('#ffffff',{map:mn,normalMap:rep(L.load('m/neige_n.jpg'),60)}),0,-.02,0,false);sol.rotation.x=-Math.PI/2;
 /* la glace : bleutée, avec des craques pis des traces de lames */
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#a9c4d3';x.fillRect(0,0,512,512);
 /* chaque trait est redessiné de l’autre bord : la tuile se répète sans couture */
 const partout=(a,b,r,f)=>{for(const u of[-512,0,512])for(const w of[-512,0,512])if(a+u>-r&&a+u<512+r&&b+w>-r&&b+w<512+r){x.save();x.translate(a+u,b+w);f();x.restore()}};
 for(let i=0;i<150;i++){const r=H(24,90),clair=rnd()<.55;partout(H(0,512),H(0,512),r,()=>{const gr=x.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,clair?'rgba(232,242,248,.20)':'rgba(92,132,156,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(-r,-r,2*r,2*r)})}
 for(let i=0;i<420;i++){const st=`rgba(${rnd()<.7?'244,250,255':'80,112,132'},${H(.05,.2)})`,lw=H(.4,1.3),u=H(-.35,.35),l=H(60,150);partout(H(0,512),H(0,512),160,()=>{x.strokeStyle=st;x.lineWidth=lw;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(u*60,l*.4,u*90,l);x.stroke()})}
 for(let i=0;i<7;i++){const cap=H(0,6.28),seg=[];let a=0,b=0,t=cap;for(let j=0;j<9;j++){t=cap+H(-.5,.5);const l=H(14,34);seg.push([a,b,a+=Math.cos(t)*l,b+=Math.sin(t)*l]);if(rnd()<.35){const q=t+H(.5,1)*(rnd()<.5?-1:1),m=H(12,34);seg.push([a,b,a+Math.cos(q)*m,b+Math.sin(q)*m])}}
  partout(H(0,512),H(0,512),330,()=>{for(const [w,al] of[[3.5,.10],[1,.36]]){x.strokeStyle=`rgba(246,252,255,${al})`;x.lineWidth=w;x.beginPath();for(const [p,q,r,s] of seg){x.moveTo(p,q);x.lineTo(r,s)}x.stroke()}})}
 const tg=new THREE.CanvasTexture(c);tg.colorSpace=THREE.SRGBColorSpace;tg.wrapS=tg.wrapT=THREE.RepeatWrapping;tg.anisotropy=8;
 const bord=(i,l,y)=>{const p=axe[i%N],d=dirs[i%N];return[p.x-d.z*l,y,p.z+d.x*l]};
 const ruban=(prof,m,uv)=>{const P=[],U=[],I=[],n=prof.length;for(let i=0;i<=N;i++)prof.forEach(([l,y],j)=>{const h=typeof y==='function'?y(i%N):y;P.push(...bord(i,l,h));U.push(uv?l/9:j/(n-1),uv?i*courbe.getLength()/N/9:i*.3)});
  for(let i=0;i<N;i++)for(let j=0;j<n-1;j++){const a=i*n+j;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();m.side=THREE.DoubleSide;return met(g,m,0,0,0,false)};
 ruban([[-LARGE,.012],[LARGE,.012]],M('#ffffff',{map:tg,roughness:.32}),true);
 const bosse=s=>i=>.5+.22*Math.sin(i*.61+s)*Math.sin(i*.23+s*2)+.1*Math.sin(i*1.7+s);
 for(const s of[1,-1])ruban([[s*(LARGE-.1),0],[s*(LARGE+.45),i=>bosse(s)(i)*.8],[s*(LARGE+1.1),bosse(s)],[s*(LARGE+1.9),i=>bosse(s)(i)*.6],[s*(LARGE+3),-.03]],M('#eef3f9',{map:mn}));
 /* la ligne de départ */
 const da=axe[8],dd=dirs[8],angle=Math.atan2(dd.x,dd.z);{const q=document.createElement('canvas');q.width=256;q.height=32;const y=q.getContext('2d');for(let i=0;i<16;i++)for(let j=0;j<2;j++){y.fillStyle=(i+j)%2?'#16181d':'#f5f7fa';y.fillRect(i*16,j*16,16,16)}const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;
  const o=met(new THREE.PlaneGeometry(LARGE*2,2),new THREE.MeshStandardMaterial({map:t,roughness:.6,transparent:true,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2}),da.x,.02,da.z,false);o.rotation.set(-Math.PI/2,0,angle,'YXZ');o.rotation.set(0,angle,0);o.geometry.rotateX(-Math.PI/2)}
 {const q=document.createElement('canvas');q.width=1024;q.height=128;const y=q.getContext('2d');y.fillStyle='#17324a';y.fillRect(0,0,1024,128);y.fillStyle='#fff';y.font='bold 82px system-ui,sans-serif';y.textAlign='center';y.textBaseline='middle';y.fillText('❄  DRIFT DU LAC  ❄',512,68);const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;const ar=new THREE.Group();ar.position.copy(da);ar.rotation.y=angle;groupe.add(ar);
  for(const s of[1,-1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,5.6,10),M('#5a4636'));p.position.set(s*(LARGE+.9),2.8,0);p.castShadow=true;ar.add(p)}
  for(const s of[0,Math.PI]){const o=new THREE.Mesh(new THREE.PlaneGeometry(LARGE*2+1.8,2.1),new THREE.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.25,roughness:.7}));o.position.set(0,4.9,s?-.05:.05);o.rotation.y=s;ar.add(o)}}
 const loin=(a,b,d)=>axe.every((p,i)=>i%3||(p.x-a)**2+(p.z-b)**2>d*d);
 /* les cabanes à pêche */
 const cab=['#b3372c','#2f5f8a','#d9a02b','#3f7048','#8b4a2b','#e4e1d8'];let n=0;for(let e=0;e<400&&n<11;e++){const a=H(-60,60),b=H(-44,48);if(!loin(a,b,LARGE+5.5))continue;const g=new THREE.Group();g.position.set(a,0,b);g.rotation.y=H(0,6);const col=M(cab[n%6]);
   const u=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};u(2.2,1.9,2.8,col,0,1.05,0);for(const s of[1,-1]){const t=u(1.5,.1,3.2,M('#eef3f9'),s*.58,2.27,0);t.rotation.z=-s*.5}u(.8,1.5,.06,M('#f1ede2'),0,.9,1.42);u(.06,.5,.6,M('#ffd98a',{emissive:'#ffb347',emissiveIntensity:.9}),1.12,1.25,0);const tu=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.9,8),M('#23262b',{metalness:.6}));tu.position.set(-.5,2.6,-.6);g.add(tu);groupe.add(g);n++}
 /* le bois autour du lac */
 const bois=[];for(let e=0;e<3000&&bois.length<96;e++){const a=H(0,6.283),r=H(1,1.3),x=Math.cos(a)*92*r,z=Math.sin(a)*78*r;if(loin(x,z,LARGE+7))bois.push([x,z,H(6,12),H(1.5,2.5)])}
 epinettes(groupe,bois,false,true)}

/* ---------- les traces : deux roues, une boucle de segments ---------- */
const NT=420,tp=new Float32Array(NT*2*4*3),ti=[];for(let i=0;i<NT*2;i++)ti.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);
const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(tp,3).setUsage(THREE.DynamicDrawUsage));tg.setIndex(ti);
const traces=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:'#4b6474',transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));traces.frustumCulled=false;traces.visible=false;scene.add(traces);
const it=[0,0];let der=[null,null];
function tracer(r,x,z,cx,cz){const y=k.haut(x,z)+.035,a=[x-cx,y,z-cz],b=[x+cx,y,z+cz],d=der[r];if(d&&Math.hypot(d[0][0]-a[0],d[0][2]-a[2])<.22)return;
 if(d&&Math.hypot(d[0][0]-a[0],d[0][2]-a[2])<3){tp.set([...d[0],...d[1],...a,...b],(it[r]*2+r)*12);tg.attributes.position.needsUpdate=true;traces.visible=true;it[r]=(it[r]+1)%NT}der[r]=[a,b]}
function effacer(){tp.fill(0);tg.attributes.position.needsUpdate=true;traces.visible=false;der=[null,null];it[0]=it[1]=0}

/* ---------- la neige qui lève ---------- */
const NP=matchMedia('(max-width:820px)').matches?240:460,pp=new Float32Array(NP*3),pa=new Float32Array(NP*2),pv=Array.from({length:NP},()=>({v:0,m:1,x:0,y:0,z:0}));
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3).setUsage(THREE.DynamicDrawUsage));pg.setAttribute('aa',new THREE.BufferAttribute(pa,2).setUsage(THREE.DynamicDrawUsage));
const nuage=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600},fu:{value:0},c:{value:new THREE.Color('#f2f7ff')}},vertexShader:'attribute vec2 aa;uniform float h;varying float a;varying float g;void main(){a=aa.y;g=fract(float(gl_VertexID)*.61803)*6.2832;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(420.,aa.x*h/max(.5,-p.z));gl_Position=projectionMatrix*p;}',
 fragmentShader:`varying float a;varying float g;uniform vec3 c;uniform float fu;float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 q=fract(sin(vec4(dot(i,vec2(12.98,78.23)),dot(i+vec2(1.,0.),vec2(12.98,78.23)),dot(i+vec2(0.,1.),vec2(12.98,78.23)),dot(i+1.,vec2(12.98,78.23))))*43758.5);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}
void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;float f=smoothstep(1.,.1,d)*a;vec3 k=c;if(fu>.5){/* une vraie volute : du creux, du plein, plus pâle en haut */vec2 r=mat2(cos(g),sin(g),-sin(g),cos(g))*u*3.2+g*7.;float n=n2(r)*.6+n2(r*2.3+3.)*.4;f=smoothstep(1.,.15,d+(n-.5)*.75)*a*(.35+1.1*n);k=c*(.74+.30*n-.26*u.y);}if(f<.008)discard;gl_FragColor=vec4(k,f);}`}));nuage.frustumCulled=false;nuage.visible=false;nuage.renderOrder=4;scene.add(nuage);
let ip=0,vives=0;
/* la boucane des pneus : plus grosse, elle reste dans les airs pis elle monte tranquillement */
let boucane=false;
function lever(x,y,z,vx,vz,f){const p=pv[ip];ip=(ip+1)%NP;p.v=p.m=boucane?1.3+Math.random()*1.5:.7+Math.random()*.7;p.b=boucane;p.x=vx*.25+(Math.random()-.5)*1.4;p.y=.5+Math.random()*1.1*f;p.z=vz*.25+(Math.random()-.5)*1.4;p.f=f;pp[(ip+NP-1)%NP*3]=x;pp[(ip+NP-1)%NP*3+1]=y;pp[(ip+NP-1)%NP*3+2]=z;vives=2.9}
function vent(dt){if(vives<=0){nuage.visible=false;return}vives-=dt;nuage.visible=true;nuage.material.uniforms.h.value=k.hauteurEcran();for(let i=0;i<NP;i++){const p=pv[i];if(p.v<=0){pa[i*2+1]=0;continue}p.v-=dt;if(p.b){p.y+=(.55-p.y)*dt*1.4;p.x*=1-dt*1.1;p.z*=1-dt*1.1}else p.y-=1.1*dt;const t=1-p.v/p.m;pp[i*3]+=p.x*dt;pp[i*3+1]=Math.max(.05,pp[i*3+1]+p.y*dt);pp[i*3+2]+=p.z*dt;pa[i*2]=p.b?(.7+5.2*Math.sqrt(t))*(.55+.45*p.f):(.5+2.1*t)*(.5+.5*p.f);pa[i*2+1]=p.b?Math.min(1,t*9)*Math.pow(1-t,1.4)*.155*p.f:Math.max(0,p.v/p.m)*.34*p.f}
 pg.attributes.position.needsUpdate=pg.attributes.aa.needsUpdate=true}

/* ---------- les points ---------- */
const css=document.createElement('style');css.textContent=`#drift{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:3;pointer-events:none;text-align:center;color:#fff;font-weight:800;text-shadow:0 2px 8px #000a;white-space:nowrap}
#drift b{display:block;font-size:34px;line-height:1.05;font-variant-numeric:tabular-nums}#drift span{font-size:14px;opacity:.95}#drift.depart b{font-size:86px}#drift.perdu b{color:#ff8d7a}#drift.garde b{color:#8dffb0}
#pf{left:12px;bottom:96px}#pf button{font-size:12px;font-weight:800;line-height:1.05}body:not(.auto) #pf{display:none!important}
#dfin{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:#0f1726f2;border:1px solid #ffffff2b;border-radius:16px;padding:16px;z-index:6;text-align:center;min-width:230px;max-width:88vw}#dfin h3{margin:0 0 8px}#dfin p{margin:4px 0}#dfin button{margin:10px 4px 0}`;document.head.append(css);
const hud=document.createElement('div');hud.id='drift';hud.hidden=true;const gros=document.createElement('b'),petit=document.createElement('span');hud.append(gros,petit);document.body.append(hud);
const pad=document.createElement('div');pad.className='pad';pad.id='pf';const bf=document.createElement('button');bf.id='bfrein';bf.textContent='Frein à main';bf.setAttribute('aria-label','Frein à main');pad.append(bf);document.body.append(pad);
bf.addEventListener('pointerdown',e=>{e.preventDefault();bf.setPointerCapture(e.pointerId);k.touches.frein=1});for(const t of['pointerup','pointercancel','lostpointercapture'])bf.addEventListener(t,()=>k.touches.frein=0);bf.addEventListener('contextmenu',e=>e.preventDefault());
/* le compteur : la vitesse, le rapport pis les tours ; en manuelle, deux boutons */
{const c=document.createElement('style');c.textContent=`#cpt{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:66px;height:66px;border-radius:50%;z-index:3;pointer-events:none;color:#fff;text-align:center;font-weight:800;background:radial-gradient(#0f1726 0 61%,transparent 62%),conic-gradient(from 225deg,var(--c,#7ee0a0) 0 calc(var(--t,0)*270deg),#ffffff2e 0 270deg,transparent 0)}#cpt b{display:block;font-size:20px;line-height:1;margin-top:15px;font-variant-numeric:tabular-nums}#cpt span{font-size:12px;opacity:.9}#pv{left:50%;transform:translateX(-50%);bottom:90px}#pv button{width:54px;height:54px;font-size:22px}body:not(.auto) #pv,body:not(.manu) #pv{display:none!important}`;document.head.append(c)}
const cpt=document.createElement('div');cpt.id='cpt';cpt.hidden=true;const cv=document.createElement('b'),cr=document.createElement('span');cpt.append(cv,cr);document.body.append(cpt);
const pvit=document.createElement('div');pvit.className='pad';pvit.id='pv';for(const [d,x,n] of[[-1,'−','Vitesse en bas'],[1,'＋','Vitesse en haut']]){const b=document.createElement('button');b.textContent=x;b.setAttribute('aria-label',n);b.dataset.vit=d;b.addEventListener('pointerdown',e=>{e.preventDefault();k.boite(d)});b.addEventListener('contextmenu',e=>e.preventDefault());pvit.append(b)}{const b=document.createElement('button');b.textContent='🦶';b.setAttribute('aria-label','Clutch : tiens, donne du gaz, lâche');b.dataset.clutch=1;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);k.touches.clutch=1});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>k.touches.clutch=0);b.addEventListener('contextmenu',e=>e.preventDefault());pvit.append(b)}document.body.append(pvit);
const pl=document.createElement('div');pl.className='pad';pl.id='pl';for(const [x,n,f] of[['💡','Phares',()=>k.phares()],['⚡','Flasher les phares',()=>k.flasher()]]){const b=document.createElement('button');b.textContent=x;b.setAttribute('aria-label',n);b.dataset.feu=n;b.addEventListener('pointerdown',e=>{e.preventDefault();f()});b.addEventListener('contextmenu',e=>e.preventDefault());pl.append(b)}document.body.append(pl);
{const c=document.createElement('style');c.textContent='#pl{left:12px;bottom:178px}#pl button{width:50px;height:50px;font-size:20px}body:not(.auto) #pl,body:not(.feux) #pl{display:none!important}';document.head.append(c)}
function compteur(){document.body.classList.toggle('feux',!!k.tableau());const t=k.tableau();cpt.hidden=!t;document.body.classList.toggle('manu',!!t?.manuelle);if(!t)return;const v=String(Math.round(t.kmh));if(cv.textContent!==v)cv.textContent=v;const r=t.rapport?t.rapport+(t.manuelle?' MA':t.rapport==='D'?'':' AT'):'R';if(cr.textContent!==r)cr.textContent=r;cpt.style.setProperty('--t',t.tours.toFixed(2));cpt.style.setProperty('--c',t.tours>.92?'#ff6b57':t.tours>.75?'#ffc14d':'#7ee0a0')}
const fin=document.createElement('div');fin.id='dfin';fin.hidden=true;document.body.append(fin);
const nb=n=>Math.round(n).toLocaleString('fr-CA');
let pts=0,duree=0,repos=0,montre=0,defi=null;
const mult=()=>Math.min(5,1+Math.floor(duree/2.4));
function banquer(){const g=Math.round(pts);pts=duree=0;if(g<50){hud.hidden=!defi;return}const m=memoire(),neuf=g>m.coup;if(neuf){m.coup=g;garder(m)}if(defi)defi.total+=g;hud.className='garde';gros.textContent='+'+nb(g);petit.textContent=neuf?'Ton meilleur drift':'';montre=1.5}
function perdre(){if(pts<50){pts=duree=0;return}pts=duree=0;hud.className='perdu';hud.hidden=false;gros.textContent='Perdu !';petit.textContent='';montre=1.1}
const garder=m=>{try{localStorage.setItem(CLE,JSON.stringify(m))}catch(e){}};
function lancer(){fin.hidden=true;pts=duree=0;defi={reste:90,total:0,dep:3.4}}
function arreter(){defi=null;fin.hidden=true;pts=duree=0;hud.hidden=true}
function bilan(){banquer();const t=defi.total,m=memoire(),neuf=t>m.defi;defi=null;hud.hidden=true;montre=0;if(neuf){m.defi=t;garder(m)}const paye=t?k.gagner?.(t,'drift')||0:0;
 fin.textContent='';const l=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;fin.append(e);return e};l('h3','🏁 '+nb(t)+' points');if(paye)l('h3',plus(paye));l('p',neuf&&t?'Nouveau record !':'Ton record : '+nb(m.defi));const b=l('button','🔁 Encore');b.id='dencore';b.onclick=lancer;const f=l('button','Fermer');f.id='dfermer';f.onclick=()=>fin.hidden=true;fin.hidden=false}

/* à chaque image où on conduit : e = {actif, beta, vit, x, z, cap, vx, vz, demi:[largeur, longueur], choc} */
let avantX=null,noir=0;
function maj(dt,e){vent(dt);compteur();{const as=k.asphalte?.();traces.material.color.set(as||noir>0?'#141416':'#4b6474');traces.material.opacity=as||noir>0?.62:.42;const te=k.terre?.();if(te){traces.material.color.set('#1c1109');traces.material.opacity=.5}nuage.material.uniforms.c.value.set(te||e?.herbe?te||'#8d7b5c':as||noir>0?k.teinteFumee?.()||'#d5d7da':'#f2f7ff');nuage.material.uniforms.fu.value=as||noir>0?1:0;boucane=!!as&&!e?.herbe}document.body.classList.toggle('auto',!!e);
 if(e){if(avantX!==null&&Math.abs(e.x-avantX)>30)effacer();avantX=e.x;traces.position.y=-k.base()}
 if(groupe)groupe.visible=!!k.la();
 if(defi&&!k.la())arreter();
 if(!e){der=[null,null];if(!defi)hud.hidden=true;if(pts)pts=duree=0;if(defi&&!k.la())arreter()}
 else{const fort=Math.min(1,Math.abs(e.beta)*1.8)*Math.min(1,e.vit/6);
  if(e.actif&&fort>.08){const s=Math.sin(e.cap),c=Math.cos(e.cap),[w,l]=e.demi;for(const r of[0,1]){const q=r?1:-1,x=e.x+q*w*.72*c-l*.6*s,z=e.z-q*w*.72*s-l*.6*c;tracer(r,x,z,c*.11,-s*.11);if(Math.random()<dt*46*fort&&!k.giclure?.(x,z,fort,e.cap))lever(x,k.haut(x,z)-k.base()+.12,z,e.vx,e.vz,fort)}}
  else if(!e.brule&&!e.elan)der=[null,null];
  /* le show : gaz + frein, les roues motrices boucanent sur place ; tu lâches le frein, ça part en laissant ses deux traces */const show=e.brule||e.elan||0;if(show){const s=Math.sin(e.cap),c=Math.cos(e.cap),[w,l]=e.demi,L=(e.axe==='av'?.60:-.60)*l,b0=boucane;boucane=!e.herbe;for(const r of[0,1]){const q=r?1:-1,x=e.x+q*w*.74*c+L*s,z=e.z-q*w*.74*s+L*c;if(!(e.actif&&fort>.08))tracer(r,x,z,c*.12,-s*.12);let n=dt*(e.brule?20+34*e.brule:30*e.elan);while(n>0){if(Math.random()<n&&!k.giclure?.(x,z,.7,e.cap))lever(x+(Math.random()-.5)*.25,k.haut(x,z)-k.base()+.12,z+(Math.random()-.5)*.25,e.brule?-s*(3+6*e.brule):e.vx*.5-s*2,e.brule?-c*(3+6*e.brule):e.vz*.5-c*2,e.brule?.45+.6*e.brule:.35+.5*e.elan);n--}}boucane=b0;noir=8}
  noir=Math.max(0,noir-dt)
  if(e.neige>.12&&e.vit>1.4&&Math.random()<dt*70*Math.min(1,e.vit/7)){const s=Math.sin(e.cap),c=Math.cos(e.cap),[w,l]=e.demi,q=Math.random()<.5?-1:1,a=e.recule?-1:1,x=e.x+q*w*.8*c+a*l*.75*s,z=e.z-q*w*.8*s+a*l*.75*c;lever(x,k.haut(x,z)-k.base()+.25+e.neige*.6,z,e.vx*1.3,e.vz*1.3,.55+Math.min(.45,e.neige))}
  if(e.herbe&&e.vit>3&&Math.random()<dt*40){const s=Math.sin(e.cap),c=Math.cos(e.cap),[w,l]=e.demi,q=Math.random()<.5?-1:1;lever(e.x+q*w*.8*c-l*.6*s,.12,e.z-q*w*.8*s-l*.6*c,e.vx*.6,e.vz*.6,.5)}
  if(e.choc)perdre();
  else if(e.actif&&Math.abs(e.beta)>.16&&e.vit>3.5){repos=0;montre=0;duree+=dt;pts+=e.vit*Math.abs(e.beta)*24*mult()*dt;hud.hidden=false;hud.className='';gros.textContent=nb(pts)}
  else if(pts&&(repos+=dt)>.9){repos=0;banquer()}}
 if(defi&&defi.dep>-.8){/* 3, 2, 1, GO */defi.dep-=dt;hud.hidden=false;hud.className=defi.dep>0?'depart':'depart garde';const n=defi.dep>0?String(Math.min(3,Math.ceil(defi.dep))):'GO !';if(gros.textContent!==n)gros.textContent=n;petit.textContent='';if(defi.dep>-.8)return}
 if(montre>0){montre-=dt;if(montre<=0&&!defi)hud.hidden=true}
 if(defi){defi.reste-=dt;const t=Math.max(0,Math.ceil(defi.reste));hud.hidden=false;if(!pts&&montre<=0){hud.className='';gros.textContent=nb(defi.total)}petit.textContent=(pts?'×'+mult()+' · ':'')+'total '+nb(defi.total)+' · '+(t/60|0)+':'+String(t%60).padStart(2,'0');if(defi.reste<=0)bilan()}
 else if(pts)petit.textContent='×'+mult()}

return{fumee(...a){const b=boucane;boucane=true;lever(...a);boucane=b},neige(x,z){const d=proche(x,z).d-LARGE;return d<-.3?0:Math.min(.55,(d+.3)*.42)},maj,batir,lancer,arreter,effacer,attendre:()=>!!defi&&defi.dep>0&&k.la(),enDefi:()=>!!defi,etat:()=>({pts,mult:mult(),defi:defi&&{...defi},record:memoire()}),
 permis:(x,z)=>!!groupe&&proche(x,z).d<LARGE-.35,
 /* le banc de neige : il te repousse mollo au lieu de t’arrêter net */
 pousser(x,z){const {i,d}=proche(x,z),p=axe[i],t=(LARGE+1.5)/Math.max(d,.01);return d>LARGE+1.5?[LX+p.x+(x-LX-p.x)*t,p.z+(z-p.z)*t,d]:null},axe,surLaRoute(x,z,cap){const{i}=proche(x,z),d=dirs[i],s=d.x*Math.sin(cap)+d.z*Math.cos(cap)<0?-1:1;return{x:LX+axe[i].x,z:axe[i].z,cap:Math.atan2(d.x*s,d.z*s)}}}}
