/* Les ornières qui comptent : ce que les roues ont creusé pour vrai, gardé dans une grille de vingt centimètres.
   La roue tombe dedans, les bords la guident, le fond est plus tapé ; plus y passe de monde, plus c’est creux. Rien à voir avec le dessin (ornieres.js) : ici, c’est la physique.
   Aucune librairie, pis ça coûte presque rien : trois p’tites lectures par roue, une fois par image. */
const C=.20,N=16,MAXT=700,H=Math.hypot,bo=(v,a,b)=>v<a?a:v>b?b:v;
export function creux(){const T=new Map();let kd=NaN,td=null;
 const tuile=(a,b,cree)=>{const k=(a+4096)*8192+b+4096;if(k===kd&&(td||!cree))return td;kd=k;td=T.get(k)||null;if(!td&&cree){td={d:new Float32Array(N*N),k};T.set(k,td);if(T.size>MAXT){/* la plus vieille s’en va */const v=T.keys().next().value;if(v!==k)T.delete(v)}}return td};
 const lire=(i,j)=>{const t=tuile(i>>4,j>>4,false);return t?t.d[(j&15)*N+(i&15)]:0};
 /* la profondeur à (x, z), en mètres : + = un creux, − = le bourrelet du bord */
 function prof(x,z){if(!T.size)return 0;const u=x/C,v=z/C,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;return(lire(i,j)*(1-f)+lire(i+1,j)*f)*(1-g)+(lire(i,j+1)*(1-f)+lire(i+1,j+1)*f)*g}
 /* une roue passe : l = sa demi-largeur, cap = le plus creux que ce sol-là peut faire, k = ce qu’elle en fait cette fois-ci (0 à 1) */
 function creuser(x,z,l,cap,k){if(!(cap>.004)||!(k>0))return;const r=Math.max(.24,l+.10),r2=r+.20,i0=Math.floor((x-r2)/C),i1=Math.ceil((x+r2)/C),j0=Math.floor((z-r2)/C),j1=Math.ceil((z+r2)/C);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=H(i*C-x,j*C-z);if(d>=r2)continue;const t=tuile(i>>4,j>>4,true),q=(j&15)*N+(i&15),p=t.d[q];if(d<r){const but=cap*(1-Math.pow(d/r,3));if(but>p)t.d[q]=p+(but-p)*k}else if(p<cap*.15&&p>-cap*.28)/* ce qui sort du trou fait un bourrelet de chaque bord */t.d[q]=Math.max(-cap*.28,p-cap*.10*k*(1-(d-r)/.20))}}
 /* on bouche le trou : des roches, des branches. f : combien on en remplit (0 à 1) */function combler(x,z,r,f){const i0=Math.floor((x-r)/C),i1=Math.ceil((x+r)/C),j0=Math.floor((z-r)/C),j1=Math.ceil((z+r)/C);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=H(i*C-x,j*C-z);if(d>r)continue;const t=tuile(i>>4,j>>4,false);if(!t)continue;const q=(j&15)*N+(i&15);if(t.d[q]>0)t.d[q]*=1-f*(1-.35*(d/r)**2)}}
 return{prof,creuser,combler,vider(){T.clear();kd=NaN;td=null},get n(){return T.size}}}
