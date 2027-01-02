/* Les voisins en direct. Qui tu es vient du site (même adresse web) ; le direct passe par le Realtime du Supabase du site.
   Rien n'est envoyé tant que la personne n'a pas choisi « Me montrer ». On n'écrit jamais dans la fiche du site. */
import * as THREE from 'three';
import {OX} from './quartier.js?v=2701021059';
import {croise} from './croise.js?v=2701021059';

const CLE_SITE='rm_coin_voisins_state_v1',CLE_JEU='chezmoi_voisins';
/* les maisons de la rue qu'on peut dire « c'est chez nous » : [clé, description, x, z, x de la façade] (coordonnées de la rue)
   La maison en bois rond au toit rouge n'y est pas, pis n'y sera jamais. */
export const MAISONS=[
 ['beige','La maison aux garages de toile',-3.1,-15.6,-7.9],['coin','Maison blanche du coin',-3.6,19,-8.1],['rouge','Maison rouge',13,20,10],['grise','Grande maison grise',21,21,17.6],
 ['garage','Maison beige près du gros garage',28,-14.6,22.8],['cadres','Petit bungalow aux cadres rouges',-25.4,-1,-22.4],['bleue','Petite maison bleue',4,48,.3],['pierre','Maison moderne en pierre',8,69,3],
 ['brune','Maison brune à galerie blanche',5,88,.8],['verte','Maison au toit vert',9,115,5.5],['orange','Maison orange au grand terrain',-37,110,-33.5],['blanche','Maison blanche d’en haut',-27,128,-23.8]];

/* ce qu'on garde d'une maison reçue d'un autre : des objets connus, des nombres, pas de photos ni de 3D importés */
export function propre(l){if(!Array.isArray(l))return[];const n=Number.isFinite,r=[];for(const o of l){if(!Array.isArray(o)||typeof o[0]!=='string'||o[0].length>30||o[0]==='photo'||o[0].startsWith('perso_')||![1,2,3,4,5].every(i=>n(o[i])))continue;
  r.push([o[0],borne(o[1],-12,12),borne(o[2],-12,12),borne(o[3],0,3),o[4],borne(o[5],.2,3),!!o[6],0,0,typeof o[9]==='string'&&/^#[0-9a-f]{6}$/i.test(o[9])?o[9]:undefined]);if(r.length>=400)break}return r}
const borne=(v,a,b)=>Math.max(a,Math.min(b,+v||0));
const texte=(t,n)=>String(t??'').replace(/[\u0000-\u001f]/g,' ').slice(0,n);
/* un testeur : pas d’adresse ici, « testeur » à côté de son nom (le site y met). Sa maison, c’est la p’tite maison du départ, jamais une place sur la rue. L’étiquette se coupe jamais : c’est le nom qui raccourcit */
const TEST=/\b(?:testeu(?:r|se)s?|tester)\b/i,nomVu=u=>{const n=texte(u.name,80).trim();if(!TEST.test(n))return n.slice(0,24)||'Voisin';const b=n.replace(/[\s([,;·–—-]*\b(?:testeu(?:r|se)s?|tester)\b[\s)\],;·–—-]*/gi,' ').trim();return b?b.slice(0,14).trim()+' (testeur)':n.slice(0,24)};

/* qui est connecté sur le site dans ce navigateur ? */
/* la session du site, renouvelée quand elle achève */
const sesSite=()=>{try{return JSON.parse(localStorage.getItem('rm_session_v1'))}catch(e){return null}};
let renouv=null;
export async function sessionFraiche(moi_){const s=sesSite();if(!s||!moi_||s.exp-Date.now()>90000)return;
  renouv=renouv||(async()=>{try{const r=await fetch(moi_.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:moi_.cle,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.r})});
    if(r.ok){const j=await r.json();localStorage.setItem('rm_session_v1',JSON.stringify({...s,a:j.access_token,r:j.refresh_token,exp:Date.now()+j.expires_in*1000}))}}catch(e){}})().finally(()=>{renouv=null});
  return renouv}
export const jetonSite=async m=>{await sessionFraiche(m);const s=sesSite();return s&&s.exp>Date.now()?s.a:null};
/* la même copie du site relue cent fois par seconde, ça coûtait cher sur un vieux téléphone : on la défait juste quand elle change */
let brutI=null,vipI=null,idI=null;const CLE_VIP='chezmoi_vip';
/* VIP : la marque que l’administrateur met dans la rangée des droits de cette personne. La plus récente des deux copies compte : celle du site, ou celle que le jeu a relue lui-même */
const vipDe=(e,id)=>{const r=(e.rs||{})[id];let c=null;try{c=JSON.parse(vipI||'null')}catch(x){}if(c?.id!==id)c=null;return c&&!(r&&+r.t>+c.t)?c.v===1:+r?.vip===1};
export async function relireVip(){const m=identite();if(!m||m.id==='u-fred')return false;try{const a=await jetonSite(m);if(!a)return m.vip;const r=await fetch(m.url+'/rest/v1/coin_fiches?sorte=eq.restr&id=eq.'+encodeURIComponent(m.id)+'&efface=is.false&select=v:data->>vip',{headers:{apikey:m.cle,Authorization:'Bearer '+a}});if(!r.ok)return m.vip;const l=await r.json();if(Array.isArray(l))localStorage.setItem(CLE_VIP,JSON.stringify({id:m.id,v:+l[0]?.v===1?1:0,t:Date.now()}))}catch(x){}return!!identite()?.vip}
export function identite(){try{const b_=localStorage.getItem(CLE_SITE),v_=localStorage.getItem(CLE_VIP);if(b_===brutI&&v_===vipI)return idI;brutI=b_;vipI=v_;return idI=lireIdentite(b_)}catch(x){return null}}
function lireIdentite(brut){try{const e=JSON.parse(brut),moi=e.users.find(u=>u.id===e.currentUserId),url=String(e.config?.supabaseUrl||'').trim().replace(/\/+$/,''),cle=String(e.config?.supabaseKey||'').trim();
  if(!moi||moi.status!=='approved'||moi.realm==='amis'||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!cle)return null;
  const membres=new Map(e.users.filter(u=>u&&u.status==='approved'&&u.realm!=='amis').map(u=>[u.id,nomVu(u)]));
  return{id:String(moi.id),nom:membres.get(moi.id),url,cle,membres,vip:vipDe(e,String(moi.id)),test:moi.role!=='admin'&&TEST.test(moi.name)}}catch(x){return null}}

export function voisins(k){
const {$,dire,scene,rue}=k;
let moi=identite(),ws=null,num=0,joint=false,battement=0,reessai=0,delai=2000,tPos=0,tDir=0,tVc=0,dernier='',derDir='',derVc='',actif=false,hote=null;
const gens=new Map(),rangees=new Map();
const prefs=(()=>{try{return JSON.parse(localStorage.getItem(CLE_JEU))||{}}catch(e){return{}}})();
const garder=()=>{try{localStorage.setItem(CLE_JEU,JSON.stringify(prefs))}catch(e){}};
/* ---------- la salle de bouette ---------- un salon à part, avec un code que personne peut deviner. Rien des voisins passe par là : ni leurs noms, ni leurs maisons, ni leurs cours. Qui a le lien entre avec le p’tit nom qu’il écrit, sans compte pis sans rien laisser */
let salle=null;const SALLE_MAX=6,codeBon=c=>/^[a-z0-9]{12}$/.test(c||''),idSalle=i=>/^s-[a-z0-9]{12}$/.test(i||''),nomSalle=t=>texte(t,60).replace(/[<>@#"&]/g,' ').replace(/\s+/g,' ').trim().slice(0,16);
/* la porte de la salle : celui qui l’a ouverte dit qui entre. En attendant, le nouveau est sur la galerie : y voit personne, pis personne le voit. Si celui qui a ouvert est pas là, ceux qui ont le lien jouent ensemble */
let permis_=null;const hoteLa=()=>{for(const g of gens.values())if(g.f?.h)return g;return null},dedansSalle=id=>{if(!salle)return true;if(salle.hote)return!!k.salle?.('permis',id);const h=hoteLa();return!h||!!salle.ok&&(id===h.id||!!permis_?.has(id))},
 listeIds=l=>new Set(Array.isArray(l)?l.filter(i=>idSalle(i)).slice(0,24):[]),reouvrir=()=>{if(!salle)return;for(const g of gens.values())if(!g.gs_&&dedansSalle(g.id)){g.gs_=true;k.gang?.salle?.(salle.code.slice(0,8),g.id,true)}rendre()};
const monPref=()=>salle?{...(salle.vrai&&prefs[salle.vrai.id]||{}),montrer:true,libre:true}:moi&&prefs[moi.id]||{};
/* la maison de chacun ; celle de Fred est déjà connue */
const maMaison=()=>{const q=salle?salle.vrai:moi;return!q||q.test?'':monPref().maison??(q.id==='u-fred'||q.vip?'beige':'')};
/* où on sort et où on rentre : devant SA maison. La porte exacte est connue pour la maison aux garages de toile ;
   pour les autres, c’est le devant de la façade, côté rue. Sans le site (aperçu privé), c’est chez Fred. */
function chez(){if(enVisite)return null;const cle=moi?maMaison():'beige',m=MAISONS.find(x=>x[0]===cle);if(!m)return null;
  if(cle==='beige')return{x:OX-4.9,z:-11.35,cap:-.5,yaw:2.64,porte:[OX-4.3,-11.8],boite:[[OX-6.6,-18.9],[OX+.4,-12.3]]};
  const[,,,z,fx]=m,s=fx>-13.9?-1:1,cap=s*Math.PI/2,
   /* devant ces trois-là, des obstacles bouchent le passage : on arrive au bord du chemin, en face */
   x=['garage','bleue','brune'].includes(cle)?OX-13.9-s*2:OX+fx+s*1.4;return{x,z,cap,yaw:cap+Math.PI,porte:[x,z]}}
const poser=(o)=>{const q=salle?salle.vrai:moi;if(!q)return;prefs[q.id]={...(prefs[q.id]||{}),...o};garder()};

/* ---------- le fil avec Supabase (protocole Realtime 1.0.0) ---------- */
const SALON0='realtime:chezmoi-voisins';let SALON=SALON0;
const envoyer=(event,payload,topic=SALON)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({topic,event,payload,ref:String(++num),join_ref:topic===SALON?'1':null}))};
const diffuser=(o,par)=>{/* du monde de ma gang : direct d’un appareil à l’autre *//* par : 'salon' force le grand salon, quand le lien direct a l’air d’avoir échappé le premier envoi */if(par!=='salon'&&o.a&&!/^g-/.test(o.t)&&!(typeof o.c==='string'&&o.c.length>50000)&&k.direct?.(o.a,o))return;if(joint)envoyer('broadcast',{type:'broadcast',event:'m',payload:{...o,de:moi.id}})};
/* une ligne à deux : un p’tit salon juste pour ces deux-là, pour que les images d’un appel passent pas chez tous les voisins (elles sont fermées à clé de toute façon). Si elle s’ouvre pas, ça passe par le grand */const LIG=new Map();
function ligne2(id){if(!joint||!moi||!ws||ws.readyState!==1)return null;const T='realtime:chezmoi-2-'+[moi.id,id].map(x=>String(x).replace(/[^a-z0-9]/gi,'').slice(0,14)).sort().join('-'),t=performance.now();for(const[c,q]of LIG)if(c!==T&&t-q.vu>30000){envoyer('phx_leave',{},c);LIG.delete(c)}let l=LIG.get(T);if(!l){l={T,ok:false,t0:t,ref:'L'+(++num)};LIG.set(T,l);ws.send(JSON.stringify({topic:T,event:'phx_join',ref:l.ref,join_ref:l.ref,payload:{config:{broadcast:{ack:false,self:false},presence:{enabled:false},postgres_changes:[],private:false}}}))}l.vu=t;return l}
/* un gros morceau (une image) : direct si on est branchés direct, sinon la ligne à deux, sinon le grand salon */function lourd(t,a,o){const m={...o,t,a};if(k.direct?.(a,m))return'direct';const l=ligne2(a);if(!l)return'';if(l.ok){ws.send(JSON.stringify({topic:l.T,event:'broadcast',ref:String(++num),join_ref:l.ref,payload:{type:'broadcast',event:'m',payload:{...m,de:moi.id}}}));return'ligne'}if(performance.now()-l.t0>3000){envoyer('broadcast',{type:'broadcast',event:'m',payload:{...m,de:moi.id}});return'salon'}return''}
const fiche=()=>({...(salle?{n:moi.nom,h:salle.hote?1:0}:{}),g:k.genre(),lk:k.look(),maison:salle?'':maMaison()||'',libre:monPref().libre!==false,chez:hote||moi.id,ga:k.gang?.taille?.()||0});
const annoncer=()=>{if(joint)envoyer('presence',{type:'presence',event:'track',payload:fiche()})};
function relier(){if(!actif||!moi||ws&&ws.readyState<2)return;clearTimeout(reessai);
  try{ws=new WebSocket(moi.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(moi.cle)+'&vsn=1.0.0')}catch(e){return plusTard()}
  const moiWs=ws;
  ws.onopen=()=>{ws.send(JSON.stringify({topic:SALON,event:'phx_join',ref:'1',join_ref:'1',payload:{config:{broadcast:{ack:false,self:false},presence:{enabled:true,key:moi.id},postgres_changes:[],private:false}}}));
    clearInterval(battement);battement=setInterval(()=>envoyer('heartbeat',{},'phoenix'),20000)};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.topic!==SALON){/* une ligne à deux */const l=LIG.get(m.topic),q=m.payload||{};if(!l)return;if(m.event==='phx_reply'&&m.ref===l.ref)l.ok=q.status==='ok';else if(m.event==='broadcast'&&q.event==='m')recu(q.payload||{});else if(m.event==='phx_close'||m.event==='phx_error')LIG.delete(m.topic);return}const p=m.payload||{};
    if(m.event==='phx_reply'&&m.ref==='1'){if(p.status==='ok'){joint=true;delai=2000;dernier='';annoncer();if(salle)k.salle?.('joint');else dire('Tu es en direct avec les voisins');rendre()}else{console.warn('salon refusé',p.response);ws.close(1000,'fin')}}
    else if(m.event==='presence_state'){/* la salle est pleine : six, pas un de plus */if(salle&&!salle.hote&&Object.keys(p).filter(i=>i!==moi.id&&idSalle(i)).length>=SALLE_MAX){k.salle?.('pleine');return}for(const g of[...gens.values()]){g.refs.clear();if(!p[g.id]&&!(k.gang?.directs?.()||[]).includes(g.id))retirer(g.id)}for(const [id,v] of Object.entries(p))entre(id,v.metas,true)}
    else if(m.event==='presence_diff'){for(const [id,v] of Object.entries(p.joins||{}))entre(id,v.metas);for(const [id,v] of Object.entries(p.leaves||{}))sort(id,v.metas)}
    else if(m.event==='broadcast'&&p.event==='m')recu(p.payload||{});
    else if(m.event==='phx_error'||m.event==='phx_close')ws.close(1000,'fin')};
  ws.onclose=()=>{if(moiWs!==ws)return;clearInterval(battement);joint=false;LIG.clear();/* le salon est tombé : ceux de ma gang branchés direct restent */const D=k.gang?.directs?.()||[];for(const id of [...gens.keys()])if(!D.includes(id))retirer(id);rendre();plusTard()};
  ws.onerror=()=>{}}
