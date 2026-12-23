/* la copie de sûreté : un fichier avec la maison, le bonhomme, les photos, les 3D pis les contrôles */
import {relire} from './bourse.js?v=2612230607';
const POINTS=['chezmoi_bourse','chezmoi_drift','chezmoi_volant','chezmoi_usure','chezmoi_kayak','chezmoi_peche','chezmoi_circuit','chezmoi_fantome','chezmoi_fete','chezmoi_volume','chezmoi_tatou','chezmoi_ami','chezmoi_echecs'];
export function sauvegarde(k){
const {$,menu,bd,sauver,charger,controles,dire}=k;
const pan=document.createElement('div');pan.id='copie';pan.style.cssText='position:fixed;inset:0;display:none;z-index:6;background:#0b1220f5;overflow:auto;padding:14px';
pan.innerHTML=`<div style="max-width:560px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3>💾 Sauvegarde</h3><button id="cfermer">Fermer</button></div>
<p>Le jeu garde ta maison tout seul sur cet appareil. Si le téléphone brise ou se fait effacer, c’est perdu. Avec une copie, non.</p>
<p><button id="cfaire">⬇️ Faire ma copie</button></p><p style="opacity:.75;font-size:13px">Ça donne un fichier « Ma maison ». Mets-le sur une clé USB, dans un courriel à toi, ou dans ton nuage.</p>
<p><button id="crouvrir">⬆️ Reprendre une copie</button><input id="cfichier" type="file" accept=".json,application/json" hidden></p><p style="opacity:.75;font-size:13px">Sur ton nouvel appareil : choisis le fichier. Ça remplace la maison qui est là.</p>
<p id="cmot" role="status"></p></div>`;document.body.append(pan);
const mot=t=>{$('cmot').textContent=t};
const tout=(magasin)=>bd().then(d=>new Promise(ok=>{const r=d.transaction(magasin).objectStore(magasin).getAll();r.onsuccess=()=>ok(r.result||[]);r.onerror=()=>ok([])})).catch(()=>[]);
const lireUne=id=>bd().then(d=>new Promise(ok=>{const r=d.transaction('photos').objectStore('photos').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})).catch(()=>null);
const ecrire=(magasin,cle,val)=>bd().then(d=>new Promise((ok,non)=>{const t=d.transaction(magasin,'readwrite');t.objectStore(magasin).put(val,cle);t.oncomplete=ok;t.onerror=non}));
const enTexte=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const enOctets=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;

async function faire(){const maison=sauver(),photos={};
 for(const m in maison)if(Array.isArray(maison[m]))for(const o of maison[m])if(o[7]){const u=await lireUne(o[7]);if(u)photos[o[7]]=u}
 const modeles=(await tout('modeles')).map(x=>({id:x.id,nom:x.nom,mode:x.mode,octets:enTexte(x.buf)}));
 return JSON.stringify({app:'chezmoi',v:1,date:new Date().toISOString().slice(0,10),maison,photos,modeles,controles:controles.donnees(),points:Object.fromEntries(POINTS.map(c=>[c,localStorage.getItem(c)]).filter(x=>x[1]))})}

async function reprendre(texte){let c;try{c=JSON.parse(texte)}catch(e){return false}
 if(c?.app!=='chezmoi'||!c.maison||!Array.isArray(c.maison.dehors)||!Array.isArray(c.maison.dedans))return false;
 const nombre=v=>Number.isFinite(v);
 const d={v:2,look:{},veh:c.maison.veh};for(const m of['dehors','dedans'])d[m]=c.maison[m].filter(o=>Array.isArray(o)&&typeof o[0]==='string'&&[1,2,3,4,5].every(i=>nombre(o[i]))).slice(0,600);
 for(const x in c.maison.look||{})if(Number.isInteger(c.maison.look[x])&&c.maison.look[x]>=0)d.look[x]=c.maison.look[x];
 for(const [id,u] of Object.entries(c.photos||{}))if(typeof u==='string'&&u.startsWith('data:image/'))await ecrire('photos',id,u).catch(()=>{});
 for(const x of c.modeles||[]){try{if(!/^perso_[a-z0-9]+$/.test(x.id))continue;await ecrire('modeles',x.id,{id:x.id,nom:String(x.nom).slice(0,22),mode:x.mode==='dedans'?'dedans':'dehors',buf:enOctets(x.octets)})}catch(e){}}
 if(c.controles)controles.charger(c.controles);
 for(const x of POINTS)if(typeof c.points?.[x]==='string'&&c.points[x].length<20000){try{JSON.parse(c.points[x]);localStorage.setItem(x,c.points[x])}catch(e){}}relire();
 await charger(d);sauver();return true}

const b=document.createElement('button');b.id='bsauve';b.textContent='💾 Sauvegarde';b.onclick=()=>{menu.fermer();mot('');pan.style.display='block'};menu.ajouter(b);
$('cfermer').onclick=()=>pan.style.display='none';
let downloads=null;const pret=window.claude?.use?window.claude.use('downloads').then(x=>downloads=x).catch(()=>{}):Promise.resolve();
$('cfaire').onclick=async()=>{mot('Je prépare ta copie…');const texte=await faire(),nom='Ma maison '+new Date().toISOString().slice(0,10)+'.json';
 try{if(window.claude?.use){await pret;if(!downloads){mot('Le téléchargement n’est pas disponible sur cet écran.');return}await downloads.save({filename:nom,data:texte})}
   else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texte],{type:'application/json'}));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
   mot('Ta copie est prête : « '+nom+' ».')}catch(e){mot('La copie n’a pas été enregistrée.')}};
$('crouvrir').onclick=()=>$('cfichier').click();
$('cfichier').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>40e6)return mot('Fichier trop gros.');mot('Je remets ta maison…');
 const ok=await reprendre(await f.text());mot(ok?'C’est fait : ta maison est revenue.':'Ce fichier-là n’est pas une copie de « Chez moi ».');if(ok)dire('Ta maison est revenue')};
return{faire,reprendre};
}
