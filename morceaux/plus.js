/* Le journal du coin, l'agenda des activités (avec rappel) et « Signaler un bris ».
   Rien de nouveau n'est ramassé : tout vient de ce que le voisin connecté voit déjà.
   Les rappels et le jour regardé restent sur l'appareil. */
(function(){
"use strict";
if(window.rmPlus)return;
const $=id=>document.getElementById(id);
const esc=s=>escapeHTML(String(s==null?"":s));
const toast=t=>{try{showToast(t)}catch(e){}};
const moi=()=>{try{return getCurrentUser()}catch(e){return null}};
const J=864e5,H=36e5;
const deux=n=>String(n).padStart(2,"0");
const minuit=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const plusJours=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
const maj=s=>s.charAt(0).toUpperCase()+s.slice(1);
const jourLong=t=>new Date(t).toLocaleDateString("fr-CA",{weekday:"long",day:"numeric",month:"long"}).replace(/ 1 /," 1er ");
const heure=t=>{const d=new Date(t);return d.getHours()+" h"+(d.getMinutes()?" "+deux(d.getMinutes()):"")};
const nb=(n,un,plusieurs)=>n+" "+(n>1?plusieurs:un);
const court=(s,n)=>{s=String(s||"").replace(/https?:\/\/\S+/gi,"").replace(/\s+/g," ").trim();return s.length>n?s.slice(0,n-1).trimEnd()+"…":s};
const prenom=id=>{const u=(state.users||[]).find(x=>x&&x.id===id);return u&&u.name?String(u.name).trim().split(/\s+/)[0]:"Un voisin"};
const lire=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==="object"?v:d}catch(e){return d}};
const ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* une section fermée pour ce voisin-là reste fermée ici aussi */
function fermee(f){
 const m=moi(),R=m&&m.role!=="admin"&&!state.isAdminSession&&state.rs&&state.rs[m.id];
 return !!(R&&!R.off&&R.s&&(!R.u||R.u>Date.now())&&+R.s[f]>=2);
}
const SEC=["main","events","help","give","sell"];
const publis=()=>(state.posts||[]).filter(p=>p&&SEC.includes(p.folder||"main")&&!fermee(p.folder||"main"));
const estActivite=p=>p.kind==="activity"||p.kind==="event_suggestion"||!!p.activityTitle;
/* la base accepte juste du texte dans une publication : la sorte de bris pis le moment où c’est réglé sont gardés en texte */
const estBris=p=>p.kind==="bris",regle=p=>+p.brisR||0;

