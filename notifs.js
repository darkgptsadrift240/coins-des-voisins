/* Notifications sur téléphone et ordinateur (iPhone avec l'icône sur l'écran d'accueil, Android, Chromebook, Windows, Mac).
   S'affiche seulement quand les vrais comptes sont actifs et que la fonction « notifier » répond.
   Rien ne part sans que la personne ait touché « Activer » sur son appareil. */
(function(){
 "use strict";
 const C=window.rmComptes,zoneMere=document.getElementById("notif-popover");
 if(!C||!zoneMere||window.rmNotifs)return;
 const $=id=>document.getElementById(id);
 const lire=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
 const ecrire=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const toast=t=>{try{showToast(t)}catch(e){}};
 const ICI="rm_push_v1",CLE="rm_push_cle_v1",FILE="rm_push_file_v1",ALLER="rm_push_aller",FONCTION="/functions/v1/notifier";
 const moi=()=>{try{const m=getCurrentUser();return m&&!(window.rmIsFriend?rmIsFriend(m):m.realm==="amis")?m:null}catch(e){return null}};
 const pret=()=>C.actif()&&!!C.ses()&&!!moi();
 const admin=()=>(C.ses()||{}).role==="admin";

 // ---------- quel appareil ? ----------
 const ua=navigator.userAgent,ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),ios=/iPhone|iPod/.test(ua)||ipad;
 const icone=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches;
 const dansApp=/FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|GSA\//.test(ua);
 const nomApp=ipad?"cet iPad":ios?"cet iPhone":/Android/.test(ua)?(/Mobile/.test(ua)?"ce téléphone":"cette tablette"):"cet ordinateur";
 const possible=()=>window.isSecureContext&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
 function vieuxIos(){const v=ua.match(/OS (\d+)_(\d+)/)||ua.match(/Version\/(\d+)\.(\d+)/);return !!v&&(+v[1]<16||(+v[1]===16&&+v[2]<4))}

 // ---------- la fonction « notifier » ----------
 // la clé publique est gardée 7 jours sur l'appareil
 const g0=lire(CLE,null);let cle=g0&&g0.k&&Date.now()-g0.t<6048e5?g0.k:null,cherche=null,absent=false;
 function trouverCle(){
  if(cle||absent)return Promise.resolve(cle);
  return cherche=cherche||C.appel(FONCTION).then(async r=>{
   const j=r.ok?await r.json():null;
   if(j&&/^[A-Za-z0-9_-]{87}$/.test(j.cle||"")){cle=j.cle;ecrire(CLE,{k:cle,t:Date.now()})}else if(r.status===404)absent=true;
   return cle;
  }).catch(()=>null).finally(()=>{cherche=null;if(cle)peindre()});
 }
 const octets=t=>Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
 async function rpc(nom,corps){const s=await C.jeton();if(!s)return null;return C.appel("/rest/v1/rpc/"+nom,{methode:"POST",jeton:s.a,corps})}

 // ---------- s'abonner sur cet appareil ----------
 const enregistrer=()=>navigator.serviceWorker.register("sw.js",{scope:"./"}).then(()=>navigator.serviceWorker.ready);
 async function souscrire(reg,neuf){
  const o={userVisibleOnly:true,applicationServerKey:octets(cle)};
  let a=await reg.pushManager.getSubscription();
  const vieille=a&&a.options&&a.options.applicationServerKey; // faite avec une autre clé : elle ne marcherait plus
  if(a&&(neuf||(vieille&&String(new Uint8Array(vieille))!==String(octets(cle))))){await a.unsubscribe().catch(()=>{});a=null}
  if(a)return a;
  try{return await reg.pushManager.subscribe(o)}
  catch(e){ // un vieil abonnement avec une autre clé bloque la place
   const v=await reg.pushManager.getSubscription();if(!v)throw e;
   await v.unsubscribe();return reg.pushManager.subscribe(o);
  }
 }
 async function inscrire(a,regl){
  const j=a.toJSON(),r=await rpc("push_abonner",{p_endpoint:a.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_alertes:!!regl.al,p_messages:!!regl.me,p_gestion:!!regl.ge});
  if(!r||!r.ok)return false;
  ecrire(ICI,{uid:C.ses().code,al:!!regl.al,me:!!regl.me,ge:!!regl.ge,vu:Date.now(),ep:a.endpoint});
  return true;
 }
 const actif=()=>{const i=lire(ICI,null),s=C.ses();return !!(i&&s&&i.uid===s.code&&possible()&&Notification.permission==="granted")};

 let occupe=false;
 async function activer(){
  if(occupe||!pret())return;
  occupe=true;peindre();
  try{
   // la question du téléphone doit partir tout de suite avec le toucher (iPhone l'exige)
   const oui=await Notification.requestPermission();
   if(oui!=="granted"){toast(oui==="denied"?"🔕 Ton appareil a bloqué les notifications.":"Notifications pas activées.");return}
   await trouverCle();if(!cle)throw new Error("cle");
   const a=await souscrire(await enregistrer());
   if(!await inscrire(a,{al:1,me:1,ge:1}))throw new Error("inscription");
   toast("✅ Notifications activées. Tu vas en recevoir une d’essai.");
   await essayer(true);
  }catch(e){
   toast(e&&e.name==="AbortError"?"⚠️ Ton navigateur bloque les notifications. Essaie avec Chrome, Edge ou Firefox.":"⚠️ Pas réussi à les activer. Réessaie dans une minute.");
  }finally{occupe=false;peindre()}
 }
 async function arreter(){
  const i=lire(ICI,null);ecrire(ICI,null);peindre();
  try{
   const reg=await navigator.serviceWorker.getRegistration("./"),a=reg&&await reg.pushManager.getSubscription(),ep=(a&&a.endpoint)||(i&&i.ep);
   if(ep)await rpc("push_desabonner",{p_endpoint:ep});
   if(a)await a.unsubscribe();
  }catch(e){}
  toast("🔕 Notifications arrêtées sur "+nomApp+".");
 }
 async function essayer(discret){
  try{
   const reg=await navigator.serviceWorker.ready;let a=await reg.pushManager.getSubscription();
   for(let tour=0;tour<2;tour++){
    if(!a){a=await souscrire(reg);await inscrire(a,lire(ICI,{al:1,me:1,ge:1}))}
    const r=await demander("essai",a.endpoint),j=await r.json().catch(()=>({}));
    if(r.ok&&j.envoyes){if(!discret)toast("Envoyée. Elle arrive dans quelques secondes.");return}
    if(r.status===429){toast("⏳ Assez d’essais pour l’instant. Réessaie plus tard.");return}
    if(!tour&&(j.morts||r.status===410)){a=await souscrire(reg,true);await inscrire(a,lire(ICI,{al:1,me:1,ge:1}));continue} // abonnement périmé : on en refait un
    break;
   }
   toast("⚠️ L’essai n’a pas passé. Réessaie dans une minute.");
  }catch(e){toast("⚠️ L’essai n’a pas passé. Réessaie dans une minute.")}
 }
 // à chaque ouverture : l'abonnement tient-il encore ? (les téléphones en perdent parfois)
 let verifie="";
 async function verifier(){
  const i=lire(ICI,null),s=C.ses();if(!i||!s||!pret()||!possible()||verifie===s.code)return;
  verifie=s.code;
  try{
   if(i.uid!==s.code){ // une autre personne utilise l'appareil : l'ancien abonnement s'arrête
    ecrire(ICI,null);
    const reg=await navigator.serviceWorker.getRegistration("./"),a=reg&&await reg.pushManager.getSubscription();if(a)await a.unsubscribe();
    peindre();return;
   }
   if(Notification.permission!=="granted"){ecrire(ICI,null);peindre();return}
   await trouverCle();if(!cle)return;
   const a=await souscrire(await enregistrer());
   if(a.endpoint!==i.ep||Date.now()-(i.vu||0)>864e5)await inscrire(a,i);
  }catch(e){}
 }

 // ---------- avertir les autres : attend que la base ait reçu la chose, puis réessaie doucement ----------
 async function demander(sorte,ref,jeton){
  const s=jeton?{a:jeton}:await C.jeton();if(!s)throw new Error("session");
  return C.appel(FONCTION,{methode:"POST",jeton:s.a,corps:{sorte,ref}});
 }
 const DELAIS=[1500,3000,6000,15000,30000,60000,120000,300000];
 let minuterie=0,enVoie=false;
 function prevenir(sorte,ref,vite){
  if(!C.actif()||absent)return;
  const f=lire(FILE,[]);if(f.some(x=>x.s===sorte&&x.r===ref))return;
  f.push({s:sorte,r:ref,t:Date.now(),e:0,q:Date.now()+(vite?0:DELAIS[0])});ecrire(FILE,f.slice(-30));planifier();
 }
 function planifier(){
  clearTimeout(minuterie);const f=lire(FILE,[]);if(!f.length)return;
  minuterie=setTimeout(vider,Math.max(50,Math.min(...f.map(x=>x.q))-Date.now()));
 }
 async function vider(){
  if(enVoie||!pret())return;
  enVoie=true;
  try{
   for(const x of lire(FILE,[])){
    if(x.q>Date.now())continue;
    let garde=false;
    if(Date.now()-x.t<33e5){
     try{const r=await demander(x.s,x.r);garde=r.status===409||r.status>=500;if(r.status===404){absent=true;ecrire(FILE,[]);return}}
     catch(e){garde=true}
    }
    const f=lire(FILE,[]),i=f.findIndex(y=>y.s===x.s&&y.r===x.r);if(i<0)continue;
    if(garde&&f[i].e<DELAIS.length-1){f[i].e++;f[i].q=Date.now()+DELAIS[f[i].e]}else f.splice(i,1);
    ecrire(FILE,f);
   }
  }finally{enVoie=false;planifier()}
 }
 addEventListener("online",()=>setTimeout(vider,3000));
 window.rmAlerteLancee=a=>prevenir("alerte",a.id);
 // les rendez-vous : on regarde ce qui vient de changer quand le site enregistre
 const dits=new Set(),sauver0=window.saveState;
 window.saveState=function(){
  const x=sauver0.apply(this,arguments);
  try{const m=pret()&&moi();if(m)for(const a of (state.appointments||[]).slice(0,30)){
   if(!a||Date.now()-(+a.updatedAt||0)>12e4)continue;
   const s=a.fromId===m.id&&a.status==="pending"?"rdv":a.toId===m.id&&a.status&&a.status!=="pending"?"rdvrep":"",k=s+a.id+a.status;
   if(s&&!dits.has(k)){dits.add(k);prevenir(s,a.id)}
  }}catch(e){}
  return x;
 };

 // ---------- ce que le téléphone nous dit ----------
 function aller(n){
  if(!pret()){try{sessionStorage.setItem(ALLER,n)}catch(e){}return}
  try{sessionStorage.removeItem(ALLER)}catch(e){}
  if(n==="mail"||n==="appointments")switchMainTab(n);
  else if(n==="admin"){const b=$("open-admin-btn");if(b&&admin())b.click()}
  else if(n==="alerte"){const f=$("notif-popover");if(f.classList.contains("hidden"))$("notif-bell-btn").click()}
 }
 if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{
  const d=e.data||{};
  if(d.rm==="aller")aller(d.n);
  if(d.rm==="push"&&pret()&&!document.hidden){try{pullStateFromActiveBackend(false)}catch(x){}try{C.messages()}catch(x){}}
 });
 try{const q=new URLSearchParams(location.search),n=q.get("n");if(n){sessionStorage.setItem(ALLER,n);q.delete("n");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}}catch(e){}
 const sansPastille=()=>{if(!document.hidden&&navigator.clearAppBadge)navigator.clearAppBadge().catch(()=>{})};
 document.addEventListener("visibilitychange",sansPastille);sansPastille();

 // ---------- la petite ligne dans la cloche ----------
 const st=document.createElement("style");
 st.textContent="#pn-zone{border-bottom:1px solid rgba(255,255,255,.15);padding-bottom:8px;font-size:12px;color:#fff}#pn-zone[hidden],#pn-plus[hidden]{display:none}"
  +"html.mode-amis #pn-zone{display:none}.pn-ligne{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700}"
  +"#pn-zone button{min-height:34px;padding:4px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.28);color:#fff;font-weight:700;font-size:12px;cursor:pointer}"
  +"#pn-zone button[data-pn=activer]{background:#0369a1;border-color:#7dd3fc}#pn-zone button:disabled{opacity:.6}#pn-plus{margin-top:6px;line-height:1.45;color:#e2e8f0}#pn-plus ol{margin:0;padding-left:18px;list-style:decimal}"
  +"#pn-plus label{display:flex;align-items:center;gap:8px;min-height:34px;font-size:13px}#pn-plus input{width:18px;height:18px}.pn-bas{display:flex;gap:6px;margin-top:4px}";
 document.head.appendChild(st);
 const z=document.createElement("div");z.id="pn-zone";z.hidden=true;
 const al=$("al-zone"),poignee=$("notif-drag-handle");
 if(al)al.insertAdjacentElement("afterend",z);else if(poignee)poignee.insertAdjacentElement("afterend",z);else zoneMere.prepend(z);
 let ouvert=false,dessin="";
 function peindre(){
  const voir=pret()&&!!cle;
  if(z.hidden===voir)z.hidden=!voir;
  if(!voir)return;
  let titre="📲 M’avertir sur "+nomApp,bouton="",plus="";
  const b=(a,t)=>'<button type="button" data-pn="'+a+'"'+(occupe?" disabled":"")+'>'+t+'</button>',B=(i,t)=>'<label><input type="checkbox" data-pn-r="'+i+'"'+((lire(ICI,{})||{})[i]?" checked":"")+'> '+t+'</label>';
  if(dansApp){bouton=b("plus","Comment ?");plus="Ouvre le site dans "+(ios?"Safari":"Chrome")+", pas dans une autre application."}
  else if(ios&&!icone){
   bouton=b("plus","Comment ?");
   plus=vieuxIos()?"Il faut iOS 16.4 ou plus : Réglages → Général → Mise à jour logicielle."
    :"<ol><li>Touche <b>Partager</b> (dans le menu ⋯ sur les iPhone récents).</li><li>Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</li><li>Ouvre le Coin avec sa nouvelle icône, connecte-toi et reviens ici.</li></ol>";
  }
  else if(!possible()){bouton=b("plus","Comment ?");plus="Ce navigateur ne le permet pas. Essaie avec Chrome, Edge ou Firefox."}
  else if(Notification.permission==="denied"){
   bouton=b("plus","Bloqué");
   plus=ios?"Réglages → Notifications → Le Coin → Autoriser les notifications.":icone?"Ouvre les réglages de l’application Le Coin sur "+nomApp+", puis autorise les notifications.":"Touche l’icône à gauche de l’adresse du site, puis Notifications → Autoriser.";
  }
  else if(actif()){
   titre="📲 Notifications activées ✅";bouton=b("plus","Réglages");
   plus=B("al","🚨 Alertes du quartier")+B("me","✉️ Messages et rendez-vous")+(admin()?B("ge","🛠️ Demandes de compte et problèmes"):"")+'<div class="pn-bas">'+b("essai","Essayer")+b("arret","Arrêter")+'</div>';
  }
  else bouton=b("activer",occupe?"Un instant…":"Activer");
  const h='<div class="pn-ligne"><span>'+titre+'</span>'+bouton+'</div><div id="pn-plus"'+(ouvert&&plus?"":" hidden")+'>'+plus+'</div>';
  if(h!==dessin){dessin=h;z.innerHTML=h}
 }
 z.addEventListener("click",e=>{
  const b=e.target.closest("[data-pn]");if(!b)return;const a=b.dataset.pn;
  if(a==="activer")activer();
  else if(a==="plus"){ouvert=!ouvert;peindre()}
  else if(a==="essai")essayer();
  else if(a==="arret"){ouvert=false;arreter()}
 });
 z.addEventListener("change",async e=>{
  const k=e.target.dataset&&e.target.dataset.pnR,i=lire(ICI,null);if(!k||!i)return;
  const n=Object.assign({},i,{[k]:e.target.checked});
  try{const reg=await navigator.serviceWorker.ready,a=await reg.pushManager.getSubscription();if(a&&await inscrire(a,n)){toast("Réglage gardé.");dessin="";peindre();return}}catch(x){}
  toast("⚠️ Pas gardé. Réessaie.");dessin="";peindre();
 });

 // ---------- au bon moment ----------
 let dernier="";
 function suivre(){
  if(!pret()){if(!z.hidden)z.hidden=true;dernier="";verifie="";return}
  const u=C.ses().code;
  if(u!==dernier){
   dernier=u;
   trouverCle().then(()=>{
    peindre();verifier();
    if(cle&&possible()&&Notification.permission==="default"&&!dansApp&&(!ios||icone)){
     enregistrer().catch(()=>{}); // prêt d'avance : « Activer » répond du premier coup
     if(!lire("rm_push_dit",0)){ecrire("rm_push_dit",1);setTimeout(()=>toast("📲 Nouveau : touche la cloche pour être averti sur "+nomApp+"."),6000)}
    }
   });
   vider();
   let n="";try{n=sessionStorage.getItem(ALLER)||""}catch(e){}
   if(n)setTimeout(()=>aller(n),600);
  }
  peindre();
 }
 const rendre0=window.renderAll;
 if(typeof rendre0==="function")window.renderAll=function(){const x=rendre0.apply(this,arguments);try{suivre()}catch(e){}return x};
 setInterval(suivre,5000);suivre();

 window.rmNotifs={prevenir,compte:j=>{if(!absent)demander("compte","",j).catch(()=>{})}};
})();
