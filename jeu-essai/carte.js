/* La petite carte en haut à droite (boussole) pis la grande carte : les vraies rues (© les contributeurs d’OpenStreetMap). */
const XRUE=-13.9, ZBOUT=200, ZMAISON=-15.6;

export function carte(k){
 const {$,position,cap,regard,mode}=k;
 let D=null,E=null,L=0,cum=[],grande=false,zoom=.22,centre=null,derniere='';

 const css=document.createElement('style');
 css.textContent=`#mini{position:fixed;right:8px;z-index:2;width:118px;padding:0;background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:3px}
#mini canvas{width:118px;height:118px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.45);background:#eef1ee}
#mini span{font-size:11px;background:rgba(15,23,38,.85);color:#fff;padding:2px 7px;border-radius:8px;white-space:nowrap}
#plan{position:fixed;left:8px;right:8px;top:8px;bottom:8px;max-width:760px;margin:0 auto;z-index:8;background:#eef1ee;border-radius:16px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,.5);touch-action:none}
#plan[hidden],#mini[hidden]{display:none}@media(max-height:660px){#mini{right:60px}}
#plan canvas{width:100%;height:100%;display:block}
#plan .barre{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;justify-content:flex-end}
#plan .barre button{min-width:42px;height:40px}
#plan .places{position:absolute;left:8px;right:8px;top:56px;display:flex;gap:6px;flex-wrap:wrap}#plan .places button{font-size:13px;padding:8px 10px;background:#0f1726e6}#plan .note{position:absolute;left:8px;bottom:8px;right:8px;font-size:11px;color:#223;background:rgba(255,255,255,.85);padding:5px 8px;border-radius:8px}`;
 document.head.append(css);
 const mini=document.createElement('button');mini.id='mini';mini.hidden=true;mini.setAttribute('aria-label','Ouvrir la carte');mini.innerHTML='<canvas width="236" height="236"></canvas><span></span>';
 const plan=document.createElement('div');plan.id='plan';plan.hidden=true;
 plan.innerHTML='<canvas></canvas><div class="barre"><button id="pmoi">📍 Moi</button><button id="pplus" aria-label="Zoomer">+</button><button id="pmoins" aria-label="Dézoomer">−</button><button id="pfermer">Fermer</button></div><div class="places"></div><div class="note">Ta rue pis le village se visitent. Maisons inventées. Carte © les contributeurs d’OpenStreetMap.</div>';
 document.body.append(mini,plan);
 const cm=mini.querySelector('canvas'),cg=plan.querySelector('canvas'),nom=mini.querySelector('span');

 fetch('q/carte.json').then(r=>r.json()).then(d=>{D=d;preparer();derniere=''}).catch(e=>console.warn('carte',e));

 /* la rue de l’Écart, mise bout à bout en partant de l’avenue */
 function preparer(){
  const bouts=D.rues.filter(r=>r.n==='Rue de l\'Écart').map(r=>r.p.slice());if(!bouts.length)return;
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
  if(p.x>3000)return{x:p.x-5000,z:p.z,dx:Math.sin(c),dz:Math.cos(c)};  /* la route : la carte telle quelle */
  if(p.x<-400){lx=p.x+600;z=p.z;cc=c}                 /* sur ma rue */
  else{lx=XRUE+10.8-p.z;z=ZMAISON+p.x;cc=c-Math.PI/2} /* dans la cour : son +z donne sur la rue */
  const q=surRue(ZBOUT-z),ec=Math.max(-45,Math.min(45,lx-XRUE)),gx=q.tz,gz=-q.tx;
  const dx=q.tx*Math.cos(cc)+gx*Math.sin(cc),dz=q.tz*Math.cos(cc)+gz*Math.sin(cc);
  return{x:q.x+gx*ec,z:q.z+gz*ec,dx,dz}}

 function fond(g,ech,noms){
  const poly=(p,ferme)=>{g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));if(ferme)g.closePath()};
  g.lineJoin=g.lineCap='round';
  g.fillStyle='#9cc7ee';for(const e of D.eau){poly(e,1);g.fill()}
  g.strokeStyle='#9cc7ee';for(const r of D.ruisseaux){poly(r.p);g.lineWidth=r.g==='river'?14:3;g.stroke()}
  g.fillStyle='#c9bfb4';for(const b of D.bat){poly(b.p,1);g.fill()}
  const larg=r=>r.g==='secondary'||r.g==='tertiary'?11:r.g==='service'?3.5:7;
  for(const r of D.rues){poly(r.p);g.strokeStyle='#b4bac2';g.lineWidth=Math.max(larg(r)+2.5,3/ech);g.stroke()}
  for(const r of D.rues){poly(r.p);g.strokeStyle=r.g==='secondary'||r.g==='tertiary'?'#ffd66b':'#fff';g.lineWidth=Math.max(larg(r),1.8/ech);g.stroke()}
  {g.setLineDash([9,7]);g.strokeStyle='#7a5a34';g.lineWidth=Math.max(4,2/ech);const S=[[267,-1536]];for(let i=0;i<=60;i++){const a=i/60*Math.PI*2,a0=Math.atan2(157.4,-36.5),r=92+13*Math.sin(a*2+1.1)+9*Math.sin(a*3+.4)+5*Math.sin(a*5);S.push([110+Math.sin(a0+a)*r,-1500+Math.cos(a0+a)*r])}poly(S);g.stroke();g.setLineDash([])}
  if(E){poly(E);g.strokeStyle='#ff8a5c';g.lineWidth=Math.max(7,2.6/ech);g.stroke()}}

 function fleche(g,x,y,a,t){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-t);g.lineTo(t*.7,t*.8);g.lineTo(0,t*.4);g.lineTo(-t*.7,t*.8);g.closePath();g.fillStyle='#1e6fe0';g.strokeStyle='#fff';g.lineWidth=t*.28;g.stroke();g.fill();g.restore()}

 function dessinerMini(m,vers){
  const g=cm.getContext('2d'),W=cm.width,ech=1.25,tourne=-Math.PI/2-Math.atan2(vers.dz,vers.dx);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#eef1ee';g.fillRect(0,0,W,W);
  g.translate(W/2,W/2);g.rotate(tourne);g.scale(ech,ech);g.translate(-m.x,-m.z);fond(g,ech);
  g.setTransform(1,0,0,1,0,0);
  fleche(g,W/2,W/2,Math.atan2(m.dz,m.dx)+Math.PI/2+tourne,17);
  /* le N de la boussole */
  const an=-Math.PI/2+tourne,r=W/2-19,nx=W/2+Math.cos(an)*r,ny=W/2+Math.sin(an)*r;
  g.beginPath();g.arc(nx,ny,15,0,7);g.fillStyle='#d8362a';g.fill();g.fillStyle='#fff';g.font='bold 19px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('N',nx,ny+1)}

 function dessinerPlan(m){
  const w=cg.clientWidth,h=cg.clientHeight,r=Math.min(2,devicePixelRatio||1);if(cg.width!==Math.round(w*r)){cg.width=Math.round(w*r);cg.height=Math.round(h*r)}
  const g=cg.getContext('2d'),c=centre||m;
  g.setTransform(r,0,0,r,0,0);g.fillStyle='#eef1ee';g.fillRect(0,0,w,h);
  g.translate(w/2,h/2);g.scale(zoom,zoom);g.translate(-c.x,-c.z);fond(g,zoom);
  g.setTransform(r,0,0,r,0,0);
  const P=(x,z)=>[w/2+(x-c.x)*zoom,h/2+(z-c.z)*zoom];
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const ecrire=(t,x,y,px,coul)=>{g.font=`${px}px system-ui`;g.lineWidth=3;g.strokeStyle='#fff';g.strokeText(t,x,y);g.fillStyle=coul;g.fillText(t,x,y)};
  if(zoom>.3){const vus=[];const parLong=[...D.rues].filter(r=>r.n).sort((a,b)=>b.p.length-a.p.length);
   for(const rue of parLong){if(vus.some(v=>v===rue.n))continue;vus.push(rue.n);const i=Math.max(1,rue.p.length>>1),a=rue.p[i-1],b=rue.p[i];let an=Math.atan2(b[1]-a[1],b[0]-a[0]);if(an>Math.PI/2)an-=Math.PI;if(an<-Math.PI/2)an+=Math.PI;const [x,y]=P((a[0]+b[0])/2,(a[1]+b[1])/2);if(x<0||y<0||x>w||y>h)continue;g.save();g.translate(x,y);g.rotate(an);ecrire(rue.n,0,0,11,'#38404c');g.restore()}}
  for(const [t,x,z] of REPERES){const [px,py]=P(x,z);ecrire(t,px,py,13,'#7a2f66')}
  fleche(g,...P(m.x,m.z),Math.atan2(m.dz,m.dx)+Math.PI/2,11);
  ecrire('N ↑',26,h-52,15,'#d8362a')}

 /* quelques repères (positions lues sur la carte) */
 const lat0=46.976195,lon0=-71.201023,kx=111320*Math.cos(lat0*Math.PI/180),XZ=(la,lo)=>[(lo-lon0)*kx,-(la-lat0)*111320];
 const REPERES=[['⛪ Église',...XZ(47.00216,-71.19385)],['🏫 École',...XZ(47.00601,-71.18805)],['🚒 Caserne',...XZ(47.00375,-71.19493)],['⛸️ Patinoire',631,-2990],['🥾 Sentier du Relais',110,-1500],['🍟 Resto',541,-2938],['🍩 Épicerie',-78,-1898],['⛽ Gaz du Nord',25,-1822],['🏠 Chez toi',...XZ(46.9766,-71.2020)]];

 /* un doigt, pis t’es rendu */
 for(const [t,id] of [['⛸️ Patinoire','patinoire'],['🥾 Sentier','sentier'],['🍟 Resto','resto'],['🍩 Épicerie','epicerie'],['⛪ Église','eglise']]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{grande=false;plan.hidden=true;derniere='';k.allerPlace?.(id)};plan.querySelector('.places').append(b)}
 const ouvrir=(c,z)=>{grande=true;centre=c||null;zoom=z||Math.min(.55,innerWidth/900);plan.hidden=false;derniere=''};
 function ici(){const m=reel(position(),cap()),a=regard(),v=reel(position(),a);return[m,v]}
 function placer(){const h=$('haut').getBoundingClientRect().bottom;mini.style.top=Math.round(h+8)+'px';const z=$('zoom');if(z)z.style.top=Math.max(Math.round(innerHeight*.45),Math.round(h+8+150))+'px'}

 mini.onclick=()=>ouvrir();
 $('pfermer').onclick=()=>{grande=false;plan.hidden=true;derniere=''};
 $('pmoi').onclick=()=>{centre=null;zoom=Math.max(zoom,.55);derniere=''};
 const zoomer=f=>{zoom=Math.max(.06,Math.min(2.5,zoom*f));derniere=''};
 $('pplus').onclick=()=>zoomer(1.4);$('pmoins').onclick=()=>zoomer(1/1.4);
 const pts=new Map();let pince=0;
 cg.addEventListener('pointerdown',e=>{cg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pince=0});
 cg.addEventListener('pointermove',e=>{const av=pts.get(e.pointerId);if(!av||!D)return;pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pince)zoomer(d/pince);pince=d;return}
  const c=centre||ici()[0];centre={x:c.x-(e.clientX-av[0])/zoom,z:c.z-(e.clientY-av[1])/zoom};derniere=''});
 const lache=e=>{pts.delete(e.pointerId);pince=0};cg.addEventListener('pointerup',lache);cg.addEventListener('pointercancel',lache);
 cg.addEventListener('wheel',e=>{e.preventDefault();zoomer(e.deltaY>0?1/1.15:1.15)},{passive:false});

 return{ouvrir,
  /* à chaque image : on ne redessine que si quelque chose a bougé */
  maj(){const p=position(),visible=mode()==='dehors'&&(p.x<40||p.x>3000)&&!document.getElementById('garage')?.offsetParent;
   mini.hidden=!visible||!D||!E;if(mini.hidden&&!grande)return;
   const [m,v]=ici(),cle=[m.x.toFixed(0),m.z.toFixed(0),m.dx.toFixed(2),m.dz.toFixed(2),v.dx.toFixed(2),v.dz.toFixed(2),grande,innerWidth,innerHeight].join();
   if(cle===derniere)return;derniere=cle;placer();
   nom.textContent=k.nomRue?.(p)||(p.x<-400?(p.z>185?'Av. Sainte-Brigitte':'Rue de l’Écart'):'Chez toi');
   dessinerMini(m,v);if(grande)dessinerPlan(m)},
  pret:()=>!!(D&&E),reel,ouverte:()=>grande}}
