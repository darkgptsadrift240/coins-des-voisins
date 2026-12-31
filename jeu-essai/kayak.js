/* L’été sur la rivière : la course entre les bouées pis la balade, tout seul ou à deux dans le même kayak. Contre le chrono, pis contre les voisins qui rament en même temps. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {matEau,vague,voute,regler,plantes,matSol,roche,matRoche} from './nature.js?v=2612311358';
import {personne,viser,bras} from './foule.js?v=2612311358';
import {saisir} from './prise.js?v=2612311358';
import {souffle,corne} from './elan.js?v=2612311358';

const CLE='chezmoi_kayak',LARGE=7.2,EAU=0;
/* la veste de flottaison, attachée au dos */
export function gilet(I,couleur){const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});const g=new THREE.Group(),m=mat(couleur,{roughness:.75}),n=mat('#1b1d22'),geo=new THREE.LatheGeometry([[.142,-.2],[.165,-.185],[.172,-.05],[.17,.08],[.15,.17],[.118,.2]].map(a=>new THREE.Vector2(...a)),26);const o=new THREE.Mesh(geo,m);m.side=THREE.DoubleSide;o.scale.set(1.08,1,.86);o.castShadow=true;g.add(o);for(const y of[-.12,.0,.1]){const b=new THREE.Mesh(new THREE.TorusGeometry(.172,.008,6,30),n);b.rotation.x=Math.PI/2;b.scale.set(1.09,.87,1);b.position.y=y;g.add(b)}for(const x of[-.1,.1]){const b=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.17,4,8),m);b.position.set(x,.215,-.005);b.rotation.x=Math.PI/2;g.add(b)}
 const S=I.os.Spine2;I.racine.updateMatrixWorld(true);const w=S.getWorldPosition(new THREE.Vector3());I.racine.worldToLocal(w);g.position.set(w.x,w.y+3,w.z+2.5);g.scale.setScalar(100);I.racine.add(g);S.updateWorldMatrix(true,false);S.attach(g);return g}
export function kayak(k){
const {$,dire,touches}=k;
const lireM=()=>{try{return JSON.parse(localStorage.getItem(CLE))||{}}catch(e){return{}}};
/* record2 : la course finit maintenant devant le party, elle est plus longue */const memoire=()=>+lireM().record2||0;
const retenir=t=>{try{localStorage.setItem(CLE,JSON.stringify({...lireM(),record2:t}))}catch(e){}};
const petit=matchMedia('(max-width:820px)').matches;

/* ---------- le parcours : toujours le même, pour comparer les temps ---------- */
const PTS=[[0,0],[0,30],[9,58],[2,86],[-14,108],[-12,140],[6,164],[16,192],[4,220],[-6,246],[0,276],[0,300]].map(([x,z])=>new THREE.Vector3(x,0,z));
const courbe=new THREE.CatmullRomCurve3(PTS,false,'centripetal'),LONG=courbe.getLength(),N=300,axe=courbe.getSpacedPoints(N),dirs=axe.map((p,i)=>axe[Math.min(N,i+1)].clone().sub(axe[Math.max(0,i-1)]).normalize());
const cote=(i,l)=>{const p=axe[i],d=dirs[i];return new THREE.Vector3(p.x-d.z*l,0,p.z+d.x*l)};
/* les rapides : l’eau accélère, ça brasse */
const RAPIDES=[[.30,.375],[.60,.70],[.84,.89]],lisse=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},rapA=u=>RAPIDES.reduce((m,[a,b])=>Math.max(m,lisse(a-.02,a+.012,u)*(1-lisse(b-.012,b+.02,u))),0);
let scene=null,cam=null,eau=null,ciel=null,soleil=null,hemi=null,moi=null,bouees=[],rochers=[],fantomes=new Map(),etat=null,temps=0,dernierEnvoi=0,mode='course',places=1,moment='jour',gouttes=null,oiseaux=[],pretM=null,modeles=null,suivi=new THREE.Vector3();
let lampesD=null,rivaux=[];
let g=12345;const alea=()=>(g=(g*16807)%2147483647)/2147483647,H=(a,b)=>a+alea()*(b-a);
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o});
const mesh=(geo,m,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};

/* ---------- les vrais modèles : kayak, pagaie, rameurs ---------- */
function charger(){return pretM||(pretM=Promise.all(['kayak','pagaie'].map(n=>new GLTFLoader().loadAsync('m/rive/'+n+'.glb').then(r=>r.scene))).then(([a,b])=>modeles={kayak:a,pagaie:b}).catch(e=>{pretM=null;throw e}))}
function poserModele(src,long,couleur){const c=src.clone(true);c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material=o.material.clone();o.material.metalness=0;if(couleur&&o.material.name==='RIDER_MATERIAL'){o.material.color.set(couleur);o.material.roughness=.3}}});const b=new THREE.Box3().setFromObject(c),s=b.getSize(new THREE.Vector3()),m=b.getCenter(new THREE.Vector3()),i=new THREE.Group(),g=new THREE.Group();c.position.sub(new THREE.Vector3(m.x,b.min.y,m.z));i.add(c);i.scale.setScalar(long/Math.max(s.x,s.z));if(s.x>s.z)i.rotation.y=-Math.PI/2;g.add(i);return g}
const qx=new THREE.Quaternion(),v1=new THREE.Vector3();
/* un kayak au complet : la coque, une ou deux personnes, leurs pagaies */
async function equiper(couleur,gens){await charger();const o=new THREE.Group(),n=gens.length,long=n>1?4.35:3.4,co=poserModele(modeles.kayak,long,couleur);co.position.y=-.13;if(n>1){co.children[0].scale.x*=.86;co.children[0].scale.y*=.86;co.children[0].scale.z*=1}o.add(co);const R=[];
 for(let i=0;i<n;i++){const I=await personne(gens[i]);I.jouer(gens[i][0]==='f'?'f_sit_chair_breathe_01':'m_sit_chair_breathe_01',{depuis:i*2});I.maj(.001);const z=n>1?(i?-.98:.62):-.32;I.racine.position.set(0,-.335,z);o.add(I.racine);o.updateMatrixWorld(true);gilet(I,i?'#f2b705':'#e8541c');const p=poserModele(modeles.pagaie,2.15);p.children[0].children[0].position.y-=0;const P=new THREE.Group();p.rotation.y=Math.PI/2;P.add(p);o.add(P);R.push({I,P,z})}
 o.userData={R,phase:0,force:0,virage:0};return o}