function plusTard(){if(!actif)return;clearTimeout(reessai);reessai=setTimeout(relier,delai);delai=Math.min(30000,delai*2)}
function couper(){actif=false;clearTimeout(reessai);clearInterval(battement);joint=false;if(ws){envoyer('phx_leave',{});const w=ws;ws=null;try{w.close(1000,'fin')}catch(e){}}for(const id of [...gens.keys()])retirer(id);rendre()}
/* un voisin approuvé après ta dernière visite du site : on relit la liste des membres à la source, sans rien garder d'autre */
let frais=null,tMembres=0,attendus=new Map();
async function rafraichir(){if(!moi||salle||Date.now()-tMembres<60000)return;tMembres=Date.now();try{await jetonFrais();const r=await fetch(moi.url+'/rest/v1/coin_fiches?sorte=eq.profil&efface=is.false&select=id,name:data->>name,status:data->>status',{headers:ent()});if(!r.ok)return;const l=await r.json();if(!Array.isArray(l))return;
    frais=new Map(l.filter(u=>u&&u.status==='approved'&&u.realm!=='amis').map(u=>[u.id,nomVu(u)]));
    if(!frais.has(moi.id)){actif=false;couper();dire('Ton accès au jeu en ligne n’est plus actif',6000);return}
    for(const [id,n] of frais)moi.membres.set(id,n);for(const [id,m] of attendus)if(frais.has(id))entre(id,m);attendus.clear()}catch(e){tMembres=0}}
function membre(id){if(!moi.membres.has(id)){const n=identite();if(n&&n.id===moi.id){moi=n;if(frais)for(const [i,v] of frais)moi.membres.set(i,v)}}return moi.membres.get(id)}
function entre(id,metas,tout){if(id===moi.id||!metas?.length)return;if(salle&&(!idSalle(id)||!gens.has(id)&&gens.size>=SALLE_MAX-1))return;const nom=salle?nomSalle(metas[metas.length-1].n)||'Ton chum':membre(id);if(!nom){attendus.set(id,metas);tMembres=Math.min(tMembres,Date.now()-50000);setTimeout(rafraichir,11000);return}const f=metas[metas.length-1];
  let g=gens.get(id);const neuf=!g;if(neuf){g={id,nom,refs:new Set(),pos:null,au:new THREE.Vector3(),perso:null,auto:null};gens.set(id,g);tEc=-1e9;derEc=''/* un nouveau : y va vouloir voir mon char comme y’est */}
  for(const x of metas)g.refs.add(x.phx_ref);
  const lk={};for(const c in f.lk||{})if(Number.isInteger(f.lk[c])&&f.lk[c]>=0)lk[c]=f.lk[c];
  const avant=JSON.stringify(g.f?.lk)+g.f?.g;g.f={g:f.g===1?1:0,lk,maison:!salle&&!TEST.test(moi?.membres?.get(id)||'')&&MAISONS.some(m=>m[0]===f.maison)?f.maison:'',h:salle?f.h===1:false,libre:f.libre!==false,chez:typeof f.chez==='string'?f.chez:id,ga:Number.isInteger(f.ga)?borne(f.ga,0,6):0};k.gang?.la?.(id);if(salle){if(neuf&&salle.hote)k.salle?.('arrive',g);if(dedansSalle(id)){k.gang?.salle?.(salle.code.slice(0,8),id,neuf||!g.gs_);g.gs_=true}}
  if(g.perso&&avant!==JSON.stringify(g.f.lk)+g.f.g){g.perso.ote();g.perso=null}
  if(neuf){if(!tout&&dedansSalle(id)){dire(nom+' vient d’arriver');k.arrive?.(nom)}dernier=''}/* le nouveau a besoin de savoir où on est */
  marquer();rendre()}
function sort(id,metas){const g=gens.get(id);if(!g)return;for(const x of metas||[])g.refs.delete(x.phx_ref);if(!g.refs.size){retirer(id);marquer();rendre()}}
function retirer(id){const g=gens.get(id);if(!g)return;k.montrerTrailer?.(id,null,null);g.perso?.ote();g.auto?.ote();g.nomS?.removeFromParent();g.poS?.removeFromParent();gens.delete(id);
  if(jase?.id===id)finJase('est parti');k.voisinParti?.(id,g.nom);if(cogne?.id===id)fermerCogne();if(hote===id){dire(g.nom+' est parti : tu retournes chez toi',5000);quitterVisite()}marquer()}