/* ===== L'agenda ===== */
const REP={sem:"chaque semaine","2sem":"aux deux semaines",mois:"chaque mois"};
/* la prochaine fois que ça a lieu (0 = pas de date précise) ; une activité reste affichée 2 heures après son début */
function prochaine(p,depuis){
 let t=+p.evtTs;if(!(t>0))return 0;
 depuis=depuis==null?Date.now()-2*H:depuis;
 if(!REP[p.evtRep])return t;
 const d0=new Date(t);
 for(let i=0;i<600&&t<depuis;i++){
  const d=new Date(d0);
  if(p.evtRep==="mois"){d.setDate(1);d.setMonth(d0.getMonth()+i+1);d.setDate(Math.min(d0.getDate(),new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}
  else d.setDate(d0.getDate()+(i+1)*(p.evtRep==="sem"?7:14));
  t=+d;
 }
 return t;
}
function activites(){
 const now=Date.now(),L=publis().filter(estActivite);
 return{
  datees:L.map(p=>({p,t:prochaine(p)})).filter(a=>a.t>=now-2*H).sort((a,b)=>a.t-b.t),
  floues:L.filter(p=>!(+p.evtTs>0)&&now-(+p.createdTs||0)<30*J).sort((a,b)=>(+b.createdTs||0)-(+a.createdTs||0))
 };
}
function dans(t){
 const n=Math.round((minuit(t)-minuit(Date.now()))/J);
 return n<0?"en cours":n===0?(t<Date.now()?"en cours":"aujourd’hui à "+heure(t)):n===1?"demain à "+heure(t):n<7?maj(new Date(t).toLocaleDateString("fr-CA",{weekday:"long"}))+" à "+heure(t):maj(jourLong(t))+" à "+heure(t);
}
const compte=p=>Object.values(p.rsvps||{}).reduce((a,r)=>a+(r&&r.choice==="yes"?1+Math.max(0,+r.guests||0):0),0);
/* le texte écrit par le voisin, sans la date qu'on affiche déjà à côté */
const lieu=p=>p.evtTs>0?String(p.evtLieu||""):String(p.activityWhen||"");

/* ----- fichier de calendrier : c'est lui qui avertit même quand le Coin est fermé ----- */
function calendrier(p){
 const t=prochaine(p);if(!t)return;
 const f=x=>{const d=new Date(x);return d.getFullYear()+deux(d.getMonth()+1)+deux(d.getDate())+"T"+deux(d.getHours())+deux(d.getMinutes())+"00"};
 const u=x=>new Date(x).toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
 const e=s=>String(s||"").replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/([,;])/g,"\\$1");
 /* une ligne de calendrier a 75 octets au plus : la suite va sur la ligne d'après, avec un espace */
 const plie=l=>{const o=[];let c="",n=0;const te=new TextEncoder();for(const x of l){const k=te.encode(x).length;if(n+k>73){o.push(c);c=" ";n=1}c+=x;n+=k}o.push(c);return o.join("\r\n")};
 const rr=p.evtRep==="sem"?"RRULE:FREQ=WEEKLY":p.evtRep==="2sem"?"RRULE:FREQ=WEEKLY;INTERVAL=2":p.evtRep==="mois"?"RRULE:FREQ=MONTHLY":"";
 const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Le Coin des Voisins//Agenda//FR","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+String(p.id).replace(/[^\w.-]/g,"")+"@coin-des-voisins","DTSTAMP:"+u(Date.now()),"DTSTART:"+f(t),"DTEND:"+f(t+2*H),"SUMMARY:"+e(p.activityTitle||"Activité du coin"),lieu(p)?"LOCATION:"+e(lieu(p)):"",p.content?"DESCRIPTION:"+e(court(p.content,600)):"",rr,
  "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-P1D","DESCRIPTION:"+e("Demain : "+(p.activityTitle||"activité du coin")),"END:VALARM","BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-PT1H","DESCRIPTION:"+e("Dans une heure : "+(p.activityTitle||"activité du coin")),"END:VALARM","END:VEVENT","END:VCALENDAR"].filter(Boolean).map(plie).join("\r\n")+"\r\n";
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([L],{type:"text/calendar;charset=utf-8"}));
 a.download="activite-du-coin.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
 toast("📅 Ouvre le fichier : ton calendrier va t’avertir la veille, pis une heure avant.");
 return L;
}

/* ----- rappels sur l'appareil ----- */
const RAP="rm_rappels";
const mesRappels=()=>{const m=moi(),o=lire(RAP,{});return m&&o.u===m.id&&o.l?o:{u:m?m.id:"",l:{},fait:{}}};
const aRappel=id=>!!mesRappels().l[id];
function basculer(p){
 const o=mesRappels();
 if(o.l[p.id])delete o.l[p.id];
 else{o.l[p.id]=Date.now();
  try{if("Notification" in window&&Notification.permission==="default")Notification.requestPermission().catch(()=>{})}catch(e){}}
 ecrire(RAP,o);
 toast(o.l[p.id]?"⏰ C’est noté. Je te le rappelle la veille pis une heure avant, quand le Coin est ouvert.":"Rappel enlevé.");
 return !!o.l[p.id];
}
function rappeler(){
 const m=moi();if(!m)return;const o=mesRappels(),now=Date.now();let change=false;
 for(const id of Object.keys(o.l)){
  const p=(state.posts||[]).find(x=>x&&x.id===id);
  if(!p){if(state.fm&&now-o.l[id]>2*J){delete o.l[id];change=true}continue}
  const t=prochaine(p,now);if(!t||t<now){if(t&&!REP[p.evtRep]&&now-t>J){delete o.l[id];change=true}continue}
  for(const [cle,avance] of [["h",H],["j",26*H]]){
   const k=id+"|"+t+"|"+cle;if(o.fait[k]||t-now>avance)continue;
   o.fait[k]=now;if(cle==="h")o.fait[id+"|"+t+"|j"]=now;change=true;
   const txt=(p.activityTitle||"Activité du coin")+" : "+dans(t)+(lieu(p)?" — "+lieu(p):"");
   sonner(txt);break;
  }
 }
 for(const k of Object.keys(o.fait))if(now-o.fait[k]>40*J){delete o.fait[k];change=true}
 if(change)ecrire(RAP,o);
}
function sonner(txt){
 let z=$("jp-rappel");
 if(!z){z=document.createElement("div");z.id="jp-rappel";z.setAttribute("role","alert");document.body.appendChild(z)}
 const l=document.createElement("div");l.className="jp-r";const s=document.createElement("span");s.textContent="⏰ "+txt;
 const b=document.createElement("button");b.type="button";b.textContent="OK";b.onclick=()=>{l.remove();if(!z.children.length)z.remove()};
 l.append(s,b);z.appendChild(l);
 try{if("Notification" in window&&Notification.permission==="granted"&&navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification("⏰ Le Coin des Voisins",{body:txt,icon:"icone-192.png",tag:"rappel-"+txt.slice(0,30)})).catch(()=>{})}catch(e){}
}