/* le remplaçant simple, le temps que les vrais modèles arrivent */
function coque(couleur){const o=new THREE.Group(),f=new THREE.Shape();f.moveTo(0,1.7);f.quadraticCurveTo(.46,.7,.42,-.3);f.quadraticCurveTo(.36,-1.2,0,-1.6);f.quadraticCurveTo(-.36,-1.2,-.42,-.3);f.quadraticCurveTo(-.46,.7,0,1.7);const geo=new THREE.ExtrudeGeometry(f,{depth:.26,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:2});geo.rotateX(Math.PI/2);mesh(geo,mat(couleur,{roughness:.4}),o,0,.2,0);o.userData={R:[],phase:0,force:0,virage:0};return o}
const cible=new THREE.Vector3(),bas=new THREE.Vector3();
function animer(o,dt,force,virage=0){const u=o.userData;u.force+=(force-u.force)*Math.min(1,dt*4);u.virage+=(virage-u.virage)*Math.min(1,dt*5);u.phase+=dt*(1.1+u.force*2.6);
 u.R.forEach(({I,P,z},n)=>{const ph=u.phase-n*.12,a=.12+Math.min(1,u.force)*.88,cotee=Math.sin(ph),roule=cotee*.62*a+u.virage*.42,tourne=Math.cos(ph)*.55*a;
  I.maj(dt);for(const c of['L','R']){const T=I.os[c+'_Thigh'],G=I.os[c+'_Calf'];if(!T)continue;/* les jambes allongées dans le kayak */T.quaternion.multiply(qx.setFromAxisAngle(v1.set(0,0,1),0));}
  const S=I.os.Spine1;S.quaternion.multiply(qx.setFromAxisAngle(v1.set(1,0,0),tourne*.32));
  P.position.set(-Math.sin(u.virage)*.04,.40+Math.abs(cotee)*.035*a,z+.44);P.rotation.set(0,tourne,roule,'YXZ');P.updateMatrixWorld(true);o.updateMatrixWorld(true);
  jambes(o,I,z);for(const [c,s] of[['L',1],['R',-1]]){cible.set(s*.34,.005,0);P.localToWorld(cible);bas.set(s*.55,-1,-.25).transformDirection(o.matrixWorld);saisir(I,c,cible.clone(),new THREE.Vector3(s,0,0).transformDirection(P.matrixWorld),bas,{ray:.015})}})}
function jambes(o,I,z){for(const [c,s] of[['L',1],['R',-1]]){const T=I.os[c+'_Thigh'],G=I.os[c+'_Calf'],F=I.os[c+'_Foot'];cible.set(s*.17,.235,z+.44);o.localToWorld(cible);viser(T,G,cible);cible.set(s*.14,.06,z+.86);o.localToWorld(cible);viser(G,F,cible)}}

