/* Où est mon char ? Le dernier véhicule d’où t’es débarqué reste toujours marqué : sur la petite carte (au bord, du bon côté, quand y est loin), sur la grande, avec la distance pis un bouton pour que le GPS t’y ramène.
   Les autres que t’as laissés quelque part paraissent aussi sur la grande carte. Recharger la page change rien : on se rappelle lequel c’était, pis chaque char garde sa place. */
const CLE='chezmoi_monchar';
export function stationne(k){
 /* k : chars() mes véhicules dehors, assis() celui où je suis, carte(p, c) sa place sur la vraie carte ou null, moi() la mienne, nom(cle), emo(cle), ailleurs() je suis chez un voisin, cour() je suis dans ma cour, arriver() je viens d’embarquer */
 let der=null,t=-1e9,L=[],voulu=null,av=null;try{voulu=localStorage.getItem(CLE)}catch(e){}
 const garder=c=>{if(c===voulu)return;voulu=c;try{localStorage.setItem(CLE,c)}catch(e){}};
 /* les places qui sont sur la carte : le village, ma rue, ma cour (pas les pistes de course ni le garage) */const surCarte=x=>x>3000&&x<11400||x<-400&&x>-3000||Math.abs(x)<60;
 function liste(){const n=performance.now();if(n-t<240)return L;t=n;const a=k.assis();if(a){if(a!==av)k.arriver?.(a);der=a;garder(a.userData.cle)}av=a;
  const T=k.ailleurs()?[]:k.chars(),m=k.moi();if(der&&!T.includes(der))der=null;if(!der&&voulu)der=T.find(g=>g.userData.cle===voulu)||null;L=[];if(!m)return L;
  for(const g of T){const x=g.position.x,ici=Math.abs(x)<60,d_=g===der;if(g===a||!surCarte(x)||/* dans ma cour, y est à sa place : juste le dernier, pis juste quand chus parti */ici&&(!d_||k.cour()))continue;const q=k.carte(g.position,g.rotation.y);if(!q)continue;L.push({cle:g.userData.cle,x:q.x,z:q.z,d:Math.hypot(q.x-m.x,q.z-m.z),n:k.nom(g.userData.cle),e:k.emo(g.userData.cle),der:d_,cour:ici})}
  L.sort((p,q)=>q.der-p.der||p.d-q.d);if(L.length>6)L.length=6;return L}
 return{get liste(){return liste()},get dernier(){const a=liste()[0];return a?.der?a:null}}}