function recu(m){const g=gens.get(m.de);if(!g)return;const pourMoi=m.a===moi.id;if(salle&&/^s-/.test(m.t||'')){/* la porte */if(m.t==='s-cogne'){if(pourMoi&&salle.hote)k.salle?.('cogne',g)}else if(g.f?.h){if(m.t==='s-liste'){permis_=listeIds(m.l);reouvrir()}else if(pourMoi){if(m.t==='s-ok'){permis_=listeIds(m.l);const av=salle.ok;salle.ok=true;reouvrir();if(!av)k.salle?.('ok',g)}else if(m.t==='s-non')k.salle?.('non',g);else if(m.t==='s-dehors')k.salle?.('dehors',g)}}return}if(salle&&!dedansSalle(g.id)&&m.t!=='p')return;if(/^g-/.test(m.t||'')){if(pourMoi)k.gang?.recu(m,g);return}/* bloqué : je le vois encore passer, mais il peut pus m’achaler */if(m.t!=='p'&&m.t!=='k'&&k.gang?.bloque(g.id))return;
  if(m.t==='k'){k.rame()?.voisin(g.id,g.nom,m);return}
  if(m.t==='course'){if(!k.rame()?.actif())dire('🛶 '+g.nom+' part une course de kayak : ☰ Plus pour embarquer',7000);return}
  if(m.t==='p'){if(![m.x,m.z,m.c].every(Number.isFinite))return;const neuf=!g.pos;g.pos={x:m.x,z:m.z,c:m.c,d:m.d===1,v:typeof m.v==='string'?m.v:null,dir:m.dir_===1,vo:typeof m.vo==='string'&&/^[a-z]{2,10}$/.test(m.vo)?m.vo:'',/* son trailer : la grosseur des roues, ce qu’y a dedans, pis où y est s’il est stationné */tr:Array.isArray(m.tr)&&(m.tr.length===2||m.tr.length===5)&&Number.isFinite(m.tr[0])&&/^[a-z]{0,10}$/.test(String(m.tr[1]||''))&&m.tr.slice(2).every(q=>Number.isFinite(q)&&Math.abs(q)<2e4)?m.tr:null,vc:m.vk===1?g.pos?.v===m.v?g.pos.vc:null:m.vc,chez:typeof m.chez==='string'?m.chez:g.id,am:m.am===1,dn:Array.isArray(m.dn)&&typeof m.dn[0]==='string'&&m.dn[0].length<64&&Number.isInteger(m.dn[1])?[m.dn[0],borne(m.dn[1],1,3)]:null,li:typeof m.li==='string'?texte(m.li,40):'',iv:Number.isInteger(m.iv)?borne(m.iv,0,5):0,pg:Number.isInteger(m.pg)?borne(m.pg,0,9999):0,ko:m.ko===1,as:Array.isArray(m.as)&&(m.as.length===2||m.as.length===3)&&Number.isFinite(m.as[0])?[borne(m.as[0],-1,.3),m.as[1]?1:0,m.as[2]?1:0]:null,an:typeof m.an==='string'&&/^[a-z0-9_]{2,24}$/.test(m.an)?m.an:null,al:Array.isArray(m.al)&&m.al.length===5&&m.al.every(Number.isFinite)?m.al.map(v=>borne(v,-4,4)):null,ky:typeof m.ky==='string'&&/^#[0-9a-f]{6}$/i.test(m.ky)?m.ky:null,da:typeof m.da==='string'&&/^[a-z0-9]{2,14}$/.test(m.da)?m.da:null,be:Number.isInteger(m.be)?borne(m.be,0,5):0,fo:Number.isInteger(m.fo)?borne(m.fo,0,7):0,mu:Array.isArray(m.mu)&&m.mu.length===39&&m.mu.every(Number.isFinite)?m.mu.map(v=>borne(v,-400,900)):null,po:m.po&&typeof m.po.n==='string'?{n:texte(m.po.n,46),s:typeof m.po.s==='string'&&/^[a-z0-9& ]{2,16}$/.test(m.po.s)?m.po.s:''}:null,t:performance.now()};{/* où il s’en va : entre deux messages, on devine */const w=g.pos.v&&Array.isArray(m.w)&&m.w.length===3&&m.w.every(Number.isFinite)?[borne(m.w[0],-60,60),borne(m.w[1],-60,60),borne(m.w[2],-3,3)]:null;g.w=w;g.rg=Number.isInteger(m.rg)?borne(m.rg,0,5):undefined;g.pt=m.pt===1}g.ex=Array.isArray(m.ex)&&Number.isInteger(m.ex[0])&&m.ex[0]>=0&&m.ex[0]<6&&typeof m.ex[1]==='string'&&m.ex[1].length<20?[m.ex[0],m.ex[1],m.ex[2]]:null;changer_(g,monde_(m.mo));if(neuf||Math.hypot(g.au.x-m.x,g.au.z-m.z)>15){g.au.set(m.x,0,m.z);g.cap=m.c}return}
  if(/^mix/.test(m.t||'')&&(m.t==='mix'||pourMoi)){k.mix?.(g,m);return}
  if(m.t==='ec'){g.ec=k.propreEtat?.(m)||null;return}/* comment va son char */
  if(!pourMoi)return;
  if(m.t==='vx'){k.voix?.(m,g);return}if(m.t==='co'){k.courrier?.(m,g);return}/* un mot en privé */if(m.t==='ap'){k.appel?.(m,g);return}/* le téléphone */if(m.t==='ru'){k.visio?.(m,g);return}/* la réunion vidéo */if(m.t==='gp'){k.points?.(m,g);return}/* son point GPS */
  if(/^e-/.test(m.t||'')){k.ensemble?.(m,g);return}/* un jeu à plusieurs */
  if(m.t==='mg'){k.repas?.(m,g);return}/* viens manger */
  if(m.t==='db'){k.bacs?.(m,g);return}/* le classement du défi des bacs, aujourd’hui */
  if(/^pa-/.test(m.t||'')){k.passager?.(m,g);return}/* embarquer avec un ami */
  if(m.t==='bosse'){croise_.recu(g,m);return}
  if(/^[cs]-/.test(m.t||'')){k.salon?.(m,g);return}
  if(m.t==='cogne'){if(monPref().libre===false)return diffuser({t:'non',a:g.id,r:'ne veut pas être dérangé'});/* une vieille jasette mal fermée (il a rechargé, il est reparti…) rend plus personne « occupé » : si la même personne recogne, on repart à neuf ; si je jase avec un autre, ça cogne pareil, pis c’est moi qui décide */if(jase?.id===g.id)finJase();if(cogne&&cogne.id!==g.id)return diffuser({t:'non',a:g.id,r:'a déjà quelqu’un à la porte. Recogne dans une minute'});fermerCogne();ouvrirCogne(g)}
  else if(['d-lift','r-lift','lift-in','lift-out','lift-fin'].includes(m.t))k.lift?.(m.t,g,m);
  else if(m.t==='d-pret')demandePret(g);
  else if(m.t==='r-pret'){if(pretA===g.id){pretA=null;if(m.ok===1)k.recevoirPret(g.id,g.nom,g.ex);else dire(g.nom+' garde son char pour à soir',4500)}}
  else if(m.t==='rend')k.charRendu(g.id,g.nom);
  else if(m.t==='ravoir')k.ravoir(g.id,g.nom);
  else if(m.t==='non'){if(attend===g.id){attend=null;dire(g.nom+' '+texte(m.r||'n’a pas ouvert',40),5000);rendre()}}
  else if(m.t==='oui'){if(attend===g.id){attend=null;ouvrirJase(g,false);dire(g.nom+' t’a ouvert')}}
  else if(jase?.id!==g.id)return;
  else if(m.t==='mot')ligne(g.nom,texte(m.m,200));
  else if(m.t==='fin')finJase('a fermé la porte');
  else if(m.t==='invite'){const d=m.maison||{};jase.invite={dehors:propre(d.dehors),dedans:propre(d.dedans),veh:d.veh,plan:d.plan};if(m.go===1&&!enVisite){/* la porte est ouverte : on rentre, sans rien peser de plus */ligne('',g.nom+' te fait entrer.');carteJase.classList.add('mini');visiter(jase.invite,g.id,g.nom,true)}else ligne('',g.nom+' t’invite à entrer.');majJase()}
  else if(m.t==='garage'){jase.garage=m.g&&typeof m.g==='object'?m.g:{};ligne('',g.nom+' t’invite à voir son garage.');majJase()}
  else if(m.t&&m.t.startsWith('v-'))voix(m)}

/* ---------- la saison de chacun ---------- on se dit la saison, l’heure pis le temps qu’il fait ; tu tombes dans celle de la personne que tu vas voir */
const SA=['❄️','🌱','☀️','🍁'],EN=['en hiver','au printemps','en été','en automne'],mot_=(v,L)=>L.includes(v)?v:null,monde_=m=>Array.isArray(m)&&[0,1,2,3].includes(m[0])?[m[0],mot_(m[1],['jour','soir','nuit']),mot_(m[2],['beau','nuage','neige','pluie','brume'])]:null;
let inv=k.invite?.()||null,tInv=0;const monMonde=()=>k.monde?.()||null,autreSaison=g=>{const m=monMonde();return!!(g.mo&&m&&g.mo[0]!==m[0])};
function changer_(g,m){const a=JSON.stringify(g.mo||null),b=JSON.stringify(m);if(a===b)return;const v=g.mo?.[0];g.mo=m;if(g.nomS&&v!==m?.[0]){g.nomS.removeFromParent();g.nomS.material.map.dispose();g.nomS=etiquette((autreSaison(g)?SA[g.mo[0]]+' ':'')+g.nom)}rendre()}
const carteS=boite_('csaison');function boite_(id){const d=document.createElement('div');d.id=id;d.hidden=true;d.style.cssText='position:fixed;left:8px;right:8px;max-width:460px;margin:0 auto;bottom:max(8px,env(safe-area-inset-bottom));z-index:9;background:#0f1726fa;border:1px solid #ffffff40;border-radius:14px;padding:12px;color:#eef3ff;font:500 15.5px/1.4 system-ui,sans-serif';const s=document.createElement('style');s.textContent='#'+id+'[hidden]{display:none!important}#'+id+' .r{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}#'+id+' button{min-height:44px}';document.head.append(s);document.body.append(d);return d}
function allerVoir(g){pan.hidden=true;if(!g.pos||!autreSaison(g)){if(g.mo)k.memeCiel?.(g.mo);aCote(g);return}
  carteS.textContent='';el('b',SA[g.mo[0]]+' '+g.nom+' est '+EN[g.mo[0]],carteS);el('div','Si tu y vas, ton jeu recharge pis tu tombes '+EN[g.mo[0]]+' avec '+g.nom+'. Ta saison à toi revient la prochaine fois que tu pars le jeu.',carteS);const r=el('div','',carteS);r.className='r';
  bouton('Oui, j’y vais',()=>{carteS.hidden=true;dire(SA[g.mo[0]]+' On s’en va rejoindre '+g.nom+'…',5000);k.changerSaison({s:g.mo[0],id:g.id,nom:g.nom,x:g.pos.x,z:g.pos.z,c:g.pos.c})},r).id='soui';bouton('Non, je reste ici',()=>{carteS.hidden=true},r).id='snon';carteS.hidden=false}
/* après le rechargement : dès qu’il est là, on va le trouver */
const suivreInv=setInterval(()=>{if(!inv||inv.fait||!moi){if(!inv||inv.fait)clearInterval(suivreInv);return}if(!k.pretMonde?.())return;tInv+=.5;const g=gens.get(inv.id);if(g?.pos&&g.mo){inv.fait=1;k.inviteFaite?.();k.memeCiel?.(g.mo);aCote(g).then(oui=>{if(oui)dire(SA[monMonde()?.[0]??0]+' Te v’là avec '+g.nom,4500)})}else if(tInv>45){inv.fait=1;k.inviteFaite?.();dire(inv.nom+' est pus là. T’es resté dans sa saison : « Revenir dans ma saison » est dans 👥 Voisins.',7000)}},500);
/* ---------- ma position, envoyée juste quand elle change ---------- */
/* l’état de mon char (bosses, portes, saleté, phares…) : dit juste quand ça change, pis une fois aux trente secondes */
let tEc=-1e9,derEc='';function etatChar_(){const t=performance.now();if(!joint||!gens.size||t-tEc<900||k.invisible?.())return;const v=k.auto();if(!v){derEc='';return}const e=k.etatChar?.();if(!e)return;const s=v+JSON.stringify(e);if(s===derEc&&t-tEc<30000)return;derEc=s;tEc=t;diffuser({t:'ec',v,...e})}
/* à combien de mètres est le voisin le plus proche (ceux branchés direct comptent pas). Chacun dans sa cour : loin */const plusProche=D=>{const p=k.pos(),ici=Math.abs(p.x)<=40?hote||moi.id:'';let m=1e9;for(const g of gens.values()){if(D.includes(g.id))continue;const q=g.pos;if(!q){m=Math.min(m,300);continue}if((Math.abs(q.x)<=40?q.chez||g.id:'')!==ici)continue;m=Math.min(m,Math.hypot(q.x-p.x,q.z-p.z))}return m};
let tLi=-1e9,monLi='';function position(){etatChar_();if(!gens.size||k.invisible?.())return;/* en train d’aménager : on dit où on est pareil, sinon les amis nous cherchent */const am=!k.marche();const D=k.gang?.directs?.()||[];if(!joint&&!D.length)return;const n=gens.size+1-D.length,/* tout le monde est branché direct : le salon a juste besoin de savoir qu’on est encore là *//* personne de proche : pas besoin de le dire quatre fois par seconde (c’est ça qui mangeait le plus de messages chez Supabase) */loin_=n<2?0:plusProche(D),attente=n<2?8000:Math.max(.25,n*n/50,loin_<160?0:loin_<500?1:5)*1000,maintenant=performance.now(),salon_=maintenant-tPos>=attente,dir_=D.length&&maintenant-tDir>=80;if(!salon_&&!dir_)return;/* passager : c’est le char de l’autre qui dit où on est, pas besoin d’en parler souvent */const dn=k.dansChar?.()||null;if(dn&&maintenant-tPos<2000)return;
  const p=k.pos(),v=k.auto(),o={t:'p',x:+p.x.toFixed(2),z:+p.z.toFixed(2),c:+k.cap().toFixed(2),d:k.mode()==='dedans'?1:0,v,vc:v?k.reglage(v):null,chez:hote||moi.id,...(am?{am:1}:{}),...(dn?{dn}:{})},ex=k.expo?.(),ky=k.enKayak?.(),da=k.danse?.(),mu=k.mou?.();if(ex)o.ex=ex;/* mou comme une guenille : ses treize points */if(mu)o.mu=mu;if(k.ko?.())o.ko=1;{/* son linge plein de bouette */const q=Math.round((k.beurre?.()||0)*5);if(q)o.be=q;/* y pousse un truck, y a perdu une botte */const f=k.fou?.()||0;if(f)o.fo=f}const mo=monMonde();if(mo)o.mo=mo;{/* la place où je suis, dite par moi : chez l’autre, le village est peut-être pas chargé */if(p.x>3000&&maintenant-tLi>900){tLi=maintenant;monLi=String(k.lieu?.({x:p.x,z:p.z})||'').slice(0,40)}if(p.x>3000&&monLi)o.li=monLi}{/* si j’ai pris un coup : les autres me voient marcher croche */const iv=Math.round((k.croche?.()||0)*5);if(iv)o.iv=iv}{/* mon animal, pour que les autres le voient */const q=k.animal?.();if(q)Object.assign(o,q)}{const q=k.assis?.();if(q)o.as=q}if(v){const q=k.elan?.();if(q&&(Math.abs(q[0])>.15||Math.abs(q[1])>.15))o.w=q.map(x=>+x.toFixed(1));const r=k.regime?.();if(r)o.rg=r;const c_=k.stock?.();if(c_)o.vo=c_;/* pogné depuis combien de temps (la pancarte) */const pg_=k.pogne?.();if(pg_)o.pg=pg_}{/* mon trailer, accroché ou laissé là */const q=k.trailer?.();if(q)o.tr=q}if(k.surPont?.())o.pt=1;/* sur le pont de la trail */if(ky)o.ky=ky;if(da)o.da=da;/* le poste que t’écoutes : seulement si t’as dit oui */if(monPref().station===true){const q=k.poste?.();if(q)o.po={n:String(q.n).slice(0,46),s:String(q.s||'').slice(0,16)}}const s=JSON.stringify(o);
  if(dir_&&(s!==derDir||maintenant-tDir>1000)){tDir=maintenant;derDir=s;/* la fiche du char (couleur, mags…) change pas à chaque fois : on la redit aux trois secondes, le reste du temps ça ménage les données du téléphone */const V=JSON.stringify(o.vc),leger=V===derVc&&maintenant-tVc<3000,o2=leger?{...o,vc:undefined,vk:1}:o;if(!leger){derVc=V;tVc=maintenant}for(const id of D)k.gang.envoyer(id,{q:'p',m:o2},true)}if(!salon_||s===dernier&&maintenant-tPos<8000)return;tPos=maintenant;dernier=s;diffuser(o)}
const timer=setInterval(position,40);setInterval(()=>{if(!pan.hidden)for(const g of gens.values())g.dire_?.()},1500);
/* avant de disparaître pour vrai (l’hélico de l’admin) : un dernier mot qui dit juste « rentré chez lui », sans dire où t’étais */
function cacher(){if(!joint||!gens.size)return;dernier='';diffuser({t:'p',x:0,z:0,c:0,d:1,v:null,vc:null,chez:moi.id})}

/* ---------- ce qu'on voit dans le jeu ---------- */
function etiquette(txt,{h=.34,fond='#0f1726e6',coul='#fff'}={}){const c=document.createElement('canvas'),x=c.getContext('2d');x.font='bold 40px system-ui,sans-serif';const w=Math.ceil(x.measureText(txt).width)+44;c.width=w;c.height=64;
  x.font='bold 40px system-ui,sans-serif';x.fillStyle=fond;x.beginPath();x.roundRect(0,0,w,64,28);x.fill();x.fillStyle=coul;x.textBaseline='middle';x.fillText(txt,22,34);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(h*w/64,h,1);
  /* le nom reste lisible de loin, pis y bouche pas l’écran de proche */if(h<.5)s.onBeforeRender=(r,sc,C)=>{if(!C.isPerspectiveCamera)return;const e=s.matrixWorld.elements,q=C.matrixWorld.elements,H=2*Math.hypot(e[12]-q[12],e[13]-q[13],e[14]-q[14])*Math.tan(C.fov*Math.PI/360),g=Math.max(.02,Math.min(Math.max(h,.015*Math.min(H,110)),.05*H,.4*H*C.aspect*64/w));s.scale.set(g*w/64,g,1)};return s}
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,226,150,1)');g.addColorStop(.35,'rgba(255,186,80,.75)');g.addColorStop(1,'rgba(255,160,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const lumieres=new THREE.Group();scene.add(lumieres);
/* les maisons des voisins en ligne s'allument, avec leur prénom */
function marquer(){for(const s of lumieres.children){if(s.material.map!==halo)s.material.map.dispose();s.material.dispose()}lumieres.clear();if(!moi||!actif)return;
  const occupees=new Map();const mm=monPref().maison;if(mm)occupees.set(mm,['Chez toi']);
  for(const g of gens.values())if(g.f.maison){const l=occupees.get(g.f.maison)||[];l.push(g.nom);occupees.set(g.f.maison,l)}
  for(const [cle,noms] of occupees){const m=MAISONS.find(x=>x[0]===cle);if(!m)continue;const [,,x,z,fx]=m,X=OX+fx,Z=z;
    for(const dz of[-1.5,1.5]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(1.15);s.position.set(X,0,Z+dz);s.userData={z:Z,x:OX+x,dy:1.6};lumieres.add(s)}
    const e=etiquette('🟢 '+noms.join(', '),{h:1.15});e.position.set(OX+x,0,z);e.userData={z,x:OX+x,dy:7};lumieres.add(e)}}

const zonePartagee=x=>x>40||x<-40;
const visible=g=>{if(!g.pos||performance.now()-g.pos.t>30000||salle&&!dedansSalle(g.id))return false;const x=g.pos.x,maChez=hote||moi.id;
  if(Math.abs(x)<=40)return g.pos.chez===maChez&&g.pos.d===(k.mode()==='dedans');
  /* au golf, chacun joue son trou : les autres se croisent pas (pour l'instant) */if(x<-3000)return false;
  return k.mode()==='dehors'};
/* se heurter, passer au travers, pis s’entendre */
const croise_=croise({gens,moi:()=>k.monChar?.()||null,taille:(o,c)=>k.taille?.(o,c)||[1,2],plier:(...a)=>k.plier?.(...a),bosser:(...a)=>k.bosser?.(...a),envoyer:diffuser,dire,oreille:()=>k.oreille?.()||null,dehors:()=>k.mode()==='dehors'});
function maj(dt,s){if(!moi)return;
  for(const o of lumieres.children)o.position.y=rue.pret()?rue.hauteur(o.userData.x,o.userData.z)-rue.sol()+o.userData.dy:o.userData.dy;
  for(const g of gens.values()){const vu=!g.fixe?.cache&&visible(g);g.vu_=vu;
    if(vu&&!g.perso&&!g.charge){g.charge=true;k.creerPerso(g.f.g,g.f.lk).then(p=>{g.charge=false;if(!p)return;if(!gens.has(g.id))return p.ote();g.perso=p;if(!g.nomS){g.nomS=etiquette((autreSaison(g)?SA[g.mo[0]]+' ':'')+g.nom)}}).catch(e=>{g.charge=false;console.warn(e)})}
    const v=vu?g.pos.v:null;if(g.auto&&g.auto.cle!==v){g.auto.ote();g.auto=null}if(v&&!g.auto){g.auto=k.creerVehicule(v,g.pos.vc);if(g.auto)g.auto.vc0=JSON.stringify(g.pos.vc||null)}if(g.auto){/* y change de toit, de couleur ou de mags : son char suit */if(g.auto.vcR!==g.pos.vc){g.auto.vcR=g.pos.vc;const s=JSON.stringify(g.pos.vc||null);if(s!==g.auto.vc0){g.auto.vc0=s;k.changerVehicule?.(g.auto,g.pos.vc)}}if(g.ec&&g.ec.v===v)k.poserEtat?.(g.auto,g.ec)}if(g.auto)k.montrerStock?.(g.auto,g.pos.vo,g.id);k.montrerTrailer?.(g.id,g.auto,vu?g.pos.tr:null);
    if(g.kay&&(!vu||!g.pos.ky)){g.kay.removeFromParent();g.kay=null;g.perso?.debout?.()}if(vu&&g.pos.ky&&!g.kay)g.kay=k.faireKayak?.(g.pos.ky)||null;
    if(!vu){if(g.perso)g.perso.obj.visible=false;if(g.nomS)g.nomS.visible=false;if(g.poS)g.poS.visible=false;continue}
    /* un char qui roule : on le fait avancer nous autres mêmes, pis on corrige doucement quand son message arrive */const n_=gens.size+1,W=g.w,ag=W?Math.min((performance.now()-g.pos.t)/1000,g.pos.dir?.6:Math.max(.25,n_*n_/50)*1.25+.2):0,tx=g.pos.x+(W?W[0]*ag:0),tz=g.pos.z+(W?W[1]*ag:0);if(W&&ag>0){g.au.x+=W[0]*dt;g.au.z+=W[1]*dt}
    const dx=tx-g.au.x,dz=tz-g.au.z,d=Math.hypot(dx,dz),f=Math.min(1,dt*(g.pos.dir?9:W?4:6));g.au.x+=dx*f;g.au.z+=dz*f;
    let dc=g.pos.c+(W?W[2]*Math.min(ag,.7):0)-(g.cap??g.pos.c);dc=Math.atan2(Math.sin(dc),Math.cos(dc));g.cap=(g.cap??g.pos.c)+dc*f;if(g.fixe){/* pendant un jeu à plusieurs, c’est le jeu qui dit où y se tient */g.au.x=g.fixe.x;g.au.z=g.fixe.z;g.cap=g.fixe.c}
    const y=g.au.x<-400&&rue.pret()?rue.hauteur(g.au.x,g.au.z)-rue.sol():k.surLeBord?.(g.au.x)?k.hBord(g.au.x,g.au.z,!!g.kay)+(g.kay?Math.sin(s*1.6+g.au.x)*.018:0):g.pt?k.hPont?.(g.au.x,g.au.z)||0:(g.yn=(g.yn||0)+((k.hNeige?.(g.au.x,g.au.z,!!g.auto)||0)-(g.yn||0))*Math.min(1,dt*9)),sc=g.pos.d?k.sceneDedans:scene;
    if(g.auto){if(g.auto.obj.parent!==sc)sc.add(g.auto.obj);g.auto.obj.position.set(g.au.x,y,g.au.z);g.auto.obj.rotation.y=g.cap;/* ses roues marquent le sol, quand il est pas loin */k.traces?.(g.id,g.auto.obj,dt)}
    if(g.perso){if((g.be_||0)!==(g.pos.be||0)){g.be_=g.pos.be||0;g.perso.salir?.(g.be_/5)}const o=g.perso.obj;if(o.parent!==sc)sc.add(o);o.visible=!g.auto;o.position.set(g.au.x,y+(g.pos.as?.[0]||0),g.au.z);o.rotation.y=g.cap;{/* un coup de trop : y tangue */const iv=g.kay?0:(g.pos.iv||0)/5;if(iv||g.croche_){g.croche_=iv;o.rotation.order='YXZ';o.rotation.z=Math.sin(s*1.35+1)*.13*iv;o.rotation.x=Math.sin(s*.9)*.06*iv;if(d>.04){const l=Math.sin(s*1.1)*.16*iv;o.position.x+=Math.cos(g.cap)*l;o.position.z-=Math.sin(g.cap)*l}}}{/* couché dans sa tente */const co=!g.kay&&!!g.pos.as?.[2];if(co||g.co_){g.co_=co;o.rotation.order='YXZ';o.rotation.x=co?-Math.PI/2:0}}if(g.kay){if(g.kay.parent!==sc)sc.add(g.kay);const q=Math.sin(g.cap),w=Math.cos(g.cap);g.kay.position.set(g.au.x+q*.32,y+.335,g.au.z+w*.32);g.kay.rotation.y=g.cap;(g.perso.assis?g.perso.assis(s):g.perso.anime(s,false))}else if(o.visible&&g.pos.mu&&performance.now()-g.pos.t<2500){/* y revole : on suit ses points, en douceur entre deux messages */const M=g.mu_||(g.mu_=g.pos.mu.slice()),f=Math.min(1,dt*(g.pos.dir?15:7));for(let i=0;i<39;i++)M[i]+=(g.pos.mu[i]-M[i])*f;k.mouAmi?.(g,s,M)}else if(o.visible){if(g.mu_){g.mu_=null;k.mouAmi?.(g,s,null)}if(g.pos.da&&d<.12&&g.perso.danse){g.dansait=true;g.perso.danse(s,g.pos.da)}else{if(g.dansait){g.dansait=false;g.perso.debout?.()}if(g.fixe?.assis&&g.perso.assis){g.dansait=true;g.perso.assis(s)}else if(g.pos.as&&g.perso.poser){/* assis dans une maison, ou à son camp */g.dansait=true;const as=g.pos.as;g.perso.poser(s,false,I=>k.poseAssis?.(I,s,{k:as[2]?0:1,mange:!!as[1]}))}else if((g.pos.fo&1||(g.pos.fo&6)!==(g.fo_||0))&&g.perso.poser&&d<.3)k.fouAmi?.(g,s);else if(g.fixe?.geste&&g.perso.poser)g.perso.poser(s,false,g.fixe.geste);else g.perso.anime(s,d>.08&&!g.fixe)}}}
    {const n=g.pos.po?.n||'';if(n!==(g.poN||'')){g.poN=n;g.poS?.removeFromParent();g.poS=n?etiquette('♪ '+n,{h:.2,fond:'#7a1f5ae6'}):null}if(g.poS){if(g.poS.parent!==sc)sc.add(g.poS);g.poS.visible=!g.auto;g.poS.position.set(g.au.x,y+1.93,g.au.z)}}
    if(g.auto||g.perso?.monte_&&!g.pos.dn)k.animeAuto?.(g,dt,s);if(g.perso){if(g.pos.dn&&!g.auto){g.dedans_=true;k.placerPassager?.(g,s)}else if(g.dedans_){g.dedans_=false;k.placerPassager?.(g,s)}}
    if(g.nomS){if(g.nomS.parent!==sc)sc.add(g.nomS);g.nomS.visible=g.pos.dn?.[0]!==moi.id;g.nomS.position.set(g.au.x,y+(g.pos.dn?2.9:g.auto?2.5:2.15),g.au.z)}}
  croise_.maj(dt);porte()}

/* ---------- cogner, jaser, inviter ---------- */
let attend=null,cogne=null,jase=null;
const boite=(id,css)=>{const d=document.createElement('div');d.id=id;d.hidden=true;d.style.cssText=css;document.body.append(d);return d};
const style=document.createElement('style');style.textContent=`#voisins[hidden],#cogne[hidden],#jase[hidden],#bcogner[hidden],#bretour[hidden]{display:none!important}
#voisins{position:fixed;inset:0;z-index:7;background:#0b1220f7;overflow:auto;padding:14px;color:#eef3ff}
#voisins .col{max-width:520px;margin:0 auto}#voisins .vsw{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;margin:6px 0;padding:9px 10px 9px 13px;font-size:15.5px;font-weight:650;box-sizing:border-box}.vsw small{display:block;font-weight:500;font-size:13px;opacity:.85;margin-top:1px}.vsw i{font-style:normal;font-weight:800;font-size:14px;flex:none;width:80px;height:34px;border-radius:17px;display:flex;align-items:center;justify-content:flex-end;padding:0 11px;box-sizing:border-box;background:#5a6377;color:#fff;position:relative}.vsw i:before{content:'';position:absolute;left:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#fff}.vsw.oui i{background:#1f8a4c;justify-content:flex-start}.vsw.oui i:before{left:auto;right:4px}.vg{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border:1px solid #ffffff26;border-radius:12px;padding:9px;margin:8px 0}#voisins .vg b{flex:1 1 140px}#voisins small{display:block;opacity:.7;font-weight:400}
#voisins select{width:100%;padding:8px;border-radius:9px;background:#152238;color:#fff;border:1px solid #ffffff40}
#cogne,#jase{position:fixed;left:8px;right:8px;max-width:460px;margin:0 auto;bottom:max(8px,env(safe-area-inset-bottom));z-index:8;background:#0f1726fa;border:1px solid #ffffff40;border-radius:14px;padding:10px;color:#eef3ff;box-shadow:0 8px 30px #0008}
#jase.mini>:not(:first-child){display:none!important}#jlog{height:110px;overflow:auto;margin:6px 0;font-size:14px}#jase input{flex:1;min-width:0;padding:8px;border-radius:9px;border:1px solid #ffffff40;background:#152238;color:#fff}
#jase .r,#cogne .r{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
#bcogner,#bretour{position:fixed;left:50%;transform:translateX(-50%);z-index:3;white-space:nowrap}#bcogner{bottom:var(--cogner,252px)}#bretour{bottom:var(--retour,200px)}
body.visite #bmarche,body.visite #bsauve,body.visite #bmongarage,body.visite #bmaison,body.visite #bmarue,body.visite #broute,body.visite #bremettre,body.visite #bdodo,body.visite #brue,body.visite #bas,body.visite #sel{display:none!important}`;document.head.append(style);

const pan=boite('voisins','');
const bouton=(txt,f,parent)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=f;parent?.append(b);return b};
const el=(tag,txt,parent)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;parent?.append(e);return e};
const bv=document.createElement('button');bv.id='bvoisins';bv.textContent='👥 Voisins';bv.onclick=ouvrir;const haut=$('haut');haut.insertBefore(bv,$('bplus')||$('compte'));
function ouvrir(){if(!salle){moi=identite()||moi;if(moi&&!identite())moi=null}pan.hidden=false;rendre(true);if(moi){tPartage=0;lireRangees().then(()=>rendre())}}
const vivant=g=>!!g?.pos&&performance.now()-g.pos.t<30000;
/* où la personne est rendue, dit comme au téléphone */
const ou=g=>{if(!vivant(g))return'en ligne';const q=g.pos,x=q.x,en=q.v?/^(quad|vtt)/.test(q.v)?' · en 4 roues':/^moto/.test(q.v)?' · en motoneige':/^trail_/.test(q.v)?' · en truck':' · en char':'';
  if(Math.abs(x)<=40)return(q.chez===moi?.id?'chez vous':q.chez===g.id?q.d?'dans sa maison':'dans sa cour':'en visite chez '+(gens.get(q.chez)?.nom||moi?.membres?.get(q.chez)||'un voisin'))+(q.am?' · en train d’aménager':en);
  return(q.li||k.lieu?.(q)||(x<-400?'sur la rue':'au village'))+en};