/* ---------- la vallée ---------- */
const hautSol=(l,i,x,z)=>{const a=Math.abs(l),fond=-1.5*(1-lisse(0,LARGE+.6,a));return fond+lisse(LARGE-.6,LARGE+3.4,a)*.75+lisse(LARGE+3,LARGE+14,a)*2.2+lisse(LARGE+10,LARGE+62,a)*19*(1+.3*Math.sin(x*.045+z*.03))+.12*Math.sin(x*.7)*Math.sin(z*.6)*lisse(LARGE+1,LARGE+6,a)-.05};
function batir(){scene=new THREE.Scene();scene.fog=new THREE.Fog('#c3d6df',45,185);cam=new THREE.PerspectiveCamera(58,1,.15,260);
 hemi=new THREE.HemisphereLight('#eaf6ff','#4f6b3a',1.7);scene.add(hemi);soleil=new THREE.DirectionalLight('#fff1d0',2.4);soleil.castShadow=true;soleil.shadow.mapSize.setScalar(petit?1024:2048);Object.assign(soleil.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60});soleil.shadow.bias=-.0008;soleil.shadow.normalBias=.03;scene.add(soleil,soleil.target);
 ciel=voute(170);scene.add(ciel);
 /* le terrain suit la rivière ; loin du bord, la maille est plus large */
 const ls=[];for(let l=0;l<=1;l+=petit?.05:.034)ls.push(l);const cols=[...ls.slice(1).map(l=>-l).reverse(),0,...ls.slice(1)].map(l=>Math.sign(l)*(Math.abs(l)*13+Math.abs(l)**3*62)),pas=petit?2:1,ran=[];for(let i=-46;i<=N+46;i+=(i<0||i>=N?3:pas))ran.push(i);
 const P=[],U=[],M=[],I=[],C=cols.length;for(const i of ran){const j=Math.max(0,Math.min(N,i)),ex=(i-j)*LONG/N,p=axe[j],d=dirs[j];/* les couches du dedans d’une courbe se croisent pas : on suit une direction plus douce loin du bord */const j2=Math.max(0,Math.min(N,j)),dl=dirs[Math.max(0,j2-22)].clone().add(dirs[Math.min(N,j2+22)]).add(dirs[j2]).normalize();
  for(const l of cols){const w=lisse(9,30,Math.abs(l)),dx=d.x*(1-w)+dl.x*w*.25,dz=d.z*(1-w)+(dl.z*.25+.75)*w,n=Math.hypot(dx,dz),x=p.x-dz/n*l+(i===j?0:0),z=p.z+dx/n*l+ex;P.push(x,hautSol(l,j,x,z),z);U.push(x/1.9,z/1.9);M.push(1-lisse(LARGE+2.4+Math.sin(z*.21)*1.1,LARGE+4.6+Math.sin(z*.21)*1.1,Math.abs(l)))}}
 for(let a=0;a<ran.length-1;a++)for(let b=0;b<C-1;b++){const q=a*C+b;I.push(q,q+1,q+C,q+1,q+C+1,q+C)}
 {const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setAttribute('mel',new THREE.Float32BufferAttribute(M,1));geo.setIndex(I);geo.computeVertexNormals();const nn=geo.attributes.normal;let s=0;for(let i=0;i<nn.count;i+=37)s+=nn.getY(i);if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}geo.setIndex(I);geo.computeVertexNormals()}const m=matSol(EAU);m.side=THREE.DoubleSide;const o=new THREE.Mesh(geo,m);o.receiveShadow=true;scene.add(o)}
 /* les grosses roches : dans la rivière pis sur les bords */
 rochers=[];const mr=matRoche(),geos=[1,2,3,4,5].map(i=>roche(1,i,petit?2:3)),L=[];
 for(const [u,l,r] of[[.2,-3,1],[.34,3.5,1.1],[.345,-4.2,.8],[.365,-1.2,.7],[.5,0,1],[.62,-3.4,1.15],[.655,2.6,.9],[.68,-4.6,.8],[.81,3,1],[.86,-2.4,.9]]){const i=Math.round(u*N),p=cote(i,l);p.r=r;p.i=i;p.l=l;rochers.push(p);L.push([p.x,-.12,p.z,r])}
 for(let i=0;i<(petit?90:170);i++){const j=Math.floor(alea()*N),c=alea()<.5?-1:1,l=LARGE-.4+alea()*2.6,p=cote(j,c*l);L.push([p.x,hautSol(l,j,p.x,p.z)+.02,p.z,H(.14,.62)])}
 geos.forEach((ge,q)=>{const l=L.filter((_,i)=>i%5===q),o=new THREE.InstancedMesh(ge,mr,l.length),d=new THREE.Object3D(),c=new THREE.Color();l.forEach((a,i)=>{d.position.set(a[0],a[1],a[2]);d.scale.set(a[3]*H(.9,1.25),a[3]*H(.8,1.05),a[3]*H(.9,1.25));d.rotation.y=H(0,6.28);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,c.setScalar(H(.75,1.15)))});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o)});
 /* l’eau */
 {const W=petit?11:17,p=[],pr=[],co=[],ra=[],rv=[],ix=[],R=[];for(let i=-46;i<=N+46;i++)R.push(i);R.forEach(i=>{const j=Math.max(0,Math.min(N,i)),ex=(i-j)*LONG/N,d=dirs[j];for(let b=0;b<W;b++){const l=(b/(W-1)*2-1)*(LARGE+1.6),q=cote(j,l);p.push(q.x,0,q.z+ex);let prof=-hautSol(l,j,q.x,q.z+ex),rp=rapA(j/N)*(1-lisse(LARGE*.6,LARGE,Math.abs(l))*.5);for(const o of rochers){const dx=q.x-o.x,dz=q.z-o.z,av=dx*dirs[o.i].x+dz*dirs[o.i].z,la=Math.abs(dx*dirs[o.i].z-dz*dirs[o.i].x);if(av>-1.3*o.r&&av<5.5&&la<1.5*o.r+av*.16)rp=Math.max(rp,(1-Math.max(0,av)/5.5)*.75*(rapA(o.i/N)*.6+.4))}pr.push(prof);co.push(d.x,d.z);ra.push(rp);rv.push(l,i*LONG/N)}});
  for(let a=0;a<R.length-1;a++)for(let b=0;b<W-1;b++){const q=a*W+b;ix.push(q,q+1,q+W,q+1,q+W+1,q+W)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('prof',new THREE.Float32BufferAttribute(pr,1));geo.setAttribute('cour',new THREE.Float32BufferAttribute(co,2));geo.setAttribute('rap',new THREE.Float32BufferAttribute(ra,1));geo.setAttribute('riv',new THREE.Float32BufferAttribute(rv,2));geo.setIndex(ix);eau=matEau();eau.side=THREE.DoubleSide;const o=new THREE.Mesh(geo,eau);o.frustumCulled=false;o.renderOrder=1;scene.add(o)}
 /* la forêt */
 {const sa=[],fe=[],he=[];for(let i=0,t=0;i<(petit?420:820)&&t<9000;t++){const j=Math.floor(H(-30,N+30)),jj=Math.max(0,Math.min(N,j)),c=alea()<.5?-1:1,l=LARGE+4.6+alea()**1.7*52,p=cote(jj,c*l);p.z+=(j-jj)*LONG/N;const dd=Math.abs(distance(p.x,p.z).l);if(dd<LARGE+4)continue;i++;const y=hautSol(dd,jj,p.x,p.z)-.35;(alea()<.6?sa:fe).push([p.x,y,p.z,H(7,13.5)])}
  for(let i=0;i<(petit?180:420);i++){const j=Math.floor(alea()*N),c=alea()<.5?-1:1,l=LARGE+2+alea()*3.4,p=cote(j,c*l);he.push([p.x,hautSol(l,j,p.x,p.z)-.05,p.z,H(.4,1)])}
  plantes(scene,'sapin',sa,alea);plantes(scene,'feuillu',fe,alea);plantes(scene,'herbe',he,alea)}
 /* les portes : passe entre les deux bouées */
 bouees=[];for(const [u,l] of[[.1,2.5],[.18,1],[.27,-2.8],[.4,1.5],[.45,-2],[.58,3],[.72,.5],[.77,-2.6],[.9,0]]){const i=Math.round(u*N),paire=[];for(const c of[-1,1]){const p=cote(i,l+c*1.9),b=new THREE.Group();b.position.set(p.x,0,p.z);scene.add(b);const co=c<0?'#e8322a':'#17a850',m=mat(co,{roughness:.35});mesh(new THREE.SphereGeometry(.3,20,14),m,b,0,.12,0);mesh(new THREE.CylinderGeometry(.05,.05,1.5,10),mat('#f4f4f2'),b,0,.95,0);const f=new THREE.Mesh(new THREE.PlaneGeometry(.62,.36),mat(co,{side:THREE.DoubleSide}));f.position.set(.33,1.5,0);b.add(f);mesh(new THREE.TorusGeometry(.3,.035,8,24),mat('#ffffff'),b,0,.12,0).rotation.x=Math.PI/2;paire.push(b)}bouees.push({i,l,paire,vu:false,ok:false})}
 for(const [u,txt,c] of[[.025,'DÉPART','#1f6b45'],[.97,k.suite?'VERS LE PARTY':'ARRIVÉE',k.suite?'#5b2399':'#b3261e']]){const i=Math.round(u*N),a=new THREE.Group(),p=axe[i],dr=dirs[i];a.position.set(p.x,0,p.z);a.rotation.y=Math.atan2(dr.x,dr.z);a.name='arche';scene.add(a);
   for(const s2 of[-1,1])mesh(new THREE.CylinderGeometry(.12,.16,5.4,10),mat('#6b4a2c'),a,s2*(LARGE+1),2.4,0);const cv=document.createElement('canvas');cv.width=1024;cv.height=96;const x=cv.getContext('2d');x.fillStyle=c;x.fillRect(0,0,1024,96);x.fillStyle='#fff';x.font='bold 64px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,512,50);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
   if(u<.1){/* les feux du départ, pis la corde de flotteurs sur la ligne */lampesD=[-1.2,0,1.2].map(X=>{mesh(new THREE.BoxGeometry(.95,.95,.22),mat('#14171c'),a,X,3.05,0);return mesh(new THREE.SphereGeometry(.33,20,14),new THREE.MeshStandardMaterial({color:'#3a1512',emissive:'#ff2a1a',emissiveIntensity:0,roughness:.35}),a,X,3.05,-.06)});for(let q=0;q<=26;q++)mesh(new THREE.SphereGeometry(.12,10,8),mat(q%2?'#f4f4f2':'#e8322a',{roughness:.4}),a,(q/26-.5)*2*LARGE,.05,0)}
   const ban=mesh(new THREE.PlaneGeometry(2*LARGE+2,1.1),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}),a,0,4.3,0);ban.rotation.y=Math.PI}
 /* les éclaboussures de la pagaie pis des rapides */
 {const n=petit?120:220,ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3).fill(-50),3));gouttes=new THREE.Points(ge,new THREE.PointsMaterial({color:'#eaf6fb',size:.055,transparent:true,opacity:.85,depthWrite:false}));gouttes.frustumCulled=false;gouttes.userData={n,i:0,v:new Float32Array(n*3),vie:new Float32Array(n)};scene.add(gouttes)}
 /* deux grands hérons pis des canards, pour la vie */
 {const m=mat('#5c6d7a',{side:THREE.DoubleSide});for(let i=0;i<5;i++){const o=new THREE.Group(),ai=[];mesh(new THREE.CapsuleGeometry(.07,.42,4,8),m,o).rotation.x=Math.PI/2;for(const s of[-1,1]){const w=new THREE.Group(),q=new THREE.Mesh(new THREE.PlaneGeometry(.8,.24),m);q.rotation.x=-Math.PI/2;q.position.x=s*.4;w.add(q);o.add(w);ai.push([w,s])}o.userData={ai,p:H(0,6),h:H(11,20),r:H(14,30),v:H(.12,.2)};scene.add(o);oiseaux.push(o)}}
 choisirMoment(moment);moi=coque(k.couleur());scene.add(moi)}
