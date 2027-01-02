/* La bourse : l’argent du jeu, pour vrai à UNE seule place. Son nom est dans monnaie.js ; ce que chaque affaire donne pis coûte, dans economie.js. Rien ne s’achète avec du vrai argent.
   chezmoi_argent : a ce que t’as sur toi, c ce que t’as à la Caisse, g gagné en tout, d dépensé en tout, q pis x : par sorte d’affaire, h les derniers mouvements, j la journée, i le jour des derniers intérêts,
   vu pis vg : les vieux points pis les vieux boulons de la grange déjà changés. chezmoi_bourse garde les pièces des chars, pis l’ancien solde, jamais effacé : on peut revenir en arrière. */
import {DEPART,valeur,etiquette} from './economie.js?v=2701021059';
const CLE='chezmoi_bourse',SOUS='chezmoi_argent',GRANGE='chezmoi_grange';
export const PIECES={t:{nom:'🌀 Turbo',effet:'Plus vite, plus de reprise',prix:[2500,6000]},c:{nom:'🧷 Pneus à clous',effet:'Se replace mieux en glisse',prix:[2000,5000]},s:{nom:'🔧 Suspension de drift',effet:'Tourne plus sec en glisse',prix:[2000,5000]},
 /* les vraies pièces de mécanique : chacune change la fiche du char. e = il faut un turbo ; gros = pas pour les 4 roues pis les motoneiges */
 a:{nom:'🌬️ Prise d’air',effet:'Le moteur respire mieux',prix:[800,2200]},l:{nom:'🎺 Ligne d’échappement',effet:'Plus de puissance partout. De grosses sorties',prix:[1000,2800]},i:{nom:'💻 Carte moteur',effet:'Le mélange pis l’allumage au quart de tour',prix:[1500,3500]},k:{nom:'🎛️ Arbre à cames',effet:'Du souffle en haut du régime',prix:[3000,6500],gros:1},e:{nom:'🧊 Échangeur d’air',effet:'Le turbo répond plus vite',prix:[2000,4500],turbo:1,gros:1},n:{nom:'💨 Nitro',effet:'Un coup de pied au derrière : touche Q',prix:[4000,8000]},w:{nom:'🪶 Allègement',effet:'Moins lourd : tout s’améliore. Un arceau dans la cabine',prix:[1500,3500,7000]},g:{nom:'🔩 Différentiel de course',effet:'Met la puissance à terre sans patiner',prix:[1800,4000]},f:{nom:'🛑 Gros freins',effet:'Arrête plus court. Gros disques, étriers de couleur',prix:[1200,3200]},u:{nom:'🏁 Suspension sport',effet:'Penche moins, colle plus. Un peu plus bas',prix:[1600,4200]},q:{nom:'🏎️ Pneus de performance',effet:'Semi-slicks, pis slicks',prix:[1800,4800]},z:{nom:'🛬 Appui aérodynamique',effet:'Colle à haute vitesse. Une lame, pis un aileron',prix:[1500,3800],gros:1}};
