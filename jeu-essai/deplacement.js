/* Se déplacer comme dans un vrai jeu : manette ronde sous le pouce (par rapport à la caméra), départs en douceur,
   pis « touche où tu veux aller » avec un chemin qui contourne les murs. */
import * as THREE from 'three';
import {cadence} from './marche.js?v=2701020818';

export function deplacement(k){
const {persos,mode,marche,libre,scenes,court}=k;
const analog={x:0,y:0}; /* la manette de jeu écrit ici */
const tactile={x:0,y:0,id:null},clavier={x:0,y:0};
/* ---------- la manette ronde ---------- */
const css=document.createElement('style');css.textContent=`#joy{position:fixed;left:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));width:132px;height:132px;border-radius:50%;background:#0b122099;border:2px solid #ffffff44;z-index:3;display:none;touch-action:none;user-select:none;-webkit-user-select:none}
body.marche.stick:not(.touche) #joy{bottom:100px;cursor:grab}body.marche.stick:not(.touche) #pg,body.marche.stick:not(.touche) #pd{display:flex}
/* sur un cellulaire en se promenant : les boutons du haut sur une seule rangée qu’on glisse */
@media (max-width:600px){body.marche #haut{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;right:0;padding-right:8px}body.marche #haut::-webkit-scrollbar{display:none}body.marche #haut>button{flex:none}
body.marche #haut #bplus{order:-2}body.marche #haut #bradio{order:-1}body.marche #compte{position:fixed;left:8px;top:54px;margin:0;max-width:calc(100vw - 16px)}}
#joy i{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:#ffffffd9;box-shadow:0 3px 10px #0008;pointer-events:none}
body.marche.stick #joy{display:block}body.marche.stick #pg,body.marche.stick #pd{display:none}`;document.head.append(css);
const joy=document.createElement('div');joy.id='joy';joy.setAttribute('aria-label','Manette : pousse où tu veux aller');const pouce=document.createElement('i');joy.append(pouce);document.body.append(joy);
const bouge=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/48,y=(e.clientY-r.top-r.height/2)/48;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}tactile.x=x;tactile.y=y;pouce.style.transform=`translate(${x*38}px,${y*38}px)`};
const lache=e=>{if(e.pointerId!==tactile.id)return;tactile.id=null;tactile.x=tactile.y=0;pouce.style.transform=''};
joy.addEventListener('pointerdown',e=>{e.preventDefault();tactile.id=e.pointerId;joy.setPointerCapture(e.pointerId);bouge(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===tactile.id)bouge(e)});
for(const t of['pointerup','pointercancel','lostpointercapture'])joy.addEventListener(t,lache);
joy.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{tactile.id=null;tactile.x=tactile.y=analog.x=analog.y=0;pouce.style.transform=''});

/* la bulle : au doigt ou à la souris. À l’ordi, les petits boutons pis le clavier restent aussi ; au cellulaire, la bulle suffit */
if(matchMedia('(pointer: coarse)').matches)document.body.classList.add('touche');
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touche')},{capture:true,passive:true});
/* ---------- la marque au sol où tu vas ---------- */
const marque=new THREE.Mesh(new THREE.RingGeometry(.2,.3,28),new THREE.MeshBasicMaterial({color:'#ffb43b',transparent:true,opacity:.95,depthWrite:false}));marque.rotation.x=-Math.PI/2;marque.renderOrder=3;

