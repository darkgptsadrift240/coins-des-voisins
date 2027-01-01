/* La bourse : les points gagnés en jouant (déneigement, drift, kayak) achètent des pièces pour ses chars. Rien ne s’achète avec du vrai argent. */
const CLE='chezmoi_bourse';
export const PIECES={t:{nom:'🌀 Turbo',effet:'Plus vite, plus de reprise',prix:[2500,6000]},c:{nom:'🧷 Pneus à clous',effet:'Se replace mieux en glisse',prix:[2000,5000]},s:{nom:'🔧 Suspension de drift',effet:'Tourne plus sec en glisse',prix:[2000,5000]},
 /* les vraies pièces de mécanique : chacune change la fiche du char. e = il faut un turbo ; gros = pas pour les 4 roues pis les motoneiges */
 a:{nom:'🌬️ Prise d’air',effet:'Le moteur respire mieux',prix:[800,2200]},l:{nom:'🎺 Ligne d’échappement',effet:'Plus de puissance partout. De grosses sorties',prix:[1000,2800]},i:{nom:'💻 Carte moteur',effet:'Le mélange pis l’allumage au quart de tour',prix:[1500,3500]},k:{nom:'🎛️ Arbre à cames',effet:'Du souffle en haut du régime',prix:[3000,6500],gros:1},e:{nom:'🧊 Échangeur d’air',effet:'Le turbo répond plus vite',prix:[2000,4500],turbo:1,gros:1},n:{nom:'💨 Nitro',effet:'Un coup de pied au derrière : touche Q',prix:[4000,8000]},w:{nom:'🪶 Allègement',effet:'Moins lourd : tout s’améliore. Un arceau dans la cabine',prix:[1500,3500,7000]},g:{nom:'🔩 Différentiel de course',effet:'Met la puissance à terre sans patiner',prix:[1800,4000]},f:{nom:'🛑 Gros freins',effet:'Arrête plus court. Gros disques, étriers de couleur',prix:[1200,3200]},u:{nom:'🏁 Suspension sport',effet:'Penche moins, colle plus. Un peu plus bas',prix:[1600,4200]},q:{nom:'🏎️ Pneus de performance',effet:'Semi-slicks, pis slicks',prix:[1800,4800]},z:{nom:'🛬 Appui aérodynamique',effet:'Colle à haute vitesse. Une lame, pis un aileron',prix:[1500,3800],gros:1}};
const borne=(v,M)=>Number.isFinite(+v)?Math.max(0,Math.min(M,Math.floor(+v))):0;
function lire(){try{const d=JSON.parse(localStorage.getItem(CLE))||{},p={};for(const c in d.p||{}){const q={};for(const k in PIECES){const n=borne(d.p[c]?.[k],PIECES[k].prix.length);if(n)q[k]=n}if(Object.keys(q).length)p[c]=q}const k={};for(const c in d.k||{})if(d.k[c]===1&&/^[a-z]+\.[a-z0-9]+\.\d+$/.test(c))k[c]=1;return{a:borne(d.a,1e9),p,k}}catch(e){return{a:0,p:{},k:{}}}}
const garder=d=>{try{localStorage.setItem(CLE,JSON.stringify(d));return true}catch(e){return false}};
const crier=cle=>{try{dispatchEvent(new CustomEvent('chezmoi-pieces',{detail:cle}))}catch(e){}};
let etat=lire(),suivre=()=>{},patron=()=>false,chef=()=>false;
/* le patron : l’administrateur du site, pis les VIP qu’il choisit. Tout le jeu, gratis.
   le chef : l’administrateur, lui tout seul. Sa couche secrète, ses notes, la copie du quartier : jamais un VIP. */
export const quiEstPatron=(f,c)=>{patron=f;chef=c||f};export const estPatron=()=>{try{return!!patron()}catch(e){return false}};export const estChef=()=>{try{return!!chef()}catch(e){return false}};
export const quandCaChange=f=>{suivre=f};
export const solde=()=>etat.a;
export const niveau=(cle,k)=>etat.p[cle]?.[k]||0;
export const pieces=cle=>etat.p[cle]||{};
export const prix=(cle,k)=>{const p=PIECES[k].prix[niveau(cle,k)]??null;return p!==null&&estPatron()?0:p};
export function gagner(n){n=Math.floor(n);if(!(n>0))return 0;etat=lire();etat.a+=n;garder(etat);suivre();return n}
/* des chars qu’on a ôtés du jeu : les points mis dessus te reviennent, une seule fois. Rend combien */const PARTIS=['concept70','berlinette','coupe50','coupe07'];
export function rembourser(){const e=lire();let n=0;for(const c of PARTIS){for(const k in e.p[c]||{})for(let i=0;i<e.p[c][k];i++)n+=PIECES[k].prix[i]||0;delete e.p[c];for(const q in e.k)if(q.startsWith(c+'.')){n+=400;delete e.k[q]}}if(!n)return 0;garder(e);return gagner(n)}
export function acheter(cle,k){etat=lire();const p=prix(cle,k);if(p===null||etat.a<p)return false;etat.a-=p;(etat.p[cle]||(etat.p[cle]={}))[k]=niveau(cle,k)+1;garder(etat);suivre();crier(cle);return true}
/* les pièces du kit : achetées une fois, gardées */
export const aPiece=(cle,k,n)=>estPatron()||!!etat.k[cle+'.'+k+'.'+n];
export function acheterPiece(cle,k,n,cout){etat=lire();if(etat.a<cout)return false;etat.a-=cout;etat.k[cle+'.'+k+'.'+n]=1;garder(etat);suivre();return true}
/* une version gardée d’un char reprend ses pièces : juste pour l’administrateur, qui les a toutes */
export function mettrePieces(cle,o){if(!estPatron())return false;etat=lire();const q={};for(const k in PIECES){const n=borne(o?.[k],PIECES[k].prix.length);if(n)q[k]=n}if(Object.keys(q).length)etat.p[cle]=q;else delete etat.p[cle];garder(etat);suivre();crier(cle);return true}
/* des pièces gagnées avec un char (l’encan) : on garde la meilleure des deux */
export function donner(cle,o){etat=lire();const q=etat.p[cle]||(etat.p[cle]={});for(const k in PIECES){const n=borne(o?.[k],PIECES[k].prix.length);if(n>(q[k]||0))q[k]=n}if(!Object.keys(q).length)delete etat.p[cle];garder(etat);suivre();crier(cle);return true}
export function depenser(n){n=Math.max(0,Math.floor(n));etat=lire();if(etat.a<n)return false;etat.a-=n;garder(etat);suivre();return true}
export const relire=()=>{etat=lire();suivre()};
