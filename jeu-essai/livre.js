/* « Mon livre » : comment ajouter ses propres choses, les liens au bon endroit, et les crédits */
import {MONNAIE} from './monnaie.js?v=2701020818';
export function livre({allerAToi}){
const $=id=>document.getElementById(id),boite=$('liens');
const sk=q=>'https://sketchfab.com/search?features=downloadable&type=models&q='+q;
const PAGES=[
 ['📸','Une photo',`<h2>Transformer une photo en objet</h2>
  <p>Le plus simple, pis gratuit. Ta photo reste sur ton appareil.</p>
  <ol><li>Va dans « À toi », touche « Objet en photo ».</li><li>Touche le fond pour l’effacer.</li><li>Ton objet apparaît, tu le places où tu veux.</li></ol>
  <p>Tu peux aussi toucher un objet déjà placé, puis « Ma photo », pour mettre ta vraie chose à la place.</p>
  <button data-toi>Aller à « À toi »</button>`],
 ['📱','Scanner',`<h2>Scanner un vrai objet en 3D</h2>
  <p>Tu tournes autour de l’objet avec ton cell pis l’application fabrique le modèle.</p>
  <ol><li>Ouvre Scaniverse, choisis le mode « mesh » (pas « splat »).</li><li>Exporte en GLB.</li><li>Ici : « À toi » puis « Ajouter un 3D ».</li></ol>`,
  [['https://scaniverse.com','Scaniverse','Application gratuite, iPhone et Android.']]],
 ['✨','Photo → 3D',`<h2>Faire un modèle 3D à partir d’une photo, avec une IA</h2>
  <p>Le résultat est souvent bon, pas toujours. Ta photo est envoyée à leur site.</p>`,
  [['https://www.meshy.ai','Meshy','Gratuit limité : le téléchargement peut demander un forfait payant. Faut nommer Meshy.'],['https://www.tripo3d.ai','Tripo','Le forfait gratuit interdit l’usage commercial.']]],
 ['🐕','Modèles gratuits',`<h2>Des modèles tout faits</h2>
  <p>Prends le format GLB, pis regarde la licence avant.</p>`,
  [[sk('german+shepherd'),'Chiens','Sketchfab, compte gratuit.'],[sk('realistic+cat'),'Chats','Sketchfab, compte gratuit.'],[sk('hen+chicken'),'Poules','Sketchfab, compte gratuit.'],[sk('tropical+fish'),'Poissons','Sketchfab, compte gratuit.'],[sk('furniture'),'Meubles','Sketchfab, compte gratuit.'],
   ['https://mint.gg/free-3d-models/collection/pets-and-companion-animals','Mint : chiens et chats','Annoncés libres de droits (CC0).'],['https://vinish.dev/free-3d-models/farm-animals','Animaux de ferme','Gratuits en nommant le créateur (CC BY).'],['https://poly.pizza','Poly Pizza','Très simple, mais style jeu vidéo.']]],
 ['💲','Payant',`<h2>Payer pour mieux</h2>
  <p>Si tu veux du plus beau, tu paies directement au vendeur. Rien ne passe par ici.</p>`,
  [['https://www.cgtrader.com/3d-models','CGTrader','Filtre « Low poly » ou « Game ready » : ça roule mieux sur un cell.'],['https://www.fab.com','Fab','Modèles et ensembles.'],['https://www.turbosquid.com','TurboSquid','Grand catalogue.']]],
 ['🤝','Partager',`<h2>Partager avec les autres</h2>
  <p>Envoie ta photo ou ton fichier .glb à un ami : il l’ajoute de la même façon. Vérifie que la licence te permet de le redonner (souvent non pour les modèles payants).</p>
  <p>Ce que tu ajoutes ici reste sur ton appareil. Pas de logos ni de personnages connus.</p>`],
 ['❓','Les boutons',`<h2>Ce que chaque bouton fait</h2><p><b>❄️ Dehors / 🛋️ Dedans</b><br>Ta cour, ou l’intérieur de ta maison.</p><p><b>🚶 Me promener</b><br>Tu marches avec ton bonhomme. ▲▼ avancent et reculent, ◀▶ tournent. Au même bouton, « Aménager » te ramène.</p><p><b>⤴️ Sauter</b><br>Barre d’espace au clavier, X (□) à la manette, ou le bouton à côté de 🏃. En courant, tu passes par-dessus un banc, une table ou un p’tit ruisseau.</p><p><b>🐕 Ton animal en char</b><br>S’il te suit, il embarque avec toi : dans la boîte du pick-up, en arrière dans un char, ou sur le porte-bagages du 4 roues.</p><p><b>🏠 Rentrer le char au garage</b><br>Dans ta cour, avance ton char devant la porte du garage : le bouton paraît.</p><p><b>✊ Cogner / 🚪 Sortir</b><br>Proche de ta porte, pour entrer ou sortir.</p><p><b>🚗 Embarquer / Débarquer</b><br>Proche d’un véhicule. ▲ gaz, ▼ frein et recul, ◀▶ volant.</p><p><b>🚗 Mon garage</b><br>Dans ☰ Plus, l’onglet Garage, ton téléphone, ou à pied devant le petit garage. Tu choisis, tu modifies, tu le sors dans ta cour (3 maximum). Tout est gardé.</p><p><b>🔧 Modifier</b><br>Touche un véhicule en mode aménager.</p><p><b>🤔 Quoi faire asteure ?</b><br>Dans ☰ Plus. Trois idées que t’as pas essayées, pis des p’tites démos.</p><p><b>💵 Gagner sa vie</b><br>Dans ☰ Plus : poutine, ferraille, bois de chauffage, gageures, cabane à sucre au printemps, pis tirer ton char à la piste.</p><p><b>🥕 Potager</b><br>✏️ Aménager, « Jardin ». Sème, arrose, ramasse. L’hiver, ça prend la serre. Le kiosque vend tes légumes même quand t’es parti.</p><p><b>🏕️ Mes terrains</b><br>Dans ☰ Plus. Achète un lot, bâtis ton chalet en six étapes, place tes affaires.</p><p><b>🐕 Le chien me suit</b><br>Il te suit quand tu te promènes. Repèse pour qu’il reste là.</p><p><b>🗣️ Parler / 👋 Coucou / 📱 Appeler</b><br>Ton bonhomme parle, salue ou sort son téléphone (appel d’essai).</p><p><b>📻 Radio</b><br>Dedans seulement. Les bruits du jeu se font petits quand elle joue.</p><p><b>🌙 Me coucher</b><br>Il rentre, se couche, et la partie se sauvegarde.</p><p><b>📖 Mon livre</b><br>Les liens pour ajouter tes propres affaires.</p><p><b>☰ Plus</b><br>Contrôles (manette et clavier), Sauvegarde (ta copie), Bruits, le village, retour chez toi, et le site.</p>`],
 ['🚦','Au village',`<h2>Rouler au village</h2><p><b>🙂 Ta cote de bon citoyen</b><br>Touche-la pour voir comment la remonter. Elle remonte toute seule quand tu roules comme du monde.</p><p><b>🚗 La concession</b><br>Chez Autos Beau-Rang, « Voir tout ce qui est à vendre » : essaie n’importe quoi sur la route, ou fais-le livrer dans ta cour. Trois véhicules au plus.</p><p><b>🏫 L’école</b><br>30 km/h. Le char freine tout seul devant les enfants : impossible de les toucher.</p><p><b>⛽ Le gaz</b><br>Arrête à côté d’une pompe, mets du gaz, pis va payer à la pompe ou en dedans. À sec, le char se traîne. Ça se débarre dans ☰ Plus si tu veux pas t’en occuper.</p><p><b>🏪 Le dépanneur</b><br>À pied devant la porte. Touche une tablette pour remplir ton panier, pis paye au comptoir avec tes ${MONNAIE.des}.</p><p><b>💥 Le moteur</b><br>Trop longtemps dans le rouge, il saute. Touche « Réparer » sur le bouton du char, ou passe au garage.</p>`],
 ['©️','Crédits',`<h2>Qui a fait quoi</h2><p id="credits">…</p>`]];
boite.innerHTML='<div class="tete"><b>📖 Mon livre</b><button id="fermer">Fermer</button></div><div class="onglets"></div><div class="page"></div>';
const on=boite.querySelector('.onglets'),page=boite.querySelector('.page');
function ouvrir(i){[...on.children].forEach((b,j)=>b.className=i===j?'on':'');const [,,html,liens=[]]=PAGES[i];page.innerHTML=html;
 for(const [u,n,d] of liens){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.append(n+' ↗');const s=document.createElement('small');s.textContent=d;const v=document.createElement('small');v.textContent=u.replace('https://','').split('?')[0];v.style.opacity=.45;a.append(s,v);page.append(a)}
 const t=page.querySelector('[data-toi]');if(t)t.onclick=()=>{fermer();allerAToi()};
 const c=page.querySelector('#credits');if(c)fetch('CREDITS.txt').then(r=>r.ok?r.text():Promise.reject()).then(x=>{c.style.whiteSpace='pre-wrap';c.textContent=x}).catch(()=>c.textContent='La liste complète est dans le fichier CREDITS.txt.');
 boite.scrollTop=0}
PAGES.forEach(([emo,nom],i)=>{const b=document.createElement('button');b.textContent=emo+' '+nom;b.onclick=()=>ouvrir(i);on.append(b)});
const fermer=()=>boite.style.display='none';
boite.querySelector('#fermer').onclick=fermer;
const b=document.createElement('button');b.id='blivre';b.textContent='📖 Mon livre';b.onclick=()=>{ouvrir(0);boite.style.display='block'};
$('haut').insertBefore(b,$('compte'));
}
