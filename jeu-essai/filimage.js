/* Le fil direct de l’image, d’un appareil à l’autre : l’appel pis la réunion vidéo s’en servent pareil. Un des deux offre, l’autre répond, pis chacun dit par où on peut le rejoindre au fur et à mesure.
   Sur un vrai réseau, des bouts se perdent ou arrivent dans le désordre : chaque offre a son numéro, la réponse porte le même, pis tant que ça répond pas on renvoie LA MÊME, une fois par le lien de la gang, une fois par le salon. */
const GLACE=[{urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun.l.google.com:19302'}],att=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>performance.now(),MAX_=12;
/* par où on peut rejoindre un appareil : juste la SORTE de chemin, jamais l’adresse elle-même */
const sorte=c=>{const s=String(c||''),t=/ typ (\w+)/.exec(s)?.[1];if(!t)return'';const a=s.split(' ')[4]||'';return(t==='host'?/\.local$/.test(a)?'cachée':/:/.test(a)?'maison6':'maison':t==='srflx'?/:/.test(a)?'internet6':'internet':t)+(/ tcp /i.test(s)?'-tcp':'')};
const compte=L=>{const n={};for(const c of L||[]){const s=sorte(c);if(s)n[s]=(n[s]||0)+1}return Object.entries(n).map(([a,b])=>a+' '+b).join(', ')||'rien'};
const lignes=sdp=>String(sdp||'').split(/\r?\n/).filter(l=>l.startsWith('a=candidate')).map(l=>l.slice(2));
export function filImage(k){/* k : moi(), dit(id,o,par), vit(q) → encore bon ?, piste() → la piste de MA caméra ou null, arrive(q,flux), neuf(q), ouvert(q), change(q), glace?(), gangV? : {ouvert(id), poser(id,piste,arrive), env(id), pc(id)} → le lien de la gang, quand il est déjà ouvert entre nous deux */
 const noter=(q,e)=>{q.err=String(e?.message||e).slice(0,110);console.warn('fil de l’image',e)};
 const G_=k.gangV;
 /* au départ : si on est branchés direct dans la même gang, l’image passe dans ce lien-là (il marche déjà). Sinon, un fil juste pour elle */
 function partir(q){q.t1=now();if(G_?.ouvert(q.id)){q.voie='gang';if(G_.poser(q.id,k.piste(),f=>{if(k.vit(q)&&q.voie==='gang')k.arrive(q,f)}))return}q.voie='';if(k.moi()<q.id)offrir(q)}
 const quitter=q=>{if(q.voie!=='gang')return;q.voie='';q.env=null;G_.poser(q.id,null,null)};
 /* ma caméra s’ouvre, se ferme ou se tourne */
 const piste=async q=>{const t=k.piste();if(q.voie==='gang')G_.poser(q.id,t);else await q.env?.replaceTrack(t).catch(()=>{})};
 const expedier=async(q,o,par)=>{try{const m=await(await q.clef).fermer(o);if(k.vit(q))k.dit(q.id,{o:'s',...m},par)}catch(e){noter(q,e)}};
 /* on attend un p’tit peu les adresses, le temps d’en avoir une bonne ; le reste suit tout seul */
 const cueillir=(pc,ms)=>pc.iceGatheringState==='complete'?0:Promise.race([new Promise(r=>{pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')r()});pc.addEventListener('icecandidate',e=>{if(/ typ srflx/.test(e.candidate?.candidate||''))setTimeout(r,140)})}),att(ms)]);
 const ajouter=(pc,l)=>{for(const c of l)if(!pc.la_.includes(c.candidate)){pc.la_.push(c.candidate);pc.addIceCandidate(c).catch(()=>{})}};
 /* une fois que l’autre bord est posé : les adresses qui étaient arrivées trop vite */
 const vider=(q,pc,sdp)=>{for(const c of lignes(sdp))if(!pc.la_.includes(c))pc.la_.push(c);const G=q.gl||[];q.gl=[];for(const g of G)if(g.n===undefined||g.n===pc.no_)ajouter(pc,g.l);else if(g.n>pc.no_)q.gl.push(g)};
 /* la même offre (ou la même réponse) qui revient : des fois, elle amène des adresses neuves */
 const prendre=(pc,sdp)=>ajouter(pc,lignes(sdp).map(candidate=>({candidate,sdpMLineIndex:0})));
 const lancer=(q,pc,y)=>{pc.fois_=(pc.fois_||0)+1;pc.parti_=now();const s=pc.localDescription?.sdp;if(s)expedier(q,{y,n:pc.no_,s},pc.fois_%2?'':'salon')};
 function tuyau(q,chef,no){const v=q.pc;q.pc=null;v?.close();const pc=q.pc=new RTCPeerConnection({iceServers:k.glace?.()||GLACE,bundlePolicy:'max-bundle'});Object.assign(pc,{no_:no,ad_:[],loc_:[],la_:[],t0_:now(),fois_:0,parti_:0,rep_:0,dec_:0,ch_:0});q.env=null;k.neuf(q);
  if(chef){q.env=pc.addTransceiver('video',{direction:'sendrecv'}).sender;q.env.replaceTrack(k.piste()).catch(()=>{})}
  pc.ontrack=e=>{if(q.pc===pc&&k.vit(q))k.arrive(q,e.streams[0]||new MediaStream([e.track]))};
  pc.onicecandidate=e=>{if(!e.candidate||q.pc!==pc)return;pc.loc_.push(e.candidate.candidate);if(!pc.parti_)return;pc.ad_.push(e.candidate.toJSON());pc.ch_||=setTimeout(()=>{pc.ch_=0;const l=pc.ad_.splice(0);if(l.length&&q.pc===pc&&k.vit(q))expedier(q,{y:'glaces',n:no,l})},160)};
  pc.onconnectionstatechange=()=>{if(q.pc!==pc||!k.vit(q))return;const s=pc.connectionState;pc.dec_=s==='disconnected'?now():0;if(s==='connected'){q.rate=0;q.joint=true;k.ouvert(q)}else if(s==='failed'){q.rate=(q.rate||0)+1;if(k.moi()<q.id&&q.rate<6)setTimeout(()=>{if(q.pc===pc&&k.vit(q)&&pc.connectionState==='failed')offrir(q)},900*q.rate)}k.change(q)};return pc}
 async function offrir(q){const no=q.no=(q.no||0)+1;q.offert=now();try{await q.clef;if(!k.vit(q)||q.no!==no)return;const pc=tuyau(q,true,no);await pc.setLocalDescription(await pc.createOffer());await cueillir(pc,900);if(q.pc===pc&&k.vit(q))lancer(q,pc,'offre')}catch(e){noter(q,e)}}
 /* une fois par seconde, tant que l’image passe pas par le vrai fil */
 function veiller(q,attend=true){const n=now(),pc=q.pc,s=pc?.connectionState;q.ne||=n;
  if(q.voie==='gang'){const e=G_.env(q.id);if(e&&q.env!==e){q.env=e;k.ouvert(q)}if(q.dt==='direct'||!attend&&G_.ouvert(q.id))q.tg=n;/* rien en sept secondes : on s’ouvre notre fil à nous */else if(n-(q.tg||q.t1)>7000){quitter(q);q.ne=n;if(k.moi()<q.id)offrir(q)}return}
  if(s==='connected')return;
  if(k.moi()<q.id){if((q.no||0)>=MAX_)return;if(!pc){if(n-(q.offert||-1e9)>3000)offrir(q);return}if(!pc.parti_){if(n-pc.t0_>7000)offrir(q);return}
   if(pc.signalingState==='have-local-offer'){if(n-pc.parti_>3200){if(pc.fois_<5)lancer(q,pc,'offre');else offrir(q)}}else if(pc.dec_?n-pc.dec_>5000:s!=='failed'&&n-(pc.rep_||pc.parti_)>13000)offrir(q)}
  else if((!pc||s==='failed'||s==='closed')&&n-Math.max(q.ne,q.red||0)>5000){q.red=n;q.redn=(q.redn||0)+1;k.dit(q.id,{o:'r'},q.redn%2?'':'salon')}}
 async function recu(q,m){
  if(m.o==='r'){quitter(q);const pc=q.pc;if(k.moi()<q.id&&pc?.connectionState!=='connected'&&now()-(pc?.parti_||q.offert||0)>2500){if(pc?.parti_&&pc.signalingState==='have-local-offer'&&pc.fois_<5)lancer(q,pc,'offre');else if((q.no||0)<MAX_)offrir(q)}return}
  let d;try{d=await(await q.clef).ouvrir(m)}catch(e){return}if(!k.vit(q)||!d||typeof d!=='object')return;
  if(d.y==='glaces'||d.y==='glace'){const l=(d.y==='glace'?[d.c]:Array.isArray(d.l)?d.l.slice(0,40):[]).filter(c=>c&&typeof c.candidate==='string'&&c.candidate.length<500),pc=q.pc;if(pc?.remoteDescription&&(d.n===undefined||d.n===pc.no_))ajouter(pc,l);else{(q.gl||=[]).push({n:d.n,l});if(q.gl.length>20)q.gl.shift()}return}
  if(typeof d.s!=='string'||d.s.length>40000)return;const num=Number.isInteger(d.n)?d.n:undefined;
  try{if(d.y==='offre'){q.ofr=(q.ofr||0)+1;quitter(q);const v=q.pc;if(num!==undefined&&v&&v.no_!==undefined){/* la même offre : ma réponse s’est perdue en chemin */if(v.no_===num){if(v.parti_){prendre(v,d.s);if(v.connectionState!=='connected')lancer(q,v,'reponse')}return}if(v.no_>num)return}
    const pc=tuyau(q,false,num);await pc.setRemoteDescription({type:'offer',sdp:d.s});vider(q,pc,d.s);const tr=pc.getTransceivers()[0];if(tr){tr.direction='sendrecv';q.env=tr.sender;await q.env.replaceTrack(k.piste())}await pc.setLocalDescription(await pc.createAnswer());await cueillir(pc,900);if(q.pc===pc&&k.vit(q))lancer(q,pc,'reponse')}
   else if(d.y==='reponse'){q.rpr=(q.rpr||0)+1;const pc=q.pc;if(!pc||num!==undefined&&num!==pc.no_)return;if(pc.signalingState==='stable'){prendre(pc,d.s);return}if(pc.signalingState!=='have-local-offer'||pc.rep_)return;pc.rep_=now();await pc.setRemoteDescription({type:'answer',sdp:d.s});vider(q,pc,d.s)}}catch(e){noter(q,e)}}
 const fermer=q=>{quitter(q);const pc=q.pc;q.pc=null;if(pc){clearTimeout(pc.ch_);pc.close()}};
 /* où c’est rendu, en mots : pour comprendre pourquoi un fil s’ouvre pas chez du vrai monde. Aucune adresse là-dedans, juste les sortes */
 async function diag(q){const pc=q.pc,r=[(k.moi()<q.id?'J’offre':'Je réponds')+' · essai '+(pc?.no_??q.no??0)+', envoyé '+(pc?.fois_||0)+' fois · reçu : '+(q.ofr||0)+' offre, '+(q.rpr||0)+' réponse'];const stats=async pc=>{try{const P={},V=[];(await pc.getStats()).forEach(s=>{if(s.type==='candidate-pair')P[s.state]=(P[s.state]||0)+1;if(s.kind==='video'&&s.type==='inbound-rtp')V.push('reçoit '+(s.framesDecoded||0)+' images'+(s.frameWidth?' de '+s.frameWidth:'')+', '+(s.packetsReceived||0)+' paquets'+(s.packetsLost>0?', '+s.packetsLost+' perdus':''));if(s.kind==='video'&&s.type==='outbound-rtp')V.push('envoie '+(s.framesEncoded||0)+' images'+(s.encoderImplementation?' ('+s.encoderImplementation+')':'')+', '+(s.packetsSent||0)+' paquets')});return['chemins : '+(Object.entries(P).map(([a,b])=>a+' '+b).join(', ')||'aucun'),...V]}catch(e){return[]}};
  if(q.voie==='gang'){const g=G_.pc(q.id);return['Par le lien de la gang'+(G_.ouvert(q.id)?' (ouvert)':' (fermé)'),...(g?['fil '+g.connectionState+' / '+g.signalingState,...await stats(g)]:[]),...(q.err?['erreur : '+q.err]:[])]}
  if(!pc)return[...r,'pas de fil encore',...(q.err?['erreur : '+q.err]:[])];
  r.push('fil '+pc.connectionState+' / '+pc.iceConnectionState+' / '+pc.signalingState+', '+Math.round((now()-pc.t0_)/1000)+' s','ici : '+compte(pc.loc_),'là-bas : '+compte(pc.la_));
  r.push(...await stats(pc));if(q.err)r.push('erreur : '+q.err);return r}
 return{partir,piste,offrir,veiller,recu,fermer,diag}}
