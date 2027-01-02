/* Le trajet de l’aventure : de la grange à mononcle jusqu’au camp du bout, sur le bord du lac. Un bon kilomètre et demi de vraies trails (© les contributeurs d’OpenStreetMap), avec des trous, des roches pis un vieux pont ajoutés par nous.
   Ici, c’est juste les places ; l’histoire est dans aventure.js. Les trous pis les roches restent là pour tout le monde, aventure ou pas. */
import {sculpter} from './relief.js?v=2701021332';
/* le chemin au complet, un point aux vingt mètres */
export const ROUTE=[[284,5190],[272,5173],[260,5159],[241,5170],[223,5182],[205,5194],[189,5207],[175,5220],[161,5234],[145,5250],[131,5263],[116,5277],[101,5292],[85,5306],[69,5321],[54,5335],[38,5348],[21,5361],[4,5375],[-12,5389],[-28,5402],[-43,5415],[-58,5428],[-73,5441],[-91,5456],[-108,5469],[-127,5481],[-146,5492],[-163,5502],[-170,5496],[-187,5486],[-207,5483],[-227,5489],[-244,5502],[-263,5509],[-280,5521],[-298,5528],[-318,5522],[-338,5521],[-356,5511],[-364,5491],[-380,5477],[-372,5458],[-372,5438],[-382,5421],[-400,5418],[-422,5423],[-441,5429],[-462,5434],[-482,5436],[-502,5431],[-520,5422],[-539,5414],[-560,5411],[-580,5406],[-592,5389],[-597,5370],[-609,5355],[-625,5342],[-640,5329],[-656,5314],[-671,5302],[-685,5285],[-700,5271],[-715,5255],[-735,5249],[-754,5238],[-775,5232],[-797,5230],[-817,5221],[-832,5207],[-847,5195],[-862,5180],[-878,5167],[-893,5152],[-905,5137],[-917,5120],[-925,5107]];
/* les étapes : n le nom ; a le truc qui aide ; f où ça finit (x, z, le cap) ; h l’heure qu’il est rendu ; q ce qu’y a de spécial */
export const DEPART=[257,5161.5,-1.02];
export const ETAPES=[
 {n:'Les deux premiers trous',a:'De l’élan, pis lâche pas le gaz.',f:[187,5208.9,-.847]},
 {n:'Le trou mou',a:'Dégonfle tes pneus : ça flotte mieux.',f:[-22.5,5397.5,-.875]},
 {n:'La grosse côte',a:'P’tite vitesse, pis barre tes roues.',f:[-98,5461.2,-.94]},
 {n:'L’arbre en travers',a:'Débarque, pis scie-le.',f:[-213,5484.5,-1.3],q:'arbre'},
 {n:'La swompe',a:'Trois trous de file. Ton winch, ou ben « Mes trucs ».',f:[-335,5521.3,-1.9]},
 {n:'L’orignal',a:'Klaxonne, ou ben attends un peu.',f:[-382,5420.5,-2.2],h:'soir',q:'orignal'},
 {n:'Le trou sans fond',a:'Y fait noir. Allume tes lumières, pis prends ton temps.',f:[-645,5324.5,-2.34],h:'nuit'},
 {n:'Le vieux pont',a:'Cloue des planches avant de passer.',f:[-731,5250.2,-1.95],h:'nuit',q:'pont'},
 {n:'Le bord du lac',a:'T’es quasiment rendu. On voit déjà les lumières.',f:[-925,5107,-2.63],h:'nuit'}];