/* les vieux prix, en boulons : une pièce vaut pareil en heures pour tout le monde */for(const k in PIECES)PIECES[k].prix=PIECES[k].prix.map(p=>etiquette(p,'pieces'));
const borne=(v,M)=>Number.isFinite(+v)?Math.max(0,Math.min(M,Math.floor(+v))):0,jourDe=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/* ---------- les pièces ---------- */
function lireP(){try{const d=JSON.parse(localStorage.getItem(CLE))||{},p={};for(const c in d.p||{}){const q={};for(const k in PIECES){const n=borne(d.p[c]?.[k],PIECES[k].prix.length);if(n)q[k]=n}if(Object.keys(q).length)p[c]=q}const k={};for(const c in d.k||{})if(d.k[c]===1&&/^[a-z0-9_]+\.[a-z0-9]+\.\d+$/.test(c))k[c]=1;return{a:borne(d.a,1e9),p,k}}catch(e){return{a:0,p:{},k:{}}}}
const garderP=d=>{try{localStorage.setItem(CLE,JSON.stringify(d));return true}catch(e){return false}};
/* ---------- les boulons ---------- */
const table=o=>{const r={};for(const k in o||{})if(/^[a-z]{2,14}$/.test(k)){const n=borne(o[k],1e9);if(n)r[k]=n}return r};
function lireS(vieux){let d=null;try{d=JSON.parse(localStorage.getItem(SOUS))}catch(e){}let g=0;try{g=borne(JSON.parse(localStorage.getItem(GRANGE)||'{}').b,1e6)}catch(e){}
 /* la première fois : dix vieux points font un boulon, les boulons de la grange s’ajoutent, pis personne part avec moins que l’argent de départ */
 if(!d||d.v!==1||!Number.isFinite(d.a))return{v:1,a:Math.max(DEPART,Math.round(vieux/10)+g),c:0,g:0,d:0,q:{},x:{},h:[],j:[jourDe(),0,0],i:jourDe(),vu:vieux,vg:g};
 const e={v:1,a:borne(d.a,1e9),c:borne(d.c,1e9),g:borne(d.g,1e9),d:borne(d.d,1e9),q:table(d.q),x:table(d.x),h:(Array.isArray(d.h)?d.h:[]).filter(m=>Array.isArray(m)&&Number.isFinite(m[0])&&Number.isFinite(m[1])&&typeof m[2]==='string').slice(-40),j:Array.isArray(d.j)&&typeof d.j[0]==='string'?[d.j[0],borne(d.j[1],1e9),borne(d.j[2],1e9)]:[jourDe(),0,0],i:typeof d.i==='string'?d.i:jourDe(),vu:borne(d.vu,1e9),vg:borne(d.vg,1e6)};
 /* un autre appareil pas encore à jour a ramassé des points à l’ancienne : on les change aussi */if(vieux>e.vu)e.a+=Math.round((vieux-e.vu)/10);if(g>e.vg)e.a+=g-e.vg;e.vu=vieux;e.vg=g;return e}
const garderS=()=>{try{localStorage.setItem(SOUS,JSON.stringify(S));return true}catch(e){return false}};
const crier=cle=>{try{dispatchEvent(new CustomEvent('chezmoi-pieces',{detail:cle}))}catch(e){}};
let etat=lireP(),S=lireS(etat.a),suivre=()=>{},patron=()=>false,chef=()=>false;const miettes={};
const lire=()=>{etat=lireP();S=lireS(etat.a)},dire_=(n,q)=>{suivre();try{dispatchEvent(new CustomEvent('chezmoi-boulons',{detail:{n,q}}))}catch(e){}};
/* un mouvement : n boulons qui rentrent ou qui sortent, pis pour quoi. Deux pareils en moins de dix minutes font une seule ligne au relevé */
function noter(n,q){const t=Date.now(),j=jourDe(),m=S.h.at(-1);if(S.j[0]!==j)S.j=[j,0,0];if(n>0){S.g+=n;S.j[1]+=n;S.q[q]=(S.q[q]||0)+n}else{S.d-=n;S.j[2]-=n;S.x[q]=(S.x[q]||0)-n}if(m&&m[2]===q&&m[1]>0===n>0&&t-m[0]<6e5){m[0]=t;m[1]+=n}else S.h.push([t,n,q]);if(S.h.length>40)S.h=S.h.slice(-40)}
/* le patron : l’administrateur du site, pis les VIP qu’il choisit. Tout le jeu, gratis.
   le chef : l’administrateur, lui tout seul. Sa couche secrète, ses notes, la copie du quartier : jamais un VIP. */
