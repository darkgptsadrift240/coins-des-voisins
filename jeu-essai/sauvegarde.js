/* la copie de sûreté : un fichier avec la maison, le bonhomme, les photos, les 3D pis les contrôles */
import {relire} from './bourse.js?v=2701021059';
import {copieQuartier} from './copie_quartier.js?v=2701021059';
const POINTS=['chezmoi_bourse','chezmoi_argent','chezmoi_campmag','chezmoi_moncamp','chezmoi_fou','chezmoi_vote','chezmoi_meubles','chezmoi_campvie','chezmoi_camp','chezmoi_dbacs','chezmoi_oeufs','chezmoi_garbas','chezmoi_calins','chezmoi_reunion','chezmoi_trailer','chezmoi_tip','chezmoi_boulons','chezmoi_sous','chezmoi_dons','chezmoi_nature','chezmoi_jardin','chezmoi_terrains','chezmoi_sucre','chezmoi_jobs','chezmoi_histoire','chezmoi_chasse_v1_histoire','chezmoi_versions','chezmoi_livrees','chezmoi_livret','chezmoi_granges','chezmoi_encan','chezmoi_cle','chezmoi_casque','chezmoi_garage','chezmoi_mecanique','chezmoi_essais','chezmoi_drift','chezmoi_volant','chezmoi_usure','chezmoi_kayak','chezmoi_peche','chezmoi_circuit','chezmoi_fantome','chezmoi_fete','chezmoi_volume','chezmoi_tatou','chezmoi_ami','chezmoi_echecs','chezmoi_trail','chezmoi_sports','chezmoi_carnet','chezmoi_golf','chezmoi_citoyen','chezmoi_kermesse','chezmoi_epluchette','chezmoi_chute','chezmoi_chien','chezmoi_robe','chezmoi_moteur','chezmoi_gaz','chezmoi_stock','chezmoi_sac','chezmoi_tripes','chezmoi_expe','chezmoi_frigo','chezmoi_camion','chezmoi_decor','chezmoi_boue','chezmoi_trous','chezmoi_roches','chezmoi_trail_m','chezmoi_skate','chezmoi_derby','chezmoi_rallye','chezmoi_cielparty','chezmoi_sentier','chezmoi_defi','chezmoi_fait','chezmoi_accrocs','chezmoi_grange','chezmoi_moncamp','chezmoi_fou','chezmoi_vote','chezmoi_pogne','chezmoi_becosse','chezmoi_voyages','chezmoi_susp','chezmoi_neige','chezmoi_noteschars'];
export function sauvegarde(k){
const {$,menu,bd,sauver,charger,controles,dire}=k;
const pan=document.createElement('div');pan.id='copie';pan.style.cssText='position:fixed;inset:0;display:none;z-index:6;background:#0b1220f5;overflow:auto;padding:14px';
pan.innerHTML=`<style>#copie .ok{background:#123a25;border:1px solid #4fd08a66;border-radius:14px;padding:12px 14px;margin:10px 0}#copie .ok b{display:block;font-size:19px;margin-bottom:3px}#copie .ca{background:#16223a;border:1px solid #ffffff22;border-radius:14px;padding:10px 14px;margin:10px 0}#copie .ca b{display:block;margin-bottom:5px}#copie ul{margin:0;padding:0;list-style:none}#copie li{padding:3px 0 3px 26px;position:relative}#copie li::before{position:absolute;left:0}#copie .g li::before{content:'✅'}#copie .s li::before{content:'📱'}#copie small{opacity:.78;display:block;margin-top:6px;font-size:13px;line-height:1.4}</style><div style="max-width:560px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center"><h3>💾 Sauvegarde</h3><button id="cfermer">Fermer</button></div>
<div class="ok" id="cetat" role="status"><b>✅ Ta partie se garde toute seule</b><span id="cquand">Sur cet appareil, tout de suite.</span></div>
<div class="ca g"><b id="cpart">Gardé sur cet appareil et dans ton compte</b><ul><li>Ta maison, tes meubles, ta cour</li><li>Ton bonhomme</li><li>Tes chars pis leurs modifications</li><li>Ton argent, tes records, l’histoire</li></ul></div>
<div class="ca s"><b>Gardé juste sur cet appareil</b><ul><li>Les photos que tu mets sur tes murs</li><li>Les objets 3D que tu ajoutes toi-même</li><li>Les réglages de ta manette</li></ul><small>C’est trop gros pour le compte, ou ça marche juste avec cet appareil-là.</small></div>
<div class="ca"><b>Tu veux tout garder, même tes photos ?</b><button id="cfaire">⬇️ Faire un fichier</button><small>Mets-le sur une clé USB, dans un courriel à toi, ou dans ton nuage.</small><p style="margin:10px 0 0"><button id="crouvrir">⬆️ Reprendre un fichier</button><input id="cfichier" type="file" accept=".json,application/json" hidden></p><small>Ça remplace la maison qui est là.</small></div>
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

/* la p’tite copie pour le compte : tout sauf les photos, les 3D, les contrôles pis le fantôme de course, qui restent sur l’appareil */
async function legere(){if(k.enVisite?.())throw new Error('en visite');const maison=sauver();return{app:'chezmoi',v:1,maison,points:Object.fromEntries(POINTS.filter(c=>c!=='chezmoi_fantome').map(c=>[c,localStorage.getItem(c)]).filter(x=>x[1]&&x[1].length<20000))}}

async function reprendre(texte){let c;try{c=JSON.parse(texte)}catch(e){return false}
 if(c?.app!=='chezmoi'||!c.maison||!Array.isArray(c.maison.dehors)||!Array.isArray(c.maison.dedans))return false;
 const nombre=v=>Number.isFinite(v);
 const d={v:2,look:{},veh:c.maison.veh};for(const m of['dehors','dedans'])d[m]=c.maison[m].filter(o=>Array.isArray(o)&&typeof o[0]==='string'&&[1,2,3,4,5].every(i=>nombre(o[i]))).slice(0,600);
 for(const x in c.maison.look||{})if(Number.isInteger(c.maison.look[x])&&c.maison.look[x]>=0)d.look[x]=c.maison.look[x];
 for(const [id,u] of Object.entries(c.photos||{}))if(typeof u==='string'&&u.startsWith('data:image/'))await ecrire('photos',id,u).catch(()=>{});
 for(const x of c.modeles||[]){try{if(!/^perso_[a-z0-9]+$/.test(x.id))continue;await ecrire('modeles',x.id,{id:x.id,nom:String(x.nom).slice(0,22),mode:x.mode==='dedans'?'dedans':'dehors',buf:enOctets(x.octets)})}catch(e){}}
 if(c.controles)controles.charger(c.controles);
 for(const x of POINTS)if(typeof c.points?.[x]==='string'&&c.points[x].length<20000){try{JSON.parse(c.points[x]);localStorage.setItem(x,c.points[x])}catch(e){}}relire();/* ceux qui gardent leur compte en tête le relisent */try{dispatchEvent(new Event('chezmoi-relu'))}catch(e){}
 await charger(d);sauver();return true}

const b=document.createElement('button');b.id='bsauve';b.textContent='💾 Sauvegarde';b.onclick=()=>{menu.fermer();mot('');quartier_?.paraitre();pan.style.display='block'};menu.ajouter(b);
$('cfermer').onclick=()=>pan.style.display='none';
let downloads=null;const pret=window.claude?.use?window.claude.use('downloads').then(x=>downloads=x).catch(()=>{}):Promise.resolve();
async function enregistrer(nom,texte){if(window.claude?.use){await pret;if(!downloads)throw new Error('ecran');await downloads.save({filename:nom,data:texte})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texte],{type:'application/json'}));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}}
$('cfaire').onclick=async()=>{mot('Je prépare ta copie…');try{const texte=await faire(),nom='Ma maison '+new Date().toISOString().slice(0,10)+'.json';await enregistrer(nom,texte);mot('Ta copie est prête : « '+nom+' ».')}catch(e){mot(e.message==='ecran'?'Le téléchargement n’est pas disponible sur cet écran.':'La copie n’a pas été enregistrée.')}};
const quartier_=k.patron&&copieQuartier({hote:d=>$('cmot').before(d),patron:k.patron,moi:k.moi,jeton:k.jeton,enregistrer});
$('crouvrir').onclick=()=>$('cfichier').click();
$('cfichier').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>40e6)return mot('Fichier trop gros.');mot('Je remets ta maison…');
 const ok=await reprendre(await f.text());mot(ok?'C’est fait : ta maison est revenue.':'Ce fichier-là n’est pas une copie de « Chez moi ».');if(ok)dire('Ta maison est revenue')};
/* la partie dans le compte : la section apparaît juste si ça marche */const cl=document.createElement('div');cl.id='ccompte';cl.hidden=true;$('cmot').before(cl);function direCompte(c,quand){const e=c?.etat,la=!!e&&e.marche===true,q=$('cquand');/* connecté ou pas : on dit la vérité, simplement */$('cpart').textContent=la?'Gardé sur cet appareil et dans ton compte':'Gardé sur cet appareil';q.textContent=!la?'Sur cet appareil, tout de suite. Connecte-toi sur le site du quartier pour l’avoir aussi sur tes autres appareils.':e.gros?'Sur cet appareil, tout de suite. Ta maison est rendue trop grosse pour ton compte : fais un fichier, en bas.':e.t?'Dernière copie dans ton compte : '+quand(e.t)+'. Sur un autre appareil, connecte-toi, pis ta partie te suit.':'Sur cet appareil, tout de suite. La copie dans ton compte s’en vient.';cl.hidden=!la;if(cl.hidden)return;cl.textContent='';const b=document.createElement('button');b.id='ccmaint';b.textContent='☁️ Garder dans mon compte maintenant';b.onclick=()=>c.envoyer().then(o=>mot(o?'C’est gardé dans ton compte.':'C’était déjà à jour.'));cl.append(b);if(c.autre?.()){/* une partie mise de côté sur cet appareil : on peut la ravoir */const a=document.createElement('button');a.id='ccautre';a.textContent='↩️ Ravoir l’autre partie, mise de côté ici';let sur=0;a.onclick=()=>{if(!sur){sur=1;a.textContent='Certain ? Pèse encore. Celle d’asteure sera mise de côté.';setTimeout(()=>{sur=0;a.textContent='↩️ Ravoir l’autre partie, mise de côté ici'},5000);return}/* une fois à la fois, pis faut reconfirmer la prochaine */sur=0;a.disabled=true;a.textContent='↩️ Ravoir l’autre partie, mise de côté ici';c.echanger().then(o=>{a.disabled=false;mot(o?'C’est fait : l’autre partie est revenue.':'Ça a pas marché : rien a changé.')})};cl.append(a)}}
return{faire,reprendre,legere,direCompte};
}
