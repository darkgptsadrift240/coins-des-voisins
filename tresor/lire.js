/* La chasse au trésor : l’indice est dans le code QR lui-même. Aucune base de données, aucun compte, rien d’envoyé. */
(function(){
"use strict";
/* un caractère = un octet, pour que le code QR reste facile à lire */
const RARE="’‘“”…–—œŒ€•«»",ICO=["🗺️","🌲","🍁","⛄","🐻","🦊","🦉","🐸","🎃","🥚","🎁","⭐","🔦","🛶","🏴‍☠️","🐾"];
const base=()=>location.href.split("#")[0].split("?")[0].replace(/index\.html$/,"");
const octets=t=>{const o=[];for(const c of String(t).normalize("NFC")){const r=RARE.indexOf(c),n=c.codePointAt(0);if(n===10)o.push(10);else if(n>=32&&n<127||n>=160&&n<256)o.push(n);else if(r>=0)o.push(128+r)}return o};
const texte=o=>o.map(n=>n>=128&&n<128+RARE.length?RARE[n-128]:String.fromCharCode(n)).join("");
const somme=o=>o.reduce((a,b)=>(a*31+b+7)%251,17);
function ecrire(d){const n=octets(d.nom).slice(0,30),o=[1,d.id>>16&255,d.id>>8&255,d.id&255,d.k,d.n,d.i,n.length,...n,...octets(d.t).slice(0,180)];o.push(somme(o));return btoa(String.fromCharCode(...o)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function lire(h){try{h=String(h||"").replace(/^#/,"").replace(/-/g,"+").replace(/_/g,"/").replace(/%3D|=+$/gi,"");if(h.length<12||h.length>400||/[^A-Za-z0-9+/]/.test(h))return null;const o=[...atob(h)].map(c=>c.charCodeAt(0)),s=o.pop();if(o[0]!==1||somme(o)!==s||o.length<9)return null;const L=o[7];if(L>30||o[4]>o[5]||o[5]<1||o[5]>15)return null;return{id:o[1]<<16|o[2]<<8|o[3],k:o[4],n:o[5],i:o[6]%ICO.length,nom:propre(texte(o.slice(8,8+L))),t:propre(texte(o.slice(8+L)))}}catch(e){return null}}
/* juste des mots : pas de lien, pas de courriel, pas de téléphone. Quelqu’un pourrait fabriquer un faux code avec notre adresse. */
const propre=t=>t.replace(/(https?:\/\/|www\.)\S*/gi,"…").replace(/\S+@\S+/g,"…").replace(/\b[\w-]+\.(com|ca|net|org|info|io|me|co|app|xyz|link|site|online|ru|top|gg)\b\S*/gi,"…").replace(/\+?\d(?:[\s().-]*\d){6,}/g,"…");
window.rmTresor={ecrire,lire,ICO,octets,propre};
const $=i=>document.getElementById(i);if(!$("m"))return;
const CLE="rm_tresor_jeu",garde=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));return d&&typeof d==="object"?d:{}}catch(e){return{}}},poser=d=>{try{const c=Object.keys(d).filter(k=>k!=="der").sort((a,b)=>d[b].u-d[a].u);for(const k of c.slice(8))delete d[k];localStorage.setItem(CLE,JSON.stringify(d))}catch(e){}};
function piste(n,vus,k){const s=$("p"),N="http://www.w3.org/2000/svg",E=(t,a,x)=>{const e=document.createElementNS(N,t);for(const q in a)e.setAttribute(q,a[q]);if(x!==undefined)e.textContent=x;s.append(e);return e};s.textContent="";s.removeAttribute("hidden");s.setAttribute("aria-label",vus.length+" station"+(vus.length>1?"s":"")+" sur "+n);const P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([22+u*296,60+Math.sin(u*Math.PI*2.35+.5)*34])}let d="M"+P[0];for(let i=1;i<=60;i++){const u=i/60;d+="L"+(22+u*296).toFixed(1)+","+(60+Math.sin(u*Math.PI*2.35+.5)*34).toFixed(1)}E("path",{d,fill:"none",stroke:"#e9d9a8","stroke-width":3.5,"stroke-dasharray":"2 9","stroke-linecap":"round",opacity:.75});
 const r=n>9?9:12;P.forEach((p,i)=>{const f=i===0||vus.includes(i);E("circle",{cx:p[0],cy:p[1],r:i===k?13:r,fill:f?"#e2662a":"#1b463d",stroke:f?"#ffd58a":"#7fa896","stroke-width":2,...(i===k?{class:"ici"}:{})});E("text",{x:p[0],y:p[1]+4.5,"text-anchor":"middle","font-size":n>9?11:13,"font-weight":800,fill:f?"#fff":"#cfe5d8","font-family":"system-ui"},i===0?"⚑":i===n?"✖":i)})}
function fete(){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const C=["#e2662a","#ffd58a","#5fc08f","#6fb7e8","#f3e7c4"];for(let i=0;i<70;i++){const e=document.createElement("i");e.className="conf";e.style.cssText="left:"+Math.random()*100+"vw;background:"+C[i%5]+";--x:"+(Math.random()*160-80)+"px;--r:"+(Math.random()*1400-700)+"deg;animation-duration:"+(2.4+Math.random()*2.6)+"s;animation-delay:"+Math.random()*.9+"s";document.body.append(e);setTimeout(()=>e.remove(),7000)}}
/* la ponctuation reste collée à son mot au bout d’une ligne */
const colle=t=>t.replace(/ ([»?!:;])/g,"\u00a0$1").replace(/« /g,"«\u00a0");
const duree=ms=>{const m=Math.max(1,Math.round(ms/6e4));return m<60?m+" minute"+(m>1?"s":""):Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")};
function montrer(){const d=garde();let q=lire(location.hash),relu=false;$("a").hidden=$("v").hidden=$("l").hidden=true;$("p").setAttribute("hidden","");$("x").hidden=false;try{speechSynthesis.cancel()}catch(e){}
 if(!q&&location.hash.length>1){$("t").textContent="Oups !";$("ou").textContent="";$("i").textContent="🤔";$("s").textContent="Ce code-là est brisé";$("x").textContent="Recule un peu, nettoie le papier, pis scanne-le encore.";return}
 if(!q&&d.der&&d[d.der]?.h){q=lire(d[d.der].h);relu=true}
 if(!q){$("t").textContent="Chasse au trésor";$("ou").textContent="";$("i").textContent="🗺️";$("s").textContent="Ça commence avec un code";$("x").textContent="Trouve l’affiche de départ dans le quartier, pis pointe la caméra de ton téléphone dessus.";return}
 const now=Date.now(),g=d[q.id]&&Array.isArray(d[q.id].v)?d[q.id]:{v:[],t0:now,u:now},deja=g.v.includes(q.k),avant=q.k===0?0:Array.from({length:q.k-1},(_,i)=>i+1).filter(i=>!g.v.includes(i)),fini=q.k===q.n;
 if(!relu){if(q.k===0&&!g.v.length)g.t0=now;if(q.k>0&&!deja)g.v.push(q.k);g.u=now;const loin=lire(g.h||"");if(!loin||q.k>=loin.k)g.h=location.hash.slice(1);if(fini&&!g.fin)g.fin=now;d[q.id]=g;d.der=String(q.id);poser(d)}
 document.title=q.nom+" · Chasse au trésor";$("t").textContent=q.nom||"Chasse au trésor";$("i").textContent=fini?"🎉":ICO[q.i];piste(q.n,g.v,q.k);$("ou").textContent=q.k===0?q.n+" station"+(q.n>1?"s":"")+" à trouver":fini?"T’as fait le tour !":"Station "+q.k+" sur "+q.n;
 const dire=()=>{$("s").textContent=fini?"T’as trouvé le trésor !":q.k===0?"Ton premier indice":"L’indice pour la "+(q.k+1===q.n?"dernière":"prochaine");$("x").hidden=false;$("x").textContent=colle(q.t)||(fini?"Bravo !":"…");if("speechSynthesis"in window){$("l").hidden=false;$("l").textContent=fini?"🔊 Lis-moi le message":"🔊 Lis-moi l’indice"}};
 if(fini&&!avant.length&&g.fin){$("a").hidden=false;$("a").textContent="⏱️ Trouvé en "+duree(g.fin-g.t0)}
 if(avant.length&&!relu&&!deja){$("a").hidden=false;$("a").textContent=avant.length===1?"T’as sauté la station "+avant[0]+". Retourne la voir si tu veux tout faire !":"T’as sauté "+avant.length+" stations ("+avant.join(", ")+"). Retourne les voir si tu veux tout faire !";$("s").textContent="Holà, t’es vite !";$("x").hidden=true;$("v").hidden=false;$("v").onclick=()=>{$("v").hidden=true;dire();if(fini)fete()};return}
 if(deja&&!relu&&!fini){$("a").hidden=false;$("a").textContent="T’es déjà passé ici. Voici l’indice encore une fois."}
 if(relu&&!fini){$("a").hidden=false;$("a").textContent="Voici où t’étais rendu."}
 dire();if(fini&&!deja&&!relu)fete()}
$("l").onclick=()=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($("x").textContent);u.lang="fr-CA";const V=speechSynthesis.getVoices(),v=V.find(v=>/fr.CA/i.test(v.lang))||V.find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;u.rate=.92;speechSynthesis.speak(u)}catch(e){}};
addEventListener("hashchange",montrer);montrer();
})();
