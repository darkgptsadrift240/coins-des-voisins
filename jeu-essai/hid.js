/* Lire une manette directement, sans passer par ce que le navigateur en pense (WebHID : Chrome, Edge, Opera).
   PS4, PS5 et PS3 : on connaît leurs messages par cœur. Les autres : on lit la description que la manette donne d’elle-même. Rien à installer. */
const B=v=>({value:v,pressed:v>.5}),hex=n=>n.toString(16).padStart(4,'0'),axe=v=>{const x=(v-127.5)/127.5;return Math.abs(x)<.05?0:Math.max(-1,Math.min(1,x))};
const SONY=0x054c,DS5=[0x0ce6,0x0df2],DS4=[0x05c4,0x09cc,0x0ba0],DS3=0x0268;
const croix=h=>[[7,0,1],[3,4,5],[5,6,7],[1,2,3]].map(L=>L.includes(h)?1:0);
/* v : les octets ; o : où sont les bâtons ; b : les boutons ; g : les gâchettes */
function sony(v,o,b,g){const x=i=>i<v.byteLength?v.getUint8(i):0,a=x(b),c=x(b+1),h=croix(a&15);return{axes:[axe(x(o)),axe(x(o+1)),axe(x(o+2)),axe(x(o+3))],buttons:[a&32,a&64,a&16,a&128,c&1,c&2,0,0,c&16,c&32,c&64,c&128].map(q=>B(q?1:0)).map((q,i)=>i===6?B(x(g)/255):i===7?B(x(g+1)/255):q).concat(h.map(B),[B(x(b+2)&1)])}}
function ps3(v){const x=i=>i<v.byteLength?v.getUint8(i):0,a=x(1),b=x(2);return{axes:[axe(x(5)),axe(x(6)),axe(x(7)),axe(x(8))],buttons:[b&64,b&32,b&128,b&16,b&4,b&8,b&1,b&2,a&1,a&8,a&2,a&4,a&16,a&64,a&128,a&32,x(3)&1].map((q,i)=>B(i===6?Math.max(x(17)/255,q?1:0):i===7?Math.max(x(18)/255,q?1:0):q?1:0))}}
/* une manette ordinaire : on suit sa propre description, morceau par morceau */
function plan(d){const P=new Map();for(const c of d.collections||[])for(const r of c.inputReports||[]){let bit=0;const L=P.get(r.reportId)||[];for(const it of r.items||[]){for(let i=0;i<it.reportCount;i++){const u=it.isRange?it.usageMinimum+i:it.usages?.[Math.min(i,(it.usages.length||1)-1)]??0;if(!it.isConstant)L.push({u,bit,n:it.reportSize,a:it.logicalMinimum,b:it.logicalMaximum});bit+=it.reportSize}}P.set(r.reportId,L)}return P}
function bits(v,p,n){let r=0;for(let i=0;i<n;i++){const o=(p+i)>>3;if(o<v.byteLength&&v.getUint8(o)>>((p+i)&7)&1)r+=2**i}return r}
function ordinaire(L,v,av){const P=av||{axes:[],buttons:[]};for(const q of L){const pg=q.u>>>16,us=q.u&0xffff;let x=bits(v,q.bit,q.n);if(q.a<0&&x>=2**(q.n-1))x-=2**q.n;
  if(pg===9&&us>0&&us<33)P.buttons[us-1]=B(x?1:0);else if(pg===1&&us>=0x30&&us<=0x36){const b=q.b>q.a?q.b:2**q.n-1,w=(x-q.a)/(b-q.a)*2-1;P.axes[us-0x30]=Math.abs(w)<.05?0:w}else if(pg===1&&us===0x39){const h=x-q.a;P.axes[9]=h>=0&&h<8&&x<=q.b?h/7*2-1:3.2857}}
 for(let i=0;i<P.axes.length;i++)P.axes[i]??=0;for(let i=0;i<P.buttons.length;i++)P.buttons[i]??=B(0);return P}
export function manetteDirecte(vu){let D=null,pad=null;const H=navigator.hid;
 async function ouvrir(d){if(!d)return false;try{if(!d.opened)await d.open()}catch(e){return'occupee'}
  D=d;const s=d.vendorId===SONY,g=s&&(DS4.includes(d.productId)?4:DS5.includes(d.productId)?5:d.productId===DS3?3:0),nom=(d.productName||'Manette')+' ('+(g?'STANDARD GAMEPAD ':'')+'Vendor: '+hex(d.vendorId)+' Product: '+hex(d.productId)+')',P=g?null:plan(d);let etat=null;
  if(g===3)for(const c of[[0x42,0x0c,0,0],[0x42,0x03,0,0]])try{await d.sendFeatureReport(0xf4,new Uint8Array(c));break}catch(e){}
  if(g===5||g===4)try{/* en Bluetooth, demander ça réveille les messages complets */await d.receiveFeatureReport(g===5?0x05:0x02)}catch(e){}
  d.oninputreport=e=>{const v=e.data,i=e.reportId;let r=null;if(g===4)r=i===1?sony(v,0,4,7):i===0x11?sony(v,2,6,9):null;else if(g===5)r=i===0x31?sony(v,1,8,5):i===1?v.byteLength<=10?sony(v,0,4,7):sony(v,0,7,4):null;else if(g===3)r=i===1?ps3(v):null;else{const L=P.get(i);if(L?.length)r=etat=ordinaire(L,v,etat)}
   if(r){const premier=!pad;pad={id:nom,index:9,connected:true,direct:true,mapping:g?'standard':'',axes:r.axes,buttons:r.buttons,timestamp:performance.now()};if(premier)vu?.(pad)}};
  return true}
 const jeu=d=>(d.collections||[]).some(c=>c.usagePage===1&&(c.usage===5||c.usage===4))||d.vendorId===SONY;
 if(H){H.getDevices().then(async L=>{for(const d of L)if(jeu(d)&&await ouvrir(d)===true)break}).catch(()=>{});H.addEventListener?.('connect',e=>{if(!D&&jeu(e.device))ouvrir(e.device)});H.addEventListener?.('disconnect',e=>{if(e.device===D){D=null;pad=null}})}
 return{possible:!!H,lire:()=>pad,
  /* ouvre la p’tite fenêtre du navigateur qui montre les manettes branchées */
  async chercher(){if(!H)return'navigateur';let L;try{L=await H.requestDevice({filters:[{usagePage:1,usage:5},{usagePage:1,usage:4},{vendorId:SONY}]})}catch(e){return'refus'}if(!L?.length)return'rien';/* une manette a parfois plusieurs morceaux : on prend celui qui parle */const d=L.find(jeu)||L[0],r=await ouvrir(d);if(r!==true)return r;for(let i=0;i<30&&!pad;i++)await new Promise(q=>setTimeout(q,100));return pad?'bon':'muette'}}}