const charDe=g=>({id:g.id,nom:g.nom,x:g.au.x,z:g.au.z,c:g.cap??g.pos.c,y:g.auto.obj.position.y,cle:g.auto.cle,obj:g.auto.obj,int:g.auto.int,w:g.w,pg:g.pos.pg||0});
/* à côté de quelqu’un, peu importe où il est rendu : la rue, le village, le party, sa cour. Dans sa maison, on cogne */
async function aCote(g){const q=g.pos;if(!vivant(g)){dire('⏳ '+g.nom+' est en ligne, mais j’ai pas encore reçu où. Réessaie dans cinq secondes.',5000);return false}
  if(zonePartagee(q.x)){if(k.rejoignable&&!k.rejoignable(q.x)){dire('📍 '+g.nom+' est '+ou(g)+'. Là, ça se rejoint pas direct : vas-y par ☰ Plus.',6500);return false}if(enVisite)await quitterVisite();await k.rejoindre(g.pos.x,g.pos.z,g.pos.c,g.pos.v);dire('👋 '+g.nom+' est juste là',4000);return true}
  const chez=q.chez||g.id;if(chez===moi.id){if(enVisite)await quitterVisite();await k.chezMoi?.(q.x,q.z,q.d);dire('👋 '+g.nom+' est chez vous',4000);return true}
  const r=rangees.get(chez);if(q.d||!r){dire('🏠 '+g.nom+' est '+(q.d?'dans sa maison':'chez lui ou elle')+' : je cogne à la porte…',4500);setTimeout(()=>cogner(g),900);return false}
  if(hote!==chez){if(enVisite)await quitterVisite();await visiter({dehors:r.dehors,dedans:null,veh:r.veh},chez,chez===g.id?g.nom:gens.get(chez)?.nom||moi.membres.get(chez)||g.nom)}
  const p=vivant(g)&&Math.abs(g.pos.x)<=40?g.pos:q;k.placer?.(p.x,p.z);dire('👋 '+g.nom+' est juste là',4000);return true}
