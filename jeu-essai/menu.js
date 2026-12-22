/* le menu « Plus » : pour que la barre du haut reste courte sur un téléphone */
export function menu(){
const haut=document.getElementById('haut'),b=document.createElement('button'),p=document.createElement('div');b.id='bplus';b.textContent='☰ Plus';p.id='plus';
p.style.cssText='position:fixed;right:8px;top:52px;display:none;flex-direction:column;gap:6px;z-index:5;background:#0f1726f2;border:1px solid #ffffff26;border-radius:12px;padding:8px;max-width:88vw';
haut.insertBefore(b,document.getElementById('compte'));document.body.append(p);
const fermer=()=>{p.style.display='none';b.className=''};
b.onclick=()=>{const o=p.style.display==='none';p.style.display=o?'flex':'none';b.className=o?'on':'';if(o)p.style.top=(haut.getBoundingClientRect().bottom+6)+'px'};
addEventListener('pointerdown',e=>{if(!p.contains(e.target)&&e.target!==b)fermer()});
const ajouter=el=>{el.style.textAlign='left';p.append(el);return el};
/* le site s’ouvre à côté : le jeu reste ouvert */
const a=document.createElement('a');a.textContent='🏘️ Le site (radio, babillard…) ↗';a.href='https://darkgptsadrift240.github.io/coins-des-voisins/';a.target='_blank';a.rel='noopener';
a.style.cssText='color:inherit;text-decoration:none;font-size:13px;padding:7px 9px;border-radius:9px;border:1px solid #ffffff26';
return{ajouter,fermer,finir(){const s=document.getElementById('bson');if(s)ajouter(s);ajouter(a)}};
}