export const quiEstPatron=(f,c)=>{patron=f;chef=c||f};export const estPatron=()=>{try{return!!patron()}catch(e){return false}};export const estChef=()=>{try{return!!chef()}catch(e){return false}};
export const quandCaChange=f=>{suivre=f};
/* tout ce que tu peux dépenser : ce que t’as sur toi, pis ta carte de la Caisse */export const solde=()=>S.a+S.c,surToi=()=>S.a,aLaCaisse=()=>S.c;
export const niveau=(cle,k)=>etat.p[cle]?.[k]||0;
export const pieces=cle=>etat.p[cle]||{};
export const prix=(cle,k)=>{const p=PIECES[k].prix[niveau(cle,k)]??null;return p!==null&&estPatron()?0:p};
/* des points de jeu (n) gagnés à quelque chose (q) : changés en boulons. Rend combien de boulons, pour l’écrire à l’écran */
export function gagner(n,q='geste'){n=+n;if(!(n>0))return 0;let v=valeur(q,n);/* un vrai montant : rond, pis c’est le même que celui écrit avant. Un p’tit geste : les miettes s’ajoutent jusqu’à faire un boulon */if(v>=1)return encaisser(Math.round(v),q);v+=miettes[q]||0;const g=Math.floor(v+1e-9);miettes[q]=v-g;return g?encaisser(g,q):0}
/* des boulons tels quels : une vente, un remboursement, un trou de sorti */
export function encaisser(n,q='autre'){n=Math.floor(n);if(!(n>0))return 0;lire();S.a+=n;noter(n,q);garderS();dire_(n,q);return n}
export function depenser(n,q='autre'){n=Math.max(0,Math.floor(n));lire();if(S.a+S.c<n)return false;if(!n)return true;const a=Math.min(S.a,n);S.a-=a;S.c-=n-a;noter(-n,q);garderS();dire_(-n,q);return true}
/* la Caisse du Village : déposer, retirer. Rend combien a changé de place */
export function deposer(n){lire();n=Math.min(S.a,Math.max(0,Math.floor(n)));if(!n)return 0;S.a-=n;S.c+=n;garderS();dire_(0,'caisse');return n}
export function retirer(n){lire();n=Math.min(S.c,Math.max(0,Math.floor(n)));if(!n)return 0;S.c-=n;S.a+=n;garderS();dire_(0,'caisse');return n}
/* un p’tit merci de la Caisse : 1 % par jour, jamais plus que 5 boulons par jour, pis pas plus qu’une semaine d’un coup. Rend combien */
export function interets(){lire();const j=jourDe();if(S.i===j)return 0;const d=Math.max(0,Math.min(7,Math.round((new Date(j+'T12:00:00')-new Date(S.i+'T12:00:00'))/864e5)||0));S.i=j;const n=Math.min(5,Math.floor(S.c*.01))*d;if(n>0){S.c+=n;noter(n,'interet')}garderS();if(n>0)dire_(n,'interet');return n}
/* tout le relevé, en copie */export const releve=()=>{lire();return JSON.parse(JSON.stringify(S))};
/* des chars qu’on a ôtés du jeu : ce que t’as mis dessus te revient, une seule fois. Rend combien */const PARTIS=['concept70','berlinette','coupe50','coupe07'];
export function rembourser(){const e=lireP();let n=0;for(const c of PARTIS){for(const k in e.p[c]||{})for(let i=0;i<e.p[c][k];i++)n+=PIECES[k].prix[i]||0;delete e.p[c];for(const q in e.k)if(q.startsWith(c+'.')){n+=etiquette(400,'look');delete e.k[q]}}if(!n)return 0;garderP(e);return encaisser(n,'rembourse')}
export function acheter(cle,k){lire();const p=prix(cle,k);if(p===null||p&&!depenser(p,'piece'))return false;(etat.p[cle]||(etat.p[cle]={}))[k]=niveau(cle,k)+1;garderP(etat);suivre();crier(cle);return true}
/* les pièces du kit : achetées une fois, gardées */
export const aPiece=(cle,k,n)=>estPatron()||!!etat.k[cle+'.'+k+'.'+n];
export function acheterPiece(cle,k,n,cout){lire();if(cout&&!depenser(cout,'look'))return false;etat.k[cle+'.'+k+'.'+n]=1;garderP(etat);suivre();return true}
/* une version gardée d’un char reprend ses pièces : juste pour l’administrateur, qui les a toutes */
export function mettrePieces(cle,o){if(!estPatron())return false;lire();const q={};for(const k in PIECES){const n=borne(o?.[k],PIECES[k].prix.length);if(n)q[k]=n}if(Object.keys(q).length)etat.p[cle]=q;else delete etat.p[cle];garderP(etat);suivre();crier(cle);return true}
/* des pièces gagnées avec un char (l’encan) : on garde la meilleure des deux */
export function donner(cle,o){lire();const q=etat.p[cle]||(etat.p[cle]={});for(const k in PIECES){const n=borne(o?.[k],PIECES[k].prix.length);if(n>(q[k]||0))q[k]=n}if(!Object.keys(q).length)delete etat.p[cle];garderP(etat);suivre();crier(cle);return true}
export const relire=()=>{lire();dire_(0,'relu')};