/* pour la carte : tout le monde en ligne, avec une place qui se dessine quand y’en a une */
function surCarte(){const L=[];for(const g of gens.values()){if(!vivant(g)||k.gang?.bloque?.(g.id))continue;const q=g.pos;let x=null,z=null,c=g.cap??q.c,maison=false;
    if(Math.abs(q.x)<=40){const cle=q.chez===moi?.id?maMaison():gens.get(q.chez)?.f?.maison,m=MAISONS.find(m=>m[0]===cle);if(m){x=OX+m[2];z=m[3];maison=true}}else if(!k.surLaCarte||k.surLaCarte(q.x)){x=g.auto||g.perso?g.au.x:q.x;z=g.auto||g.perso?g.au.z:q.z}
    L.push({id:g.id,nom:g.nom,ou:ou(g),x,z,c,maison,autre:autreSaison(g)?SA[g.mo[0]]:''})}return L}
const interrupteur=(txt,sous,oui,f,p,id)=>{const b=el('button','',p);b.type='button';b.className='vsw'+(oui?' oui':'');b.id=id;b.setAttribute('role','switch');b.setAttribute('aria-checked',oui?'true':'false');const s=el('span',txt,b);el('small',sous,s);el('i',oui?'OUI':'NON',b);b.onclick=f;return b};
function rendre(force){bv.textContent=(salle?'🔗 Ma salle':'👥 Voisins')+(gens.size?' ('+gens.size+')':'');if(pan.hidden||!force&&pan.contains(document.activeElement)&&document.activeElement.tagName==='SELECT')return;
  pan.innerHTML='';const col=el('div','',pan);col.className='col';const tete=el('div','',col);tete.style.cssText='display:flex;justify-content:space-between;align-items:center';el('h3',salle?'🔗 Ta salle de bouette':'👥 Les voisins',tete);bouton('Fermer',()=>pan.hidden=true,tete).id='vxfermer';
  if(salle){el('p',joint?'🟢 Ouverte. '+(gens.size?'Vous êtes '+(gens.size+1)+' sur '+SALLE_MAX+'.':'Personne encore.'):'🟡 Connexion en cours…',col);const H=el('div','',col);k.salle?.('panneau',H);for(const g of gens.values()){if(!dedansSalle(g.id))continue;const d=el('div','',col);d.className='vg';const b=el('b',g.nom,d),sm=el('small','',b);(g.dire_=()=>{const t='📍 '+ou(g);if(sm.textContent!==t)sm.textContent=t})();{const b_=bouton('📍 Rejoindre',()=>allerVoir(g),d);b_.className='vrej';b_.style.cssText='background:#1f7a46;border-color:#7ef0a6;font-weight:800'}bouton('🎤 Se parler',()=>{pan.hidden=true;k.gang.ouvrir()},d);if(salle.hote)bouton('🚪 Mettre dehors',()=>{diffuser({t:'s-dehors',a:g.id});k.salle?.('mis',g);setTimeout(()=>{retirer(g.id);rendre(true)},400)},d)}return}
  if(!moi){el('p','Pour voir les voisins, connecte-toi sur le site du Coin des Voisins avec ce même navigateur, puis reviens ici.',col);const a=el('a','🏘️ Ouvrir le site',col);a.href='../';a.style.color='#9fd0ff';return}
  if(!monPref().montrer){el('p','🙈 T’es caché : personne te voit, pis tu vois personne.',col).style.cssText='font-weight:800;font-size:16px;color:#ffcf8a';el('p','Si tu te montres, les voisins en ligne voient ton prénom, ton bonhomme, où tu es dans le jeu, pis ta cour. Ton dedans, seulement ceux que tu invites. Tes photos restent sur ton appareil.',col);
    {const b_=bouton('👋 Me montrer aux voisins',()=>{poser({montrer:true});commencer();partager(true);rendre(true)},col);b_.id='vmontrer';b_.style.cssText='background:#1f7a46;border-color:#7ef0a6;font-size:17px;font-weight:800;padding:12px 18px;width:100%'}el('p','Sinon tu joues tranquille : rien n’est envoyé.',col);return}
  el('p',joint?'🟢 Tu es en direct, '+moi.nom+'.':'🟡 Connexion en cours…',col);
  const ICI=el('div','',col);if(moi.test){const q=el('p','🧪 T’es testeur : ta maison, c’est la p’tite maison du départ. Elle est à toi, arrange-la comme tu veux. Elle paraît pas sur la rue, mais tu vas partout pareil.',col);q.id='vtesteur';q.style.cssText='background:#1d3a5f;border-radius:10px;padding:9px 11px'}else el('p','Ta maison sur la rue (elle s’allume quand tu es là) :',col);const sel=el('select','',col);sel.hidden=!!moi.test;sel.id='vmaison';sel.add(new Option('— Aucune —',''));
  const prises=new Set([...gens.values()].map(g=>g.f.maison));for(const [c,n] of MAISONS)sel.add(new Option(n+(prises.has(c)?' (prise)':''),c));sel.value=maMaison()||'';
  sel.onchange=()=>{poser({maison:sel.value});annoncer();marquer();partager(true)};
  /* des switchs : OUI ou NON, c’est ce qui est là, jamais ce que ça va faire */
  el('h4','Mes choix',col);interrupteur('👀 Les voisins me voient','Ton bonhomme, où t’es, ta cour',true,()=>{poser({montrer:false});partager(true);couper();marquer();rendre(true);dire('🙈 T’es caché. Plus personne te voit.',3500)},col,'vcacher');
  interrupteur('🔔 Je veux de la visite','Ils peuvent cogner à ta porte',monPref().libre!==false,()=>{const v=monPref().libre===false;poser({libre:v});annoncer();rendre(true);dire(v?'🔔 Ils peuvent cogner chez vous':'🔕 Personne peut cogner chez vous',3000)},col,'vlibre');
  interrupteur('🎵 Ils voient le poste que j’écoute','Juste le nom de la station',monPref().station===true,()=>{const v=monPref().station!==true;poser({station:v});dernier='';rendre(true);dire(v?'🎵 Ils voient ton poste':'🎵 Ton poste est caché',3000)},col,'vposte');
  const r=el('div','',col);r.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';
  if(k.saisonPretee?.())bouton('🔙 Revenir dans ma saison',()=>k.maSaison(),r).id='vsaison';
  if(k.gang)bouton('👥 Ma gang : se parler, jouer ensemble',()=>{pan.hidden=true;k.gang.ouvrir()},col).id='vgang';{const f=k.inviterLien?.();if(f)bouton('🔗 Inviter un chum avec un lien (pas besoin de compte)',()=>{pan.hidden=true;f()},col).id='vlien'}el('h4','🟢 En ligne',ICI);if(!gens.size)el('p','Personne d’autre pour l’instant.',ICI);
  for(const g of gens.values()){const d=el('div','',ICI);d.className='vg';const b=el('b',(g.mo?SA[g.mo[0]]+' ':'')+g.nom,d),sm=el('small','',b);(g.dire_=()=>{const t='📍 '+ou(g)+(g.mo?' · '+EN[g.mo[0]]:'')+(g.f.libre?'':' · pas dérangé')+(g.f.ga>1?' · 👥 '+g.f.ga+' sur 6':'');if(sm.textContent!==t)sm.textContent=t})();{const b_=bouton('📍 Rejoindre',()=>allerVoir(g),d);b_.className='vrej';b_.style.cssText='background:#1f7a46;border-color:#7ef0a6;font-weight:800'}if(k.gang){const avec=!!k.gang.ids?.().includes(g.id);bouton(avec?'🎤 On se parle':'🎤 Se parler',()=>{if(avec){pan.hidden=true;k.gang.ouvrir()}else{k.gang.inviter(g.id);dire('📨 '+g.nom+' reçoit ton invitation. Dès que c’est oui, vous vous entendez partout.',6000)}},d);const p_=bouton('⋯',()=>k.gang.fiche(g.id),d);p_.setAttribute('aria-label','Plus de choix : bloquer, gang')}
    bouton(attend===g.id?'Ça cogne…':'👋 Cogner',()=>cogner(g),d).disabled=!g.f.libre||attend===g.id;
    bouton('👀 Voir sa cour',()=>voirCour(g.id,g.nom),d).disabled=!rangees.get(g.id)}
  const rec=[...rangees].filter(([id,r])=>id!==moi.id&&r.neige.record&&moi.membres.has(id)).map(([id,r])=>[moi.membres.get(id),r.neige.record]);const a_=k.neige?.();if(a_?.record)rec.push([moi.nom+' (toi)',a_.record]);
  if(rec.length){el('h4','🏆 Déneigement',col);const ol=el('ol','',col);for(const [n,p] of rec.sort((a,b)=>b[1]-a[1]).slice(0,10))el('li',n+' : '+p+' pts',ol)}
  const kr=[...rangees].filter(([id,r])=>id!==moi.id&&r.kayak&&moi.membres.has(id)).map(([id,r])=>[moi.membres.get(id),r.kayak]);const km=k.kayak?.();if(km)kr.push([moi.nom+' (toi)',km]);
  if(kr.length){el('h4','🛶 Kayak (meilleurs temps)',col);const ol=el('ol','',col);for(const [n,t] of kr.sort((a,b)=>a[1]-b[1]).slice(0,10))el('li',n+' : '+t.toFixed(1)+' s',ol)}
  const absents=[...rangees.keys()].filter(id=>!gens.has(id)&&id!==moi.id&&rangees.get(id)&&moi.membres.has(id));
  if(absents.length){el('h4','Pas là, mais leur cour se visite',col);for(const id of absents){const d=el('div','',col);d.className='vg';el('b',moi.membres.get(id),d);bouton('👀 Voir sa cour',()=>voirCour(id,moi.membres.get(id)),d)}}}
