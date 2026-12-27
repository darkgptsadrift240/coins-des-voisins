/* La page de connexion devant la rivière Montmorency. La lumière suit l'heure, la saison et la vraie météo.
   Rien d'essentiel ici : si un morceau manque ou plante, la page de connexion reste comme avant. */
(function(){
 "use strict";
 const H=document.documentElement,porte=document.getElementById("login-gate"),grille=document.getElementById("portal-grid");
 if(!porte||!grille||window.rmAccueil)return;
 const DOS="accueil/",CLE="rm_sky_wx_v1",calme=matchMedia("(prefers-reduced-motion:reduce)"),lire=k=>{try{return localStorage.getItem(k)}catch(e){return null}};

 // ---------- les deux portes, une à la fois ----------
 const p=document.createElement("div");p.id="ac-portes";p.setAttribute("role","group");p.setAttribute("aria-label","Choisis ta porte");
 p.innerHTML='<button type="button" data-ac="">Voisins</button><button type="button" data-ac="amis">Amis des Voisins</button>';
 function choisir(a){H.classList.toggle("ac-amis",a);p.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.ac==="amis")===a)))}
 p.addEventListener("click",e=>{const b=e.target.closest("button");if(b)choisir(b.dataset.ac==="amis")});
 document.getElementById("door-coin").insertAdjacentElement("beforebegin",p);choisir(lire("rm_side_v1")==="amis");
 const pied=porte.querySelector(".rm-pied");
 if(pied){const c=document.createElement("p");c.className="ac-credit";c.innerHTML='Carte de la rivière : © les contributeurs d’<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>';pied.appendChild(c)}

 // ---------- l'heure, la saison, la météo ----------
 const heure=()=>{const n=new Date();return n.getHours()+n.getMinutes()/60},mois=()=>new Date().getMonth();
 const saison=()=>{const m=mois();return m>=10||m<=3?"hiver":m>=8?"automne":"ete"};
 const nuit=()=>{const h=heure(),s=saison();return s==="hiver"?h<7||h>16.5:s==="automne"?h<6.5||h>18.5:h<5||h>21};
 function neige(){try{const w=JSON.parse(lire(CLE)||"null");if(w&&Date.now()-w.ts<108e5){if([73,75,86].includes(w.c))return .95;if([71,77,85].includes(w.c))return .6;return .22}}catch(e){}return .3}

 // ---------- la scène ----------
 let fond=null,S=null,vue=0,boucle=0,fige=false,t=20,prochain=0;
 const charger=f=>new Promise((ok,non)=>{const s=document.createElement("script");s.src=DOS+f;s.onload=ok;s.onerror=()=>non(new Error(f));document.head.appendChild(s)});
 const image=f=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>non(new Error(f));i.src=DOS+f});
 const leger=()=>H.classList.contains("rm-lite")||!!(navigator.connection&&navigator.connection.saveData);
 function regler(){if(S){S.regler({h:heure(),saison:saison(),neige:neige()});if(fige)S.image(t)}}
 async function monter(){
  const moi=++vue;
  fond=document.createElement("div");fond.id="ac-fond";fond.setAttribute("aria-hidden","true");
  fond.style.backgroundImage='url("'+DOS+(saison()==="hiver"?"hiver-":"vert-")+(nuit()?"nuit":"jour")+'.webp")';
  document.body.appendChild(fond);H.classList.add("ac-on");
  if(leger())return; // vieil appareil ou économie de données : l'image suffit
  try{
   await new Promise(f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,400));
   if(moi!==vue)return;
   if(!window.THREE)await charger("three.min.js");
   if(!window.COIN)await charger("coin.js");
   if(!window.faireScene)await charger("scene.js");
   const im=await image("arbres.webp"),lireBin=f=>fetch(DOS+f).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),[quad,autos]=await Promise.all([lireBin("quad.bin"),lireBin("autos.bin")]);
   if(moi!==vue)return;
   const c=document.createElement("canvas");fond.appendChild(c);
   fige=calme.matches;S=window.faireScene(window.THREE,c,{fige:()=>fige,decale:.15,arbres:im,quad,autos});
   c.addEventListener("webglcontextlost",()=>{if(moi===vue){c.remove();cancelAnimationFrame(boucle)}});
   regler();S.image(t);requestAnimationFrame(()=>c.classList.add("vu"));prochain=Date.now()+3e5;
   if(!fige)tourner();
  }catch(e){const c=fond&&fond.querySelector("canvas");if(c)c.remove();S=null}
 }
 function tourner(){
  let av=0,lents=0,n=0;
  const pas=ms=>{
   if(!S)return;boucle=requestAnimationFrame(pas);
   if(document.hidden){av=ms;return}
   const dt=ms-av;if(dt<30)return;av=ms;
   if(dt<400){t+=dt/1000;
    // ça rame ? on baisse la netteté, puis on garde une image fixe
    if(++n>40){lents=Math.max(0,lents+(dt>62?1:dt<45?-.5:0));if(lents>25){lents=0;const r=S.ratio();if(r>.75)S.ratio(Math.max(.75,r-.25));else{fige=true;S.image(t);cancelAnimationFrame(boucle);return}}}}
   if(Date.now()>prochain){prochain=Date.now()+3e5;regler()}
   S.image(t);
  };
  boucle=requestAnimationFrame(pas);
 }
 // entré dans le site : la caméra descend, le fond habituel revient, et la mémoire est rendue
 function demonter(){
  vue++;H.classList.remove("ac-on");const f=fond,s=S;fond=null;
  if(!f)return;
  if(s&&!fige)s.entrer(true);
  f.classList.add("sort");
  setTimeout(()=>{if(S===s){S=null;cancelAnimationFrame(boucle)}if(s)try{s.detruire()}catch(e){}f.remove()},calme.matches?0:1600);
 }
 const voir=()=>{const v=!porte.classList.contains("hidden")&&!H.classList.contains("gate-need");if(v&&!fond)monter();else if(!v&&fond)demonter()};
 // on attend que le site ait décidé s'il y a déjà quelqu'un de connecté
 const partir=()=>setTimeout(()=>{const o=new MutationObserver(voir);o.observe(porte,{attributes:true,attributeFilter:["class"]});o.observe(H,{attributes:true,attributeFilter:["class"]});voir()},0);
 if(document.readyState==="complete")partir();else document.addEventListener("DOMContentLoaded",partir);
 setInterval(()=>{if(S&&fige)regler()},3e5);
 window.rmAccueil={choisir,etat:()=>({fond:!!fond,scene:!!S,fige})};
})();