function choisirMoment(m){moment=m;if(!scene)return;regler(m,{ciel,eau,soleil,hemi,fog:scene.fog})}
function gicler(x,y,z,n,f){const u=gouttes.userData,p=gouttes.geometry.attributes.position;for(let a=0;a<n;a++){const i=u.i=(u.i+1)%u.n;p.setXYZ(i,x+(Math.random()-.5)*.25,y,z+(Math.random()-.5)*.25);u.v[i*3]=(Math.random()-.5)*1.6*f;u.v[i*3+1]=(.8+Math.random()*1.7)*f;u.v[i*3+2]=(Math.random()-.5)*1.6*f;u.vie[i]=.9}}
function volerGouttes(dt){const u=gouttes.userData,p=gouttes.geometry.attributes.position;for(let i=0;i<u.n;i++){if(u.vie[i]<=0)continue;u.vie[i]-=dt;u.v[i*3+1]-=6.5*dt;const y=p.getY(i)+u.v[i*3+1]*dt;if(y<-.05||u.vie[i]<=0){u.vie[i]=0;p.setY(i,-50);continue}p.setXYZ(i,p.getX(i)+u.v[i*3]*dt,y,p.getZ(i)+u.v[i*3+2]*dt)}p.needsUpdate=true}
/* où on est par rapport au milieu de la rivière */
function distance(x,z){let bi=0,bd=1e9;for(let i=0;i<=N;i++){const dx=x-axe[i].x,dz=z-axe[i].z,q=dx*dx+dz*dz;if(q<bd){bd=q;bi=i}}const d=dirs[bi],dx=x-axe[bi].x,dz=z-axe[bi].z;return{i:bi,l:dz*d.x-dx*d.z}}