function cogner(g){if(attend===g.id)return;if(jase){/* recogner, c’est recommencer : la vieille jasette se ferme */const a=jase.id;if(a!==g.id)diffuser({t:'fin',a});finJase()}attend=g.id;diffuser({t:'cogne',a:g.id});k.toc();dire('Toc toc chez '+g.nom+'…',4000);rendre(true);setTimeout(()=>{if(attend===g.id){attend=null;dire(g.nom+' n’a pas répondu',4000);rendre()}},30000)}
const carteCogne=boite('cogne','');
function ouvrirCogne(g){cogne={id:g.id};carteCogne.innerHTML='';el('b','🚪 '+g.nom+' cogne chez toi',carteCogne);const r=el('div','',carteCogne);r.className='r';
  const ouvre=()=>{fermerCogne();if(jase){const a=jase.id;if(a!==g.id)diffuser({t:'fin',a});finJase()}diffuser({t:'oui',a:g.id});ouvrirJase(g,true)};{const b=bouton('🚪 Faire entrer',()=>{ouvre();diffuser({t:'invite',a:g.id,go:1,maison:k.maMaison(true)});ligne('',g.nom+' entre chez toi.');carteJase.classList.add('mini');dire('🚪 '+g.nom+' entre chez toi',3500)},r);b.id='centrer';b.style.cssText='background:#1f7a46;border-color:#7ef0a6;font-weight:800'}bouton('💬 Ouvrir, juste jaser',ouvre,r).id='couvrir';bouton('Pas maintenant',()=>{fermerCogne();diffuser({t:'non',a:g.id,r:'ne peut pas maintenant'})},r).id='cnon';
  carteCogne.hidden=false;k.toc();cogne.t=setTimeout(()=>{fermerCogne()},28000)}
