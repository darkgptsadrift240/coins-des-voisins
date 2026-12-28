/* Le retour de force du volant, par WebHID (Chrome, Edge, Opera sur un ordi). Logitech G25, G27, G29, G923 (PS), Driving Force GT ; Fanatec à l’essai.
   Le navigateur l’offre pas tout seul : on parle au volant dans sa langue à lui. Si ça répond pas, le volant marche pareil, juste sans la force. */
const LOGI={0xc24f:'G29',0xc266:'G923',0xc267:'G923',0xc29b:'G27',0xc299:'G25',0xc29a:'Driving Force GT',0xc298:'Driving Force Pro'},bo=(v,a=-1,b=1)=>v<a?a:v>b?b:v;
export function ffb(){const H=navigator.hid;let D=null,sorte='',nom='',occupe=false,der=0,dF=99,ledsAv=-1,err='',T=0;
 const envoi=async(...b)=>{if(!D?.opened||occupe)return false;occupe=true;try{await D.sendReport(0,new Uint8Array(b.concat(Array(7).fill(0)).slice(0,7)));err='';return true}catch(e){err=String(e.message||e);return false}finally{occupe=false}};
 const suite=async(...L)=>{for(const l of L){for(let i=0;i<20&&occupe;i++)await new Promise(r=>setTimeout(r,4));await envoi(...l);await new Promise(r=>setTimeout(r,12))}};
 async function ouvrir(d){if(!d)return false;try{if(!d.opened)await d.open()}catch(e){err='occupé par un autre logiciel';return false}D=d;sorte=d.vendorId===0x046d?'logi':'fana';nom=LOGI[d.productId]||d.productName||'Volant';return true}
 const ok=d=>d.vendorId===0x046d&&LOGI[d.productId]||d.vendorId===0x0eb7;
 if(H){H.getDevices().then(async L=>{for(const d of L)if(ok(d)&&await ouvrir(d)){api.plage(api.deg);break}}).catch(()=>{});H.addEventListener?.('disconnect',e=>{if(e.device===D)D=null})}
 const api={possible:!!H,deg:540,get la(){return!!D?.opened},get nom(){return nom},get err(){return err},
  /* ouvre la p’tite fenêtre du navigateur : il faut que ce soit toi qui choisisses ton volant */
  async chercher(deg=540){if(!H)return'navigateur';let L;try{L=await H.requestDevice({filters:[{vendorId:0x046d},{vendorId:0x0eb7}]})}catch(e){return'refus'}const d=L?.find(ok);if(!d)return L?.length?'pas-compatible':'rien';if(!await ouvrir(d))return'occupee';await api.plage(deg);return'bon'},
  /* l’angle total du volant, en degrés, pis on enlève le ressort du fabricant */
  async plage(deg){api.deg=deg;if(!D?.opened)return;const d=Math.round(bo(deg,40,900));if(sorte==='logi')await suite([0xf8,0x81,d&255,d>>8],[0xf5]);else await suite([0xf5],[0xf8,0x09,0x01,0x06,0x01],[0xf8,0x81,d&255,d>>8])},
  /* f de −1 (droite) à +1 (gauche) */
  force(f,dt){T+=dt;if(!D?.opened)return;f=bo(f);if(Math.abs(f-dF)<.006&&T-der<.25||T-der<.012)return;der=T;dF=f;if(sorte==='logi'){const x=Math.round(128-f*127);envoi(0x11,0x08,x===128?0x80:bo(x,1,255),0x80)}else{const x=Math.round((f*.5+.5)*65535);envoi(0x01,0x08,x&255,x>>8,0,0,1)}},
  /* les lumières du G29 : les tours du moteur */
  leds(t){if(sorte!=='logi'||!D?.opened)return;const n=t>.985?((performance.now()/60|0)%2?31:0):[0,1,3,7,15,31][Math.max(0,Math.min(5,Math.floor((t-.62)/.065)))];if(n===ledsAv)return;ledsAv=n;envoi(0xf8,0x12,n)},
  async lacher(){dF=99;await suite([0x13,0],[0xf8,0x12,0])}};return api}
/* la force dans le volant, d’après ce que les pneus d’avant font pour vrai.
   d : {v m/s, dir -1..1, dd (vitesse du volant), beta (glisse, rad), rot (rad/s), sous 0-1, vib 0-1, herbe 0-1, choc 0-1, abs} ; g : les réglages */
export function force(d,g,m){const v=Math.abs(d.v),br=.55-.33*Math.min(1,v/24),al=d.dir*br-d.beta-(v>1?Math.atan(d.rot*1.35/Math.max(3,v)):0),ap=.105,q=al/ap;/* la traîne du pneu : ça durcit, pis ça ramollit d’un coup quand l’avant décroche */let f=-q*Math.exp(.5*(1-q*q))*Math.min(1,v/9)*.82;if(Math.abs(q)>1)f=-Math.sign(q)*Math.max(.22,Math.abs(q)*Math.exp(.5*(1-q*q)))*Math.min(1,v/9)*.82;f*=1-.45*d.sous;/* la chasse, qui ramène au centre */f-=d.dir*.16*Math.min(1,v/16);/* arrêté, le pneu frotte par terre */f-=bo(d.dd*.10,-.35,.35)*(1-Math.min(1,v/3));
 f*=g.force*1.25;/* l’amorti : sans ça, ça balance tout seul */f-=bo(d.dd*.055,-.5,.5)*g.amorti;m.t=(m.t||0)+d.dt;const r=g.route;if(d.vib)f+=Math.sin(m.t*150)*.24*d.vib*r;if(d.herbe)f+=(Math.random()-.5)*.42*d.herbe*r*Math.min(1,v/8);f+=(Math.random()-.5)*.035*r*Math.min(1,v/20);m.c=Math.max(m.c||0,d.choc||0)*Math.exp(-d.dt*9);f+=m.c*Math.sin(m.t*88)*.75*r;
 if(g.mini&&Math.abs(f)>.004)f=Math.sign(f)*(g.mini+Math.abs(f)*(1-g.mini));return bo(f)*(g.inv?-1:1)}