/* ---------- l’écran ---------- */
const style=document.createElement('style');style.textContent=`#kay[hidden],#kfin[hidden]{display:none!important}
#kay{position:fixed;left:8px;top:8px;z-index:6;background:#0f1726e8;border:1px solid #ffffff30;border-radius:12px;padding:8px 11px;color:#eef3ff;font-size:15px}
#kay button{margin-left:8px;font-size:12px;padding:3px 8px}
#kfin{position:fixed;left:12px;right:12px;top:22%;max-width:420px;margin:0 auto;z-index:8;background:#0f1726fa;border:1px solid #ffffff40;border-radius:14px;padding:14px;color:#eef3ff;text-align:center}#kfin button{margin:4px}
body.kayak #bauto,body.kayak #bcouleur,body.kayak #haut,body.kayak #bas,body.kayak #zoom,body.kayak #mini,body.kayak #minirue,body.kayak #bvisite,body.kayak #brue,body.kayak #bcogner,body.kayak #bcourir,body.kayak #neige,body.kayak #liens,body.kayak #sel{display:none!important}body.visite #bkayak{display:none!important}`;document.head.append(style);
const hud=document.createElement('div');hud.id='kay';hud.hidden=true;const txt=document.createElement('span'),bq=document.createElement('button');bq.id='kquitter';bq.textContent='✖ Sortir de l’eau';hud.append(txt,bq);document.body.append(hud);
const fin=document.createElement('div');fin.id='kfin';fin.hidden=true;document.body.append(fin);
const ligne=(t,gros)=>{const d=document.createElement('div');d.textContent=t;if(gros)d.style.cssText='font-size:20px;font-weight:700;margin-bottom:6px';fin.append(d)};
const bouton=(t,id,f)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.onclick=f;fin.append(b)};
const chrono=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
function accueil(n){fin.innerHTML='';ligne('🛶 Sur la rivière',true);ligne('▲ ramer · ▼ freiner · ◀ ▶ tourner. Tiens ⚡ (ou Maj) pour donner un élan : garde-toi du souffle pour la fin !');const r=memoire();if(r)ligne('Ton record : '+chrono(r));
  const ch=(t,l,v,f)=>{const d=document.createElement('div');d.style.cssText='display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin:6px 0';const s=document.createElement('span');s.textContent=t;d.append(s);for(const [c,x] of l){const b=document.createElement('button');b.textContent=x;b.dataset.v=c;if(c===v)b.style.outline='2px solid #ffb43b';b.onclick=()=>{f(c);accueil()};d.append(b)}fin.append(d)};
  if(n)places=n;ch('Kayak :',[[1,'🧍 Tout seul'],[2,'🧑‍🤝‍🧑 À deux']],places,c=>places=c);ch('Moment :',[['jour','☀️'],['soir','🌇'],['nuit','🌙']],moment,choisirMoment);
  if(k.suite)ligne('Trois rameurs t’attendent sur la ligne. Tu descends les rapides, pis tu finis devant le party.');bouton('🏁 Course','kpartir',()=>depart('course'));bouton('🌲 Balade','kbalade',()=>depart('balade'));bouton('Fermer','knon',()=>fin.hidden=true);fin.hidden=false}
/* le party est au bout de la rivière : on le prépare avant de partir, pour pas arrêter en chemin */
async function depart(m){const q=k.charger?.(places);if(q){fin.innerHTML='';ligne('🛶 Je prépare la rivière pis le party…',true);try{await q}catch(e){}if(fin.hidden)return}partir(m)}
const equipage=()=>{const f=k.femme?.();return places===2?(f?['m20','f1']:['f8','m16']):[f?'f1':'m16']};let numero=0;
function partir(m='course'){clearTimeout(auto);mode=m==='balade'?'balade':'course';fin.hidden=true;if(!scene)batir();k.entrer();document.body.classList.add('kayak');hud.hidden=false;
  const p=mode==='course'?cote(4,-1.5):axe[2],d=dirs[4];souffle().remplir();etat={x:p.x,z:p.z,cap:Math.atan2(d.x,d.z),v:0,attente:mode==='course'?5:.01,bip:9,t:0,portes:0,manquees:0,choc:0,vx:0,vz:0,rap:0,libre:mode==='balade'};temps=0;suivi.set(p.x,0,p.z);for(const b of bouees){b.vu=b.ok=false;b.paire.forEach(o=>{o.scale.setScalar(1);o.visible=mode==='course'})}scene.traverse(o=>{if(o.name==='arche')o.visible=mode==='course'});
  touches.a=touches.r=touches.g=touches.d=0;ranger();if(mode==='course'){k.annoncer();aligner()}
  const moiN=++numero;equiper(k.couleur()||'#d9481c',equipage()).then(o=>{if(moiN!==numero||!etat)return;moi.removeFromParent();moi=o;scene.add(o)}).catch(e=>console.warn('kayak',e))}
function sortir(){clearTimeout(auto);etat=null;ranger();gros('');souffle().cacher();fin.hidden=true;hud.hidden=true;document.body.classList.remove('kayak');for(const f of fantomes.values())f.o.removeFromParent();fantomes.clear();touches.a=touches.r=touches.g=touches.d=0;k.sortir()}
bq.onclick=sortir;
let auto=0;const quai=t=>{clearTimeout(auto);sortir();k.arriver?.(t)},versQuai=t=>{if(!k.arriver)return;bouton('🪵 Accoster au party','kquai',()=>quai(t));ligne('Le courant t’amène au quai…');clearTimeout(auto);auto=setTimeout(()=>{if(etat?.fini&&!fin.hidden)quai(t)},7000)};
const brume=document.createElement('div');brume.id='kbrume';brume.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;background:#dfe9ee;opacity:0;transition:opacity .42s';document.body.append(brume);
const resultat=C=>{const r=memoire(),neuf=!r||C.total<r;if(neuf)retenir(+C.total.toFixed(1));const gain=k.gagner?.(400+C.portes*30+([0,250,120,50][C.rang]||0))||0;k.partager();return{neuf,gain}};
/* un banc de brume, pis on ressort devant le party, avec le même élan pis le même chrono */
async function passer(){const e=etat;if(e.passe)return;e.passe=true;e.fini=true;brume.style.opacity=1;txt.textContent=e.libre?'🌲 Le party s’en vient…':`🛶 ${chrono(e.t)} · le party s’en vient…`;let ok=false;const duo=places===2;try{ok=(await Promise.all([k.preparer(places),new Promise(f=>setTimeout(f,430))]))[0]!==false}catch(q){console.warn('kayak',q)}
 if(etat!==e){brume.style.opacity=0;return}if(ok){const riv=rivaux.map(r=>({o:r.o,nom:r.nom,coul:r.coul,p:r.p,v:r.v,retard:(distance(e.x,e.z).i-r.i)*PAS_/Math.max(3,r.v),manq:r.manq}));rivaux=[];sortir();k.suite({t:e.t,v:Math.max(4.6,e.v),portes:e.portes,manquees:e.manquees,nb:bouees.length,duo,libre:e.libre,finir:resultat,rivaux:riv,animer})}else terminer();brume.style.opacity=0}