/* ===== Signaler un bris ===== */
const BRIS={nid:["🕳️","Nid-de-poule"],lampe:["💡","Lampadaire éteint"],arbre:["🌳","Arbre ou branche tombée"],fil:["⚡","Fil électrique tombé"],glace:["🧊","Rue glacée ou mal déneigée"],eau:["🌊","Eau, refoulement, ponceau bouché"],panneau:["🪧","Panneau brisé ou tombé"],parc:["🛝","Bris au parc"],autre:["🚧","Autre bris"]};
const nomBris=p=>(BRIS[p.brisT]||BRIS.autre).join(" ");
function ouvrirBris(){
 const m=moi();if(!m)return;
 const R=window.rmRestrict&&window.rmRestrict.active(m.id);
 if(R&&window.rmRestrict.lv(R,"help")>0){toast("🔒 Cette action est fermée pour toi. Tu peux écrire à l’administrateur.");return}
 let d=$("jp-bris");if(d)d.remove();
 d=document.createElement("dialog");d.id="jp-bris";d.setAttribute("aria-label","Signaler un bris");
 d.innerHTML='<form method="dialog"><h2>🚧 Signaler un bris</h2><p class="jp-p">Pour que les voisins le sachent. Tout le monde le voit dans « Entraide ».</p>'
  +'<div class="jp-types" role="radiogroup" aria-label="Quel bris">'+Object.entries(BRIS).map(([k,v])=>'<label><input type="radio" name="t" value="'+k+'"><span><b>'+v[0]+'</b>'+esc(v[1])+'</span></label>').join("")+'</div>'
  +'<p class="jp-danger" hidden>⚡ <b>Approche-toi pas et touche à rien.</b> S’il y a un danger, fais le <a href="tel:911">911</a>. Pour Hydro-Québec, jour et nuit : <a href="tel:18007902424">1 800 790-2424</a>. Avertis les voisins après.</p>'
  +'<label class="jp-l">C’est où?<input name="ou" maxlength="120" autocomplete="off" lang="fr" spellcheck="true" placeholder="Ex. près du pont, au coin du parc"></label>'
  +'<label class="jp-l">Détails (si tu veux)<textarea name="txt" rows="2" maxlength="600" lang="fr" spellcheck="true"></textarea></label>'
  +'<div class="jp-photo"><label class="jp-b">📷 Ajouter une photo<input type="file" accept="image/*" hidden></label><img alt="Ta photo" hidden></div>'
  +'<p class="jp-p">Ça avertit les voisins, pas la Ville. Le lien de la Ville est dans l’onglet 🏛️.</p>'
  +'<div class="jp-bas"><button type="button" class="jp-b" data-x>Annuler</button><button type="submit" class="jp-b jp-ok">Publier</button></div></form>';
 document.body.appendChild(d);
 const f=d.querySelector("form");let photo=null;
 const fermer=()=>{try{d.close()}catch(e){}d.remove()};
 d.querySelector("[data-x]").onclick=fermer;d.addEventListener("cancel",e=>{e.preventDefault();fermer()});
 f.addEventListener("change",async e=>{
  if(e.target.name==="t"){d.querySelector(".jp-danger").hidden=e.target.value!=="fil";return}
  if(e.target.type==="file"){const x=e.target.files&&e.target.files[0];if(!x)return;
   const im=d.querySelector(".jp-photo img");
   try{const a=await readFileAsCompressedDataUrl(x,"attachment");if(!/^data:image\//.test(a.dataUrl))throw 0;photo=a;im.src=a.dataUrl;im.hidden=false}
   catch(err){photo=null;im.hidden=true;toast("Cette photo-là s’ouvre pas. Essaie avec une autre.")}}
 });
 f.addEventListener("submit",e=>{
  e.preventDefault();
  const t=f.elements.t.value,ou=f.elements.ou.value.trim(),txt=f.elements.txt.value.trim();
  if(!BRIS[t]){toast("Choisis quel bris c’est.");return}
  if(!ou){toast("Écris c’est où, en quelques mots.");f.elements.ou.focus();return}
  const now=Date.now();
  state.posts=Array.isArray(state.posts)?state.posts:[];
  state.posts.unshift({id:"p-"+now,authorId:m.id,folder:"help",kind:"bris",brisT:t,brisR:"",activityTitle:"",activityWhen:"",listingItem:BRIS[t].join(" ")+" — "+ou,listingMeta:"À réparer",content:txt||"Bris signalé : "+BRIS[t][1].toLowerCase()+", "+ou+".",url:"",attachment:photo,createdAt:"À l'instant",createdTs:now,reactions:{},rsvps:{},comments:[]});
  saveState();fermer();
  try{renderAll(true)}catch(err){}
  peindre();toast("🚧 Merci! Le bris est affiché pour les voisins.");
 });
 try{d.showModal()}catch(e){d.setAttribute("open","")}
}
function regler(id){
 const m=moi(),p=(state.posts||[]).find(x=>x&&x.id===id);if(!m||!p||!estBris(p)||p.authorId!==m.id)return;
 p.brisR=regle(p)?"":String(Date.now());
 p.listingMeta=regle(p)?"✅ Réglé":"À réparer";
 saveState();try{renderAll(true)}catch(e){}peindre();toast(regle(p)?"✅ C’est marqué réglé. Bonne nouvelle!":"Remis « à réparer ».");
}
/* on montre les bris pas réglés (60 jours), pis les réglés de la dernière semaine */
const bris=()=>publis().filter(estBris).filter(p=>regle(p)?Date.now()-regle(p)<7*J:Date.now()-(+p.createdTs||0)<60*J).sort((a,b)=>(regle(a)?1:0)-(regle(b)?1:0)||(+b.createdTs||0)-(+a.createdTs||0));

/* ce qui s'ajoute sous une publication, dans le fil */
function bloc(p){
 const m=moi();if(!m)return"";
 if(estBris(p))return '<div class="jp-ligne">'+(regle(p)?'<span class="jp-e ok">✅ Réglé</span>':'<span class="jp-e">🚧 À réparer</span>')
  +(p.authorId===m.id?'<button type="button" class="jp-b" data-jp="regler" data-id="'+esc(p.id)+'">'+(regle(p)?"Pas réglé finalement":"✅ C’est réglé")+'</button>':'<span class="jp-p">Tu l’as vu toi aussi? Mets un 👍.</span>')+'</div>';
 if(estActivite(p)&&+p.evtTs>0){
  const t=prochaine(p),passe=t<Date.now()-2*H;
  return '<div class="jp-ligne"><span class="jp-e'+(passe?"":" ok")+'">📅 '+esc(passe?"C’est passé":maj(dans(t)))+(REP[p.evtRep]?" · "+REP[p.evtRep]:"")+'</span>'+(passe?"":boutons(p))+'</div>';
 }
 return"";
}
const boutons=p=>'<button type="button" class="jp-b" data-jp="rappel" data-id="'+esc(p.id)+'" aria-pressed="'+aRappel(p.id)+'">'+(aRappel(p.id)?"⏰ Rappel mis":"⏰ Me le rappeler")+'</button><button type="button" class="jp-b" data-jp="ics" data-id="'+esc(p.id)+'">📅 À mon calendrier</button>';

/* ===== Le ciel : lever, coucher et lune, calculés ici, sans rien demander à personne ===== */
const LAT=46.99,LON=-71.2;
function soleil(t){
 const r=Math.PI/180,j=Math.floor((minuit(t)+12*H)/J)+2440587.5+.5,n=j-2451545+.0008,js=n-LON/360,M=(357.5291+.98560028*js)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r)+.0003*Math.sin(3*M*r),l=(M+C+282.9372)%360,tr=2451545+js+.0053*Math.sin(M*r)-.0069*Math.sin(2*l*r),de=Math.asin(Math.sin(l*r)*Math.sin(23.44*r)),c=(Math.sin(-.833*r)-Math.sin(LAT*r)*Math.sin(de))/(Math.cos(LAT*r)*Math.cos(de));
 const w=Math.acos(Math.max(-1,Math.min(1,c)))/r,d=x=>(x-2440587.5)*J;
 return{lever:d(tr-w/360),coucher:d(tr+w/360)};
}
function lune(t){
 const a=((t-Date.UTC(2000,0,6,18,14))/J)%29.530588,x=(a+29.530588)%29.530588,i=Math.round(x/29.530588*8)%8;
 return ["🌑 nouvelle lune","🌒 premier croissant","🌓 premier quartier","🌔 lune presque pleine","🌕 pleine lune","🌖 lune qui baisse","🌗 dernier quartier","🌘 dernier croissant"][i];
}

/* ===== Le journal ===== */
let jour=0;/* 0 = aujourd'hui, 1 = hier… */
function phrases(t0,t1){
 const L=publis().filter(p=>+p.createdTs>=t0&&+p.createdTs<t1).sort((a,b)=>+b.createdTs-+a.createdTs),o=[];
 for(const p of L){
  const q=prenom(p.authorId),f=p.folder||"main",it=court(p.listingItem,60),c=court(p.content,90);
  let ic="📰",x;
  if(estBris(p)){ic="🚧";x=q+" signale un bris : "+court(p.listingItem,70)}
  else if(estActivite(p)){ic="🎉";x=q+(p.kind==="event_suggestion"?" a une idée d’activité : ":" annonce : ")+court(p.activityTitle||p.content,70)+(+p.evtTs>0?" ("+dans(prochaine(p))+")":p.activityWhen?" ("+court(p.activityWhen,50)+")":"")}
  else if(f==="help"){ic="🤝";x=q+" (entraide) : "+(it||c)}
  else if(f==="give"){ic="🎁";x=q+" donne : "+(it||c)}
  else if(f==="sell"){ic="🏷️";x=q+" vend : "+(it||c)+(p.listingMeta?" ("+court(p.listingMeta,24)+")":"")}
  else x=q+(c?" écrit : « "+c+" »":p.attachment?" partage une photo":p.url?" partage un lien":" a publié");
  if(p.attachment&&/^image\//.test(p.attachment.type||"")&&(it||c))x+=" 📷";
  o.push({ic,x,f});
 }
 return o;
}
function commentaires(t0,t1){
 let n=0,top=null;
 for(const p of publis()){const k=(p.comments||[]).filter(c=>c&&+(c.createdTs||c.ts||0)>=t0&&+(c.createdTs||c.ts||0)<t1).length;n+=k;if(k&&(!top||k>top.k))top={k,p}}
 return{n,top};
}
/* ce que le journal dit, en morceaux : sert à l'écran pis à la lecture à voix haute */
function journal(n){
 const m=moi(),t0=plusJours(minuit(Date.now()),-n),t1=plusJours(t0,1),auj=n===0,J_=[],now=Date.now();
 const N=phrases(t0,t1),C=commentaires(t0,t1),A=activites();
 const gros=[];
 if(N.length)gros.push(nb(N.length,"nouvelle","nouvelles"));
 if(C.n)gros.push(nb(C.n,"commentaire","commentaires"));
 const tantot=auj?A.datees.filter(a=>minuit(a.t)===t0).length:0;
 if(tantot)gros.push(nb(tantot,"activité aujourd’hui","activités aujourd’hui"));
 const titre=gros.length?maj(gros.join(", ")):auj?"Journée tranquille dans le coin":"C’était tranquille ce jour-là";
 const S=soleil(t0+12*H);
 const ciel="Soleil : "+heure(S.lever)+" à "+heure(S.coucher)+" · "+lune(t0+20*H);
 const b=[];
 if(N.length)b.push({h:auj?"Aujourd’hui dans le coin":"Ce jour-là dans le coin",l:N.slice(0,8),plus:Math.max(0,N.length-8)});
 if(C.n&&C.top)b.push({h:"Ça jase",l:[{ic:"💬",x:nb(C.n,"commentaire","commentaires")+(C.n>1?", surtout sous « ":" sous « ")+court(C.top.p.activityTitle||C.top.p.listingItem||C.top.p.content||"une publication",50)+" »",f:C.top.p.folder||"main"}]});
 if(auj){
  if(A.datees.length)b.push({h:"À venir",l:A.datees.slice(0,3).map(a=>({ic:"📅",x:maj(dans(a.t))+" : "+court(a.p.activityTitle||a.p.content,60)+(compte(a.p)?" · "+nb(compte(a.p),"personne","personnes"):""),f:"events"}))});
  const aide=publis().filter(p=>p.folder==="help"&&!estBris(p)&&now-(+p.createdTs||0)<14*J&&p.authorId!==m.id&&!(p.comments||[]).length).sort((x,y)=>+x.createdTs-+y.createdTs).slice(0,2);
  if(aide.length)b.push({h:"Personne a encore répondu",l:aide.map(p=>({ic:"🤝",x:prenom(p.authorId)+" : "+court(p.listingItem||p.content,70),f:"help"}))});
  const D=lire("chezmoi_defi",{}),jd=Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/J);
  if(!(window.rmIsFriend&&window.rmIsFriend(m)))b.push({h:"Dans le jeu",l:[{ic:"🎯",x:D.j===jd&&D.fini?"Défi du jour réussi. Un autre demain!":"Le défi du jour t’attend.",jeu:1}]});
 }
 return{titre,ciel,b,date:maj(jourLong(t0)),auj};
}
function meteoCourte(){
 const v=id=>(($(id)||{}).textContent||"").trim(),t=v("weather-temp-now");
 return /\d/.test(t)?(v("weather-icon")+" "+t+" "+v("weather-cond-now")).trim()+(/\d/.test(v("weather-tomorrow"))?" · "+v("weather-tomorrow"):""):"";
}
function corps(){
 const m=moi();if(!m)return"";
 const j=journal(jour),un=(state.messages||[]).filter(x=>x&&x.toId===m.id&&!x.read).length,w=j.auj?meteoCourte():"";
 const li=a=>a.jeu?'<li><a href="jeu-essai/">'+a.ic+" "+esc(a.x)+'</a></li>':'<li><button type="button" data-j-va="'+esc(a.f)+'">'+a.ic+" "+esc(a.x)+'</button></li>';
 return '<div class="jp-tete"><button type="button" class="jp-b" data-jp="avant" aria-label="Le jour d’avant"'+(jour>=6?" disabled":"")+'>◀</button><div><div class="jp-date">'+esc(j.date)+'</div><div class="jp-titre">'+esc(j.titre)+'</div></div><button type="button" class="jp-b" data-jp="apres" aria-label="Le jour d’après"'+(jour?"":" disabled")+'>▶</button></div>'
  +'<div class="jp-ciel">'+(w?esc(w)+"<br>":"")+esc(j.ciel)+'</div>'
  +(j.b.length?j.b.map(s=>'<section><h3>'+esc(s.h)+'</h3><ul>'+s.l.map(li).join("")+(s.plus?'<li class="jp-p">et '+nb(s.plus,"autre","autres")+'…</li>':"")+'</ul></section>').join(""):"")
  +'<div class="jp-ligne">'+(j.auj?(un?'<button type="button" id="cj-inbox" class="jp-b jp-ok">✉️ '+nb(un,"message","messages")+' pour toi</button>':'<span class="jp-p">✉️ Aucun nouveau message</span>'):'<button type="button" class="jp-b" data-jp="auj">Revenir à aujourd’hui</button>')
  +("speechSynthesis" in window?'<button type="button" class="jp-b" data-jp="voix">'+(parle?"⏹ Arrêter":"🔊 Me le lire")+'</button>':"")+'</div>';
}
let parle=false;
function voix(){
 const s=window.speechSynthesis;if(parle){parle=false;s.cancel();peindre();return}
 const j=journal(jour),net=x=>x.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,"").replace(/(\d+) h (\d+)/g,"$1 heures $2").replace(/(\d+) h\b/g,"$1 heures").replace(/[«»]/g,"");
 const u=new SpeechSynthesisUtterance(net([j.date,j.titre,j.auj?meteoCourte():""].concat(...j.b.map(b=>[b.h].concat(b.l.map(a=>a.x)))).filter(Boolean).join(". ")));
 u.lang="fr-CA";const V=s.getVoices(),v=V.find(x=>/fr[-_]CA/i.test(x.lang))||V.find(x=>/^fr/i.test(x.lang));if(v)u.voice=v;u.rate=.97;
 u.onend=u.onerror=()=>{if(parle){parle=false;peindre()}};
 parle=true;s.cancel();s.speak(u);peindre();
}

