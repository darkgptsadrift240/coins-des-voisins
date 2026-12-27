/* « Signaler un problème » : le même bouton dans le site pis dans le jeu.
   Chaque signalement est une petite rangée « bogue_… » ; seul le panneau Admin les affiche.
   Si la base ne répond pas, le message attend sur l'appareil pis part plus tard. */
(function(){
 "use strict";
 if(window.rmSignaler)return;
 const BASE={url:"https://pdztozavznvbnpiteyda.supabase.co",cle:"sb_publishable_jwuaKKTSClBRUUMCb3eQZg_iXn340Ng"};
 const CLE_SITE="rm_coin_voisins_state_v1",ATTENTE="rm_bogues_attente",JOUR="rm_bogues_jour",PAR_JOUR=5;
 const jeu=/\/jeu-essai\//.test(location.pathname);
 const $=id=>document.getElementById(id);
 const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const lire=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

 // les dernières erreurs du navigateur, jointes au signalement pour savoir quoi réparer
 const erreurs=[];
 const noter=m=>{m=String(m||"").replace(/https?:\/\/[^\s)]+\//g,"").slice(0,200);if(m&&erreurs[erreurs.length-1]!==m){erreurs.push(m);if(erreurs.length>5)erreurs.shift()}};
 addEventListener("error",e=>noter((e.message||"erreur")+" ("+String(e.filename||"").split("/").pop()+":"+(e.lineno||0)+")"));
 addEventListener("unhandledrejection",e=>noter(e.reason&&e.reason.message||e.reason));

 function reglages(){
  const s=lire(CLE_SITE,null)||{},c=s.config||{};
  const url=String(c.supabaseUrl||"").trim().replace(/\/+$/,""),cle=String(c.supabaseKey||"").trim();
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&cle?{url,cle}:BASE;
 }
 function qui(){
  const s=lire(CLE_SITE,null),m=s&&s.currentUserId&&(s.users||[]).find(u=>u&&u.id===s.currentUserId);
  return m?{id:String(m.id),nom:String(m.name||"")}:null;
 }
 function appareil(){
  const u=navigator.userAgent,o=/iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?"Android":/CrOS/.test(u)?"Chromebook":/Windows/.test(u)?"Windows":/Mac OS/.test(u)?"Mac":/Linux/.test(u)?"Linux":"autre";
  const n=/Edg\//.test(u)?"Edge":/Firefox\//.test(u)?"Firefox":/SamsungBrowser/.test(u)?"Samsung":/Chrome\/|CriOS/.test(u)?"Chrome":/Safari\//.test(u)?"Safari":"autre";
  return o+" · "+n+" · "+innerWidth+"×"+innerHeight+(matchMedia("(pointer:coarse)").matches?" · tactile":"");
 }
 function ou(){
  if(jeu){try{const q=window.__j&&window.__j.ouSuisJe&&window.__j.ouSuisJe();if(q)return "Jeu · "+q}catch(e){}const b=document.querySelector("#haut button.on");return "Jeu"+(b?" · "+b.textContent.trim():"")}
  const b=document.querySelector("button.tab-pill.active[data-nav-mode]");
  const gate=$("login-gate");
  return "Site · "+(gate&&gate.offsetParent?"page de connexion":b?b.textContent.replace(/\d+/g,"").trim():"");
 }

 // ---------- envoi ----------
 async function envoyerUn(r){
  const b=reglages();
  const res=await fetch(b.url+"/rest/v1/voisins_state",{method:"POST",headers:{"Content-Type":"application/json",apikey:b.cle,Authorization:"Bearer "+b.cle,Prefer:"return=minimal"},body:JSON.stringify([r])});
  return res.ok||res.status===409; // 409 : déjà arrivé
 }
 // avec les vrais comptes, l'administrateur reçoit une notification sur son téléphone
 function avertir(ref){
  try{
   if(localStorage.getItem("rm_comptes_v1")!=="1")return;
   const b=reglages();
   fetch(b.url+"/functions/v1/notifier",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",apikey:b.cle},body:JSON.stringify({sorte:"bogue",ref})}).catch(()=>{});
  }catch(e){}
 }
 let enCours=false;
 async function vider(){
  if(enCours)return;enCours=true;
  try{
   for(;;){
    const file=lire(ATTENTE,[]);if(!file.length)break;
    if(!await envoyerUn(file[0]))break;
    avertir(file[0].id);
    ecrire(ATTENTE,lire(ATTENTE,[]).filter(x=>x.id!==file[0].id));
   }
  }catch(e){}
  enCours=false;
 }

 // ---------- la petite fenêtre (en haut, sans cacher la radio) ----------
 const css=document.createElement("style");
 css.textContent=`
#sg-fen{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:100000;width:min(440px,calc(100vw - 16px));max-height:min(76vh,620px);overflow:auto;box-sizing:border-box;padding:14px;border-radius:16px;border:1px solid #7dd3fc;background:#0b1426;color:#fff;font:15px/1.4 system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.6);text-align:left;user-select:text;-webkit-user-select:text}
#sg-fen[hidden],#sg-bandeau[hidden]{display:none!important}
#sg-fen h2{margin:0 0 8px;font-size:17px;font-weight:800}
#sg-fen p{margin:6px 0;font-size:12px;color:#cbd5e1}
#sg-fen .sg-sortes{display:flex;gap:6px;margin:6px 0}
#sg-fen button{font:700 14px system-ui,sans-serif;min-height:42px;padding:8px 14px;border-radius:11px;border:1px solid rgba(255,255,255,.3);background:rgba(15,23,42,.9);color:#fff;cursor:pointer}
#sg-fen button[aria-pressed="true"]{background:#0369a1;border-color:#bae6fd}
#sg-fen textarea,#sg-fen input{width:100%;box-sizing:border-box;font:16px system-ui,sans-serif;padding:10px;border-radius:11px;border:1px solid rgba(255,255,255,.3);background:#030a18;color:#fff;margin:4px 0}
#sg-fen .sg-bas{display:flex;gap:8px;margin-top:8px}
#sg-fen .sg-envoyer{background:#0369a1;border:0}
#sg-bandeau{position:fixed;left:50%;transform:translateX(-50%);z-index:4;max-width:calc(100vw - 16px);white-space:nowrap;padding:6px 12px;border-radius:999px;border:1px solid #f59e0b;background:rgba(69,26,3,.95);color:#fff;font:700 13px system-ui,sans-serif;cursor:pointer}
.rm-pied button[data-signaler]{font:inherit;color:inherit;background:none;border:0;padding:8px 10px;text-decoration:underline;cursor:pointer;text-shadow:inherit;min-height:36px}`;
 (document.head||document.documentElement).appendChild(css);

 let fen=null,sorte="bogue",declencheur=null;
 function construire(){
  fen=document.createElement("div");fen.id="sg-fen";fen.setAttribute("role","dialog");fen.setAttribute("aria-label","Signaler un problème");fen.hidden=true;
  fen.innerHTML='<h2>🐞 Signaler un problème</h2>'
   +'<div class="sg-sortes"><button type="button" data-sg-sorte="bogue" aria-pressed="true">Ça marche pas</button><button type="button" data-sg-sorte="idee" aria-pressed="false">J’ai une idée</button></div>'
   +'<textarea id="sg-texte" rows="4" maxlength="600" placeholder="Qu’est-ce qui s’est passé ? Sur quel bouton ?"></textarea>'
   +'<input id="sg-nom" maxlength="40" placeholder="Ton prénom (facultatif)">'
   +(jeu?'<label id="sg-photo" hidden style="display:block;margin:6px 0;font-size:13px"><input type="checkbox" id="sg-joindre" checked style="width:auto;margin:0 7px 0 0;vertical-align:middle">Joindre l’image de mon écran<img id="sg-img" alt="Aperçu de ton écran" style="display:block;width:100%;max-width:256px;border-radius:9px;margin-top:6px"></label>':'')
   +'<p>On joint ton type d’appareil'+(jeu?' pis l’endroit où t’es rendu dans le jeu':'')+' pour nous aider.</p>'
   +'<p id="sg-etat" role="status"></p>'
   +'<div class="sg-bas"><button type="button" class="sg-envoyer" data-sg="envoyer">Envoyer</button><button type="button" data-sg="fermer">Fermer</button></div>';
  fen.addEventListener("click",e=>{
   const s=e.target.closest("[data-sg-sorte]");
   if(s){sorte=s.dataset.sgSorte;fen.querySelectorAll("[data-sg-sorte]").forEach(b=>b.setAttribute("aria-pressed",b===s?"true":"false"));return}
   const b=e.target.closest("[data-sg]");if(!b)return;
   if(b.dataset.sg==="fermer")fermer();else envoyer();
  });
  fen.addEventListener("keydown",e=>{if(e.key==="Escape")fermer()});
  document.body.appendChild(fen);
 }
 // dans le jeu : une toute petite image de l'écran, prise au moment où on pèse sur le bouton
 const IMG=/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+\/=]{40,5000}$/;let image="";
 function ouvrir(){
  image="";if(jeu)try{const i=window.__j&&window.__j.photoEcran&&window.__j.photoEcran(4800);if(IMG.test(i||""))image=i}catch(e){}
  if(!fen)construire();
  if(jeu&&$("sg-photo")){$("sg-photo").hidden=!image;$("sg-photo").style.display=image?"block":"none";if(image){$("sg-img").src=image;$("sg-joindre").checked=true}}
  const m=qui();$("sg-nom").hidden=!!(m&&m.nom);
  $("sg-etat").textContent="";fen.querySelector(".sg-envoyer").disabled=false;fen.hidden=false;
  $("sg-bandeau")?.remove();
  setTimeout(()=>$("sg-texte").focus(),50);
 }
 function fermer(){if(fen)fen.hidden=true;if(declencheur&&declencheur.isConnected)declencheur.focus();declencheur=null}
 async function envoyer(){
  const txt=$("sg-texte").value.trim(),etat=$("sg-etat");
  if(txt.length<5){etat.textContent="Écris en quelques mots ce qui s’est passé.";return}
  const jour=new Date().toDateString(),c=lire(JOUR,{}),n=c.d===jour?c.n:0;
  if(n>=PAR_JOUR){etat.textContent="Tu as déjà envoyé 5 messages aujourd’hui. Merci ! Reviens demain.";return}
  const m=qui(),t=Date.now();
  const r={id:"bogue_"+t+"_"+Math.random().toString(36).slice(2,8),updated_at:new Date(t).toISOString(),
   payload:{t,sorte,txt:txt.slice(0,600),nom:(m&&m.nom||$("sg-nom").value.trim()).slice(0,40),uid:m?m.id:"",ou:ou().slice(0,80),app:appareil(),err:erreurs.slice()}};
  if(image&&$("sg-joindre")&&$("sg-joindre").checked)r.payload.img=image;
  ecrire(ATTENTE,lire(ATTENTE,[]).concat(r).slice(-10));ecrire(JOUR,{d:jour,n:n+1});
  fen.querySelector(".sg-envoyer").disabled=true;etat.textContent="Envoi…";
  await vider();
  const reste=lire(ATTENTE,[]).some(x=>x.id===r.id);
  etat.textContent=reste?"Merci ! La base ne répond pas tout de suite : ton message est gardé ici pis partira tout seul.":"✅ Merci ! Ton message est envoyé à l’administrateur.";
  $("sg-texte").value="";setTimeout(()=>{if(etat.isConnected&&/Merci/.test(etat.textContent))fermer()},reste?5000:2500);
 }
 document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-signaler]");if(b){e.preventDefault();declencheur=b;ouvrir()}});

 // ---------- dans le jeu : « en construction » ----------
 function avisJeu(){
  const haut=$("haut");
  // le bouton est pour les voisins connectés au site sur cet appareil
  if(haut&&qui()&&!$("sg-btn")){const b=document.createElement("button");b.id="sg-btn";b.type="button";b.setAttribute("data-signaler","");b.title="Jeu en construction : signaler un problème";b.textContent="🚧 Signaler";const compte=$("compte");haut.insertBefore(b,compte&&compte.parentNode===haut?compte:null)}
  const jour=new Date().toDateString();
  if(lire("rm_jeu_avis","")===jour||$("sg-bandeau"))return;
  const d=document.createElement("div");d.id="sg-bandeau";d.setAttribute("role","status");d.textContent="🚧 Jeu en construction";
  document.body.appendChild(d);
  const placer=()=>{if(d.isConnected&&haut)d.style.top=Math.round(haut.getBoundingClientRect().bottom+6)+"px"};
  placer();if(haut&&window.ResizeObserver)new ResizeObserver(placer).observe(haut);
  d.onclick=()=>d.remove();ecrire("rm_jeu_avis",jour);
  // le décompte commence quand le jeu est chargé, pas pendant l'attente
  let n=0;const att=setInterval(()=>{if(window.__j||++n>60){clearInterval(att);setTimeout(()=>d.remove(),10000)}},1000);
 }

 // ---------- panneau Admin du site ----------
 const isAdm=()=>{try{const m=getCurrentUser();return !!(m&&(m.role==="admin"||state.isAdminSession||m.id==="u-fred"))}catch(e){return false}};
 let liste=null,charge=0;
 async function charger(){
  const b=reglages();charge=Date.now();
  try{
   const r=await fetch(b.url+"/rest/v1/voisins_state?id=like.bogue_*&payload->>regle=is.null&select=id,payload&order=id.desc&limit=100",{headers:{apikey:b.cle,Authorization:"Bearer "+b.cle}});
   if(!r.ok)throw 0;
   liste=(await r.json()).filter(x=>x&&String(x.id).startsWith("bogue_")&&x.payload);
  }catch(e){liste=null}
  peindreAdmin();
 }
 const quand=t=>{try{return new Date(t).toLocaleString("fr-CA",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}catch(e){return""}};
 function peindreAdmin(){
  const box=$("bg-box");if(!box)return;
  box.style.display=isAdm()?"":"none";if(!isAdm())return;
  const ouverts=(liste||[]).filter(x=>!x.payload.regle),bd=$("bg-bd");
  bd.textContent=ouverts.length?ouverts.length+" à voir":"";bd.className="md-badge"+(ouverts.length?" warn":"");
  if(!box.open)return;
  $("bg-body").innerHTML=liste===null?'<p>La base ne répond pas pour le moment. Les signalements sont gardés et apparaîtront plus tard.</p><button type="button" class="btn-soft" data-bg="relire">Réessayer</button>'
   :(ouverts.length?ouverts.map(x=>{const p=x.payload;return '<div class="bg-item"><div><b>'+(p.sorte==="idee"?"💡 Idée":"🐞 Problème")+'</b> · '+esc(p.nom||"quelqu’un")+' · '+esc(quand(p.t))+'</div><div class="bg-txt">'+esc(p.txt)+'</div>'+(IMG.test(p.img||"")?'<img class="bg-img" alt="Écran du voisin" src="'+p.img+'">':'')+'<div class="bg-info">'+esc(p.ou||"")+' · '+esc(p.app||"")+(Array.isArray(p.err)&&p.err.length?'<br>Erreurs : '+esc(p.err.join(" | ")):'')+'</div><button type="button" class="btn-soft !text-xs" data-bg="regle" data-id="'+esc(x.id)+'">✓ Réglé</button></div>'}).join(""):'<p>Aucun problème à régler. 👍</p>')+'<button type="button" class="btn-soft !text-xs" data-bg="relire">🔄 Actualiser</button>';
 }
 async function regler(id){
  const x=(liste||[]).find(v=>v.id===id);if(!x)return;
  const b=reglages(),payload=Object.assign({},x.payload,{regle:Date.now()});
  try{
   const r=await fetch(b.url+"/rest/v1/voisins_state?id=eq."+encodeURIComponent(id),{method:"PATCH",headers:{"Content-Type":"application/json",apikey:b.cle,Authorization:"Bearer "+b.cle,Prefer:"return=minimal"},body:JSON.stringify({payload,updated_at:new Date().toISOString()})});
   if(!r.ok)throw 0;x.payload=payload;
  }catch(e){try{showToast("La base ne répond pas : réessaie plus tard.")}catch(z){}}
  peindreAdmin();
 }
 function ajouterAdmin(){
  const modal=$("admin-modal");if(!modal||$("bg-box")||!isAdm())return;
  const d=document.createElement("details");d.id="bg-box";d.className="md-box";
  d.innerHTML='<summary><span>🐞 Problèmes signalés</span><span class="md-badge" id="bg-bd"></span></summary><div class="md-b" id="bg-body"></div>';
  const st=document.createElement("style");st.textContent="#bg-box .bg-img{display:block;width:100%;max-width:320px;border-radius:9px;margin:6px 0}#bg-box .bg-item{padding:10px 0;border-bottom:1px solid rgba(255,255,255,.14)}#bg-box .bg-txt{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0;font-size:14px;color:#fff}#bg-box .bg-info{font-size:11px;color:#94a3b8;overflow-wrap:anywhere;margin-bottom:6px}";
  d.appendChild(st);
  const ancre=$("rp-box")||$("sj-box")||$("st-box");
  if(ancre)ancre.insertAdjacentElement("beforebegin",d);
  else{const panel=modal.firstElementChild,tete=panel&&panel.firstElementChild;if(!tete)return;tete.insertAdjacentElement("afterend",d)}
  d.addEventListener("toggle",()=>{if(d.open)charger()});
  d.addEventListener("click",e=>{const b=e.target.closest("[data-bg]");if(!b)return;if(b.dataset.bg==="relire")charger();else regler(b.dataset.id)});
  peindreAdmin();
 }
 let prevenu=false;
 function surveiller(){
  if(jeu||!isAdm())return;
  ajouterAdmin();
  const m=$("admin-modal"),ouvert=m&&!m.classList.contains("hidden");
  if(Date.now()-charge>(ouvert?60000:20*60000)){
   charger().then(()=>{const n=(liste||[]).filter(x=>!x.payload.regle).length;if(n&&!prevenu){prevenu=true;try{showToast("🐞 "+n+(n>1?" problèmes signalés":" problème signalé")+" : voir le panneau Admin")}catch(e){}}});
  }
 }

 window.rmSignaler={ouvrir,vider};
 const demarrer=()=>{
  if(jeu){avisJeu()}
  else{const ra=window.renderAll;if(typeof ra==="function")window.renderAll=function(){const r=ra.apply(this,arguments);try{ajouterAdmin();peindreAdmin()}catch(e){}return r};
   setTimeout(surveiller,6000);setInterval(()=>{if(!document.hidden)surveiller()},15000);
   document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#open-admin-btn"))setTimeout(()=>{ajouterAdmin();charger()},400)})}
  setTimeout(vider,4000);addEventListener("online",vider);setInterval(()=>{if(!document.hidden&&lire(ATTENTE,[]).length)vider()},5*60000);
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",demarrer);else demarrer();
})();