function fermerCogne(){clearTimeout(cogne?.t);cogne=null;carteCogne.hidden=true}
const carteJase=boite('jase','');let log=null;
function ouvrirJase(g,chezMoi){jase={id:g.id,nom:g.nom,chezMoi,invite:null,v:'non'};pan.hidden=true;carteJase.innerHTML='';
  const t=el('div','',carteJase);t.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:6px';el('b','💬 Avec '+g.nom,t);const r0=el('span','',t);bouton('—',()=>carteJase.classList.toggle('mini'),r0).id='jmini';bouton('✖ Fermer',()=>{diffuser({t:'fin',a:jase.id});finJase()},r0).id='jfin';
  log=el('div','',carteJase);log.id='jlog';log.setAttribute('aria-live','polite');
  const f=el('form','',carteJase);f.style.cssText='display:flex;gap:6px';const i=el('input','',f);i.id='jmot';i.maxLength=200;i.placeholder='Écris ici…';i.autocomplete='off';bouton('Envoyer',null,f).type='submit';
  f.onsubmit=e=>{e.preventDefault();const m=i.value.trim();if(!m||!jase)return;i.value='';diffuser({t:'mot',a:jase.id,m});ligne('Toi',m)};
  const r=el('div','',carteJase);r.className='r';r.id='jboutons';carteJase.hidden=false;majJase()}
function ligne(qui,m){if(!log)return;const p=el('div','',log);if(qui){el('b',qui+' : ',p);p.append(m)}else{p.textContent=m;p.style.opacity=.7}log.scrollTop=log.scrollHeight;
  if(carteJase.classList.contains('mini'))dire((qui?qui+' : ':'')+m,4000)}
function majJase(){const r=$('jboutons');if(!r||!jase)return;r.innerHTML='';const v=jase.v;
  if(v==='non')bouton('🎤 Parler',demanderVoix,r).id='jparler';
  else if(v==='demande')bouton('🎤 En attente… (annuler)',()=>finVoix(true),r).id='jannuler';
  else if(v==='offre'){bouton('🎤 Accepter de parler',accepterVoix,r).id='jaccepter';bouton('Non merci',()=>finVoix(true),r)}
  else{bouton(jase.muet?'🔇 Ton micro est coupé':'🎤 Couper ton micro',()=>{jase.muet=!jase.muet;flux?.getAudioTracks().forEach(t=>t.enabled=!jase.muet);majJase()},r);bouton('📴 Arrêter la voix',()=>finVoix(true),r).id='jstop'}
  if(jase.chezMoi)bouton('🏠 Inviter chez moi',()=>{diffuser({t:'invite',a:jase.id,maison:k.maMaison(true)});ligne('','Invitation envoyée.')},r).id='jinviter';
  if(k.garage?.peut())bouton('🚗 L’inviter dans mon garage',()=>{diffuser({t:'garage',a:jase.id,g:k.garage.donner()});ligne('','Invité à voir ton garage. Il peut regarder, pas toucher.')},r).id='jgarage';
  if(jase.garage)bouton('🚗 Voir le garage de '+jase.nom,()=>{k.garage?.visiter(jase.garage,jase.nom);$('jmini').click()},r).id='jvoirgarage';
  if(jase.invite&&!hote)bouton('🚪 Entrer chez '+jase.nom,()=>{visiter(jase.invite,jase.id,jase.nom,true);$('jmini').click()},r).id='jentrer'}
function finJase(pourquoi){if(!jase)return;const n=jase.nom;finVoix(false);if(hote===jase.id)quitterVisite();jase=null;log=null;carteJase.hidden=true;carteJase.classList.remove('mini');if(pourquoi)dire(n+' '+pourquoi,4000);rendre()}

/* ---------- la voix : directement d'un appareil à l'autre (WebRTC), seulement si les deux disent oui ---------- */
let pc=null,flux=null,glaces=[];const son=new Audio();son.autoplay=true;
const micro=async()=>{try{return await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){/* pas de micro : on écoute pareil */dire(e?.name==='NotFoundError'?'👂 Pas de micro sur cet appareil : tu vas l’entendre, mais pas lui parler':'👂 Le micro est pas permis : tu vas l’entendre, mais pas lui parler. Pour parler : le cadenas à côté de l’adresse',6500);return new MediaStream()}};
function lien(){pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});if(flux.getTracks().length)flux.getTracks().forEach(t=>pc.addTrack(t,flux));else pc.addTransceiver('audio',{direction:'recvonly'});const a=jase.id;
  pc.onicecandidate=e=>{if(e.candidate)diffuser({t:'v-glace',a,c:e.candidate.toJSON()})};pc.ontrack=e=>{son.srcObject=e.streams[0];son.play().catch(()=>ligne('','Touche l’écran pour entendre.'))};
  pc.onconnectionstatechange=()=>{if(!pc||!jase)return;if(pc.connectionState==='connected')ligne('','La voix est branchée.');if(pc.connectionState==='failed'){ligne('','La voix ne passe pas entre vos deux connexions. Écrivez-vous.');finVoix(true)}};glaces=[]}
async function demanderVoix(){if(!jase||jase.v!=='non')return;flux=await micro();if(!flux)return;if(!jase){flux.getTracks().forEach(t=>t.stop());return}jase.v='demande';diffuser({t:'v-demande',a:jase.id});majJase()}
async function accepterVoix(){if(!jase||jase.v!=='offre')return;flux=await micro();if(!flux)return finVoix(true);if(!jase)return;jase.v='oui';lien();diffuser({t:'v-ok',a:jase.id});majJase()}
function finVoix(dire_){if(jase&&jase.v!=='non'&&dire_)diffuser({t:'v-fin',a:jase.id});pc?.close();pc=null;flux?.getTracks().forEach(t=>t.stop());flux=null;son.srcObject=null;glaces=[];if(jase){jase.v='non';jase.muet=false;majJase()}}
async function voix(m){try{
  if(m.t==='v-demande'){if(jase.v==='non'){jase.v='offre';ligne('',jase.nom+' veut te parler de vive voix.');if(carteJase.classList.contains('mini'))$('jmini').click();majJase()}else if(jase.v==='demande'&&moi.id<jase.id){jase.v='oui';lien();diffuser({t:'v-ok',a:jase.id});majJase()}}
  else if(m.t==='v-ok'&&jase.v==='demande'){jase.v='oui';lien();await pc.setLocalDescription(await pc.createOffer());diffuser({t:'v-sdp',a:jase.id,s:pc.localDescription.toJSON()});majJase()}
  else if(m.t==='v-sdp'&&pc){await pc.setRemoteDescription(m.s);for(const c of glaces.splice(0))await pc.addIceCandidate(c);if(m.s.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());diffuser({t:'v-sdp',a:jase.id,s:pc.localDescription.toJSON()})}}
  else if(m.t==='v-glace'&&pc){if(pc.remoteDescription)await pc.addIceCandidate(m.c);else glaces.push(m.c)}
  else if(m.t==='v-fin'){ligne('','La voix est coupée.');finVoix(false)}}catch(e){console.warn('voix',e)}}

/* ---------- prêter son char : un demande, l’autre dit oui ou non ---------- */
let pretA=null;const cartePret=boite('cpret','position:fixed;left:8px;right:8px;max-width:460px;margin:0 auto;bottom:max(8px,env(safe-area-inset-bottom));z-index:8;background:#0f1726fa;border:1px solid #ffffff40;border-radius:14px;padding:10px;color:#eef3ff');{const s=document.createElement('style');s.textContent='#cpret[hidden]{display:none!important}#cpret .r{display:flex;gap:6px;margin-top:8px}';document.head.append(s)}let tPret=0;
function demandePret(g){const non=()=>diffuser({t:'r-pret',a:g.id,ok:0});if(monPref().libre===false||!k.expo?.()||!cartePret.hidden)return non();cartePret.textContent='';el('b','🔑 '+g.nom+' veut essayer ton char',cartePret);const r=el('div','',cartePret);r.className='r';const fin=()=>{clearTimeout(tPret);cartePret.hidden=true};bouton('Oui, vas-y !',()=>{fin();if(k.preterLeMien(g.id,g.nom))diffuser({t:'r-pret',a:g.id,ok:1});else non()},r).id='poui';bouton('Pas à soir',()=>{fin();non()},r).id='pnon';cartePret.hidden=false;k.toc();tPret=setTimeout(()=>{fin();non()},25000)}
function demanderPret(id){const g=gens.get(id);if(!g||pretA)return;pretA=id;diffuser({t:'d-pret',a:id});dire('Tu demandes à '+g.nom+'…',4000);setTimeout(()=>{if(pretA===id){pretA=null;dire(g.nom+' n’a pas répondu',4000)}},30000)}

/* ---------- aller chez quelqu'un ---------- */
const bretour=boite('bretour','');bretour.remove();const br=document.createElement('button');br.id='bretour';br.textContent='🏠 Retourner chez moi';br.hidden=true;br.onclick=()=>quitterVisite();document.body.append(br);
let enVisite=false;
async function visiter(d,id,nom,dedans=false){if(enVisite)return;enVisite=true;hote=id;pan.hidden=true;document.body.classList.add('visite');br.hidden=false;
  try{await k.visiter(d);if(dedans&&d.dedans)k.entrerDedans?.()}catch(e){console.warn(e)}annoncer();majJase();dernier='';dire('Te v’là chez '+nom,4000)}
async function quitterVisite(){if(!enVisite)return;enVisite=false;hote=null;br.hidden=true;document.body.classList.remove('visite');await k.revenir();annoncer();majJase();dernier=''}
function voirCour(id,nom){const d=rangees.get(id);if(!d)return dire('Sa cour n’est pas partagée',3000);if(enVisite)return;visiter({dehors:d.dehors,dedans:null,veh:d.veh},id,nom)}

/* cogner à une porte de la rue, à pied ou en 4 roues */
const bcogner=document.createElement('button');bcogner.id='bcogner';bcogner.hidden=true;document.body.append(bcogner);
function porte(){let g=null;const p=k.pos();if(k.marche()&&p.x<-400&&k.mode()==='dehors'&&!jase&&!enVisite){const lx=p.x-OX;
    for(const v of gens.values()){const m=v.f.maison&&MAISONS.find(x=>x[0]===v.f.maison);if(m&&Math.hypot(lx-m[4],p.z-m[3])<9&&v.f.libre){g=v;break}}}
  bcogner.hidden=!g||attend===g?.id;if(g&&!bcogner.hidden){bcogner.textContent='✊ Cogner chez '+g.nom;bcogner.onclick=()=>cogner(g)}}