/* ===== les deux cartes de la page « Aujourd'hui » ===== */
function carteAgenda(){
 const A=activites(),B=bris(),m=moi();
 const tuile=t=>{const d=new Date(t);return '<span class="jp-jour"><i>'+esc(d.toLocaleDateString("fr-CA",{weekday:"short"}).replace(".",""))+'</i><b>'+d.getDate()+'</b><i>'+esc(d.toLocaleDateString("fr-CA",{month:"short"}).replace(".",""))+'</i></span>'};
 return '<section class="glass-panel j-card"><h2>📅 L’agenda du coin</h2>'
  +(A.datees.length?A.datees.slice(0,8).map(a=>'<div class="jp-act">'+tuile(a.t)+'<div><button type="button" class="jp-nom" data-j-va="events">'+esc(a.p.activityTitle||court(a.p.content,60))+'</button><div class="jp-p">'+esc(maj(dans(a.t)))+(REP[a.p.evtRep]?" · "+REP[a.p.evtRep]:"")+(lieu(a.p)?" · "+esc(court(lieu(a.p),60)):"")+(compte(a.p)?" · "+nb(compte(a.p),"personne","personnes"):"")+'</div><div class="jp-ligne">'+boutons(a.p)+'</div></div></div>').join(""):'<div class="j-petit">Rien à l’agenda pour l’instant. Un café, une corvée, une partie de hockey dans la rue?</div>')
  +(A.floues.length?'<div class="jp-p"><b>Date à confirmer :</b> '+A.floues.slice(0,4).map(p=>esc(court(p.activityTitle||p.content,40))+(p.activityWhen?" ("+esc(court(p.activityWhen,40))+")":"")).join(" · ")+'</div>':"")
  +'<button type="button" class="j-btn" data-jp="proposer">➕ Proposer une activité</button></section>'
  +'<section class="glass-panel j-card"><h2>🚧 Bris dans le coin</h2>'
  +(B.length?B.slice(0,6).map(p=>'<div class="jp-ligne jp-bris"><button type="button" class="jp-nom" data-j-va="help">'+esc(court(p.listingItem||nomBris(p),70))+'</button><span class="jp-e'+(regle(p)?" ok":"")+'">'+(regle(p)?"✅ Réglé":"À réparer")+'</span>'+(!regle(p)&&m&&p.authorId===m.id?'<button type="button" class="jp-b" data-jp="regler" data-id="'+esc(p.id)+'">✅ C’est réglé</button>':"")+'</div>').join(""):'<div class="j-petit">Rien de brisé en ce moment. Tant mieux!</div>')
  +'<button type="button" class="j-btn" data-jp="bris">🚧 Signaler un bris</button></section>';
}
let vuC="",vuA="";
function peindre(){
 const v=$("jour-view");if(!moi()||!v)return;
 const b=$("cj-body");if(b){const h=corps();if(h!==vuC||!b.firstChild||!b.querySelector(".jp-tete")){vuC=h;b.innerHTML=h}}
 if(v.classList.contains("hidden"))return;
 let z=$("jp-cartes");const c=$("j-nouv");if(!c)return;
 if(!z){z=document.createElement("div");z.id="jp-cartes";z.className="j-grid";vuA=""}
 if(z.nextElementSibling!==c)c.insertAdjacentElement("beforebegin",z);
 const h=carteAgenda();if(h!==vuA){vuA=h;z.innerHTML=h}
}
document.addEventListener("click",e=>{
 const t=e.target&&e.target.closest&&e.target.closest("[data-jp],#cj-body [data-j-va]");if(!t)return;
 if(t.dataset.jVa){if(!t.closest("#jour-view")){const b=document.querySelector('[data-nav-mode="'+t.dataset.jVa+'"]');if(b){b.click();window.scrollTo(0,0)}}return}
 const q=t.dataset.jp,p=t.dataset.id&&(state.posts||[]).find(x=>x&&x.id===t.dataset.id);
 if(q==="avant"){jour=Math.min(6,jour+1);peindre()}
 else if(q==="apres"){jour=Math.max(0,jour-1);peindre()}
 else if(q==="auj"){jour=0;peindre()}
 else if(q==="voix")voix();
 else if(q==="bris")ouvrirBris();
 else if(q==="regler")regler(t.dataset.id);
 else if(q==="ics"&&p)calendrier(p);
 else if(q==="rappel"&&p){basculer(p);peindre();try{renderPosts()}catch(err){}}
 else if(q==="proposer"){const b=document.querySelector('[data-nav-mode="events"]');if(b){b.click();window.scrollTo(0,0);const i=$("activity-title");if(i)setTimeout(()=>i.focus(),60)}}
});
/* la date choisie se dit en mots dans la publication, pour que ça se lise partout (babillard, vieux téléphone…) */
function enMots(ts,l){return maj(jourLong(ts))+" à "+heure(ts)+(l?" — "+l:"")}

