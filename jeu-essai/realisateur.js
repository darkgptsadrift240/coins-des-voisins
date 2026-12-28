/* Le réalisateur télé : il choisit tout seul quel char montrer pis quelle caméra, il suit les batailles, il coupe sur les accrochages, pis il met les noms à l’écran. */
const PLANS=[[7,5.5,9],[7,5,8],[0,3.5,5],[6,4,6],[5,3,4.5],[2,3,4.5],[3,2.5,4],[4,3.5,6],[1,4,6]];
export function realisateur(){let T=0,fin=0,i=0,n=7,dit='',der=-1;
 /* L : [{nom, s (avance), v, stand, choc (secondes depuis un coup), abandon, i}] trié par position */
 return{get plan(){return{i,n}},get dit(){return dit},couper(){fin=0},
  maj(dt,L,L_){T+=dt;if(!L.length)return{i,n};const coup=L.find(a=>a.choc<.35);if(coup&&T-der>4){der=T;i=coup.i;n=7;fin=T+5.5;dit='💥 '+coup.nom+' s’accroche';return{i,n}}if(T<fin)return{i,n};
   /* le plus intéressant : deux chars collés, un arrêt, le meneur */const M=[];L.forEach((a,q)=>{if(a.abandon)return;let p=.35+Math.random()*.8+(q===0?.35:0)+(q<3?.2:0);const e=q?L[q-1].s-a.s:99,s=L[q+1]?a.s-L[q+1].s:99,m=Math.min(e,s);if(m<14)p+=1.5*(1-m/14);if(a.stand)p+=.9;if(a.i===i)p-=.55;M.push([p,a,q,e<s?L[q-1]:L[q+1],m])});M.sort((a,b)=>b[0]-a[0]);if(!M.length)return{i,n};const[,a,q,autre,m]=M[0];i=a.i;let P=PLANS[Math.floor(Math.random()*PLANS.length)];if(P[0]===n&&Math.random()<.7)P=PLANS[Math.floor(Math.random()*PLANS.length)];n=a.stand?7:P[0];fin=T+P[1]+Math.random()*(P[2]-P[1]);
   dit=(q+1)+(q?'ᵉ':'ᵉʳ')+' · '+a.nom+(a.stand?' · aux puits':m<12&&autre?' · bataille avec '+autre.nom:q&&L_?' · à '+((L[0].s-a.s)/Math.max(9,a.v)).toFixed(1).replace('.',',')+' s du meneur':' · mène la course');return{i,n}}}}