function terminer(){const e=etat;if(e.libre){etat={...e,fini:true};fin.innerHTML='';ligne('🌲 Belle balade !',true);versQuai('🌲 Belle balade ! Te v’là au quai du party');bouton('🔁 Repartir d’en haut','kencore',()=>partir('balade'));bouton('Sortir de l’eau','ksortir',sortir);fin.hidden=false;return}
  const total=e.t+e.manquees*3,gain=k.gagner?.(400+e.portes*30)||0,r=memoire(),neuf=!r||total<r;if(neuf)retenir(+total.toFixed(1));etat={...e,fini:true,v:e.v};k.partager();
  fin.innerHTML='';ligne('🏁 Arrivé !',true);ligne(`${chrono(total)} · ${e.portes} portes sur ${bouees.length}`+(e.manquees?` (+${e.manquees*3} s)`:'')+(gain?` · +${gain} points`:''));if(neuf)ligne('🏆 Nouveau record !');
  versQuai(`🏁 ${chrono(total)} · ${e.portes} portes sur ${bouees.length}`+(neuf?' · 🏆 Nouveau record !':''));bouton('🔁 Encore','kencore',()=>partir('course'));bouton('Sortir de l’eau','ksortir',sortir);fin.hidden=false}

/* ---------- à chaque image ---------- */
let camV=new THREE.Vector3();
function maj(dt,largeur,hauteur){if(!etat)return false;const e=etat;temps+=dt;
  if(Math.abs(cam.aspect-largeur/hauteur)>.001){cam.aspect=largeur/hauteur;cam.updateProjectionMatrix()}
  eau.uniforms.t.value=temps;ciel.material.uniforms.t.value=temps;
  /* les flèches, ou la bulle au doigt : là, c'est dosé */const an=touches.ky||0,veutTourner=Math.max(-1,Math.min(1,(touches.g?1:0)-(touches.d?1:0)+(touches.kx||0))),rame_=touches.a?1:Math.max(0,an),freine=touches.r?1:Math.max(0,-an);
  if(e.attente>0){e.attente-=dt;const n=Math.ceil(e.attente);if(!e.libre&&n!==e.bip){e.bip=n;if(n>3)gros('À vos pagaies…');else if(n>0){gros(n);corne(0,k.niveau?.()??.6);(lampesD||[]).forEach((o,j)=>o.material.emissiveIntensity=j<4-n?2.6:0)}else{gros('GO !',1.1);corne(1,k.niveau?.()??.6);for(const o of lampesD||[]){o.material.emissive.set('#25ff5a');o.material.emissiveIntensity=2.6}}}txt.textContent=e.attente>0?'🛶 Sur la ligne de départ':'GO !'}
  else{if(!e.fini)e.t+=dt;const duo=places===2?1.14:1;
    const[el_,vm]=e.fini?[1,1]:souffle().maj(dt,rame_);e.elan=el_>1.1;if(rame_&&!e.fini)e.v+=3.2*duo*rame_*el_*dt;if(freine)e.v-=4*freine*dt;e.v-=e.v*.45*dt;/* au-dessus de ta pointe normale, l’eau te ramène */const pt=6.4*duo*vm;if(e.v>pt)e.v+=(pt-e.v)*Math.min(1,dt*1.6);e.v=Math.max(-1.2,e.v);
    /* la coque tourne avec un peu d’élan */const tour=veutTourner*(1.2+Math.min(1,Math.abs(e.v)/3))/(places===2?1.18:1);e.w=(e.w||0)+(tour-(e.w||0))*Math.min(1,dt*6);e.cap+=e.w*dt;
    const i0=distance(e.x,e.z).i,rp=rapA(i0/N);e.rap+=(rp-e.rap)*Math.min(1,dt*3);const c=e.fini?0:.55+e.rap*2.1;let x=e.x+(Math.sin(e.cap)*e.v+dirs[i0].x*c)*dt,z=e.z+(Math.cos(e.cap)*e.v+dirs[i0].z*c)*dt;
    /* le remous pousse le nez */if(e.rap>.1)e.cap+=Math.sin(temps*2.3+e.x)*e.rap*.16*dt;
    let d=distance(x,z);if(Math.abs(d.l)>LARGE-.5){const p=cote(d.i,Math.sign(d.l)*(LARGE-.5));x=p.x;z=p.z;e.v*=1-2.2*dt;if(e.choc<=0){e.choc=.6}}
    for(const r of rochers){const dx=x-r.x,dz=z-r.z,q=Math.hypot(dx,dz),m=r.r+.42;if(q<m&&q>0){x=r.x+dx/q*m;z=r.z+dz/q*m;if(e.choc<=0&&e.v>1.4){gicler(x,.1,z,14,1);e.secousse=.5;e.choc=.5}e.v*=1-Math.min(1,dt*7)}}
    for(const r of rivaux)if(r.o){const dx=x-r.o.position.x,dz=z-r.o.position.z,q=Math.hypot(dx,dz);if(q<1.5&&q>.01){x+=dx/q*(1.5-q)*.6;z+=dz/q*(1.5-q)*.6;r.pousse=(r.pousse||0)-Math.sign(dz*dirs[r.i|0].x-dx*dirs[r.i|0].z)*(1.5-q)*.5;e.v*=1-dt*.8}}
    e.choc-=dt;e.x=x;e.z=z;d=distance(x,z);
    if(!e.libre)for(const b of bouees)if(!b.vu&&d.i>=b.i){b.vu=true;b.ok=Math.abs(d.l-b.l)<1.9;if(b.ok)e.portes++;else e.manquees++;b.paire.forEach(o=>o.scale.setScalar(b.ok?1.35:.6))}
    if(!e.fini){txt.textContent=e.libre?`🌲 Balade · ${chrono(e.t)}`+(e.rap>.4?' · 🌊 rapides':''):`🛶 ${rang(d.i)}${chrono(e.t)} · portes ${e.portes}/${bouees.length}`+(e.manquees?` · +${e.manquees*3} s`:'');if(d.i>=Math.round(.97*N))k.suite?passer():terminer()}
    else if(d.i>=N-2)e.v=0}
  ramerRivaux(dt,e);
  /* ça flotte : l’avant, l’arrière pis les bords suivent la vague */
  const s=Math.sin(e.cap),co=Math.cos(e.cap),h=(a,b)=>vague(e.x+s*a+co*b,e.z+co*a-s*b,temps,e.rap),av=h(1.3,0),ar=h(-1.3,0),g_=h(0,.4),dr=h(0,-.4);e.secousse=Math.max(0,(e.secousse||0)-dt);
  const T=e.tang=(e.tang||0)+(Math.atan2(ar-av,2.6)-(e.tang||0))*Math.min(1,dt*9),R=e.roul=(e.roul||0)+(Math.atan2(g_-dr,.8)*.6-(e.w||0)*.05+Math.sin(temps*31)*e.secousse*.12-(e.roul||0))*Math.min(1,dt*9);
  moi.position.set(e.x,(av+ar)/2+Math.sin(temps*2.1)*.012,e.z);moi.rotation.set(T,e.cap,R,'YXZ');
  const ph0=moi.userData.phase;animer(moi,dt*(e.elan?1.35:1),(e.attente<=0&&!e.fini?rame_:.0)+freine*.5,veutTourner);
  /* la pale entre dans l’eau : ça gicle */if(rame_>.25&&Math.floor(ph0/Math.PI+.5)!==Math.floor(moi.userData.phase/Math.PI+.5)){const cot=Math.sin(moi.userData.phase)>0?-1:1;gicler(e.x+s*.7+co*cot*.8,.03,e.z+co*.7-s*cot*.8,7,.75)}
  if(e.rap>.3&&Math.random()<dt*26*e.rap)gicler(e.x+s*1.4+co*(Math.random()-.5),.08,e.z+co*1.4-s*(Math.random()-.5),4,.9);volerGouttes(dt);
  for(const o of oiseaux){const u=o.userData,a=temps*u.v+u.p;o.position.set(e.x+Math.cos(a)*u.r,u.h,e.z+30+Math.sin(a)*u.r);o.rotation.y=-a;const w=Math.sin(temps*5+u.p)*.5*(Math.sin(temps*.7+u.p)>0?1:.12);for(const [ai,q] of u.ai)ai.rotation.z=q*w}
  const recul=(largeur<hauteur?6.2:4.7)+(places===2?.9:0),vise=camV.set(e.x-s*recul,2.15+(places===2?.25:0),e.z-co*recul);suivi.lerp(vise,e.t<.1&&e.attente>2.9?1:Math.min(1,dt*3.4));if(suivi.distanceTo(vise)>9)suivi.copy(vise);cam.position.copy(suivi);cam.position.y=2.15+Math.sin(temps*1.3)*.03+e.rap*Math.sin(temps*5)*.04;{const l=distance(cam.position.x,cam.position.z),sol=hautSol(l.l,l.i,cam.position.x,cam.position.z)+.8;if(cam.position.y<sol)cam.position.y=sol}cam.lookAt(e.x+s*3.2,.55,e.z+co*3.2);ciel.position.set(cam.position.x,0,cam.position.z);
  const D=regler_[moment];soleil.position.set(e.x+D[0]*1.4,D[1]*1.4,e.z+D[2]*1.4);soleil.target.position.set(e.x,0,e.z);
  for(const [id,f] of fantomes){if(performance.now()-f.quand>6000){f.o.removeFromParent();fantomes.delete(id);continue}const a=Math.min(1,dt*6);f.o.position.x+=(f.x-f.o.position.x)*a;f.o.position.z+=(f.z-f.o.position.z)*a;f.o.position.y=vague(f.o.position.x,f.o.position.z,temps,0);let dc=f.c-f.o.rotation.y;f.o.rotation.y+=Math.atan2(Math.sin(dc),Math.cos(dc))*a;animer(f.o,dt,.8)}
  if(!e.fini&&performance.now()-dernierEnvoi>330){dernierEnvoi=performance.now();k.envoyer({x:+e.x.toFixed(2),z:+e.z.toFixed(2),c:+e.cap.toFixed(2)})}
  return true}