/* ---------- le chemin (A*) ---------- */
const PAS=.3;
function ligne(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.15);for(let i=1;i<=n;i++)if(!libre(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
function chercher(de,vers){const [sx,sz]=de,MAX=30;let [tx,tz]=vers;
  const d=Math.hypot(tx-sx,tz-sz);if(d>MAX){tx=sx+(tx-sx)*MAX/d;tz=sz+(tz-sz)*MAX/d}
  const xy=(i,j)=>[sx+i*PAS,sz+j*PAS],cle=(i,j)=>(i+200)*401+j+200,memo=new Map(),ok=(i,j)=>{const c=cle(i,j);let v=memo.get(c);if(v===undefined){v=libre(...xy(i,j));memo.set(c,v)}return v};
  let gi=Math.round((tx-sx)/PAS),gj=Math.round((tz-sz)/PAS);
  if(!ok(gi,gj)){let m=null;for(let r=1;r<=12&&!m;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&ok(gi+a,gj+b)){const q=a*a+b*b+((gi+a)**2+(gj+b)**2)*1e-4;if(!m||q<m[0])m=[q,gi+a,gj+b]}if(!m)return null;gi=m[1];gj=m[2]}
  const h=(i,j)=>{const a=Math.abs(i-gi),b=Math.abs(j-gj);return Math.max(a,b)+.414*Math.min(a,b)};
  const tas=[[h(0,0),0,0,0]],G=new Map([[cle(0,0),0]]),P=new Map(),fait=new Set();
  const pousser=e=>{tas.push(e);let i=tas.length-1;while(i){const p=(i-1)>>1;if(tas[p][0]<=e[0])break;tas[i]=tas[p];i=p}tas[i]=e};
  const tirer=()=>{const r=tas[0],e=tas.pop();if(tas.length){let i=0;for(;;){let c=2*i+1;if(c>=tas.length)break;if(c+1<tas.length&&tas[c+1][0]<tas[c][0])c++;if(tas[c][0]>=e[0])break;tas[i]=tas[c];i=c}tas[i]=e}return r};
  let meilleur=[h(0,0),0,0],tours=0,fin=null;
  while(tas.length&&tours++<14000){const [,g,i,j]=tirer(),c=cle(i,j);if(fait.has(c))continue;fait.add(c);
    const hh=h(i,j);if(hh<meilleur[0])meilleur=[hh,i,j];if(i===gi&&j===gj){fin=[i,j];break}
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const x=i+a,y=j+b;if(Math.abs(x)>110||Math.abs(y)>110||!ok(x,y)||(a&&b&&!(ok(i+a,j)&&ok(i,j+b))))continue;
      const n=g+(a&&b?1.414:1),cn=cle(x,y);if(n<(G.get(cn)??1e9)){G.set(cn,n);P.set(cn,[i,j]);pousser([n+h(x,y),n,x,y])}}}
  if(!fin)fin=[meilleur[1],meilleur[2]];
  const brut=[];let c=fin;while(c){brut.push(xy(...c));c=P.get(cle(...c))}brut.reverse();
  /* on redresse : droit devant tant qu’on voit */
  const out=[];let i=0;while(i<brut.length-1){let j=brut.length-1;while(j>i+1&&!ligne(brut[i],brut[j]))j--;out.push(brut[j]);i=j}
  return out}

/* ---------- avancer ---------- */
let vit=0,trajet=null,dernierMode=null,phase=0,coince=0,avant=null;
const ecart=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function stopper(){trajet=null;marque.parent?.remove(marque)}
/* va à (x,z), puis fait « puis » en arrivant */
function aller(x,z,puis){const m=mode(),p=persos[m].g.position,c=chercher([p.x,p.z],[x,z]);if(!c)return false;
  if(!c.length){stopper();puis?.();return true}
  const b=c[c.length-1];trajet={pts:c,puis,m,loin:Math.hypot(b[0]-x,b[1]-z)};coince=0;
  marque.position.set(b[0],(k.sol?.(b[0],b[1])||0)+.04,b[1]);scenes[m].add(marque);return true}
/* la bulle va toujours du bord où tu la pousses À L’ÉCRAN, peu importe la vue : de face, la caméra te regarde, donc le haut de l’écran, c’est derrière ton bonhomme ; de côté, c’est un quart de tour */
const pousse=()=>{const s=Math.hypot(tactile.x,tactile.y)>.14?tactile:Math.hypot(analog.x,analog.y)>.2?analog:clavier.x||clavier.y?clavier:null,o=s&&k.biaisVue?.()||0;if(!o)return s;const c=Math.cos(o),q=Math.sin(o);return{x:s.x*c+s.y*q,y:s.y*c-s.x*q}};
/* appelé à chaque image quand on marche à pied ; essai(x,z) déplace si c’est permis */
function avancer(dt,essai,regard){
  const m=mode(),P=persos[m],p=P.g.position,s=pousse();
  if(P.yaw==null||m!==dernierMode||!avant||Math.hypot(p.x-avant[0],p.z-avant[1])>1.2){P.yaw=P.yawVoulu??P.cap;vit=0;dernierMode=m} /* porte ou téléportation */
  delete P.yawVoulu;
  if(regard.tour&&(s||trajet)){P.yaw+=regard.tour;regard.tour=0}
  let but=0,cap=P.cap,manuel=false;
  if(s){stopper();manuel=true;const l=Math.min(1,Math.hypot(s.x,s.y)),f=P.yaw+regard.tour,
      dx=Math.sin(f)*-s.y-Math.cos(f)*s.x,dz=Math.cos(f)*-s.y+Math.sin(f)*s.x;
    cap=Math.atan2(dx,dz);but=(court()||l>.97)?4.6:.7+1.7*Math.min(1,(l-.14)/.7)}
  else if(trajet){if(trajet.m!==m)stopper();else{const [tx,tz]=trajet.pts[0],dx=tx-p.x,dz=tz-p.z,l=Math.hypot(dx,dz),dernier=trajet.pts.length===1;
      if(l<(dernier?.12:.25)){trajet.pts.shift();if(!trajet.pts.length){const f=trajet.puis;stopper();f?.()}}
      else{cap=Math.atan2(dx,dz);let reste=l;for(let i=1;i<trajet.pts.length;i++)reste+=Math.hypot(trajet.pts[i][0]-trajet.pts[i-1][0],trajet.pts[i][1]-trajet.pts[i-1][1]);
        but=Math.min(court()||reste>9?4.6:2.3,.6+reste*2.2)}}}
  const tourne=ecart(cap,P.cap);if(but)P.cap+=tourne*Math.min(1,dt*(manuel?11:9));
  /* un virage sec : on ralentit pour pivoter, comme une vraie personne */
  const visee=but*(Math.abs(tourne)>2?.25:1);vit+=(visee-vit)*Math.min(1,dt*(visee>vit?7:11));if(!but&&vit<.12)vit=0;
  let va=false;
  if(vit){const v=vit*dt,dx=Math.sin(P.cap)*v,dz=Math.cos(P.cap)*v,x=p.x,z=p.z;va=essai(x+dx,z+dz)||essai(x+dx,z)||essai(x,z+dz);
    coince=Math.hypot(p.x-x,p.z-z)<v*.25?coince+dt:0;if(coince>.6&&trajet){const f=trajet.loin<1.2?trajet.puis:null;stopper();vit=0;f?.()}}
  /* la caméra suit mollo quand tu avances ; elle ne fait pas demi-tour quand tu reviens vers elle */
  if(va){const e=ecart(P.cap,P.yaw);P.yaw+=e*Math.min(1,dt*(trajet?1.8:1.3)*Math.max(0,Math.cos(e)+.25))}
  avant=[p.x,p.z];
  if(va){phase+=dt*cadence(Math.max(.4,vit))}
  return va}
return{chercher,avancer,aller,stopper,analog,tactile,pousse,clavier(x,y){const l=Math.hypot(x,y)||1;clavier.x=x/l;clavier.y=y/l},enChemin:()=>!!trajet,allure:()=>vit,phase:()=>phase,arret(){vit=0;stopper()},
  maj(){marque.material.opacity=.55+.4*Math.abs(Math.sin(performance.now()/220));if(trajet&&trajet.m!==mode())stopper()}};
}
