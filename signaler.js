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

 // les derniers boutons pesés pis les derniers messages du jeu : ça dit ce que la personne faisait. Jamais ce qui est écrit dans une case
 const actes=[],dits=[],T0=Date.now();
 const acte=t=>{const q=Math.round((Date.now()-T0)/1000),d=actes[actes.length-1];if(d&&d[1]===t){d[0]=q;d[2]=(d[2]||1)+1;return}actes.push([q,t]);if(actes.length>18)actes.shift()};
 addEventListener("click",e=>{try{const c=e.target;if(!c||!c.closest||c.closest("#sg-fen,#admin-modal"))return;const b=c.closest("button,a,summary,label,[role=button]");if(b)acte("["+(b.id||b.className.toString().split(" ")[0]||b.tagName.toLowerCase())+"] "+(b.getAttribute("aria-label")||b.textContent||"").replace(/\s+/g," ").trim().slice(0,26));else if(c.tagName==="CANVAS")acte("écran "+Math.round(e.clientX)+","+Math.round(e.clientY))}catch(x){}},true);
 if(jeu)setTimeout(()=>{const t=$("toast");if(t&&window.MutationObserver)new MutationObserver(()=>{const m=t.textContent.trim();if(m&&!t.hidden&&(!dits.length||dits[dits.length-1][1]!==m)){dits.push([Math.round((Date.now()-T0)/1000),m.slice(0,110)]);if(dits.length>5)dits.shift()}}).observe(t,{childList:true,characterData:true,subtree:true})},3000);
 // combien d'images par seconde pendant que la fenêtre est ouverte
 let ips=0;function compterImages(){if(!jeu)return;let n=0,t=performance.now(),d=t,pire=0;ips=0;const f=q=>{pire=Math.max(pire,q-d);d=q;n++;if(q-t<2200)requestAnimationFrame(f);else ips=Math.round(n/((q-t)/1000))+" par s, pire "+Math.round(pire)+" ms"};requestAnimationFrame(f)}
 const poids=o=>new TextEncoder().encode(JSON.stringify(o)).length;
 // tout ce qui aide à réparer, sans rien de personnel
 function bilan(){
  const t=Math.round((Date.now()-T0)/1000),o={};
  try{if(jeu&&window.__j&&window.__j.bilan)Object.assign(o,window.__j.bilan())}catch(e){o.bilan="raté : "+e.message}
  if(ips)o.images=ips;o.ouvert=t+" s";if(innerWidth>innerHeight)o.sens="couché";
  try{const c=navigator.connection;if(c&&c.effectiveType)o.reseau=c.effectiveType+(c.saveData?" (économie)":"");if(!navigator.onLine)o.reseau="coupé"}catch(e){}
  o.fait=actes.map(a=>"-"+(t-a[0])+"s "+a[1]+(a[2]?" ×"+a[2]:""));if(dits.length)o.dit=dits.map(a=>"-"+(t-a[0])+"s "+a[1]);
  return o;
 }
 function reglages(){
  const s=lire(CLE_SITE,null)||{},c=s.config||{};
  const url=String(c.supabaseUrl||"").trim().replace(/\/+$/,""),cle=String(c.supabaseKey||"").trim();
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&cle?{url,cle}:BASE;
 }
 function qui(){
  const s=lire(CLE_SITE,null),m=s&&s.currentUserId&&(s.users||[]).find(u=>u&&u.id===s.currentUserId);
  return m?{id:String(m.id),nom:String(m.name||"")}:null;
 }
 // un VIP du jeu aide à tester : sa limite par jour est ben plus haute
 const vip=()=>{const m=qui();if(!m)return false;const r=((lire(CLE_SITE,null)||{}).rs||{})[m.id],c=lire("chezmoi_vip",null);return c&&c.id===m.id&&!(r&&+r.t>+c.t)?c.v===1:!!(r&&+r.vip===1)};
 const limite=()=>vip()?60:PAR_JOUR;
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
    if(!/_i\d+$/.test(file[0].id))avertir(file[0].id);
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
#sg-fen textarea[hidden]{display:none}#sg-fen #sg-plus{display:block;width:100%;margin:4px 0}#sg-fen #sg-plus[aria-expanded=true]{background:#0369a1;border-color:#bae6fd}
#sg-fen button{font:700 14px system-ui,sans-serif;min-height:42px;padding:8px 14px;border-radius:11px;border:1px solid rgba(255,255,255,.3);background:rgba(15,23,42,.9);color:#fff;cursor:pointer}
#sg-fen button[aria-pressed="true"]{background:#0369a1;border-color:#bae6fd}
#sg-fen textarea,#sg-fen input{width:100%;box-sizing:border-box;font:16px system-ui,sans-serif;padding:10px;border-radius:11px;border:1px solid rgba(255,255,255,.3);background:#030a18;color:#fff;margin:4px 0}
#sg-fen .sg-bas{display:flex;gap:8px;margin-top:8px}
#sg-fen .sg-envoyer{background:#0369a1;border:0}
#sg-bandeau{position:fixed;left:50%;transform:translateX(-50%);z-index:4;max-width:calc(100vw - 16px);white-space:nowrap;padding:6px 12px;border-radius:999px;border:1px solid #f59e0b;background:rgba(69,26,3,.95);color:#fff;font:700 13px system-ui,sans-serif;cursor:pointer}
.rm-pied button[data-signaler]{font:inherit;color:inherit;background:none;border:0;padding:8px 10px;text-decoration:underline;cursor:pointer;text-shadow:inherit;min-height:36px}`;
 (document.head||document.documentElement).appendChild(css);

 let fen=null,declencheur=null;
 function construire(){
  fen=document.createElement("div");fen.id="sg-fen";fen.setAttribute("role","dialog");fen.setAttribute("aria-label","Signaler un problème");fen.hidden=true;
  fen.innerHTML='<h2>🐞 Signaler un problème</h2>'
   +'<textarea id="sg-texte" rows="4" maxlength="600" aria-label="Le problème" placeholder="Qu’est-ce qui marche pas ? Sur quel bouton ?"></textarea>'
   +'<button type="button" id="sg-plus" data-sg="idee" aria-expanded="false" aria-controls="sg-idee">💡 J’ai une idée aussi</button>'
   +'<textarea id="sg-idee" rows="3" maxlength="600" hidden aria-label="Ton idée" placeholder="Ton idée : comment ça serait mieux ?"></textarea>'
   +'<input id="sg-nom" maxlength="40" placeholder="Ton prénom (facultatif)">'
   +(jeu?'<label id="sg-photo" hidden style="display:block;margin:6px 0;font-size:13px"><input type="checkbox" id="sg-joindre" checked style="width:auto;margin:0 7px 0 0;vertical-align:middle">Joindre l’image de mon écran<img id="sg-img" alt="Aperçu de ton écran" style="display:block;width:100%;max-width:256px;border-radius:9px;margin-top:6px"></label>':'')
   +'<p>Pour nous aider à réparer, on joint ton type d’appareil, les derniers boutons que t’as pesés'+(jeu?', l’endroit où t’es rendu pis les réglages du jeu':'')+'. Jamais ce que t’as écrit ailleurs.</p>'
   +'<p id="sg-etat" role="status"></p>'
   +'<div class="sg-bas"><button type="button" class="sg-envoyer" data-sg="envoyer">Envoyer</button><button type="button" data-sg="fermer">Fermer</button></div>';
  fen.addEventListener("click",e=>{
   const b=e.target.closest("[data-sg]");if(!b)return;
   if(b.dataset.sg==="fermer")fermer();else if(b.dataset.sg==="idee")ideeOn($("sg-idee").hidden);else envoyer();
  });
  fen.addEventListener("keydown",e=>{if(e.key==="Escape")fermer()});
  document.body.appendChild(fen);
 }
 // dans le jeu : une toute petite image de l'écran, prise au moment où on pèse sur le bouton
 const IMG=/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+\/=]{40,40000}$/;let image="";
 function ouvrir(){
  image="";if(jeu)try{const i=window.__j&&window.__j.photoEcran&&window.__j.photoEcran(26000);if(IMG.test(i||""))image=i}catch(e){}
  if(!fen)construire();
  if(jeu&&$("sg-photo")){$("sg-photo").hidden=!image;$("sg-photo").style.display=image?"block":"none";if(image){$("sg-img").src=image;$("sg-joindre").checked=true}}
  const m=qui();$("sg-nom").hidden=!!(m&&m.nom);
  $("sg-etat").textContent="";fen.querySelector(".sg-envoyer").disabled=false;fen.hidden=false;
  $("sg-bandeau")?.remove();
  ideeOn(false);$("sg-idee").value="";compterImages();setTimeout(()=>$("sg-texte").focus(),50);
 }
 // la case « idée » s’ouvre en dessous du problème ; les deux partent ensemble. La refermer l’enlève du message
 function ideeOn(v){const i=$("sg-idee"),b=$("sg-plus");i.hidden=!v;b.setAttribute("aria-expanded",v?"true":"false");b.textContent=v?"💡 Ton idée part avec le message (touche pour l’enlever)":"💡 J’ai une idée aussi";if(v)setTimeout(()=>i.focus(),40)}
 function fermer(){if(fen)fen.hidden=true;if(declencheur&&declencheur.isConnected)declencheur.focus();declencheur=null}
 async function envoyer(){
  const txt=$("sg-texte").value.trim(),idee=$("sg-idee").hidden?"":$("sg-idee").value.trim(),etat=$("sg-etat"),pb=txt.length>=5,id_=idee.length>=5;
  if(!pb&&!id_){etat.textContent="Écris en quelques mots ce qui s’est passé, ou ton idée.";return}
  const jour=new Date().toDateString(),c=lire(JOUR,{}),n=c.d===jour?c.n:0;
  if(n>=limite()){etat.textContent="Tu as déjà envoyé "+limite()+" messages aujourd’hui. Merci ! Reviens demain.";return}
  const m=qui(),t=Date.now(),id="bogue_"+t+"_"+Math.random().toString(36).slice(2,8),quand=new Date(t).toISOString();
  const p={t,sorte:pb?"bogue":"idee",txt:(pb?txt:idee).slice(0,600),nom:(m&&m.nom||$("sg-nom").value.trim()).slice(0,40),uid:m?m.id:"",ou:ou().slice(0,80),app:appareil(),err:erreurs.slice(),dx:bilan()};
  if(pb&&id_)p.idee=idee.slice(0,600);
  // la base prend 8 000 octets par rangée : si ça dépasse, on enlève le moins utile en premier
  for(let k=0;k<20&&poids(p)>7200;k++){const d=p.dx;if(!d)break;if(d.proche)delete d.proche;else if(d.char&&d.char.r)delete d.char.r;else if(d.fait&&d.fait.length>6)d.fait=d.fait.slice(-6);else if(p.err.length>1)p.err.shift();else if(d.dit)delete d.dit;else delete p.dx}
  // l'image voyage dans ses rangées à elle, avant le message
  const L=[];if(image&&$("sg-joindre")&&$("sg-joindre").checked)for(let k=0;k<image.length;k+=7000)L.push({id:id+"_i"+L.length,updated_at:quand,payload:{regle:1,img:image.slice(k,k+7000)}});
  if(L.length)p.ni=L.length;L.push({id,updated_at:quand,payload:p});
  ecrire(ATTENTE,lire(ATTENTE,[]).concat(L).slice(-48));ecrire(JOUR,{d:jour,n:n+1});
  fen.querySelector(".sg-envoyer").disabled=true;etat.textContent="Envoi…";
  await vider();
  const reste=lire(ATTENTE,[]).some(x=>x.id===id);
  etat.textContent=reste?"Merci ! La base ne répond pas tout de suite : ton message est gardé ici pis partira tout seul.":"✅ Merci ! Ton message est envoyé à l’administrateur.";
  $("sg-texte").value="";setTimeout(()=>{if(etat.isConnected&&/Merci/.test(etat.textContent))fermer()},reste?5000:2500);
 }
 // la liste d'essais d'un VIP : coupée en bouts que la base accepte, pis rangée avec les signalements dans l'Admin
 async function envoyerListe(texte,nom){
  const m=qui(),L=[],lignes=String(texte||"").replace(/\r/g,"").split("\n");let b="";
  for(const l of lignes){if((b+l).length>2600){L.push(b);b=""}b+=l.slice(0,900)+"\n"}if(b.trim())L.push(b);
  const t=Date.now(),ids=[];
  L.slice(0,8).forEach((txt,i,T)=>{const r={id:"bogue_"+(t+i)+"_"+Math.random().toString(36).slice(2,8),updated_at:new Date(t).toISOString(),payload:{t:t+i,sorte:"liste",txt:(T.length>1?"("+(i+1)+" de "+T.length+") ":"")+txt,nom:(m&&m.nom||nom||"").slice(0,40),uid:m?m.id:"",ou:"Liste d’essais",app:appareil(),err:erreurs.slice()}};ids.push(r.id);ecrire(ATTENTE,lire(ATTENTE,[]).concat(r).slice(-48))});
  await vider();return !lire(ATTENTE,[]).some(x=>ids.includes(x.id));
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
  peindreAdmin(true);
 }
 const quand=t=>{try{return new Date(t).toLocaleString("fr-CA",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}catch(e){return""}};
 // l'image : dans la rangée (les vieux signalements) ou en bouts à côté ; lue juste une fois
 const images=new Map();
 async function imageDe(x){
  const p=x.payload;if(IMG.test(p.img||""))return p.img;if(!p.ni)return "";if(images.has(x.id))return images.get(x.id);
  const b=reglages();
  try{const r=await fetch(b.url+"/rest/v1/voisins_state?id=like."+encodeURIComponent(x.id+"_i*")+"&select=id,payload&order=id.asc&limit=12",{headers:{apikey:b.cle,Authorization:"Bearer "+b.cle}});
   if(!r.ok)return "";const u=(await r.json()).filter(y=>/_i\d+$/.test(y.id)).sort((a,c)=>+a.id.split("_i").pop()-+c.id.split("_i").pop()).map(y=>y.payload&&y.payload.img||"").join("");
   const v=IMG.test(u)?u:"";images.set(x.id,v);return v}catch(e){return ""}
 }
 const SORTE={idee:"💡 Idée",liste:"🧪 Liste d’essais",bogue:"🐞 Problème"};
 const ligne=(k,v)=>Array.isArray(v)&&typeof v[0]==="string"?k+" :\n  "+v.join("\n  "):k+" : "+(v&&typeof v==="object"?JSON.stringify(v):v);
 // tout le signalement en texte : ça se colle ou ça se glisse dans la conversation avec Claude
 function pourClaude(x,img){
  const p=x.payload,L=["=== SIGNALEMENT POUR CLAUDE ===","Numéro : "+x.id,"De : "+(p.nom||"quelqu’un")+", le "+new Date(p.t).toLocaleString("fr-CA",{dateStyle:"long",timeStyle:"medium"})];
  L.push(p.sorte==="liste"?"LISTE D’ESSAIS :\n"+p.txt:(p.sorte==="idee"?"IDÉE : « ":"PROBLÈME : « ")+p.txt+" »");if(p.idee)L.push("IDÉE : « "+p.idee+" »");
  L.push("Où : "+(p.ou||"?"),"Appareil : "+(p.app||"?"));if(Array.isArray(p.err)&&p.err.length)L.push("Erreurs du navigateur :\n  "+p.err.join("\n  "));
  if(p.dx&&typeof p.dx==="object"){L.push("","--- détails ---");for(const k in p.dx)L.push(ligne(k,p.dx[k]))}
  if(img)L.push("","--- image de l’écran ---",img);L.push("=== FIN ===");return L.join("\n");
 }
 const nomFichier=x=>{const d=new Date(x.payload.t),z=n=>String(n).padStart(2,"0");return "Signalement_"+String(x.payload.nom||"voisin").normalize("NFD").replace(/[^A-Za-z0-9]+/g,"")+"_"+d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())+"_"+z(d.getHours())+"h"+z(d.getMinutes())+".txt"};
 function telecharger(nom,t){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([t],{type:"text/plain;charset=utf-8"}));a.href=u;a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)}
 async function prendre(b,quoi){
  const L=quoi==="tout"?(liste||[]).filter(x=>!x.payload.regle):(liste||[]).filter(x=>x.id===b.dataset.id);if(!L.length)return;
  const vieux=b.textContent;b.disabled=true;b.textContent="Une seconde…";
  const T=[];for(const x of L)T.push(pourClaude(x,await imageDe(x)));const t=T.join("\n\n");let fini="";
  if(quoi==="copier"){try{await navigator.clipboard.writeText(t);fini="✅ Copié ! Colle-le à Claude"}catch(e){telecharger(nomFichier(L[0]),t);fini="📄 Ça copie pas ici : c’est dans tes téléchargements"}}
  else{telecharger(quoi==="tout"?"Signalements_"+L.length+".txt":nomFichier(L[0]),t);fini="✅ Dans tes téléchargements : glisse-le à Claude"}
  b.disabled=false;b.textContent=fini;setTimeout(()=>{if(b.isConnected)b.textContent=vieux},4500);
 }
 let dessine="";
 function peindreAdmin(force){
  const box=$("bg-box");if(!box)return;
  box.style.display=isAdm()?"":"none";if(!isAdm())return;
  const ouverts=(liste||[]).filter(x=>!x.payload.regle),bd=$("bg-bd");
  bd.textContent=ouverts.length?ouverts.length+" à voir":"";bd.className="md-badge"+(ouverts.length?" warn":"");
  if(!box.open){dessine="";return}
  const sig=(liste===null?"panne":"")+ouverts.map(x=>x.id).join();if(sig===dessine&&!force)return;dessine=sig; // rien de neuf : on redessine pas (les détails ouverts restent ouverts)
  const bt=(q,t,id)=>'<button type="button" class="btn-soft !text-xs" data-bg="'+q+'"'+(id?' data-id="'+esc(id)+'"':'')+'>'+t+'</button>';
  $("bg-body").innerHTML=liste===null?'<p>La base ne répond pas pour le moment. Les signalements sont gardés et apparaîtront plus tard.</p>'+bt("relire","Réessayer")
   :(ouverts.length?(ouverts.length>1?'<div class="bg-b">'+bt("tout","📦 Tous les "+ouverts.length+" dans un fichier, pour Claude")+'</div>':'')+ouverts.map(x=>{const p=x.payload,d=p.dx&&typeof p.dx==="object"?Object.keys(p.dx).map(k=>ligne(k,p.dx[k])).join("\n"):"";return '<div class="bg-item"><div><b>'+(SORTE[p.sorte]||SORTE.bogue)+'</b> · '+esc(p.nom||"quelqu’un")+' · '+esc(quand(p.t))+'</div><div class="bg-txt">'+esc(p.txt)+'</div>'+(p.idee?'<div class="bg-txt bg-idee">💡 '+esc(p.idee)+'</div>':'')+'<div class="bg-im" data-im="'+esc(x.id)+'"></div><div class="bg-info">'+esc(p.ou||"")+' · '+esc(p.app||"")+(Array.isArray(p.err)&&p.err.length?'<br>Erreurs : '+esc(p.err.join(" | ")):'')+'</div>'+(d?'<details class="bg-dx"><summary>🔧 Les détails techniques</summary><pre>'+esc(d)+'</pre></details>':'')+'<div class="bg-b">'+bt("copier","📋 Copier pour Claude",x.id)+bt("fichier","📄 Le fichier",x.id)+bt("regle","✓ Réglé",x.id)+'</div></div>'}).join(""):'<p>Aucun problème à régler. 👍</p>')+bt("relire","🔄 Actualiser");
  ouverts.forEach(async x=>{if(!x.payload.img&&!x.payload.ni)return;const u=await imageDe(x),z=[...document.querySelectorAll("#bg-body [data-im]")].find(e=>e.dataset.im===x.id);if(u&&z&&!z.firstChild){const i=new Image();i.className="bg-img";i.alt="Écran de la personne";i.src=u;z.appendChild(i)}});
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
  const st=document.createElement("style");st.textContent="#bg-box .bg-img{display:block;width:100%;max-width:420px;border-radius:9px;margin:6px 0}#bg-box .bg-item{padding:10px 0;border-bottom:1px solid rgba(255,255,255,.14)}#bg-box .bg-txt{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0;font-size:14px;color:#fff}#bg-box .bg-idee{border-left:3px solid #facc15;padding-left:8px}#bg-box .bg-b{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#bg-box .bg-dx{margin:0 0 6px;font-size:12px}#bg-box .bg-dx pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;color:#cbd5e1;margin:4px 0}#bg-box .bg-info{font-size:11px;color:#94a3b8;overflow-wrap:anywhere;margin-bottom:6px}";
  d.appendChild(st);
  const ancre=$("rp-box")||$("sj-box")||$("st-box");
  if(ancre)ancre.insertAdjacentElement("beforebegin",d);
  else{const panel=modal.firstElementChild,tete=panel&&panel.firstElementChild;if(!tete)return;tete.insertAdjacentElement("afterend",d)}
  d.addEventListener("toggle",()=>{if(d.open)charger()});
  d.addEventListener("click",e=>{const b=e.target.closest("[data-bg]");if(!b)return;const q=b.dataset.bg;if(q==="relire")charger();else if(q==="regle")regler(b.dataset.id);else prendre(b,q)});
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

 window.rmSignaler={ouvrir,vider,liste:envoyerListe,vip};
 const demarrer=()=>{
  if(jeu){avisJeu()}
  else{const ra=window.renderAll;if(typeof ra==="function")window.renderAll=function(){const r=ra.apply(this,arguments);try{ajouterAdmin();peindreAdmin()}catch(e){}return r};
   setTimeout(surveiller,6000);setInterval(()=>{if(!document.hidden)surveiller()},15000);
   document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#open-admin-btn"))setTimeout(()=>{ajouterAdmin();charger()},400)})}
  setTimeout(vider,4000);addEventListener("online",vider);setInterval(()=>{if(!document.hidden&&lire(ATTENTE,[]).length)vider()},5*60000);
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",demarrer);else demarrer();
})();
