/* Le détour de l’image : quand le lien direct entre deux appareils veut pas s’ouvrir (le routeur, le réseau, le navigateur), l’image passe en p’tites photos, fermées à clé, par le salon. Plus petite pis saccadée, mais on se voit.
   C’est celui qui REGARDE qui la demande, pis juste tant qu’il en a besoin : dès que le vrai lien donne une image qui bouge, ça arrête. */
const CLE='chezmoi_detour_',PATIENCE=5000,TROP=1.2e9;
export function detour(k){/* k : envoyer(id,o) un p’tit mot, lourd(id,o) → 'direct' | 'ligne' | 'salon' | '' (une image), prete(id) ouvrir la ligne d’avance, cam() → l’élément vidéo de MA caméra, ou null */
 const S=new Map();let cv=null,cx=null,tic=0,num=0,occ=false,der=0,oct=0;const mois=CLE+new Date().toISOString().slice(0,7);try{oct=+localStorage.getItem(mois)||0}catch(e){}
 const now=()=>performance.now();
 /* ---------- est-ce que le vrai lien donne une image qui BOUGE ? ---------- */
 const bouge=v=>{const t=now();if(v.requestVideoFrameCallback){if(!v.suivi_){v.suivi_=1;/* sans vraie image, Chrome donne des carrés noirs de 2 sur 2 : ça compte pas */const f=()=>{if(v.videoWidth>2)v.dv_=now();v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}}else if(v.videoWidth>2&&v.currentTime!==v.ct_){v.ct_=v.currentTime;v.dv_=t}return t-(v.dv_||-1e9)<3500};
 /* une fois par seconde, pour chaque personne que je devrais voir. q : {id, …}, v : sa vidéo, c : le canevas du détour. Dit 'direct', 'detour', 'cherche' ou 'attend' */
 function veiller(q,v,c){const t=now();q.dt0||=t;if(document.hidden||!c.isConnected)return q.dt||'cherche';if(bouge(v)){if(q.dem){q.dem=false;k.envoyer(q.id,{o:'d',v:0})}if(!c.hidden)c.hidden=true;return q.dt='direct'}
  if(t-q.dt0<PATIENCE)return q.dt='cherche';if(t-(q.dd||-1e9)>3500){q.dd=t;q.dem=true;k.prete(q.id);k.envoyer(q.id,{o:'d',v:1})}return q.dt=t-(q.di||-1e9)<7000?'detour':'attend'}
 const cesser=(q,c)=>{if(q.dem){q.dem=false;k.envoyer(q.id,{o:'d',v:0})}q.dt0=0;q.dt='';if(c)c.hidden=true};
 /* ---------- envoyer la mienne à ceux qui la demandent ---------- */
 function servir(id,clef){S.set(id,{clef,vu:now(),par:''});k.prete(id);if(!tic)tic=setInterval(image,80)}
 const finir=id=>{id===undefined?S.clear():S.delete(id);if(!S.size){clearInterval(tic);tic=0}};
 async function image(){const t=now();for(const[id,s]of S)if(t-s.vu>11000)S.delete(id);if(!S.size){clearInterval(tic);tic=0;return}const v=k.cam();if(occ||!v||!v.srcObject||v.videoWidth<2)return;
  /* par le lien direct de la gang : plus grand pis plus souvent. Par le salon : petit, pis moins souvent quand y’a plus de monde, pour que ça reste gratuit */const loin=[...S.values()].filter(s=>s.par!=='direct').length,ms=loin?(oct>TROP?1000:250*Math.max(1,loin*.85)):150;if(t-der<ms)return;der=t;occ=true;
  try{const W=loin?168:256,H=Math.round(W*v.videoHeight/v.videoWidth);if(!cv){cv=document.createElement('canvas');cx=cv.getContext('2d')}if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cx.drawImage(v,0,0,W,H);let b=await new Promise(r=>cv.toBlob(r,'image/webp',loin?.42:.55));if(b&&b.type!=='image/webp')b=await new Promise(r=>cv.toBlob(r,'image/jpeg',loin?.42:.55));if(!b||b.size>24000)return;const u=new Uint8Array(await b.arrayBuffer()),n=++num;
   for(const[id,s]of S){try{const aes=await s.clef,m=await aes.fermerO(u);if(S.get(id)!==s)continue;s.par=k.lourd(id,{o:'i',n,...m});if(s.par&&s.par!=='direct'){oct+=m.c.length;if(n%40===0)try{localStorage.setItem(mois,String(Math.round(oct)))}catch(e){}}}catch(e){console.warn('détour',e)}}}catch(e){console.warn('détour',e)}finally{occ=false}}
 /* ---------- recevoir la sienne ---------- */
 async function recu(m,q,c,clef){if(m.o==='d'){m.v?servir(q.id,clef):finir(q.id);return true}if(m.o!=='i')return false;if(typeof m.c!=='string'||m.c.length>40000||!Number.isInteger(m.n)||m.n<=(q.dn||0)&&q.dn-m.n<500)return true;q.dn=m.n;let u;try{u=await(await clef).ouvrirO(m)}catch(e){return true}if(!q.dem)return true;try{const i=await createImageBitmap(new Blob([u]));if(i.width>640||i.height>640){i.close?.();return true}if(c.width!==i.width||c.height!==i.height){c.width=i.width;c.height=i.height}c.getContext('2d').drawImage(i,0,0);i.close?.();q.di=now();if(q.dem&&c.hidden)c.hidden=false}catch(e){}return true}
 return{veiller,cesser,servir,finir,recu,get sert(){return[...S].map(([id,s])=>[id,s.par])},get octets(){return oct}}}