const regler_={jour:[-14,20,10],soir:[-16,9,9],nuit:[10,16,6]};
/* ---------- les trois autres rameurs : ils passent par les portes, ils ont leur force pis leur souffle à eux ---------- */
const PAS_=LONG/N,MONDE_=[['Ti-Loup','#f2b705','m12',.915],['Ginette','#17a850','f5',.855],['Gros Louis','#2f66c4','m8',.79]];
const go=document.createElement('div');go.id='kgo';go.style.cssText='position:fixed;left:0;right:0;top:26%;z-index:7;text-align:center;pointer-events:none;font:900 clamp(46px,13vw,120px)/1 system-ui,sans-serif;color:#fff;text-shadow:0 4px 26px #000b,0 0 3px #000;opacity:0;transition:opacity .25s';document.body.append(go);let goT=0;function gros(t,L=0){clearTimeout(goT);go.style.opacity=t===''?0:1;if(t!=='')go.textContent=t;go.style.fontSize=String(t).length>6?'clamp(30px,8vw,70px)':'clamp(46px,13vw,120px)';if(L)goT=setTimeout(()=>go.style.opacity=0,L*1000)}
function ranger(){for(const r of rivaux){r.mort=true;r.o?.removeFromParent()}rivaux=[];for(const o of lampesD||[]){o.material.emissive.set('#ff2a1a');o.material.emissiveIntensity=0}}
function aligner(){const L=petit?MONDE_.slice(0,2):MONDE_,n=numero;[1.5,-4.3,4.3].slice(0,L.length).forEach((l,j)=>{const[nom,coul,gens,p]=L[j],r={nom,coul,p,i:4,l,l0:l,v:0,ph:j*2.1,o:null,manq:Math.random()<.35?1:0,en:1};rivaux.push(r);const met=o=>{if(r.mort||!scene){return}if(r.o){o.position.copy(r.o.position);o.rotation.copy(r.o.rotation);r.o.removeFromParent()}r.o=o;scene.add(o);o.add(etiquette(nom,coul))};met(coque(coul));equiper(coul,[gens]).then(met).catch(()=>{})})}
function etiquette(nom,coul){const c=document.createElement('canvas');c.width=256;c.height=56;const x=c.getContext('2d');x.fillStyle='#0f1726d8';x.beginPath();x.roundRect(4,4,248,48,16);x.fill();x.fillStyle=coul;x.beginPath();x.arc(30,28,10,0,7);x.fill();x.font='700 30px system-ui,sans-serif';x.fillStyle='#fff';x.textBaseline='middle';x.fillText(nom,50,30,190);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true}));s.scale.set(1.5,.33,1);s.position.y=1.62;s.name='nomrival';return s}
function ramerRivaux(dt,e){for(const r of rivaux){if(!r.o)continue;const u=r.i/N,j=Math.min(N,Math.floor(r.i)),b=bouees.find(q=>q.i>r.i-1),rp=rapA(u);
   if(e.attente<=0&&!e.arrete){/* l’élan : au départ, pis dans le dernier droit ; le reste du temps, chacun son rythme */const veut=(e.t<4.5||u>.80)&&r.en>0;r.en=veut?Math.max(0,r.en-dt/6):Math.min(1,r.en+dt/15);const pointe=6.4*r.p*(veut?1.26:1)*(1-.05*Math.sin(temps*.23+r.ph)-.05*rp);r.v+=(3.2*r.p*(veut?1.5:1)-.45*r.v)*dt;if(r.v>pointe)r.v+=(pointe-r.v)*Math.min(1,dt*2);const lv=b?b.l+(r.l0*.16):r.l0*.4,av=b?Math.max(4,(b.i-r.i)*PAS_):20;r.dl=(r.dl||0)+(Math.max(-1.3,Math.min(1.3,(lv-r.l)/av*r.v*1.7))+(r.pousse||0)*2-(r.dl||0))*Math.min(1,dt*2.4);r.pousse=(r.pousse||0)*(1-Math.min(1,dt*3));
    /* pas les uns sur les autres */for(const o of rivaux)if(o!==r&&Math.abs(o.i-r.i)*PAS_<3.2&&Math.abs(o.l-r.l)<1.5)r.dl+=Math.sign(r.l-o.l||r.ph-o.ph)*dt*2.2;r.l=Math.max(-LARGE+.9,Math.min(LARGE-.9,r.l+r.dl*dt));for(const k_ of rochers){const p=r.o.position,dx=p.x-k_.x,dz=p.z-k_.z;if(Math.hypot(dx,dz)<k_.r+1.0)r.l+=Math.sign(dz*dirs[j].x-dx*dirs[j].z||1)*dt*2.4}r.i=Math.min(N,r.i+(r.v+.55+rp*2.1)*dt/PAS_)}
   const A=axe[j],D=dirs[j],f=r.i-j,x=A.x+D.x*f*PAS_-D.z*r.l,z=A.z+D.z*f*PAS_+D.x*r.l,o=r.o;let c=Math.atan2(D.x,D.z)-Math.atan2(r.dl||0,Math.max(2,r.v))*.9,dc=c-o.rotation.y;o.rotation.order='YXZ';o.rotation.y+=Math.atan2(Math.sin(dc),Math.cos(dc))*(e.t>0?Math.min(1,dt*4):1);const s=Math.sin(o.rotation.y),q=Math.cos(o.rotation.y),av=vague(x+s*1.3,z+q*1.3,temps,rp),ar=vague(x-s*1.3,z-q*1.3,temps,rp);o.position.set(x,(av+ar)/2+Math.sin(temps*2+r.ph)*.012,z);o.rotation.x=Math.atan2(ar-av,2.6);o.rotation.z=Math.sin(temps*1.4+r.ph)*.03+rp*Math.sin(temps*4+r.ph)*.05;if(o.userData.R)animer(o,dt*(r.en<1&&r.v>5?1.2:1),e.attente<=0?.85:.05,-(r.dl||0)*.4);if(o.userData.R&&e.attente<=0&&Math.random()<dt*5)gicler(x+s*.6+q*(Math.random()<.5?-.8:.8),.03,z+q*.6,5,.6)}}
