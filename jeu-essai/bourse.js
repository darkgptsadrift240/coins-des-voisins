/* La bourse : les points gagnés en jouant (déneigement, drift, kayak) achètent des pièces pour ses chars. Rien ne s’achète avec du vrai argent. */
const CLE='chezmoi_bourse';
export const PIECES={t:{nom:'🌀 Turbo',effet:'Plus vite, plus de reprise',prix:[2500,6000]},c:{nom:'🧷 Pneus à clous',effet:'Se replace mieux en glisse',prix:[2000,5000]},s:{nom:'🔧 Suspension de drift',effet:'Tourne plus sec en glisse',prix:[2000,5000]}};
const borne=(v,M)=>Number.isFinite(+v)?Math.max(0,Math.min(M,Math.floor(+v))):0;
function lire(){try{const d=JSON.parse(localStorage.getItem(CLE))||{},p={};for(const c in d.p||{}){const q={};for(const k in PIECES){const n=borne(d.p[c]?.[k],PIECES[k].prix.length);if(n)q[k]=n}if(Object.keys(q).length)p[c]=q}const k={};for(const c in d.k||{})if(d.k[c]===1&&/^[a-z]+\.[a-z0-9]+\.\d+$/.test(c))k[c]=1;return{a:borne(d.a,1e9),p,k}}catch(e){return{a:0,p:{},k:{}}}}
const garder=d=>{try{localStorage.setItem(CLE,JSON.stringify(d));return true}catch(e){return false}};
let etat=lire(),suivre=()=>{},patron=()=>false;
/* l’administrateur du site a droit à tout, gratis */
export const quiEstPatron=f=>{patron=f};export const estPatron=()=>{try{return!!patron()}catch(e){return false}};
export const quandCaChange=f=>{suivre=f};
export const solde=()=>etat.a;
export const niveau=(cle,k)=>etat.p[cle]?.[k]||0;
export const pieces=cle=>etat.p[cle]||{};
export const prix=(cle,k)=>{const p=PIECES[k].prix[niveau(cle,k)]??null;return p!==null&&estPatron()?0:p};
export function gagner(n){n=Math.floor(n);if(!(n>0))return 0;etat=lire();etat.a+=n;garder(etat);suivre();return n}
export function acheter(cle,k){etat=lire();const p=prix(cle,k);if(p===null||etat.a<p)return false;etat.a-=p;(etat.p[cle]||(etat.p[cle]={}))[k]=niveau(cle,k)+1;garder(etat);suivre();return true}
/* les pièces du kit : achetées une fois, gardées */
export const aPiece=(cle,k,n)=>estPatron()||!!etat.k[cle+'.'+k+'.'+n];
export function acheterPiece(cle,k,n,cout){etat=lire();if(etat.a<cout)return false;etat.a-=cout;etat.k[cle+'.'+k+'.'+n]=1;garder(etat);suivre();return true}
export function depenser(n){n=Math.max(0,Math.floor(n));etat=lire();if(etat.a<n)return false;etat.a-=n;garder(etat);suivre();return true}
export const relire=()=>{etat=lire();suivre()};