const st=document.createElement("style");st.textContent=`
#cj-body section{margin-top:10px}#cj-body h3{margin:0 0 4px;font-size:12px;font-weight:800;letter-spacing:.02em;color:#7dd3fc}
#cj-body ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}#cj-body li button,#cj-body li a{display:block;width:100%;text-align:left;background:none;border:0;padding:6px 4px;margin:0 -4px;border-radius:8px;color:#f1f5f9;font:inherit;font-size:15px;line-height:1.35;cursor:pointer;text-decoration:none;overflow-wrap:anywhere}#cj-body li button:hover,#cj-body li a:hover{background:rgba(125,211,252,.12)}
.jp-tete{display:flex;align-items:center;gap:10px;justify-content:space-between;text-align:center}.jp-tete>div{min-width:0;flex:1}.jp-date{font-size:13px;color:#cbd5e1}.jp-titre{font-size:20px;font-weight:800;line-height:1.2;color:#fff}.jp-ciel{margin-top:6px;font-size:13px;color:#cbd5e1;text-align:center}
.jp-p{font-size:13px;color:#cbd5e1}.jp-ligne{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}
.jp-b{min-height:40px;padding:6px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(15,23,42,.6);color:#fff;font-weight:700;font-size:14px;line-height:1.2;font-family:inherit;cursor:pointer}.jp-b:hover{border-color:rgba(125,211,252,.7)}.jp-b:disabled{opacity:.3;cursor:default}.jp-b[aria-pressed=true]{background:rgba(16,185,129,.28);border-color:rgba(110,231,183,.6)}.jp-ok{background:#0369a1;border-color:#7dd3fc}
.jp-e{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:rgba(245,158,11,.28);color:#fde68a}.jp-e.ok{background:rgba(16,185,129,.25);color:#a7f3d0}
#jp-cartes .jp-act{display:flex;gap:12px;align-items:flex-start;padding:8px 0;border-top:1px solid rgba(255,255,255,.1)}#jp-cartes .jp-act>div{min-width:0;flex:1}.jp-jour{flex:none;width:52px;border-radius:12px;background:#f8fafc;color:#0f172a;text-align:center;padding:5px 0 6px;line-height:1.05;text-shadow:none}.jp-jour *{text-shadow:none}.jp-jour i{display:block;font-style:normal;font-size:11px;font-weight:700;color:#475569}.jp-jour b{font-size:22px}
.jp-nom{background:none;border:0;padding:4px 0;text-align:left;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer;overflow-wrap:anywhere}.jp-nom:hover{color:#7dd3fc}.jp-bris{justify-content:space-between;margin-top:0;padding:4px 0;border-top:1px solid rgba(255,255,255,.1)}.jp-bris .jp-nom{flex:1 1 60%}
#jp-bris{width:min(520px,94vw);max-height:92vh;overflow:auto;padding:18px;border-radius:18px;border:1px solid rgba(255,255,255,.2);background:#0f172a;color:#f1f5f9}#jp-bris::backdrop{background:rgba(2,6,23,.75)}#jp-bris h2{margin:0 0 4px;font-size:20px;font-weight:800}
.jp-types{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.jp-types label{cursor:pointer}.jp-types input{position:absolute;opacity:0}.jp-types span{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:100%;min-height:76px;padding:6px 4px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(30,41,59,.7);font-size:12px;font-weight:600;line-height:1.2;text-align:center}.jp-types b{font-size:22px}.jp-types input:checked+span{border-color:#7dd3fc;background:#0c4a6e}.jp-types input:focus-visible+span{outline:3px solid #7dd3fc}
.jp-danger{margin:0 0 12px;padding:12px;border-radius:12px;background:#7f1d1d;color:#fff;font-size:14px;line-height:1.45}.jp-danger[hidden]{display:none}.jp-danger a{color:#fff;font-weight:800}
.jp-l{display:block;margin-bottom:10px;font-size:13px;font-weight:700}.jp-l input,.jp-l textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(2,6,23,.6);color:#fff;font:400 16px system-ui,sans-serif}
.jp-photo{display:flex;align-items:center;gap:12px;margin-bottom:8px}.jp-photo label{display:inline-flex;align-items:center}.jp-photo img{height:84px;border-radius:10px}.jp-photo img[hidden]{display:none}.jp-bas{display:flex;justify-content:flex-end;gap:10px;margin-top:12px}
#jp-rappel{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9000;width:min(480px,94vw);display:flex;flex-direction:column;gap:8px}.jp-r{display:flex;align-items:center;gap:12px;justify-content:space-between;padding:12px 14px;border-radius:14px;background:#0c4a6e;border:1px solid #7dd3fc;color:#fff;font:700 15px/1.35 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)}.jp-r button{min-height:40px;padding:6px 14px;border-radius:10px;border:0;background:#fff;color:#0c4a6e;font:800 14px system-ui,sans-serif;cursor:pointer}`;
document.head.appendChild(st);

window.rmPlus={corps,bloc,enMots,peindre,/* pour les essais */journal,activites,prochaine,calendrier,rappeler,soleil,lune,bris,ouvrirBris,dans};
document.addEventListener("rm:textes",()=>setTimeout(peindre,30));
const oj=window.openJourTab;if(typeof oj==="function")window.openJourTab=function(){const r=oj.apply(this,arguments);try{jour=0;peindre()}catch(e){}return r};
setInterval(()=>{if(document.hidden)return;try{rappeler();peindre()}catch(e){}},30000);
setTimeout(()=>{try{rappeler()}catch(e){}},4000);
try{renderPosts()}catch(e){}
peindre();
})();
