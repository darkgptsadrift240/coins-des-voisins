/* La petite carte en haut à droite (boussole) pis la grande carte : les vraies rues (© les contributeurs d’OpenStreetMap). */
import {carteDonnees} from './donnees.js?v=2701020930';
import {secretVu,basculerSecret,secretOn,SIGNE,COULS} from './satellite.js?v=2701020930';
import {estChef} from './bourse.js?v=2701020930';
const XRUE=-13.9, ZBOUT=200, ZMAISON=-15.6;

export function carte(k){
 const {$,position,cap,regard,mode}=k;
 let D=null,E=null,L=0,cum=[],grande=false,zoom=.22,centre=null,derniere='';

 const css=document.createElement('style');
 css.textContent=`#mini{position:fixed;right:8px;z-index:2;width:118px;padding:0;background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:3px}
#mini canvas{width:118px;height:118px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.45);background:#eef1ee}
#mini span{font-size:11px;background:rgba(15,23,38,.85);color:#fff;padding:2px 7px;border-radius:8px;white-space:nowrap;/* un long nom de rue : y reste en dedans de l’écran */transform:translateX(min(0px,calc(63px - 50%)))}
/* à combien est mon char : collé sur le bas de la petite carte ronde */#mini b{position:absolute;top:104px;left:50%;transform:translateX(-50%);font:800 11.5px/1 system-ui,sans-serif;background:#ffd23b;color:#1c1606;padding:4px 7px;border-radius:9px;white-space:nowrap;box-shadow:0 1px 5px #0007}#mini b[hidden]{display:none}#mini:has(b:not([hidden])) span{margin-top:7px}
#plan{position:fixed;left:8px;right:8px;top:8px;bottom:8px;max-width:1240px;margin:0 auto;z-index:8;background:#eef1ee;border-radius:16px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,.5);touch-action:none}
#plan[hidden],#mini[hidden]{display:none}@media(max-height:660px){#mini{right:60px}}
#plan canvas{width:100%;height:100%;display:block}
#plan .barre{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;justify-content:flex-end}
#plan .barre button{min-width:42px;height:40px;white-space:nowrap;padding-top:0;padding-bottom:0}@media (max-width:520px){#plan .barre{gap:5px}#plan .barre button{min-width:40px;padding-left:9px;padding-right:9px;font-size:13px}#plan .barre button[data-p]{font-size:0;min-width:42px;padding-left:0;padding-right:0}#plan .barre button[data-p]::before{content:attr(data-p);font-size:18px}#plan.choix .places>div{display:none!important}#plan .places{max-height:118px;overflow-y:auto;touch-action:pan-y}}
#plan .places{position:absolute;left:8px;right:8px;top:56px;display:flex;gap:6px;flex-wrap:wrap}#plan .places button{font-size:13px;padding:8px 10px;background:#0f1726e6}#plan .amis{position:absolute;left:8px;right:8px;bottom:66px;display:flex;gap:6px;flex-wrap:wrap;pointer-events:none;max-height:42dvh;overflow-y:auto;touch-action:pan-y}#plan .amis button:disabled{opacity:.65}#plan .amis>*{pointer-events:auto}#plan .amis .am{display:flex;align-items:center;gap:8px;background:#0f1726f2;color:#fff;border-radius:12px;padding:5px 6px 5px 11px;font:700 14.5px/1.2 system-ui,sans-serif;max-width:100%;box-sizing:border-box}#plan .amis .am i{width:11px;height:11px;border-radius:50%;flex:none;border:2px solid #fff}#plan .amis .am small{display:block;font-weight:500;font-size:12.5px;opacity:.9}#plan .amis .am span{min-width:0;cursor:pointer}#plan .amis button{min-height:38px;padding:0 11px;font-size:13.5px;background:#1f7a46;border-color:#7ef0a6;font-weight:800;white-space:nowrap}#plan .note{position:absolute;left:8px;bottom:8px;right:8px;font-size:11px;color:#223;background:rgba(255,255,255,.85);padding:5px 8px;border-radius:8px}`;
 document.head.append(css);
 const mini=document.createElement('button');mini.id='mini';mini.hidden=true;mini.setAttribute('aria-label','Ouvrir la carte');mini.innerHTML='<canvas width="236" height="236"></canvas><b hidden></b><span></span>';
 const plan=document.createElement('div');plan.id='plan';plan.hidden=true;
 plan.innerHTML='<canvas></canvas><div class="barre"><button id="pciel" data-p="🛰️">🛰️ Satellite</button><button id="psecret" data-p="👁️" hidden>👁️ Vrais noms</button><button id="ptout" aria-label="Voir toute la carte">🌍</button><button id="pmoi" data-p="📍">📍 Moi</button><button id="pplus" aria-label="Zoomer">+</button><button id="pmoins" aria-label="Dézoomer">−</button><button id="pfermer" data-p="✕">Fermer</button></div><div class="places"></div><div class="amis"></div><div class="note">Ta rue pis le village se visitent. Rues, sentiers © les contributeurs d’OpenStreetMap · bâtisses Microsoft (ODbL) · relief, arbres : gouvernement du Québec (CC BY). Commerces inventés.</div>';
 document.body.append(mini,plan);
 const cm=mini.querySelector('canvas'),cg=plan.querySelector('canvas'),nom=mini.querySelector('span'),pil=mini.querySelector('b');const chars_=()=>k.chars?.()||[],km_=d=>d>=950?(d/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(d/10)*10)+' m';

 carteDonnees().then(d=>{D=d;cadrer();preparer();derniere=''}).catch(e=>console.warn('carte',e));

 /* la p’tite rue du coin, mise bout à bout en partant de l’avenue */
 function preparer(){
  const bouts=D.rues.filter(r=>r.n==='Rue du Détour').map(r=>r.p.slice());if(!bouts.length)return;
  const pres=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<2;
  let c=bouts.shift(),bouge=true;
  while(bouge&&bouts.length){bouge=false;for(let i=0;i<bouts.length;i++){const b=bouts[i],fin=c[c.length-1];
    if(pres(b[0],fin))c=c.concat(b.slice(1));else if(pres(b[b.length-1],fin))c=c.concat(b.slice(0,-1).reverse());else if(pres(b[b.length-1],c[0]))c=b.slice(0,-1).concat(c);else if(pres(b[0],c[0]))c=b.slice(1).reverse().concat(c);else continue;
    bouts.splice(i,1);bouge=true;break}}
  if(Math.hypot(...c[0])<Math.hypot(...c[c.length-1]))c.reverse();
  E=c;cum=[0];for(let i=1;i<E.length;i++)cum.push(cum[i-1]+Math.hypot(E[i][0]-E[i-1][0],E[i][1]-E[i-1][1]));L=cum[cum.length-1]}

 /* point à la distance s en partant de l’avenue ; t pointe vers l’avenue */
 function surRue(s){const d=Math.max(0,Math.min(L,s));let i=0;while(i<E.length-2&&cum[i+1]<d)i++;const a=E[i],b=E[i+1],l=cum[i+1]-cum[i]||1,f=(d-cum[i])/l;
  return{x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,tx:(a[0]-b[0])/l,tz:(a[1]-b[1])/l}}
 /* (position et cap dans le jeu) → (point et angle sur la vraie carte) */
 function reel(p,c){
  let lx,z,cc;
  if(p.x>3000)return{x:p.x-7000,z:p.z,dx:Math.sin(c),dz:Math.cos(c)};  /* la route : la carte telle quelle */
  if(p.x<-400){lx=p.x+600;z=p.z;cc=c}                 /* sur ma rue */
  else{lx=XRUE+10.8-p.z;z=ZMAISON+p.x;cc=c-Math.PI/2} /* dans la cour : son +z donne sur la rue */
  const q=surRue(ZBOUT-z),ec=Math.max(-45,Math.min(45,lx-XRUE)),gx=q.tz,gz=-q.tx;
  const dx=q.tx*Math.cos(cc)+gx*Math.sin(cc),dz=q.tz*Math.cos(cc)+gz*Math.sin(cc);
  return{x:q.x+gx*ec,z:q.z+gz*ec,dx,dz}}

 /* tout ce qui se dessine, avec sa boîte : on montre juste ce qui est dans l’image */
 let O=null;const COUL={place:'#d9c3d6',epicerie:'#d9c3d6',station:'#d9c3d6',salon:'#d9c3d6',quincaillerie:'#d9c3d6',resto:'#d9c3d6',casse:'#d9c3d6',moto:'#d9c3d6',garage:'#d9c3d6',ecole:'#e6cfa8',eglise:'#e6cfa8',mairie:'#e6cfa8',caserne:'#e9b3a8',poste:'#e6cfa8',caisse:'#e6cfa8'},SOL={parc:'#cfe6bf',loisirs:'#cfe6bf',jeux:'#cfe6bf',soccer:'#bfe0ae',baseball:'#bfe0ae',champ:'#e6e6c4',cimetiere:'#d3dfc8',carriere:'#dcd6cd',stationnement:'#e2e2e4',golf_fairway:'#d2ebbf',golf_green:'#a9dc92',golf_tee:'#bfe3ab',golf_bunker:'#f0e6c0',sable:'#f0e6c0',camping:'#d9e8c6',tennis:'#b7d3c2',pickleball:'#b7d3c2',basketball:'#c9c9cd',skateboard:'#c9c9cd',piscine:'#9cc7ee',golf_water_hazard:'#9cc7ee',golf_lateral_water_hazard:'#9cc7ee'};
 function cadrer(){O=[];const bb=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,z]of p){if(x<a)a=x;if(x>b)b=x;if(z<c)c=z;if(z>d)d=z}return[a,b,c,d]},P=(p,f)=>{const q=new Path2D();p.forEach(([x,z],i)=>i?q.lineTo(x,z):q.moveTo(x,z));if(f)q.closePath();return q},met=(t,p,f,o)=>O.push({t,b:bb(p),p:P(p,f),...o});
  for(const q of D.places)if(q.p.length>2&&SOL[q.s])met('sol',q.p,1,{c:SOL[q.s]});for(const e of D.eau)met('eau',e,1);for(const r of D.ruisseaux)met('ruis',r.p);for(const r of D.sentiers)if(r.p.length>1)met('sent',r.p,0,{g:r.g});/* le pont suspendu de la trail, pis les deux gués */met('sent',[[500,5471],[508,5466],[516,5456.2],[538,5436],[560.5,5415.6],[579.5,5398.8],[593.6,5383]],0,{g:'track'});met('pont',[[517.5,5466.2],[578.2,5411.1]]);
  for(const q of D.maisons){const x=q[0]/10,z=q[1]/10,w=q[2]/20,d=q[3]/20,a=q[4]*Math.PI/180,c=Math.cos(a),s=Math.sin(a);met('bat',[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*c+v*d*s,z-u*w*s+v*d*c]),1,{c:'#cfc6bb'})}
  for(const l of D.lieux)if(l.p)met('bat',l.p,1,{c:COUL[l.s]||'#bfb4a8'});for(const r of D.rues)met('rue',r.p,0,{g:r.g});O.sort((a,b)=>RANG[a.t]-RANG[b.t])}
 const RANG={sol:0,eau:1,ruis:2,sent:3,bat:4,rue:5};
 function fond(g,ech,v){const larg=r=>r==='secondary'||r==='tertiary'?11:r==='service'?3.5:7,L=v?O.filter(o=>o.b[1]>v[0]&&o.b[0]<v[1]&&o.b[3]>v[2]&&o.b[2]<v[3]):O;g.lineJoin=g.lineCap='round';
  for(const o of L){if(o.t==='sol'){g.fillStyle=o.c;g.fill(o.p)}else if(o.t==='eau'){g.fillStyle='#9cc7ee';g.fill(o.p)}else if(o.t==='ruis'){g.strokeStyle='#9cc7ee';g.lineWidth=Math.max(3,1/ech);g.stroke(o.p)}else if(o.t==='pont'){g.setLineDash([]);g.strokeStyle='#6b7480';g.lineWidth=Math.max(7,3/ech);g.stroke(o.p);g.strokeStyle='#d9c7a2';g.lineWidth=Math.max(4,1.6/ech);g.stroke(o.p)}else if(o.t==='sent'){if(ech<.12)continue;g.setLineDash(o.g==='track'?[10,5]:[5,5]);g.strokeStyle=o.g==='ski'?'#5b8fc7':'#9a7a52';g.lineWidth=Math.max(o.g==='track'?2.6:1.8,1.1/ech);g.stroke(o.p);g.setLineDash([])}else if(o.t==='bat'){if(ech<.2&&o.b[1]-o.b[0]<26)continue;g.fillStyle=o.c;g.fill(o.p)}}
  const R=L.filter(o=>o.t==='rue');for(const r of R){g.strokeStyle='#b4bac2';g.lineWidth=Math.max(larg(r.g)+2.5,(r.g==='service'?1.6:3)/ech);g.stroke(r.p)}for(const r of R){g.strokeStyle=r.g==='secondary'||r.g==='tertiary'?'#ffd66b':'#fff';g.lineWidth=Math.max(larg(r.g),(r.g==='service'?.9:1.8)/ech);g.stroke(r.p)}
  if(E){g.beginPath();E.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.strokeStyle='#ff8a5c';g.lineWidth=Math.max(7,2.6/ech);g.stroke()}}
 /* la p’tite carte : des carreaux déjà dessinés, on fait juste les tourner */
 const TM=360,TP=460,tuiles=new Map();function tuile(i,j){const k_=i+','+j;let t=tuiles.get(k_);if(t){tuiles.delete(k_);tuiles.set(k_,t);return t}t=document.createElement('canvas');t.width=t.height=TP;const g=t.getContext('2d'),e=TP/TM;g.fillStyle='#eef1ee';g.fillRect(0,0,TP,TP);g.scale(e,e);g.translate(-i*TM,-j*TM);fond(g,e,[i*TM-12,(i+1)*TM+12,j*TM-12,(j+1)*TM+12]);tuiles.set(k_,t);if(tuiles.size>12)tuiles.delete(tuiles.keys().next().value);return t}
 function fondMini(g,x,z,r){for(let i=Math.floor((x-r)/TM);i<=Math.floor((x+r)/TM);i++)for(let j=Math.floor((z-r)/TM);j<=Math.floor((z+r)/TM);j++)g.drawImage(tuile(i,j),i*TM,j*TM,TM+.4,TM+.4)}

 /* le chemin du GPS, pis l’épingle */function chemin(g,ech){const p=k.guide?.route();if(!p)return;g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));g.lineJoin=g.lineCap='round';g.strokeStyle='#0d47a1';g.lineWidth=Math.max(9,7/ech);g.stroke();g.strokeStyle='#4aa3ff';g.lineWidth=Math.max(6,4.4/ech);g.stroke()}
 function pin(g,x,y,t,co='#e02f2f'){g.beginPath();g.arc(x,y-t*1.5,t*.8,Math.PI*.8,Math.PI*2.2);g.lineTo(x,y);g.closePath();g.fillStyle=co;g.strokeStyle='#fff';g.lineWidth=t*.22;g.fill();g.stroke();g.beginPath();g.arc(x,y-t*1.5,t*.3,0,7);g.fillStyle='#fff';g.fill()}
 function fleche(g,x,y,a,t){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-t);g.lineTo(t*.7,t*.8);g.lineTo(0,t*.4);g.lineTo(-t*.7,t*.8);g.closePath();g.fillStyle='#1e6fe0';g.strokeStyle='#fff';g.lineWidth=t*.28;g.stroke();g.fill();g.restore()}

 function dessinerMini(m,vers){
  const g=cm.getContext('2d'),W=cm.width,ech=k.vite?.()>14?.82:k.vite?.()>7?1.02:1.25,tourne=-Math.PI/2-Math.atan2(vers.dz,vers.dx);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#eef1ee';g.fillRect(0,0,W,W);
  g.translate(W/2,W/2);g.rotate(tourne);g.scale(ech,ech);g.translate(-m.x,-m.z);fondMini(g,m.x,m.z,W/2/ech+8);chemin(g,ech);const e_=k.guide?.epingle(),M_=e_&&g.getTransform().transformPoint(new DOMPoint(e_.x,e_.z));
  g.setTransform(1,0,0,1,0,0);
  fleche(g,W/2,W/2,Math.atan2(m.dz,m.dx)+Math.PI/2+tourne,17);
  /* ce qui est à voir proche d’ici : l’icône reste au bord quand c’est plus loin */for(const[t,x,z,p]of k.marques?.()||[]){const X=x-m.x,Z=z-m.z,D=Math.hypot(X,Z);if(D>p)continue;const c=Math.cos(tourne),s=Math.sin(tourne),a=(X*c-Z*s)*ech,b=(X*s+Z*c)*ech,d=Math.hypot(a,b),R=W/2-26,f=d>R?R/d:1;g.beginPath();g.arc(W/2+a*f,W/2+b*f,16,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=3;g.strokeStyle='#d97706';g.stroke();g.font='21px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#222';g.fillText(t,W/2+a*f,W/2+b*f+1)}
  /* mon char : jamais perdu. Y reste au bord, du bon côté, quand y est loin ; les autres que j’ai laissés, juste quand y sont proches */for(const a of chars_().slice().reverse()){if(!a.der&&a.d>340||a.d<8)continue;const X=a.x-m.x,Z=a.z-m.z,c=Math.cos(tourne),s=Math.sin(tourne),u=(X*c-Z*s)*ech,w=(X*s+Z*c)*ech,d=Math.hypot(u,w)||1,R=W/2-27,f=d>R?R/d:1,x=W/2+u*f,y=W/2+w*f;if(f<1){const n=Math.atan2(w,u);g.beginPath();g.moveTo(x+Math.cos(n)*27,y+Math.sin(n)*27);g.lineTo(x+Math.cos(n+1.0)*17,y+Math.sin(n+1.0)*17);g.lineTo(x+Math.cos(n-1.0)*17,y+Math.sin(n-1.0)*17);g.closePath();g.fillStyle='#1c1606';g.fill()}g.beginPath();g.arc(x,y,a.der?18:14,0,7);g.fillStyle=a.der?'#ffd23b':'#e6eaf1';g.fill();g.lineWidth=3;g.strokeStyle='#1c1606';g.stroke();g.font=(a.der?22:17)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#222';g.fillText(a.e,x,y+1)}
  /* les amis en ligne : une pastille avec leur lettre ; au bord quand y sont plus loin */for(const a of amis_()){const X=a.x-m.x,Z=a.z-m.z,c=Math.cos(tourne),s=Math.sin(tourne),u=(X*c-Z*s)*ech,w=(X*s+Z*c)*ech,d=Math.hypot(u,w),R=W/2-20,f=d>R?R/d:1;if(f===1&&d<14)continue;g.beginPath();g.arc(W/2+u*f,W/2+w*f,f<1?14:16,0,7);g.fillStyle=a.co;g.fill();g.lineWidth=3.5;g.strokeStyle='#fff';g.stroke();g.font='bold 18px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(a.nom[0].toUpperCase(),W/2+u*f,W/2+w*f+1)}
  /* les points de ma gang : chacun sa couleur, sa première lettre dedans ; au bord quand c’est plus loin */const PT=pts_();for(const a of PT){const X=a.x-m.x,Z=a.z-m.z,c=Math.cos(tourne),s=Math.sin(tourne),u=(X*c-Z*s)*ech,w=(X*s+Z*c)*ech,d=Math.hypot(u,w),R=W/2-22,f=d>R?R/d:1,x=W/2+u*f,y=W/2+w*f+10;pin(g,x,y,15,a.co);g.font='bold 15px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(a.moi?'★':a.nom[0].toUpperCase(),x,y-22)}
  if(M_&&!PT.some(a=>Math.hypot(a.x-e_.x,a.z-e_.z)<1)){const d=Math.hypot(M_.x-W/2,M_.y-W/2),R_=W/2-20,f=d>R_?R_/d:1;pin(g,W/2+(M_.x-W/2)*f,W/2+(M_.y-W/2)*f+8,12)}
  /* le N de la boussole */
  const an=-Math.PI/2+tourne,r=W/2-19,nx=W/2+Math.cos(an)*r,ny=W/2+Math.sin(an)*r;
  g.beginPath();g.arc(nx,ny,15,0,7);g.fillStyle='#d8362a';g.fill();g.fillStyle='#fff';g.font='bold 19px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('N',nx,ny+1)}

 function dessinerPlan(m){
  const w=cg.clientWidth,h=cg.clientHeight,r=Math.min(2,devicePixelRatio||1);if(cg.width!==Math.round(w*r)){cg.width=Math.round(w*r);cg.height=Math.round(h*r)}
  const g=cg.getContext('2d'),c=centre||m;
  g.setTransform(r,0,0,r,0,0);g.fillStyle='#eef1ee';g.fillRect(0,0,w,h);
  g.translate(w/2,h/2);g.scale(zoom,zoom);g.translate(-c.x,-c.z);fond(g,zoom,[c.x-w/2/zoom,c.x+w/2/zoom,c.z-h/2/zoom,c.z+h/2/zoom]);chemin(g,zoom);
  g.setTransform(r,0,0,r,0,0);
  const P=(x,z)=>[w/2+(x-c.x)*zoom,h/2+(z-c.z)*zoom];
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const ecrire=(t,x,y,px,coul)=>{g.font=`${px}px system-ui`;g.lineWidth=3;g.strokeStyle='#fff';g.strokeText(t,x,y);g.fillStyle=coul;g.fillText(t,x,y)};
  if(zoom>.3){const vus=[];const parLong=D.parLong||(D.parLong=[...D.rues].filter(r=>r.n).sort((a,b)=>b.p.length-a.p.length));
   for(const rue of parLong){if(vus.some(v=>v===rue.n))continue;vus.push(rue.n);const i=Math.max(1,rue.p.length>>1),a=rue.p[i-1],b=rue.p[i];let an=Math.atan2(b[1]-a[1],b[0]-a[0]);if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;const [x,y]=P((a[0]+b[0])/2,(a[1]+b[1])/2);if(x<0||y<0||x>w||y>h)continue;g.save();g.translate(x,y);g.rotate(an);ecrire(rue.n,0,0,11,'#38404c');g.restore()}
   if(zoom>.5){const vu=new Set();for(const r of D.sentiers){if(!r.n||vu.has(r.n))continue;const m_=r.p[r.p.length>>1],[x,y]=P(m_[0],m_[1]);if(x<0||y<0||x>w||y>h)continue;vu.add(r.n);ecrire(r.n,x,y,10,'#7a5a34')}}}
  const S_=secretVu();if(S_){/* la couche de l’administrateur : chemins privés pis vrais noms */const tr=(p,co,l,d)=>{g.beginPath();p.forEach((a,i)=>{const[x,y]=P(a[0],a[1]);i?g.lineTo(x,y):g.moveTo(x,y)});g.setLineDash(d);g.strokeStyle=co;g.lineWidth=l;g.stroke();g.setLineDash([])};for(const t of S_.prives)tr(t.p,COULS[t.a]==='#ffb23e'?'#d98200':'#d8261a',zoom>.2?2.6:1.5,zoom>.12?[7,4]:[]);const B=[];const nom_=(t,X,Z,co)=>{const[x,y]=P(X,Z);if(x<0||y<0||x>w||y>h)return;g.font='600 12px system-ui';const l=g.measureText(t).width/2+4;if(B.some(b=>Math.abs(b[0]-x)<b[2]+l&&Math.abs(b[1]-y)<14))return;B.push([x,y,l]);ecrire(t,x,y,12,co)};for(const[n,X,Z,t]of S_.noms)nom_(SIGNE[t]+' '+n,X,Z,t==='l'||t==='r'?'#1f6ea8':t==='s'?'#7a4a16':'#222');if(zoom>.16)for(const t of[...S_.prives,...D.sentiers]){if(!t.n)continue;const c_=t.p[t.p.length>>1];nom_(t.n+(t.a==='private'||t.a==='no'?' · privé':''),c_[0],c_[1],t.a?'#b01a10':'#7a5a34')}}
  /* le nom des lacs */if(zoom>.10&&!S_)for(const q of D.noms||[]){const[x,y]=P(q.x,q.z);if(x>0&&y>0&&x<w&&y<h)ecrire(q.n,x,y,zoom>.3?13:11,'#1f6ea8')}
  {const B=[];TOUCHE=[];for(const [t,x,z,pl] of reperes()){const [px,py]=P(x,z);if(px<-60||py<-20||px>w+60||py>h+20)continue;g.font='600 12.5px system-ui';let l=g.measureText(t).width/2+4,q=t;/* si ça se pile dessus, on garde juste l’icône */const pile=()=>B.some(b=>Math.abs(b[0]-px)<b[2]+l&&Math.abs(b[1]-py)<15);if(pile()){q=t.split(' ')[0];l=9}B.push([px,py,l]);if(pl)TOUCHE.push([px,py,l,pl]);ecrire(q,px,py,q===t?12.5:15,'#7a2f66')}}
  for(const a of amis_()){const[x,y]=P(a.x,a.z);if(x<-20||y<-20||x>w+20||y>h+20)continue;if(!a.maison){g.save();g.translate(x,y);g.rotate(Math.atan2(a.dz,a.dx)+Math.PI/2);g.beginPath();g.moveTo(0,-19);g.lineTo(7,-9);g.lineTo(-7,-9);g.closePath();g.fillStyle=a.co;g.fill();g.restore()}g.beginPath();g.arc(x,y,11,0,7);g.fillStyle=a.co;g.fill();g.lineWidth=3;g.strokeStyle='#fff';g.stroke();g.font='bold 13px system-ui';g.fillStyle='#fff';g.fillText(a.maison?'🏠':a.nom[0].toUpperCase(),x,y+1);ecrire(a.nom,x,y+22,15,a.co)}
  /* mes véhicules, où je les ai laissés */for(const a of chars_().slice().reverse()){const[x,y]=P(a.x,a.z);if(x<-30||y<-30||x>w+30||y>h+30)continue;const R=a.der?16:12;g.beginPath();g.arc(x,y,R,0,7);g.fillStyle=a.der?'#ffd23b':'#e6eaf1';g.fill();g.lineWidth=3;g.strokeStyle='#1c1606';g.stroke();g.font=(a.der?18:14)+'px system-ui';g.fillStyle='#222';g.fillText(a.e,x,y+1);if(a.der||zoom>.2)ecrire(a.der?'Ton char : '+a.n:a.n,x,y+R+11,a.der?15:12,a.der?'#8a5a00':'#38404c')}
  {const e=k.guide?.epingle(),L=pts_();for(const a of L){const[x,y]=P(a.x,a.z);if(x<-30||y<-30||x>w+30||y>h+50)continue;pin(g,x,y,14,a.co);g.font='bold 13px system-ui';g.fillStyle='#fff';g.fillText(a.moi?'★':a.nom[0].toUpperCase(),x,y-20);ecrire((a.moi?'Ton point':a.nom)+(zoom>.2?' : '+a.n:''),x,y+12,14,a.co)}if(e&&!L.some(a=>Math.hypot(a.x-e.x,a.z-e.z)<1)){const[x,y]=P(e.x,e.z);if(k.guide?.choisi?.()===e){g.beginPath();g.arc(x,y,25,0,7);g.fillStyle='#e02f2f2e';g.fill();g.lineWidth=2.5;g.strokeStyle='#e02f2f';g.stroke();pin(g,x,y,21);const t=(e.i&&e.i!=='📍'?e.i+' ':'')+e.n;g.font='700 14px system-ui';const l=Math.min(g.measureText(t).width,w-36)/2+9,X=Math.max(l+6,Math.min(w-l-6,x));g.beginPath();g.roundRect?g.roundRect(X-l,y+10,l*2,25,9):g.rect(X-l,y+10,l*2,25);g.fillStyle='#0f1726f2';g.fill();g.fillStyle='#fff';g.fillText(t,X,y+23,l*2-12)}else pin(g,x,y,13)}}
  fleche(g,...P(m.x,m.z),Math.atan2(m.dz,m.dx)+Math.PI/2,11);
  ecrire('N ↑',26,h-52,15,'#d8362a')}

 /* ---------- les amis ---------- */
 const COUL_A=['#1f8a4c','#8b3fd6','#c95b08','#c2255c','#0b7285','#6b6a00'];let amT=-1e9,amL=[],amC='';
 const tousAmis=()=>{const t=performance.now();if(t-amT>200){amT=t;amL=(k.amis?.()||[]).map((a,i)=>({...a,co:k.couleur?.(a.id)||COUL_A[i%6]}))}return amL},pts_=()=>k.points?.()||[],amis_=()=>D&&E?tousAmis().filter(a=>a.x!==null).map(a=>({...a,...reel({x:a.x,z:a.z},a.c||0)})):[];
 /* en bas de la grande carte : qui est en ligne, où, pis le bouton pour aller le rejoindre */
 function peindreAmis(){const b=plan.querySelector('.amis'),L=tousAmis(),cache=!!k.cache?.(),PT=pts_(),pas=!!k.passager?.(),km=km_,CH=chars_().slice(0,3),cle=CH.map(a=>a.cle+km(a.d)+a.der).join('|')+cache+'|'+pas+L.map(a=>a.id+a.ou+a.autre).join('|')+'|'+PT.map(a=>a.id+a.n+a.suivi+km(a.d)).join('|');if(cle===amC)return;amC=cle;b.textContent='';
  /* ton char d’abord : tu touches, la carte y va ; le bouton part le GPS */for(const a of CH){const d=document.createElement('div');d.className='am ch';if(a.der)d.style.boxShadow='inset 0 0 0 2px #ffd23b';const i=document.createElement('span');i.textContent=a.e;i.style.cssText='font-size:19px;flex:none';const s=document.createElement('span');s.textContent=a.der?'Ton char':a.n;const q=document.createElement('small');q.textContent=(a.der?a.n+' · ':'')+(a.cour?'chez vous · ':'')+km(a.d);s.append(q);s.onclick=()=>{centre={x:a.x,z:a.z};zoom=Math.max(zoom,.6);derniere=''};const o=document.createElement('button');o.dataset.char=a.cle;o.textContent='🧭 Y aller';o.onclick=()=>{fermer();k.allerChar?.(a)};d.append(i,s,o);b.append(d)}
  if(cache){const d=document.createElement('div');d.className='am';const s=document.createElement('span');s.textContent='🙈 T’es caché';const q=document.createElement('small');q.textContent='Montre-toi pour voir tes amis ici';s.append(q);const o=document.createElement('button');o.textContent='👋 Me montrer';o.onclick=()=>{k.seMontrer?.();amC=''};d.append(s,o);b.append(d);return}
  /* les points de chacun : tu touches, ton GPS y va ; passager, ça le propose au chauffeur */for(const a of PT){const d=document.createElement('div');d.className='am pt';const i=document.createElement('i');i.style.cssText='background:'+a.co+';border-radius:50% 50% 50% 0;transform:rotate(-45deg)';const s=document.createElement('span');s.textContent=a.moi?'📍 Ton point':'📍 Le point de '+a.nom;const q=document.createElement('small');q.textContent=a.i+' '+a.n+' · '+km(a.d);s.append(q);s.onclick=()=>{centre={x:a.x,z:a.z};zoom=Math.max(zoom,.6);derniere=''};const o=document.createElement('button');o.dataset.pt=a.id;o.textContent=a.suivi?'🧭 On s’en va là':pas?'🙋 Le proposer':'🧭 Y aller';o.disabled=a.suivi;o.onclick=()=>{fermer();k.allerPoint?.(a.id)};d.append(i,s,o);if(a.moi){const x=document.createElement('button');x.textContent='✕';x.setAttribute('aria-label','Enlever mon point');x.style.cssText='background:#7a2323;border-color:#e0736c';x.onclick=()=>{k.oterPoint?.();amC=''};d.append(x)}b.append(d)}
  for(const a of L){const d=document.createElement('div');d.className='am';const i=document.createElement('i');i.style.background=a.co;const s=document.createElement('span');s.textContent=(a.autre?a.autre+' ':'')+a.nom;const q=document.createElement('small');q.textContent=a.ou;s.append(q);s.onclick=()=>{const r=amis_().find(z=>z.id===a.id);if(r){centre={x:r.x,z:r.z};zoom=Math.max(zoom,.6);derniere=''}};const o=document.createElement('button');o.textContent='📍 Rejoindre';o.onclick=()=>{fermer();k.allerAmi?.(a.id)};d.append(i,s,o);b.append(d)}}

 /* quelques repères (en mètres, sur notre carte) */
 const FIXES=[['🏠 Chez toi',-74.2,-45.1]];const reperes=()=>{const L=k.guide?.places()||[];return[...L.map(p=>[zoom>.24?p.i+' '+p.n:p.i,p.x,p.z,p]),...FIXES]};let TOUCHE=[];

 const ouvrir=(c,z)=>{grande=true;centre=c||null;zoom=z||Math.min(.55,innerWidth/900);plan.hidden=false;$('psecret').hidden=!estChef();$('psecret').style.background=secretOn()?'#8a2f6c':'';derniere='';k.guide?.panneau(plan.querySelector('.places'));amC='';peindreAmis();k.arreter?.(true)};
 function ici(){const m=reel(position(),cap()),a=regard(),v=reel(position(),a);return[m,v]}
 function placer(){/* sur un téléphone, le menu est rendu sur le bord : la carte monte dans le coin */const h=document.body.classList.contains('bords')?-2:$('haut').getBoundingClientRect().bottom;mini.style.top=Math.round(h+8)+'px'}

 mini.onclick=()=>ouvrir();
 const fermer=()=>{grande=false;plan.hidden=true;derniere='';k.guide?.fermerCarte();k.arreter?.(false)};$('pfermer').onclick=fermer;
 $('pmoi').onclick=()=>{centre=null;zoom=Math.max(zoom,.55);derniere=''};
 const zoomer=f=>{zoom=Math.max(.028,Math.min(2.5,zoom*f));derniere=''};
 $('pciel').onclick=()=>{const c=centre||ici()[0],h=cg.clientHeight/zoom/2/.4663;fermer();k.satellite?.({x:c.x,z:c.z,h:Math.max(160,Math.min(21000,h))})};$('ptout').onclick=()=>{centre={x:0,z:-3650};zoom=Math.max(.028,Math.min(cg.clientHeight/18900,cg.clientWidth/8600));derniere=''};$('psecret').onclick=()=>{$('psecret').style.background=basculerSecret()?'#8a2f6c':'';derniere='';setTimeout(()=>{derniere=''},900)};$('pplus').onclick=()=>zoomer(1.4);$('pmoins').onclick=()=>zoomer(1/1.4);
 let dernierT=0;const pts=new Map();let pince=0,tape=null;
 cg.addEventListener('pointerdown',e=>{cg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pince=0;/* un doigt bouge toujours un peu : tant qu’il a pas fait seize pixels, c’est une tape, pis la carte glisse pas */tape=pts.size===1?[e.clientX,e.clientY,e.pointerType==='mouse'?7:16]:null});
 cg.addEventListener('pointermove',e=>{const av=pts.get(e.pointerId);if(!av||!D)return;if(tape&&pts.size===1){if(Math.hypot(e.clientX-tape[0],e.clientY-tape[1])<tape[2])return;tape=null}pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pince)zoomer(d/pince);pince=d;return}
  const c=centre||ici()[0];centre={x:c.x-(e.clientX-av[0])/zoom,z:c.z-(e.clientY-av[1])/zoom};derniere=''});
 const lache=e=>{pts.delete(e.pointerId);pince=0};cg.addEventListener('pointerup',e=>{/* une p’tite tape : on pique un point */if(tape&&pts.size===1&&D){const q=cg.getBoundingClientRect(),c=centre||ici()[0],gx=tape[0]-q.left,gy=tape[1]-q.top,x=c.x+(gx-q.width/2)/zoom,z=c.z+(gy-q.height/2)/zoom,doigt=tape[2]>8;centre={x:c.x,z:c.z};let m=null;const ch=chars_().find(a=>Math.hypot(a.x-x,a.z-z)*zoom<22);if(ch){k.allerChar?.(ch,true);derniere='';tape=null;lache(e);return}for(const p of k.guide?.places()||[]){const d=Math.hypot(p.x-x,p.z-z)*zoom;if(d<(doigt?28:24)&&(!m||d<m.d))m={d,p}}/* toucher le nom, c’est toucher la place */if(!m)for(const[a,b,l,p]of TOUCHE){const d=Math.abs(b-gy);if(Math.abs(a-gx)<l+3&&d<(doigt?17:10)&&(!m||d<m.d))m={d,p}}if(m)k.guide.montrer(m.p);else k.guide?.toucher(x,z);derniere=''}tape=null;lache(e)});cg.addEventListener('pointercancel',lache);
 cg.addEventListener('wheel',e=>{e.preventDefault();zoomer(e.deltaY>0?1/1.15:1.15)},{passive:false});

 /* demander la mise en page au navigateur coûte cher : dix fois par seconde suffit */let gT_=-1e9,gO_=false;const garOuvert=()=>{const t=performance.now();if(t-gT_>100){gT_=t;gO_=!!document.getElementById('garage')?.offsetParent}return gO_};
 return{ouvrir,fermer,voir(q){if(!grande)return;const C=document.getElementById('gpsc'),R=cg.getBoundingClientRect(),h=plan.querySelector('.places input')?.getBoundingClientRect().bottom||R.top+60,b=C&&!C.hidden?C.getBoundingClientRect().top:R.bottom,c=centre||ici()[0],cx=R.left+R.width/2,cy=R.top+R.height/2,px=cx+(q.x-c.x)*zoom,py=cy+(q.z-c.z)*zoom,y0=h+56,y1=Math.max(y0+10,b-44);if(px<R.left+34||px>R.right-34||py<y0||py>y1)centre={x:q.x,z:q.z-((y0+y1)/2-cy)/zoom};derniere=''},centrer(x,z){centre={x,z};zoom=Math.max(zoom,.34);derniere=''},ou:()=>D&&E?ici()[0]:null,
  /* à chaque image : on ne redessine que si quelque chose a bougé */
  maj(){const p=position(),visible=mode()==='dehors'&&(p.x<40||p.x>3000)&&!garOuvert();
   mini.hidden=!visible||!D||!E;/* le nez dans la carte, on conduit pas : le gaz lâche, le char freine tranquillement */if(grande)k.arreter?.(true);if(mini.hidden&&!grande)return;
   const t_=performance.now();if(t_-dernierT<90&&!grande)return;dernierT=t_;if(grande)peindreAmis();const [m,v]=ici(),cle=[m.x.toFixed(0),m.z.toFixed(0),m.dx.toFixed(2),m.dz.toFixed(2),v.dx.toFixed(2),v.dz.toFixed(2),grande,innerWidth,innerHeight,k.guide?.version(),k.pointsV?.(),...chars_().map(a=>a.cle+a.x.toFixed(0)+','+a.z.toFixed(0)+a.der),...tousAmis().map(a=>a.id+(a.x===null?'':a.x.toFixed(0)+','+a.z.toFixed(0)+','+(a.c||0).toFixed(1)))].join();
   if(cle===derniere)return;derniere=cle;placer();
   nom.textContent=k.nomRue?.(p)||(p.x<-400?(p.z>185?'Av. Sainte-Brigitte':'Rue du Détour'):'Chez toi');
   {const a=chars_()[0],v_=!!a?.der&&a.d>24;if(pil.hidden===v_)pil.hidden=!v_;if(v_){const t=a.e+' '+km_(a.d);if(pil.textContent!==t)pil.textContent=t}}dessinerMini(m,v);if(grande)dessinerPlan(m)},
  pret:()=>!!(D&&E),reel,ouverte:()=>grande}}