/* ---------- la cour partagée (une rangée à part par personne, jamais la fiche du site) ---------- */
// quand le site utilise de vrais comptes, le jeu passe avec la même session (et la renouvelle au besoin)
const jetonFrais=()=>sessionFraiche(moi);
const api=()=>moi.url+'/rest/v1/voisins_state',ent=()=>({apikey:moi.cle,Authorization:'Bearer '+(sesSite()?.a||moi.cle)});
let tPartage=0,enAttente=0;const votes_=new Map();
function partager(vite){if(!moi||salle||enVisite)return;clearTimeout(enAttente);enAttente=setTimeout(envoyerCour,vite?300:8000)}
async function envoyerCour(){if(!moi||salle||enVisite)return;const m=monPref().montrer,d=m?k.maMaison(false):null,corps=JSON.stringify([{id:'jeu_maison_'+moi.id,payload:m?{v:1,dehors:d.dehors,veh:d.veh,neige:k.neige?.(),kayak:k.kayak?.(),vo:k.vote?.()||undefined}:{v:1,cache:true,vo:k.vote?.()||undefined},updated_at:new Date().toISOString()}]);
  if(corps.length>60000)return;try{await jetonFrais();const r=await fetch(api(),{method:'POST',headers:{...ent(),'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:corps});if(!r.ok)console.warn('cour non partagée',r.status)}catch(e){console.warn(e)}}
async function lireRangees(){if(!moi||salle||Date.now()-tPartage<20000)return;tPartage=Date.now();try{await jetonFrais();const r=await fetch(api()+'?id=like.jeu_maison_*&select=id,payload',{headers:ent()});if(!r.ok)return;rangees.clear();votes_.clear();
    for(const x of await r.json()){const id=String(x.id).slice(11),p=x.payload;/* son vote pour ce qui s’en vient (apercu.js) : on garde juste le compte, jamais qui */if(p&&/^(derby|aventure|trou|animal|region)$/.test(p.vo)&&id!==moi.id&&moi.membres.has(id))votes_.set(id,p.vo);if(p&&!p.cache&&Array.isArray(p.dehors)&&moi.membres.has(id))rangees.set(id,{dehors:propre(p.dehors),veh:p.veh,neige:{record:borne(p.neige?.record,0,999999),niveau:borne(p.neige?.niveau,1,99)},kayak:borne(p.kayak,0,3600)})}}catch(e){tPartage=0}}

function commencer(){if(!moi||!monPref().montrer)return;actif=true;relier();rafraichir();marquer();lireRangees();partager()}
/* entrer dans une salle : on lâche le salon des voisins avant, pis on prend un nom d’emprunt (un numéro au hasard) : personne dans la salle sait qui t’es sur le site */
async function entrerSalle({code,nom,url,cle,id,hote:h_}){if(!codeBon(code))return false;const v=salle?salle.vrai:identite(),u=v?.url||url,c=v?.cle||cle;if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(u||'')||!c)return false;if(enVisite)await quitterVisite();if(actif){cacher();couper()}delai=2000;k.gang?.quitter?.(true);const a=new Uint8Array(12);crypto.getRandomValues(a);permis_=null;salle={code,vrai:v,hote:!!h_,ok:false};
  moi={id:idSalle(id)?id:'s-'+[...a].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join(''),nom:nomSalle(nom)||nomSalle(v?.nom)||'Ton chum',url:u,cle:c,membres:new Map(),vip:false,test:false};SALON='realtime:bouette-'+code;rangees.clear();attendus.clear();dernier=derDir=derVc='';actif=true;relier();marquer();rendre();return moi.id}
async function sortirSalle(){if(!salle)return;couper();k.gang?.quitter?.(true);salle=null;SALON=SALON0;delai=2000;moi=identite();rendre();await new Promise(r=>setTimeout(r,300));commencer();rendre()}
addEventListener('online',()=>{delai=2000;relier()});
if(!k.sansVoisins)commencer();
return{entrerSalle,sortirSalle,reouvrir,retirer,/* parti une demi-heure : on lâche le salon, pis on le reprend en revenant */partir:()=>{if(!actif)return false;try{cacher()}catch(e){}couper();return true},reprendre:()=>{if(salle){delai=2000;actif=true;relier();marquer();rendre()}else commencer()},get salle(){return salle&&{code:salle.code,hote:salle.hote,nom:moi.nom,joint,n:gens.size+1,ok:!!salle.hote||!!salle.ok||!hoteLa(),hoteId:hoteLa()?.id||'',nomHote:hoteLa()?.nom||''}},/* les chums à pied, proches, pour la winch */pietons:()=>[...gens.values()].filter(g=>g.pos&&g.vu_&&!g.pos.v&&!g.pos.dn&&!g.pos.ky&&performance.now()-g.pos.t<20000&&!k.gang?.bloque?.(g.id)).map(g=>{const m=g.mu_;return{id:g.id,nom:g.nom,x:g.au.x+(m?m[36]/100:0),z:g.au.z+(m?m[38]/100:0),y:m?Math.max(.05,m[37]/100):.12,c:g.cap??g.pos.c,ko:!!g.pos.ko}}),/* où y’est, en douceur */lisse:id=>{const g=gens.get(id);return g?.pos&&g.vu_?{x:g.au.x,z:g.au.z,c:g.cap??g.pos.c}:null},posDe:id=>{const g=gens.get(id);return g?.pos?{x:g.pos.x,z:g.pos.z,c:g.pos.c,v:g.pos.v,mo:g.mo||null,d:g.pos.d}:null},croise:croise_,visible:()=>!!(moi&&actif),seMontrer:()=>{if(!moi)return;poser({montrer:true});commencer();partager(true);rendre(true)},cacher,chez,maj,ouvrir,partager,/* les votes : le mien, plus ceux des autres */votes(mien){const o={};for(const v of votes_.values())o[v]=(o[v]||0)+1;if(mien)o[mien]=(o[mien]||0)+1;return o},relireVotes:()=>{if(Date.now()-tPartage>4000)tPartage=0;return lireRangees()},annoncer,demanderPret,envoyerA:(t,a,o,par)=>diffuser({...o,t,a},par),lourd,prete:a=>{ligne2(a)},/* ce que son truck transporte */chargeDe:id=>gens.get(id)?.pos?.vo||'',enLigne:()=>[...gens.values()].filter(g=>g.pos&&performance.now()-g.pos.t<30000&&g.f?.libre!==false).map(g=>({id:g.id,nom:g.nom})),ouEst:id=>{const g=gens.get(id);return g?.pos?{x:g.pos.x,z:g.pos.z,c:g.pos.c}:null},autoDe:id=>{const g=gens.get(id);return g?.auto&&g.pos?.v?{x:g.au.x,z:g.au.z,y:g.auto.obj.position.y,c:g.cap??g.pos.c}:null},exposes:()=>[...gens.values()].filter(g=>g.ex&&g.pos&&performance.now()-g.pos.t<30000&&g.pos.x>2000&&g.pos.x<2900).map(g=>({id:g.id,nom:g.nom,s:g.ex[0],cle:g.ex[1],vc:g.ex[2]})),moiId:()=>moi?.id||'',testeur:()=>!!moi?.test,monNom:()=>moi?.nom||'',nomDe:id=>gens.get(id)?.nom||moi?.membres.get(id)||'',presents:()=>[...gens.keys()],diffuser:o=>diffuser(o),auParty:()=>[...gens.values()].filter(g=>g.pos&&performance.now()-g.pos.t<30000&&k.surLeBord?.(g.pos.x)).map(g=>g.id),kayaks:()=>[...gens.values()].filter(g=>g.pos?.ky&&performance.now()-g.pos.t<30000).map(g=>({x:g.au.x,z:g.au.z})),obj:id=>gens.get(id)?.perso?.obj||null,pres:(x,z,r)=>[...gens.values()].filter(g=>g.pos&&!g.auto&&!g.kay&&performance.now()-g.pos.t<30000&&Math.hypot(g.au.x-x,g.au.z-z)<r).map(g=>({id:g.id,nom:g.nom,x:g.au.x,z:g.au.z,cap:g.cap,da:g.pos.da,po:g.pos.po})),quelquUnA:(x,z,r)=>{for(const g of gens.values())if(g.pos&&performance.now()-g.pos.t<30000&&Math.hypot(g.pos.x-x,g.pos.z-z)<r)return true;return false},kayak:p=>{if(gens.size)diffuser({t:'k',...p})},depart:()=>{if(gens.size)diffuser({t:'course'})},enVisite:()=>enVisite,fermer(){clearInterval(timer);couper()},/* ce qui arrive en direct d’un de ma gang */recuDirect:(id,m)=>{if(!moi||!m||typeof m!=='object')return;recu({...m,de:id,a:moi.id,dir_:1})},monInfo:id=>{const g=gens.get(id);return g?{nom:g.nom,ga:g.f?.ga||0,v:g.pos?.v||null,x:g.pos?.x,z:g.pos?.z,d:!!g.pos?.d,vu:!!g.pos&&performance.now()-g.pos.t<30000,mo:g.mo||null,autre:autreSaison(g)}:null},allerVoir:id=>{const g=gens.get(id);if(g)allerVoir(g)},/* un jeu à plusieurs : où se tient la personne (x, z, cap, geste) ; rien = elle reprend sa place */fixer:(id,q)=>{const g=gens.get(id);if(g)g.fixe=q||null},/* tout le monde qui est dans un char, pour les asseoir dedans */equipages:()=>[...gens.values()].filter(g=>g.vu_||g.pos?.dn).map(g=>({id:g.id,auto:g.auto||null,dn:g.pos?.dn||null,lk:g.f.lk,g:g.f.g,an:g.vu_?g.pos?.an||null:null,al:g.pos?.al||null,x:g.au?.x??0,z:g.au?.z??0,cap:g.cap??0,y:g.perso?.obj.position.y||0})),/* son nom pis son linge, pour un jeu qui le dessine lui-même */apparence:id=>{const g=gens.get(id);return g?[g.nom,g.f.g,g.f.lk]:null},surCarte,/* qui est assis dans le char de cette personne-là *//* qui est dans la même maison que moi *//* assis, couché ? [hauteur, mange, couché] */poseDe:id=>gens.get(id)?.pos?.as||null,dansMaison:()=>[...gens.values()].filter(g=>g.pos?.d&&g.vu_&&performance.now()-g.pos.t<30000).map(g=>({id:g.id,nom:g.nom,x:g.au?.x??g.pos.x,z:g.au?.z??g.pos.z,as:g.pos.as||null})),abordDe:id=>[...gens.values()].filter(g=>g.pos?.dn?.[0]===id).map(g=>g.id),/* les chars de mes amis, pour embarquer avec eux autres */charsAmis:()=>[...gens.values()].filter(g=>g.auto&&g.vu_&&g.pos?.v&&!k.gang?.bloque?.(g.id)).map(charDe),charAmi:id=>{const g=gens.get(id);return g?.auto&&g.pos?.v?charDe(g):null},lieuDe:p=>k.lieu?.({x:p.x,z:p.z})||'',joint:()=>joint,noms:()=>[...gens.values()].filter(g=>g.vu_&&g.nomS?.visible).map(g=>({id:g.id,s:g.nomS})),
  etat:()=>({joint,moi:moi&&{id:moi.id,nom:moi.nom},gens:[...gens.values()].map(g=>({id:g.id,nom:g.nom,maison:g.f.maison,pos:g.pos&&[g.pos.x,g.pos.z],perso:!!g.perso,auto:g.auto?.cle||null,vu:!!g.perso?.obj.visible})),hote,lumieres:lumieres.children.length,voix:pc?.connectionState||null,rangees:[...rangees.keys()]})};
}
