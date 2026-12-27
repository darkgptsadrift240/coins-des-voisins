/* Les liens directs entre joueurs (WebRTC) : d’un appareil à l’autre, sans passer par un serveur une fois branchés. Juste entre gens du même salon, qui ont dit oui.
   Le fil du Coin des Voisins sert à se présenter ; si un lien direct veut pas s’ouvrir (certains réseaux), les messages passent par le fil, moins souvent. */
export function liens(k){/* k : moi() mon id, signal(id, obj) par le fil, recu(id, obj, vite), change(id), dire */
 const P=new Map(),avance=new Map();let flux=null,muet=false,coupe=false;const RTC=window.RTCPeerConnection;
 const ouvrirPC=p=>{if(!RTC||coupe)return;let pc;try{pc=new RTC({iceServers:[{urls:'stun:stun.l.google.com:19302'}],bundlePolicy:'max-bundle'})}catch(e){return}p.pc=pc;p.poli=k.moi()>p.id;p.fait=false;p.ignore=false;p.glaces=[];p.etat='branche';
  /* deux tuyaux : « sur » pour ce qui doit arriver, « vite » pour les positions (une de perdue, dix de retrouvées) */p.sur=pc.createDataChannel('sur',{negotiated:true,id:0});p.vite=pc.createDataChannel('vite',{negotiated:true,id:1,ordered:false,maxRetransmits:0});
  for(const[c,v]of[[p.sur,false],[p.vite,true]]){c.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>6000)return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(m&&typeof m==='object')lire(p,m,v)};c.onopen=()=>{if(p.sur.readyState==='open'&&p.vite.readyState==='open'){p.etat='direct';p.t0=0;horloge(p);k.change?.(p.id)}}}
  pc.onicecandidate=e=>{if(e.candidate)k.signal(p.id,{t:'s-gl',c:e.candidate.toJSON()})};
  pc.onnegotiationneeded=async()=>{try{p.fait=true;await pc.setLocalDescription();k.signal(p.id,{t:'s-sd',s:pc.localDescription.toJSON()})}catch(e){console.warn('lien',e)}finally{p.fait=false}};
  pc.ontrack=e=>{p.son||(p.son=new Audio());p.son.autoplay=true;p.son.srcObject=e.streams[0]||new MediaStream([e.track]);p.son.volume=p.vol??1;p.son.play().catch(()=>k.dire?.('Touche l’écran pour entendre les autres',3500));p.voix=true;e.track.onended=e.track.onmute=()=>{p.voix=false;k.change?.(p.id)};e.track.onunmute=()=>{p.voix=true;k.change?.(p.id)};k.change?.(p.id)};
  pc.onconnectionstatechange=()=>{if(p.pc!==pc)return;const s=pc.connectionState;if(s==='failed'||s==='closed'){p.etat='fil';if(s==='failed'&&!p.repris){p.repris=true;try{pc.restartIce()}catch(e){}}}else if(s==='disconnected')p.etat='fil';else if(s==='connected'&&p.vite.readyState==='open')p.etat='direct';k.change?.(p.id)};
  if(flux)for(const t of flux.getTracks())p.env=pc.addTrack(t,flux)};
 const lire=(p,m,v)=>{p.vu=performance.now();if(m.q==='pi'){envoyer(p.id,{q:'po',t:m.t,h:Date.now()},true);return}if(m.q==='po'){const n=performance.now(),rt=n-m.t;if(Number.isFinite(m.h)&&rt>=0&&rt<4000&&(!p.rt||rt<p.rt*1.15)){p.rt=rt;p.ecart=m.h+rt/2-Date.now()}p.ping=Math.round(rt);return}k.recu(p.id,m,v)};
 const horloge=p=>envoyer(p.id,{q:'pi',t:performance.now()},true);
 function envoyer(id,o,vite=false){const p=P.get(id);if(!p)return;const c=vite?p.vite:p.sur;if(c?.readyState==='open'){if(vite&&c.bufferedAmount>8000)return;try{c.send(JSON.stringify(o))}catch(e){}return}
  /* par le fil : les positions trois fois par seconde au plus */if(vite){const n=performance.now();if(n-(p.tf||0)<(o.q==='e'?330:0))return;if(o.q==='e')p.tf=n}k.signal(id,{t:'s-ms',m:o})}
 const tour=setInterval(()=>{for(const p of P.values())horloge(p)},4000);
 return{ouvrir(id){if(P.has(id))return;const p={id,etat:'fil',vu:performance.now()};P.set(id,p);ouvrirPC(p);horloge(p);/* ce qu’il avait dit avant que je le connaisse */const q=avance.get(id);avance.delete(id);if(q&&performance.now()-q.t<15000)(async()=>{for(const m of q.L)await this.signal(id,m)})()},
  async signal(id,m){const p=P.get(id);if(!p){if(m.t==='s-ms')return;const q=avance.get(id)||{L:[]};q.t=performance.now();if(q.L.length<40)q.L.push(m);avance.set(id,q);if(avance.size>8)avance.delete(avance.keys().next().value);return}if(m.t==='s-ms'){if(m.m&&typeof m.m==='object')lire(p,m.m,true);return}const pc=p.pc;if(!pc)return;try{
    if(m.t==='s-sd'&&m.s){const choc=m.s.type==='offer'&&(p.fait||pc.signalingState!=='stable');p.ignore=!p.poli&&choc;if(p.ignore)return;await pc.setRemoteDescription(m.s);for(const c of p.glaces.splice(0))await pc.addIceCandidate(c).catch(()=>{});if(m.s.type==='offer'){await pc.setLocalDescription();k.signal(p.id,{t:'s-sd',s:pc.localDescription.toJSON()})}}
    else if(m.t==='s-gl'&&m.c){if(pc.remoteDescription)await pc.addIceCandidate(m.c).catch(e=>{if(!p.ignore)console.warn('glace',e)});else p.glaces.push(m.c)}}catch(e){console.warn('lien',e)}},
  envoyer,tous(o,vite){for(const id of P.keys())envoyer(id,o,vite)},
  fermer(id){const p=P.get(id);if(!p)return;P.delete(id);try{p.pc?.close()}catch(e){}if(p.son){p.son.srcObject=null}},
  toutFermer(){for(const id of[...P.keys()])this.fermer(id);this.taire()},
  /* la voix : elle part juste si tu l’ouvres */async parler(){if(flux)return true;try{flux=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){k.dire?.('Le micro n’est pas permis sur cet appareil',4500);return false}for(const p of P.values())if(p.pc)for(const t of flux.getTracks())p.env=p.pc.addTrack(t,flux);return true},
  taire(){if(!flux)return;for(const p of P.values())if(p.env){try{p.pc.removeTrack(p.env)}catch(e){}p.env=null}flux.getTracks().forEach(t=>t.stop());flux=null},get parle(){return!!flux},
  volume(id,v){const p=P.get(id);if(p){p.vol=v;if(p.son)p.son.volume=v}},
  etat:id=>{const p=P.get(id);return p?{etat:p.etat,ping:p.ping??null,voix:!!p.voix,vu:p.vu,ecart:p.ecart??0}:null},ids:()=>[...P.keys()],
  brut:()=>[...P.values()].map(p=>[p.id,p.etat,p.pc?.connectionState,p.pc?.signalingState,p.sur?.readyState,p.vite?.readyState,p.ping]),
  /* pour les essais : comme si le réseau bloquait les liens directs */bloquer(v){coupe=v;if(v)for(const p of P.values()){try{p.pc?.close()}catch(e){}p.pc=null;p.sur=p.vite=null;p.etat='fil'}},finir(){clearInterval(tour);this.toutFermer()}}}