/* l’arbre tombé, l’orignal, le pont */
export const ARBRE={x:-201.4,z:5482.9,c:-1.615},ORIGNAL={x:-372.3,z:5462,c:-3.0},PONTAV={x:-706.9,z:5263,c:-2.42,L:9.2};
/* le camp du bout (le septième de camps.js) : sur le replat, la face au lac ; pis le quai */
export const BOUT={x:-914.8,z:5098.1,t:-1.0588,mur:'#7a5a3c',toit:'#30443c',bord:'#e9dfc6',bout:true},QUAI={x:-937.3,z:5110.8,c:-1.0588,L:9.5,y:227.55};
const T=(x,z,c,L,W,p,b,o={})=>({x,z,c,L,W,p,b,...o});
/* les trous creusés plus creux que nature */
export const TROUS_={mou:T(-2.5,5380.8,-.882,18,7.6,.70,1,{dur:.45}),cote:T(-61,5430.5,-.856,24,5,0,.40),sw1:T(-240.5,5499.5,-.94,16,7.6,.75,1,{dur:.6}),sw2:T(-283,5522.4,-1.0,17,7.8,.95,1,{dur:.8,raide:.6}),sw3:T(-312,5524,-1.72,16,7.8,.85,1,{dur:.7}),fond:T(-618.2,5347.8,-2.24,25,9,1.45,1,{raide:.72,dur:1.15}),lac:T(-827.3,5211.3,-2.30,16,7.4,.80,1,{dur:.7}),/* le fossé du ruisseau, en dessous du pont */fosse:T(-706.9,5263,-2.42+Math.PI/2,19,5.2,1.25,.45,{rim:.06,raide:.4})};
/* des grosses roches de chaque bord : pour passer, faut passer dedans */
function roches(){const R=[];let g=4177;const a=()=>(g=(g*16807)%2147483647)/2147483647,bord=(x,z,c,us,v,r,o=1)=>{const s=Math.sin(c),q=Math.cos(c);for(const u of us)for(const e of[-1,1]){if(o!==1&&e!==o&&o)continue;const w=v+a()*1.1,U=u+(a()-.5)*1.3;R.push([x+s*U-q*w*e,z+q*U+s*w*e,r*(.72+a()*.55)])}};
 bord(-2.5,5380.8,-.882,[-7,-2.5,2.5,7],6.4,1.25,0);bord(-201.4,5482.9,-1.615,[-.5],9.2,1.5,0);bord(-201.4,5482.9,-1.615,[.6],12.4,1.7,0);bord(-201.4,5482.9,-1.615,[-.2],15.6,1.5,0);bord(-240.5,5499.5,-.94,[-5,0,5],6.3,1.2,0);bord(-283,5522.4,-1.0,[-6,-1.5,3.5],6.5,1.25,0);bord(-312,5524,-1.72,[-5,0,5],6.5,1.2,0);
 bord(-372.3,5462,-3.0,[-3,1.5],5.6,1.35,0);bord(-372.3,5462,-3.0,[-.5],8.8,1.5,0);bord(-618.2,5347.8,-2.24,[-10,-5.5,-1,3.5,8,12],7.2,1.5,0);bord(-618.2,5347.8,-2.24,[-6,2],10.6,1.7,0);/* juste avant le trou sans fond, faut serpenter entre deux grosses : t’arrives pas dedans à cent milles à l’heure */{const c=-2.24,s=Math.sin(c),q=Math.cos(c);for(const[u,e,r]of[[-25.5,2.5,2.1],[-18.3,-2.4,2.0]])R.push([-618.2+s*u-q*e,5347.8+q*u+s*e,r])}/* le long du ruisseau : on passe sur le pont */bord(-706.9,5263,-2.42,[-4.4],4.3,1.15,0);bord(-706.9,5263,-2.42,[-4.8],7.1,1.3,0);bord(-706.9,5263,-2.42,[-4.2],10.2,1.35,0);bord(-706.9,5263,-2.42,[-4.9],13.4,1.25,0);bord(-706.9,5263,-2.42,[4.6],4.4,1.05,0);return R}
/* au chargement de la carte : les trous, les roches, pis l’ancienne passerelle qui laisse la place au pont */
export function preparerTrajet(D){for(const k in TROUS_)sculpter('av_'+k,TROUS_[k]);const R=roches();D.roches=(D.roches||[]).filter(([x,z,r])=>{/* rien dans le chemin, ni sur la place du camp */if(Math.hypot(x-BOUT.x,z-BOUT.z)<15+r)return false;for(let i=1;i<ROUTE.length;i++){const[a,b]=ROUTE[i-1],[c,d]=ROUTE[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));if(Math.hypot(x-a-u*t,z-b-v*t)<2.6+r)return false}return!R.some(q=>Math.hypot(x-q[0],z-q[1])<r+q[2]-.3)}).concat(R);D.ponts=(D.ponts||[]).filter(o=>!(o[0]==='p'&&Math.hypot(o[1]-PONTAV.x,o[2]-PONTAV.z)<4))}
/* où t’es rendu sur le chemin, en mètres depuis le départ */
const CUM=(()=>{let t=0;const L=[0];for(let i=1;i<ROUTE.length;i++)L.push(t+=Math.hypot(ROUTE[i][0]-ROUTE[i-1][0],ROUTE[i][1]-ROUTE[i-1][1]));return L})();
export function avance(x,z){let m=1e9,d=0;for(let i=1;i<ROUTE.length;i++){const[a,b]=ROUTE[i-1],[c,e]=ROUTE[i],u=c-a,v=e-b,l=Math.hypot(u,v),t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(l*l))),q=Math.hypot(x-a-u*t,z-b-v*t);if(q<m){m=q;d=CUM[i-1]+t*l}}return{d,ecart:m,total:CUM[CUM.length-1]}}
