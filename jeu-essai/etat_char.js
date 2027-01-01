/* L’état d’un char, dit aux amis : ses coups, ses morceaux partis, ses roues croches, sa saleté, ses portes, son capot, ses phares. Chez l’autre, on redonne les mêmes coups à sa copie du char : y voit ton char comme toi tu le vois. */
import {redresser,SANS} from './cabosse.js?v=2701010908';
import {tolerie} from './morceaux.js?v=2701010908';
const a1=v=>Math.round(v*10)/10,a2=v=>Math.round(v*100)/100,fini=Number.isFinite,bo=(v,a,b)=>v<a?a:v>b?b:v;
/* mon char, en petit */
export function etatDe(int,feux){const d=int?.userData;if(!d)return null;const C=d.coups,u=d.usure?.etat?.()||{},w=d.pentures?.voulu,R=d.rouesD,e={ep:C?C.ep:0};if(C?.L.length)e.L=C.L;const s=a1(u.s||0);if(s)e.s=s;if(Array.isArray(u.d?.[0])){e.d=u.d;const g=a1(u.g||0);if(g)e.g=g}if(w?.some(x=>x))e.o=w.map(a1);if(R&&(R.p.some(x=>x)||R.r.some(x=>Math.abs(x)>.02)||R.s.some(x=>Math.abs(x)>.02)))e.r=[R.r.map(a2),R.s.map(a2),R.p];if(feux!==undefined)e.f=feux?1:0;return e}
/* ce qui vient du réseau : rien que ce qu’on attend, dans des bornes */
const MOT=/^[a-z]{2,9}$/;export function propre(m){const e={v:typeof m.v==='string'?m.v.slice(0,24):'',ep:fini(m.ep)?m.ep:0,L:[],s:fini(m.s)?bo(m.s,0,1):0,g:fini(m.g)?bo(m.g,0,1):0,d:[],o:[0,0,0],r:null};if(m.f===0||m.f===1)e.f=m.f;
 if(Array.isArray(m.L))for(const c of m.L.slice(0,26)){if(!Array.isArray(c)||!fini(c[0])||!/^[upcv]$/.test(c[1])||![c[2],c[3],c[4]].every(fini))continue;const q=[c[0],c[1],bo(c[2],-1.5,1.5),bo(c[3],-1.5,1.5),bo(c[4],0,1.3)];if(c[1]==='c'){q[5]=Array.isArray(c[5])?c[5].filter(x=>typeof x==='string'&&MOT.test(x)).slice(0,9):[];q[6]=typeof c[6]==='string'&&MOT.test(c[6])?c[6]:'char'}else if(c[1]==='p'){q[5]=typeof c[5]==='string'&&MOT.test(c[5])?c[5]:'char';q[6]=fini(c[6])?bo(c[6],0,1.15):0}e.L.push(q)}
 if(Array.isArray(m.d))e.d=m.d.filter(q=>Array.isArray(q)&&q.length===4&&q.every(fini)).slice(0,12).map(q=>[bo(q[0],-3,3),bo(q[1],0,3),bo(q[2],-4,4),bo(q[3],0,1)]);if(Array.isArray(m.o)&&m.o.length===3&&m.o.every(fini))e.o=m.o.map(x=>bo(x,0,1));if(Array.isArray(m.r)&&m.r.length===3&&m.r.every(q=>Array.isArray(q)&&q.length===4&&q.every(fini)))e.r=m.r.map(q=>q.map(x=>bo(x,-1,1)));return e}
/* une étape à la fois, pour que l’image saute pas. Rend vrai quand le char est rendu pareil */
export function refaire(int,E){const d=int.userData,S=d.et_||(d.et_={ep:0,vu:0,ok:false,u:'',r:'',o:[0,0,0]});
 if(S.ep!==E.ep){if(S.ep||S.vu){d.rejoue=true;try{redresser(int)}finally{d.rejoue=false}}S.ep=E.ep;S.vu=0;S.r='';return false}
 const c=E.L.find(q=>q[0]>S.vu);if(c){S.vu=c[0];d.rejoue=true;SANS.v=!S.ok;try{const[,t,a,b,f,x,y]=c;if(t==='u')d.usure?.cogner?.(a,b,f);else if(t==='p')tolerie(int).pli(a,b,f,x,y?{max:y}:{});else if(t==='c')tolerie(int).coup(a,b,f,x,undefined,y);else tolerie(int).vitre(a,b)}catch(e){console.warn('char d’un ami',e)}finally{d.rejoue=false;SANS.v=false}return false}
 const r=JSON.stringify(E.r);if(r!==S.r){const n=E.r||[[0,0,0,0],[0,0,0,0],[0,0,0,0]];if(E.r||S.r)tolerie(int).roues({roue:n[0],susp:n[1],pneu:n[2]});S.r=r;return false}
 const u=JSON.stringify([E.s,E.g,E.d]);if(u!==S.u){S.u=u;const U=d.usure;if(U?.poser)U.poser({s:E.s,g:E.g,d:E.d});else if(U?.embouer)U.embouer(E.s-(U.etat().s||0));return false}
 for(let i=0;i<3;i++)if(E.o[i]!==S.o[i]){const P=d.pentures;S.o[i]=E.o[i];if(P){if(i<2)P.portes(E.o[i],i);else P.capot(E.o[2])}return false}
 S.ok=true;return true}
