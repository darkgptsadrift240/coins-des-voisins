/* le menu « Plus » : pour que la barre du haut reste courte sur un téléphone */
export function menu(){
const haut=document.getElementById('haut'),b=document.createElement('button'),p=document.createElement('div');b.id='bplus';b.textContent='☰ Plus';p.id='plus';
p.style.cssText='position:fixed;right:8px;top:52px;display:none;flex-direction:column;gap:6px;z-index:9;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#0f1726f2;border:1px solid #ffffff26;border-radius:12px;padding:8px;max-width:88vw';
haut.insertBefore(b,document.getElementById('compte'));document.body.append(p);
const fermer=()=>{p.style.display='none';b.className=''};
b.onclick=()=>{const o=p.style.display==='none';p.style.display=o?'flex':'none';b.className=o?'on':'';if(o){const t=haut.getBoundingClientRect().bottom+6;p.style.top=t+'px';p.style.maxHeight='calc(100dvh - '+Math.round(t+10)+'px)'}};
addEventListener('pointerdown',e=>{if(!p.contains(e.target)&&e.target!==b)fermer()});
/* trois paquets, toujours dans le même ordre : jouer, chez moi, les réglages */
const PAQUETS=[['🎮 Aller jouer',['bquoi','baccueil','bhist','bjob','bterrain','brive','bplaces','broute','bgolf','bkayak','bcircuit','bobs','bscope','bphoto','bvoix','bsalon','blac','btrail','bhelico','bdrone','bchasse','bneige','bmarue','bville','blivret','bdefi']],['🏠 Chez moi',['bmaison','bcour','bsaison','bheure','bmeteo','bplan','bmongarage','bravoir','bramener','bcaller']],['⚙️ Réglages',['blangue','bctrl','bmeteint','bvolant','bcasque','bcle','brelax','bfacile','bfragile','bgaz','bdepart','bqual','bvitesse','bson','bsauve','bguided','bessais']]].map(([t,ids])=>{const d=document.createElement('div'),h=document.createElement('b');h.textContent=t;d.className='pq';d.append(h);p.append(d);return{d,ids}});
{const c=document.createElement('style');c.textContent='#plus .pq{display:grid;grid-auto-flow:row dense;grid-template-columns:1fr;gap:6px;flex:none}#plus .pq>b{font:800 12px system-ui,sans-serif;color:#ffb43b;letter-spacing:.02em;padding:5px 3px 0;grid-column:1/-1}@media(min-width:640px){#plus .pq{grid-template-columns:repeat(2,minmax(210px,1fr))}}';document.head.append(c)}
const ajouter=el=>{el.style.textAlign='left';const q=PAQUETS.find(q=>q.ids.includes(el.id))||PAQUETS[2],r=q.ids.indexOf(el.id),av=[...q.d.children].slice(1).find(e=>{const i=q.ids.indexOf(e.id);return r>=0&&(i<0||i>r)});q.d.insertBefore(el,av||null);return el};
/* le site s’ouvre à côté : le jeu reste ouvert */
const a=document.createElement('a');a.textContent='🏘️ Le site (radio, babillard…) ↗';a.href='https://darkgptsadrift240.github.io/coins-des-voisins/';a.target='_blank';a.rel='noopener';
a.style.cssText='color:inherit;text-decoration:none;font-size:13px;padding:7px 9px;border-radius:9px;border:1px solid #ffffff26';
return{ajouter,fermer,finir(){const s=document.getElementById('bson');if(s)ajouter(s);ajouter(a)}};
}
