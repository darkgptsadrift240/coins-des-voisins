/* Où le son rebondit : sur la rue avec des maisons, dans le bois, devant les estrades, dans un garage. Pis d’où on l’écoute : dedans, derrière, ou planté au bord de la piste quand le char passe.
   Les échos sont calculés ici, rien à télécharger. Sur un téléphone, un seul p’tit écho pas cher. */
const LIEUX={/* durée, force, clarté du son qui revient, premiers rebonds [délai, force, côté] */
 dehors:null,
 rue:[.42,.10,2600,[[.031,.5,-.8],[.047,.42,.8],[.083,.22,-.4]]],
 bois:[1.1,.075,1500,[[.062,.20,-.6],[.095,.18,.7],[.140,.16,-.3],[.205,.12,.4]]],
 piste:[1.5,.095,2300,[[.071,.45,.75],[.118,.34,-.7],[.236,.26,.5],[.355,.14,-.3]]],
 garage:[1.05,.22,3400,[[.009,.6,-.7],[.014,.55,.7],[.022,.45,-.3],[.031,.40,.4],[.043,.3,0]]],
 arene:[1.0,.12,2100,[[.055,.5,.8],[.079,.45,-.8],[.128,.3,.3],[.190,.2,-.4]]]};
export function acoustique(ac,entree,vers,{petit=false}={}){
 const envoi=ac.createGain(),wet=ac.createGain();wet.gain.value=0;entree.connect(envoi);let conv=null,dl=null,fb=null,lp=null,lieu='dehors',attend=null;const IR=new Map();
 /* la réponse d’une place : des coups secs au début, pis une queue de bruit qui s’éteint en perdant ses aigus */
 const reponse=n=>{if(IR.has(n))return IR.get(n);const[d,,clair,L]=LIEUX[n],sr=ac.sampleRate,N=Math.floor(d*sr),b=ac.createBuffer(2,N,sr);let g=n.length*7919+13;const r=()=>(g=(g*16807)%2147483647)/2147483647*2-1;for(let c=0;c<2;c++){const o=b.getChannelData(c);let y=0,y2=0;for(let i=0;i<N;i++){const t=i/sr,u=t/d,a=1-Math.exp(-2*Math.PI*clair*(1-.72*u)/sr);y+=(r()-y)*a;y2+=(y-y2)*a;o[i]=y2*Math.exp(-6.2*u)*Math.min(1,t/.035)*.9}for(const[t,v,p]of L){const i0=Math.floor(t*sr),w=v*(1+(c?1:-1)*p*.8)*.9;for(let i=0;i<26&&i0+i<N;i++)o[i0+i]+=w*Math.exp(-i/6)*(i?1:.8)}}let e=0;for(const v of b.getChannelData(0))e+=v*v;const k=1/Math.sqrt(e+1e-9);for(let c=0;c<2;c++){const o=b.getChannelData(c);for(let i=0;i<N;i++)o[i]*=k}IR.set(n,b);return b};
 if(petit){dl=ac.createDelay(.5);fb=ac.createGain();lp=ac.createBiquadFilter();lp.type='lowpass';fb.gain.value=.34;envoi.connect(dl);dl.connect(lp).connect(wet);lp.connect(fb).connect(dl)}else{conv=ac.createConvolver();conv.normalize=false;envoi.connect(conv).connect(wet)}wet.connect(vers);
 return{lieu(n='dehors',f=1){if(!LIEUX[n])n='dehors';const L=LIEUX[n],t=ac.currentTime;if(n===lieu){if(!attend)wet.gain.setTargetAtTime(L?L[1]*f:0,t,.15);return}lieu=n;wet.gain.setTargetAtTime(0,t,.05);clearTimeout(attend);const poser=()=>{attend=null;if(!L)return;if(petit){dl.delayTime.value=L[3].at(-2)[0];lp.frequency.value=L[2]}else conv.buffer=reponse(n);wet.gain.setTargetAtTime(L[1]*f,ac.currentTime,.2)};if(!L)return;attend=setTimeout(poser,260)},get ou(){return lieu}}}
/* l’oreille : où est la caméra par rapport au char, à quelle vitesse la distance change (l’effet Doppler) */
export function oreille(){let d0=null,vr=0,x0=0,z0=0;return{maj(dt,cam,x,z){const dx=x-cam.x,dz=z-cam.z,d=Math.hypot(dx,dz,(cam.y||0)-.6),saut=Math.hypot(cam.x-x0,cam.z-z0)>9;x0=cam.x;z0=cam.z;if(d0===null||saut||dt<=0)vr=0;else vr+=((Math.max(-70,Math.min(70,(d-d0)/dt)))-vr)*Math.min(1,dt*9);d0=d;return{d,vr,dx,dz}},raz(){d0=null;vr=0}}}