const rang=i=>{if(!rivaux.length)return'';const n=1+rivaux.filter(r=>r.i>i).length;return(n===1?'1er':n+'e')+'/'+(rivaux.length+1)+' · '};
/* un voisin qui rame en même temps */
function voisin(id,nom,p){if(!etat||![p.x,p.z,p.c].every(Number.isFinite))return;let f=fantomes.get(id);if(!f){const o=coque('#2f66c4');const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 36px system-ui,sans-serif';x.fillStyle='#0f1726e0';x.fillRect(0,0,256,64);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(String(nom).slice(0,12),128,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false}));sp.scale.set(1.6,.4,1);sp.position.y=1.85;o.add(sp);o.position.set(p.x,0,p.z);scene.add(o);f={o};fantomes.set(id,f);
  equiper('#2f66c4',['m8']).then(n=>{if(fantomes.get(id)!==f)return;n.position.copy(f.o.position);n.rotation.copy(f.o.rotation);n.add(sp);f.o.removeFromParent();f.o=n;scene.add(n)}).catch(()=>{})}f.x=p.x;f.z=p.z;f.c=p.c;f.quand=performance.now()}

const bk=document.createElement('button');bk.id='bkayak';bk.textContent='🛶 Kayak sur la rivière';bk.onclick=()=>{k.menu.fermer();accueil()};k.menu.ajouter(bk);
return{maj,accueil,partir,voisin,sortir,axe,placer:(x,z,c)=>{if(etat){etat.x=x;etat.z=z;etat.cap=c;suivi.set(x-Math.sin(c)*4.7,2.15,z-Math.cos(c)*4.7)}},rap:rapA,choisirMoment,places:n=>{places=n},get moi(){return moi},portes:()=>bouees.map(b=>({i:b.i,l:b.l})),actif:()=>!!etat,stat:()=>memoire(),get scene(){return scene},get cam(){return cam},etat:()=>etat&&{...etat,fantomes:fantomes.size,i:distance(etat.x,etat.z).i,l:distance(etat.x,etat.z).l}};
}
