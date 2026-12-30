/* La radio du Coin des Voisins. Chargée seulement quand on ouvre l’onglet Radio (voir « rmMorceau » dans index.html). */
(function(){
const MIN=88,MAX=108,NB=32,$=id=>document.getElementById("rd-"+id),DEMO=!!window.RADIO_DEMO;
const SERVERS=["https://de1.api.radio-browser.info","https://fi1.api.radio-browser.info"];
const PATH="/json/stations/search?countrycode=CA&state=quebec&hidebroken=true&order=clickcount&reverse=true&limit=400";
const ALIAS=[[/ckoi/i,96.9,"mtl"],[/rouge/i,107.3,"mtl"],[/\bchoi\b|radio x/i,98.1,"qc"],[/fm\s?93/i,93.3,"qc"]];
const CITY={mtl:[45.50,-73.57],qc:[46.81,-71.21]};
const DEMOS=[{n:"CKOI",f:96.9,s:220,r:"mtl",tg:["hip hop","pop"]},{n:"98,5 FM",f:98.5,s:262,r:"mtl",tg:["talk","news"]},{n:"Rouge FM",f:107.3,s:196,r:"mtl",tg:["pop"]},{n:"Énergie",f:94.3,s:330,r:"mtl"},{n:"ICI Musique",f:100.7,s:247,r:"mtl",tg:["classical","jazz"]},{n:"FM93",f:93.3,s:294,r:"qc"},{n:"CHOI Radio X",f:98.1,s:175,r:"qc",tg:["rock"]}];
const GGRP=[["Rap & urbain",[["hip hop","Hip-hop"],["rap","Rap"],["underground","Underground"],["trap","Trap"],["boom bap","Boom bap"],["rap francais","Rap français"],["rap quebecois","Rap québécois"],["rnb","R&B"],["soul","Soul"],["funk","Funk"],["reggaeton","Reggaeton"],["afrobeats","Afrobeats"],["dancehall","Dancehall"],["grime","Grime"],["lofi","Lo-fi"],["chillhop","Chillhop"]]],["Électro & danse",[["psytrance","Psytrance"],["psytech","Psytech"],["goa","Goa"],["full on","Full on"],["darkpsy","Dark psy"],["progressive","Progressive"],["deep house","Deep house"],["tech house","Tech house"],["minimal","Minimal"],["drum and bass","Drum & bass"],["jungle","Jungle"],["breakbeat","Breakbeat"],["dubstep","Dubstep"],["hardstyle","Hardstyle"],["hardcore","Hardcore"],["trance","Trance"],["house","House"],["techno","Techno"],["electro","Électro"],["edm","EDM"],["future bass","Future bass"],["bass","Bass"],["dance","Dance"],["eurodance","Eurodance"],["disco","Disco"],["uk garage","UK garage"],["synthwave","Synthwave"],["vaporwave","Vaporwave"],["downtempo","Downtempo"],["trip hop","Trip-hop"]]],["Rock & pop",[["pop","Pop"],["top 40","Top 40"],["rock","Rock"],["classic rock","Classic rock"],["hard rock","Hard rock"],["soft rock","Soft rock"],["alternative","Alternatif"],["indie","Indie"],["punk","Punk"],["grunge","Grunge"],["metal","Métal"],["folk","Folk"]]],["Chill & ambiance",[["lounge","Lounge"],["chillout","Chill"],["ambient","Ambiance"],["relax","Détente"],["meditation","Méditation"],["piano","Piano"],["instrumental","Instrumental"],["smooth jazz","Jazz doux"],["new age","New age"]]],["Jazz, classique & souvenirs",[["jazz","Jazz"],["blues","Blues"],["classical","Classique"],["opera","Opéra"],["swing","Swing"],["oldies","Oldies"],["50s","Années 50"],["60s","Années 60"],["70s","Années 70"],["80s","Années 80"],["90s","Années 90"],["2000s","Années 2000"],["gospel","Gospel"],["country","Country"],["bluegrass","Bluegrass"]]],["Autour du monde",[["reggae","Reggae"],["latin","Latino"],["salsa","Salsa"],["bachata","Bachata"],["cumbia","Cumbia"],["merengue","Merengue"],["bossa nova","Bossa nova"],["kpop","K-pop"],["jpop","J-pop"],["bollywood","Bollywood"],["arabic","Arabe"],["celtic","Celtique"],["chanson","Chanson française"],["quebec","Québécois"],["world","Musique du monde"]]],["Fêtes & enfants",[["christmas","🎄 Noël"],["kids","Enfants"],["comedy","Humour"],["karaoke","Karaoké"]]]];
const GALT={"hip hop":["hiphop","hip-hop"],"underground":["underground hip hop","underground rap"],"boom bap":["old school hip hop","oldschool"],"rap francais":["french rap","rap fr"],"rap quebecois":["quebec rap","rap qc"],"rnb":["r&b","r'n'b"],"afrobeats":["afrobeat"],"lofi":["lo-fi","lofi hip hop"],"full on":["fullon"],"darkpsy":["dark psytrance"],"drum and bass":["dnb","drum & bass"],"electro":["electronic"],"uk garage":["garage"],"synthwave":["retrowave"],"trip hop":["triphop"],"top 40":["hits"],"alternative":["alternative rock"],"metal":["heavy metal"],"chillout":["chill"],"relax":["relaxation"],"classical":["classic"],"swing":["big band"],"kpop":["k-pop"],"jpop":["j-pop"],"arabic":["arab"],"chanson":["french","variete francaise"],"quebec":["québécois"],"world":["world music"],"christmas":["noel","christmas music","holiday"],"kids":["children","enfants"]};
const GENRES=GGRP.reduce((a,g)=>a.concat(g[1]),[]);
const ARTGRP=[["Rock & métal",[["pink floyd","Pink Floyd"],["led zeppelin","Led Zeppelin"],["ozzy osbourne","Ozzy Osbourne / Black Sabbath"],["metallica","Metallica"],["acdc","AC/DC"],["queen","Queen"],["beatles","The Beatles"],["rolling stones","The Rolling Stones"],["deep purple","Deep Purple"],["iron maiden","Iron Maiden"],["guns n roses","Guns N’ Roses"],["nirvana","Nirvana"],["the doors","The Doors"],["rush","Rush"]]],["Pop & légendes",[["michael jackson","Michael Jackson"],["prince","Prince"],["david bowie","David Bowie"],["madonna","Madonna"],["abba","ABBA"],["elton john","Elton John"]]],["Rap",[["2pac","2Pac"],["notorious big","Notorious B.I.G."],["eminem","Eminem"]]],["Country & reggae",[["johnny cash","Johnny Cash"],["dolly parton","Dolly Parton"],["bob marley","Bob Marley"]]],["Jazz & classique",[["miles davis","Miles Davis"],["john coltrane","John Coltrane"],["mozart","Mozart"]]],["Québec",[["celine dion","Céline Dion"],["felix leclerc","Félix Leclerc"],["cowboys fringants","Les Cowboys Fringants"],["gilles vigneault","Gilles Vigneault"]]]];
const ARTS=ARTGRP.reduce((a,g)=>a.concat(g[1]),[]),ARTLAB=ARTS.reduce((o,x)=>(o[x[0]]=x[1],o),{});
// autres façons d’écrire le nom (les postes ne l’écrivent pas tous pareil)
const ARTQ={"ozzy osbourne":["ozzy","black sabbath"],"acdc":["ac dc","ac/dc"],"guns n roses":["guns and roses"],"notorious big":["biggie","notorious b.i.g"],"2pac":["tupac"],"the doors":["jim morrison"],"michael jackson":["king of pop"],"celine dion":["céline dion"],"felix leclerc":["félix leclerc"]};
// noms qui existent aussi ailleurs : on exige un indice (K) ou on écarte les faux amis (X)
const ARTK={"queen":/freddie|bohemian|queen (rock|band|forever|classic|tribute|radio rock)|queen$|^queen /,"prince":/purple rain|minneapolis|prince (rock|funk|radio|tribute)|prince$|^prince /,"rush":/geddy|peart|lifeson|2112|rush (band|rock|classic|tribute)/};
const ARTX={"queen":/queen (city|street|latifah|mary|bee|elizabeth|of)/,"prince":/prince (edward|george|rupert|albert|william|harry|charles|of|island)/,"madonna":/(radio|santuario|madre|chiesa) madonna|madonna (di|del|della)|cattolic|catholic|rosario/,"nirvana":/yoga|meditat|\bspa\b|zen|bollywood|hindi|bhajan|kirtan|buddh|devotional/};
const artNorm=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const artOK=(tag,s)=>{const t=artNorm((s.name||"")+" , "+(s.tags||"")),T=" "+t+" ";
 if(!(ARTQ[tag]||[]).concat(tag).some(q=>T.includes(" "+artNorm(q)+" ")))return false;
 if(ARTX[tag]&&ARTX[tag].test(t))return false;
 if(ARTK[tag]&&!ARTK[tag].test(t))return false;return true};
let gTab="gen";const inG=()=>tab==="gen"||tab==="art";
// style de musique : on n'affiche que ce que le poste annonce (ou le style que tu as choisi), rien n'est inventé
const NOSTY=/^(radio|fm|am|music|musique|online|stream|streaming|web|webradio|live|canada|quebec|québec|montreal|montréal|qc|francais|français|french|english|anglais)$/;
const TRAD={news:"Nouvelles",talk:"Parlé","talk radio":"Parlé",classical:"Classique",variety:"Variété","adult contemporary":"Pop adulte",electronic:"Électronique",dance:"Danse"};
const styLab=t=>{const g=GENRES.find(x=>x[0]===t);return g?g[1]:(ARTLAB[t]||TRAD[t]||t.charAt(0).toUpperCase()+t.slice(1))};
const tagsOf=s=>String(s.tags||"").split(",").map(x=>x.trim().toLowerCase()).filter((x,i,a)=>x&&x.length<=24&&!NOSTY.test(x)&&!/^\d{4,}$/.test(x)&&a.indexOf(x)===i).slice(0,4);
function styleOf(s){if(!s||s.local)return"";const seen=new Set(),o=[];[s.g].concat(s.tg||[]).forEach(t=>{if(!t)return;const l=styLab(t),k=l.toLowerCase().replace(/[^a-z0-9]/g,"");if(k&&![...seen].some(z=>z.includes(k)||k.includes(z))){seen.add(k);o.push(l)}});return o.slice(0,3).join(" · ")}
const styTxt=s=>!s?"":s.local?"Ta musique · style non indiqué par le fichier":(styleOf(s)||"non indiqué par ce poste");
const SILENT="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let recDest,recMix,rec=null,recChunks=[],recBlob=null,recExt="webm",recUrl="",recT0=0,recTick=null,tl=[];
try{tl=JSON.parse(localStorage.getItem("rm_titles_v1")||"[]")}catch(e){}
let phG,phDest,phAudio,phOk=false,jogSens=1,jogTpr=512,swMod=null;
let filtL,filtH,gateG,gateLfo,gateDepth,revSend,conv,ringSend,ringG,ringOsc,smBus,smLoaded=false,smSel=0,smSet=false,smRec=null,efv={rev:false,robot:false,gate:false,flt:0};
let fxBus,echoSend,dly,spl,anL,anR,vbuf,noiseBuf,bandEdges=[],specEdges=[],fxVol=.8,echoOn=false,vuS=[0,0],vuP=[0,0];
let fxI=1,fxD=1,fxE=0,fxH=false,uiMode="simple",simpSrc="",simpSub="",simpList=[],simpFails=0,simpKey="",simpMsg="",smartOn=true,smartT=null,smartNow=null,smartBass=null,fcnt=0,recFmt="leger",recEnd=0,recMetaV=null,recDj=false,recWork="",pcmNode=null,pcmSilent=null,pcmChunks=[],pcmFrames=0,pcmEnd=null,pcmMod=null,recMaxS=1800,kmReady=false,kmOn=false,kmSel="",kmMsg="",pkUser={},derr=0,lastFr=0,gFold=false,dockOn=false,kdrag=0,mine=[],fileTarget=-1,genreList=[],extras=[],curGenre="",stations=[],freq=96.9,on=false,ctx,master,bus,bass,treb,pan,noiseG,vol=.5,tab="mtl",tgt=0,cross=0,auto=false,autoT,fadeT,busy=false,autoIdx=0,sigNow=1,dragging=false,lastSnap=null,dwellT,lostT,raf=0,inited=false,eqm={b:0,t:0,p:0};
try{const v=JSON.parse(localStorage.getItem("rm_dial_v3")||"null");if(v){freq=v.f||freq}}catch(e){}
const save=()=>{try{localStorage.setItem("rm_dial_v3",JSON.stringify({f:freq,v:vol,b:eqm.b,t:eqm.t,p:eqm.p}))}catch(e){}};
const favs=()=>{try{return JSON.parse(localStorage.getItem("rm_dial_fav_v1")||"[]")}catch(e){return[]}};
const allSt=()=>stations.concat(extras,mine);
const pct=f=>(f-MIN)/(MAX-MIN)*100;
function mkDeck(i){const d={i,aC:new Audio(),aP:new Audio(),st:null,ok:false,eq:false,mode:"",byDial:false,paused:false,eqv:[0,0,0],h:[],fc:0,title:"",tried:false,tt:null,cued:false,ready:false,bad:false,pre:null,seeking:false,bal:0,sp:new Float32Array(NB),pc:new Float32Array(NB),pk:.35,lowAvg:0,nh:[],kick:0,lastKick:0,eS:0,eL:0,dropF:0,lastDrop:0,lf:0,hitOn:false,vol:1,kk:[],bpm:0,bpT:"",spd:100,scr:false,sw:null,swPos:0,prev:false,sbFor:null,wasPlaying:false,scrMode:false,pfl:false,want:false,prepB:false,touch:false,drag:false,bendT:null,sIdle:null,sDec:null,jt0:0,bendV:0};d.aC.crossOrigin="anonymous";d.aC.preload=d.aP.preload="none";return d}
const decks=[mkDeck(0),mkDeck(1)],cD=mkDeck(2),tdecks=()=>decks.concat([cD]);let soloG=null,cSpk=null,cHpG=null,cMuted=true,cHpOn=false,cPend=null,cTimer=0;
const TS_CH=4096,tsFmt=x=>{x=Math.max(0,Math.round(x));const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=x%60;return h?h+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):m+":"+String(s).padStart(2,"0")},tsDrag=[0,0,0];
let tsMod=null,tsTimer=0,tsOpus=false,tsOpusCfg=null;let tipEl=null,tipT=0,safeFrom=null;const pad={on:false,x:0,y:0,keep:false};let padP=null,padLP=null,padHS=null,padG=null;const tsDur=n=>n>=3600?(n/3600)+" h":n>=60?Math.round(n/60)+" min":n+" s";
const NAMES=["A","B"],COL=["#29d6c9","#ff4fa3"],EQN=["Aigus","Médiums","Graves"];
$("decks").innerHTML=[0,1].map(i=>`<div class="deck" id="rd-dk${i}" style="--c:${COL[i]}"><div class="dh"><span class="bd">${NAMES[i]}</span><span class="dn" id="rd-dn${i}"></span><span class="bpm" id="rd-bp${i}"></span><span class="ky" id="rd-ky${i}" hidden></span><span class="dl" id="rd-dl${i}"></span></div><div class="dtt" id="rd-dt${i}"></div><div class="dsy" id="rd-gy${i}"></div><canvas id="rd-wf${i}"></canvas><select class="dsel" id="rd-ds${i}" aria-label="Choisir un poste pour la platine ${NAMES[i]}"></select><div class="drow"><button class="sm" id="rd-dp${i}" aria-label="Pause ou lecture">⏸</button><button class="sm" id="rd-de${i}" aria-label="Vider la platine">⏏</button><button class="sm" id="rd-dc${i}" aria-label="Copier le titre">📋</button><button class="sm fv" id="rd-fv${i}" aria-label="Ajouter aux favoris" hidden>☆</button><button class="sm" id="rd-df${i}" aria-label="Charger un fichier de mon appareil">📁</button><span class="db" id="rd-db${i}"></span><span class="dg" id="rd-dg${i}"></span></div><div class="tsr" id="rd-tr${i}" hidden><div class="tsh">⏪ Reculer de</div><div class="tsb6">${[[10,"10 s","10 secondes"],[30,"30 s","30 secondes"],[60,"1 min","1 minute"],[600,"10 min","10 minutes"],[1200,"20 min","20 minutes"],[3600,"1 h","1 heure"]].map(x=>`<button class="tsb" data-b="${x[0]}" aria-label="Reculer de ${x[2]}">${x[1]}</button>`).join("")}</div><div class="tsh">⏩ Avancer de</div><div class="tsb4">${[[-10,"10 s","10 secondes"],[-60,"1 min","1 minute"],[-600,"10 min","10 minutes"]].map(x=>`<button class="tsb" data-b="${x[0]}" aria-label="Avancer de ${x[2]}">${x[1]}</button>`).join("")}<button class="tsb tsl on" id="rd-tl${i}" aria-label="Revenir au direct">🔴 Direct</button></div><div class="tsk"><input type="range" id="rd-tk${i}" min="0" max="0" value="0" aria-label="Reculer dans le direct"><span class="tsi" id="rd-ti${i}"></span></div></div><div class="loc" id="rd-lc${i}" hidden><canvas class="wz" id="rd-wz${i}" aria-label="Forme d’onde qui défile"></canvas><canvas class="ov" id="rd-ov${i}" aria-label="Aperçu de toute la piste"></canvas><div class="lt"><span id="rd-lt${i}">0:00</span><input type="range" id="rd-sk${i}" min="0" max="1000" value="0" aria-label="Position dans la piste"><span id="rd-ll${i}">-0:00</span></div><label class="lsp"><span>Vitesse</span><input type="range" id="rd-sp${i}" min="84" max="116" step="0.1" value="100"><b id="rd-sv${i}">+0.0%</b></label><div class="cuer"><button class="sm cu" id="rd-cu${i}" aria-label="Repère CUE">CUE</button>${[0,1,2,3].map(k=>`<button class="sm hc" id="rd-h${i}${k}" aria-label="Repère ${k+1}">${k+1}</button>`).join("")}<button class="sm" id="rd-hx${i}" aria-label="Effacer les repères">🗑</button><button class="sm sy" id="rd-sy${i}" aria-label="Synchroniser le tempo">SYNC</button><button class="sm" id="rd-sm${i}" aria-label="Mode scratch">💿</button><button class="sm nj" id="rd-nm${i}" aria-label="Freiner un peu (tiens appuyé)">−</button><button class="sm nj" id="rd-np${i}" aria-label="Accélérer un peu (tiens appuyé)">+</button></div></div><div class="eq"><label><span>Volume</span><input type="range" id="rd-e${i}4" min="0" max="100" step="1" value="100"></label>${EQN.map((n,k)=>`<label><span>${n}</span><input type="range" id="rd-e${i}${k}" min="-12" max="12" step="1" value="0"></label>`).join("")}<label><span>Balance</span><input type="range" id="rd-e${i}3" min="-100" max="100" step="5" value="0"></label></div></div>`).join("");
const dial=$("dial");
for(let f=MIN;f<=MAX;f+=.5){const t=document.createElement("div");t.className="tick"+(f%5===0?" m":"");t.style.left=pct(f)+"%";dial.appendChild(t);
 if(f%5===0&&f>MIN&&f<MAX){const l=document.createElement("div");l.className="lbl";l.style.left=pct(f)+"%";l.textContent=f;dial.appendChild(l)}}
function drawDots(){dial.querySelectorAll(".dot").forEach(d=>d.remove());stations.forEach(s=>{const d=document.createElement("div");d.className="dot";d.style.left=pct(s.f)+"%";dial.appendChild(d)})}
function freqOf(n){const m=String(n).match(/(?<![\d.])(8[7-9]|9\d|10[0-8])[.,](\d)(?!\d)/);
 if(m){const f=parseFloat(m[1]+"."+m[2]);if(f>=MIN&&f<=MAX)return f}
 for(const [re,f] of ALIAS)if(re.test(n))return f;return null}
function regionOf(s,n){const la=+s.geo_lat,lo=+s.geo_long;
 if(la&&lo)for(const k in CITY)if(Math.hypot((lo-CITY[k][1])*77,(la-CITY[k][0])*111)<90)return k;
 for(const [re,,r] of ALIAS)if(re.test(n))return r;
 if(/montr[eé]al|laval|longueuil/i.test(n))return"mtl";if(/qu[eé]bec|l[eé]vis/i.test(n))return"qc";return"autre"}
async function load(){
 try{const c=JSON.parse(localStorage.getItem("rm_dial_cache_v3")||"null");if(c&&Date.now()-c.ts<864e5&&c.l.length)return c.l}catch(e){}
 for(const b of SERVERS){try{
  const ctl=new AbortController();setTimeout(()=>ctl.abort(),5000);
  const r=await fetch(b+PATH,{signal:ctl.signal});if(!r.ok)continue;
  const raw=await r.json(),seen=new Set(),l=[];
  raw.forEach(s=>{const u=s.url_resolved||"",c=(s.codec||"").toUpperCase(),n=(s.name||"").trim(),f=freqOf(n);
   if(!f||!u.startsWith("https://")||s.hls===1||!/^(MP3|AAC\+?)$/.test(c)||seen.has(n.toLowerCase()))return;
   seen.add(n.toLowerCase());l.push({n,f,u,r:regionOf(s,n),tg:tagsOf(s)})});
  if(l.length){try{localStorage.setItem("rm_dial_cache_v3",JSON.stringify({ts:Date.now(),l}))}catch(e){}return l}
 }catch(e){}}
 return[]}
async function genFetch(b,tag,exact,byName){const ctl=new AbortController();setTimeout(()=>ctl.abort(),6000);
 const r=await fetch(b+"/json/stations/search?"+(byName?"name=":"tag=")+encodeURIComponent(tag)+(byName?"":"&tagExact="+(exact?"true":"false"))+"&hidebroken=true&order=clickcount&reverse=true&limit=80",{signal:ctl.signal});return r.ok?r.json():[]}
async function loadGenre(tag,loose){const art=!!ARTLAB[tag],key="rm_genre_v1_"+(art?"a":"")+(loose?"~":"")+tag;
 try{const c=JSON.parse(localStorage.getItem(key)||"null");if(c&&Date.now()-c.ts<864e5&&c.l.length)return c.l}catch(e){}
 if(DEMO){const base=tag.length*37;return[1,2,3,4,5].map(i=>({n:tag.toUpperCase()+" Radio "+i,f:null,s:150+((base+i*53)%220),u:"demo:"+tag+i,r:"gen",g:tag}))}
 const jobs=loose?[[tag,false,true],[tag,false,false]].concat(art?(ARTQ[tag]||[]).map(q=>[q,false,true]):[]):[tag].concat(GALT[tag]||[]).map(t=>[t,true,false]);
 for(const b of SERVERS){try{
  const l=[],seen=new Set();
  for(let k=0;k<jobs.length&&(art?l.length<15:(loose||l.length<24));k++){
   const raw=await genFetch(b,jobs[k][0],jobs[k][1],jobs[k][2]);
   raw.forEach(s=>{const u=s.url_resolved||"",c=(s.codec||"").toUpperCase(),n=(s.name||"").trim();
    if(!n||!u.startsWith("https://")||s.hls===1||!/^(MP3|AAC\+?)$/.test(c)||seen.has(n.toLowerCase())||(art&&!artOK(tag,s)))return;
    seen.add(n.toLowerCase());if(l.length<40)l.push({n,f:null,u,r:"gen",g:tag,tg:tagsOf(s)})})}
  if(l.length){try{localStorage.setItem(key,JSON.stringify({ts:Date.now(),l}))}catch(e){}return l}
 }catch(e){}}
 return[]}
async function pickGenre(tag,loose){curGenre=tag;gFold=true;genreList=[];renderChips();{const g=$("gcur");if(g&&!g.hidden)g.scrollIntoView({block:"start",behavior:"smooth"})}$("status").textContent=ARTLAB[tag]?"Recherche des postes de « "+ARTLAB[tag]+" »…":"Chargement du style…";renderList();
 const l=await loadGenre(tag,loose);if(curGenre!==tag)return;genreList=l;
 l.forEach(s=>{if(!extras.some(e=>e.u===s.u))extras.push(s)});
 $("status").textContent=tab==="art"?(l.length?l.length+(l.length>1?" postes":" poste")+" pour « "+styLab(tag)+" » (postes de fans ou de sélection musicale, qualité variable). Touche A ou B pour en mettre un sur une platine.":"Aucun poste libre trouvé pour « "+styLab(tag)+" » (ou connexion impossible). Les chaînes d’artistes des services payants, comme SiriusXM, ne sont pas disponibles ici. Essaie un autre artiste, ou un style dans l’onglet 🎧 Styles."):(l.length?l.length+" stations « "+((GENRES.find(g=>g[0]===tag)||[0,tag])[1])+" ». Touche A ou B pour les mettre sur une platine.":"Aucune station trouvée pour ce style (ou connexion impossible). Essaie un autre style, ou un autre mot dans la recherche.");
 renderList();fillSelects()}
function renderChips(){const el=$("genres");$("guide").hidden=tab!=="guide";$("list").hidden=tab==="guide";{const h=$("dndh");if(h)h.hidden=tab==="guide"}{const fold=inG()&&!!curGenre&&gFold;el.hidden=!inG()||fold;$("gcur").hidden=!fold;if(fold)$("gcurt").textContent=(tab==="art"?"🎤 Artiste choisi : ":"🎧 Style choisi : ")+styLab(curGenre);$("gchg").textContent=tab==="art"?"☰ Changer d’artiste":"☰ Changer de style";{const q=$("gq");if(q)q.placeholder=tab==="art"?"un artiste ou un groupe (ex. Metallica)":"style ou poste (ex. underground, CKOI)"}{const h=$("arth");if(h)h.hidden=tab!=="art"}}$("gs").hidden=!inG();$("mine").hidden=tab!=="mine";
 const GR=tab==="art"?ARTGRP:GGRP,LS=tab==="art"?ARTS:GENRES;
 el.innerHTML=GR.map(g=>'<div class="cg">'+esc(g[0])+"</div>"+g[1].map(x=>'<button class="chip'+(x[0]===curGenre?" a":"")+'" data-g="'+esc(x[0])+'">'+esc(x[1])+"</button>").join("")).join("")+
  (curGenre&&!LS.some(x=>x[0]===curGenre)?'<div class="cg">Ta recherche</div><button class="chip a" data-g="'+esc(curGenre)+'">'+esc(curGenre)+"</button>":"")}
function genSearch(){const v=$("gq").value.trim().toLowerCase();if(v.length<2){$("status").textContent=tab==="art"?"Écris le nom d’un artiste ou d’un groupe (par exemple : Metallica, Céline Dion…).":"Écris un mot (par exemple : underground, polka, hip hop québécois…).";return}
 const art=tab==="art",ex=(art?ARTS:GENRES).find(x=>x[0]===v||x[1].toLowerCase()===v);pickGenre(ex?ex[0]:v,art||!ex)}
$("gqb").onclick=genSearch;$("gq").addEventListener("keydown",e=>{if(e.key==="Enter")genSearch()});$("gq").addEventListener("focus",e=>{const t=e.target;setTimeout(()=>{try{if(document.activeElement===t)t.scrollIntoView({block:"center",behavior:"smooth"})}catch(x){}},350)});
function bq(t,f){const n=ctx.createBiquadFilter();n.type=t;n.frequency.value=f;return n}
function ensureCtx(){if(ctx)return;ctx=new(window.AudioContext||window.webkitAudioContext)();
 master=ctx.createGain();master.gain.value=vol;soloG=ctx.createGain();master.connect(soloG);partyG=ctx.createGain();soloG.connect(partyG);partyG.connect(ctx.destination);recDest=ctx.createMediaStreamDestination();recMix=ctx.createGain();recMix.channelCount=2;recMix.channelCountMode="explicit";recMix.connect(recDest);spl=ctx.createChannelSplitter(2);anL=ctx.createAnalyser();anR=ctx.createAnalyser();anL.fftSize=anR.fftSize=512;vbuf=new Float32Array(512);recMix.connect(spl);spl.connect(anL,0);spl.connect(anR,1);
 pan=ctx.createStereoPanner?ctx.createStereoPanner():null;bass=bq("lowshelf",120);treb=bq("highshelf",4000);
 bus=ctx.createGain();gateG=ctx.createGain();filtL=bq("lowpass",22000);filtH=bq("highpass",10);bus.connect(gateG);gateG.connect(filtL);filtL.connect(filtH);filtH.connect(bass);bass.connect(treb);
 gateDepth=ctx.createGain();gateDepth.gain.value=0;gateLfo=ctx.createOscillator();gateLfo.type="square";gateLfo.frequency.value=7;gateLfo.connect(gateDepth);gateDepth.connect(gateG.gain);gateLfo.start();
 conv=ctx.createConvolver();{const n=Math.floor(ctx.sampleRate*2.2),ib=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const x=ib.getChannelData(c);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}conv.buffer=ib}
 revSend=ctx.createGain();revSend.gain.value=0;filtH.connect(revSend);revSend.connect(conv);conv.connect(bass);
 ringG=ctx.createGain();ringG.gain.value=0;ringOsc=ctx.createOscillator();ringOsc.frequency.value=55;ringOsc.connect(ringG.gain);ringOsc.start();ringSend=ctx.createGain();ringSend.gain.value=0;filtH.connect(ringSend);ringSend.connect(ringG);ringG.connect(bass);
 smBus=ctx.createGain();smBus.connect(bus);if(pan)treb.connect(pan);{const t=pan||treb;padLP=bq("lowpass",22000);padLP.Q.value=.5;padHS=bq("highshelf",3500);padG=ctx.createGain();padP=ctx.createStereoPanner?ctx.createStereoPanner():null;t.connect(padLP);padLP.connect(padHS);padHS.connect(padG);if(padP){padG.connect(padP);padP.connect(master)}else padG.connect(master);t.connect(recMix)}
 fxBus=ctx.createGain();fxBus.gain.value=fxVol;fxBus.connect(bus);phG=ctx.createGain();phG.gain.value=.8;phDest=ctx.createMediaStreamDestination();phG.connect(phDest);phAudio=new Audio();phAudio.srcObject=phDest.stream;echoSend=ctx.createGain();echoSend.gain.value=0;dly=ctx.createDelay(1.5);dly.delayTime.value=.375;const fb=ctx.createGain();fb.gain.value=.42;bus.connect(echoSend);echoSend.connect(dly);dly.connect(fb);fb.connect(dly);dly.connect(bass);
 decks.forEach(d=>{d.in=ctx.createGain();d.lo=bq("lowshelf",200);d.mi=bq("peaking",1000);d.mi.Q.value=.8;d.hi=bq("highshelf",3500);
  d.an=ctx.createAnalyser();d.an.fftSize=1024;d.an.smoothingTimeConstant=.55;d.an.minDecibels=-88;d.an.maxDecibels=-22;d.buf=new Uint8Array(d.an.frequencyBinCount);d.g=ctx.createGain();
  d.ka=ctx.createAnalyser();d.ka.fftSize=16384;d.ka.smoothingTimeConstant=0;d.ka.minDecibels=-110;d.ka.maxDecibels=-10;d.kf=new Float32Array(d.ka.frequencyBinCount);d.in.connect(d.ka);d.in.connect(d.lo);d.lo.connect(d.mi);d.mi.connect(d.hi);d.hi.connect(d.an);d.an.connect(d.g);d.pf=ctx.createGain();d.pf.gain.value=0;d.an.connect(d.pf);d.pf.connect(phG);d.pn=ctx.createStereoPanner?ctx.createStereoPanner():null;if(d.pn){d.g.connect(d.pn);d.pn.connect(bus);d.pn.pan.value=d.bal/100}else d.g.connect(bus);
  d.src=ctx.createMediaElementSource(d.aC);d.sg=ctx.createGain();d.tg=ctx.createGain();d.src.connect(d.sg);d.sg.connect(d.in);d.tg.connect(d.in);[d.hi,d.mi,d.lo].forEach((f,k)=>{f.gain.value=d.eqv[k]})});
 const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),dd=buf.getChannelData(0);for(let i=0;i<len;i++)dd[i]=Math.random()*2-1;noiseBuf=buf;
 const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;const lp=bq("lowpass",4500);
 noiseG=ctx.createGain();noiseG.gain.value=0;src.connect(lp);lp.connect(noiseG);noiseG.connect(master);src.start();prepBands();setMaster();fltSet(efv.flt);smLoad();tsProbe();scLoad();padApply();cBuild()}
function setMaster(){if(!ctx)return;bass.gain.value=eqm.b;treb.gain.value=eqm.t;if(pan)pan.pan.value=eqm.p/100}
const gainOf=i=>i===0?Math.cos(cross*Math.PI/2):Math.sin(cross*Math.PI/2);
const audible=()=>cross<.5?0:1;
function applyMix(){if(!ctx)return;const T=decks[tgt],now=ctx.currentTime;
 decks.forEach(d=>{const g0=gainOf(d.i),g=g0*d.vol,lv=(d.i===tgt&&d.byDial)?sigNow:1;if(d.cued&&g0>.02)startCued(d);
  d.g.gain.setTargetAtTime(g,now,.03);d.in.gain.setTargetAtTime(lv,now,.05);
  if(d.mode==="plain")d.aP.volume=Math.min(1,vol*g*lv)});
 noiseG.gain.setTargetAtTime(on?((T.st&&!T.byDial)?0:vol*.3*(1-sigNow*.93)*gainOf(tgt)):0,now,.05)}
function startDemo(d,s){stopDemo(d);let i=0;d.dt=setInterval(()=>{const t=ctx.currentTime,o=ctx.createOscillator(),e=ctx.createGain();o.type="triangle";o.frequency.value=s.s*[1,1.25,1.5,2,1.5,1.25][i%6];
 e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(.25,t+.02);e.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(e);e.connect(d.in);o.start();o.stop(t+.27);
 if(i%4===0){const k=ctx.createOscillator(),kg=ctx.createGain();k.frequency.setValueAtTime(140,t);k.frequency.exponentialRampToValueAtTime(40,t+.15);kg.gain.setValueAtTime(.6,t);kg.gain.exponentialRampToValueAtTime(.0001,t+.2);k.connect(kg);kg.connect(d.in);k.start();k.stop(t+.22)}
 i++},240)}
function stopDemo(d){clearInterval(d.dt);d.dt=null}
// titres : lecture légère des métadonnées du flux (quelques Ko toutes les 30 s), seulement si le poste l'autorise
async function readIcy(url){const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);
 try{const r=await fetch(url,{headers:{"Icy-MetaData":"1"},signal:ctl.signal,cache:"no-store"});
  const mi=+r.headers.get("icy-metaint");if(!r.ok||!mi||!r.body)return null;
  const rd=r.body.getReader();let got=new Uint8Array(0),need=mi+1;
  while(got.length<need&&got.length<mi+8200){const{value,done}=await rd.read();if(done)break;const n=new Uint8Array(got.length+value.length);n.set(got);n.set(value,got.length);got=n;
   if(got.length>=mi+1)need=mi+1+got[mi]*16}
  rd.cancel().catch(()=>{});if(got.length<mi+1||got.length<need||need<=mi+1)return null;
  const txt=new TextDecoder("utf-8").decode(got.slice(mi+1,need)),m=txt.match(/StreamTitle='(.*?)';/);
  const t=m&&m[1].trim();return t&&t.length>1?t:null}catch(e){return null}finally{clearTimeout(to);ctl.abort()}}
function startTitles(d,s){stopTitles(d);d.title=DEMO?"Titre de démonstration "+(tl.length+1):"";d.tried=false;if(DEMO){addTitle(s,d.title);renderDecks();return}
 const go=async()=>{if(d.st!==s)return;const t=await readIcy(s.u);if(d.st!==s)return;d.tried=true;if(t&&t!==d.title){d.title=t;addTitle(s,t)}renderDecks()};
 d.tt0=setTimeout(go,2500);d.tt=setInterval(go,30000)}
function copyText(t,msg){const done=()=>setStatus(msg||"Copié !");
 const fb=()=>{try{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();done()}catch(e){setStatus("Impossible de copier automatiquement.")}};
 if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,fb);else fb()}
function addTitle(s,t){const last=tl[0];if(last&&last.t===t&&last.s===s.n)return;tl.unshift({t,s:s.n,at:Date.now()});tl=tl.slice(0,200);try{localStorage.setItem("rm_titles_v1",JSON.stringify(tl))}catch(e){}renderTitles()}
const fmtT=x=>new Date(x).toLocaleString("fr-CA",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
function renderTitles(){$("tls").textContent="🎵 Titres entendus ("+tl.length+")";const L=$("tlist");L.innerHTML="";
 if(!tl.length){L.innerHTML='<div class="empty">Aucun titre pour l’instant. Ils apparaissent ici quand un poste les envoie.</div>';return}
 tl.forEach((x,i)=>{const r=document.createElement("div");r.className="tr";r.innerHTML='<div class="tx"><b></b><small></small></div><button class="sm">📋</button>';
  r.querySelector("b").textContent=x.t;r.querySelector("small").textContent=x.s+" · "+fmtT(x.at);
  r.querySelector("button").onclick=()=>copyText(x.t+" — "+x.s,"Titre copié : "+x.t);L.appendChild(r)})}
$("tcopy").onclick=()=>{if(!tl.length){setStatus("Aucun titre à copier.");return}copyText(tl.map(x=>x.t+" — "+x.s).join("\n"),"Liste des titres copiée ("+tl.length+").")};
$("tclear").onclick=()=>{tl=[];try{localStorage.removeItem("rm_titles_v1")}catch(e){}renderTitles()};
// enregistrement (reste dans l'appareil : rien n'est envoyé en ligne)
const MAXREC=1800;
// <FLAC>
// Encodeur FLAC (sans perte) écrit pour ce site : blocs de 4096 échantillons, prédicteurs fixes (ordre 0 à 4) + codage de Rice.
const CRC8=(()=>{const t=new Uint8Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&128?((c<<1)^7)&255:(c<<1)&255;t[i]=c}return t})();
const CRC16=(()=>{const t=new Uint16Array(256);for(let i=0;i<256;i++){let c=i<<8;for(let k=0;k<8;k++)c=c&32768?((c<<1)^0x8005)&65535:(c<<1)&65535;t[i]=c}return t})();
function BW(n){this.b=new Uint8Array(n);this.p=0;this.cur=0;this.nb=0}
BW.prototype.put=function(v,n){while(n>0){const room=8-this.nb,t=n<room?n:room,sh=n-t;this.cur=((this.cur<<t)|((v>>>sh)&((1<<t)-1)))&255;this.nb+=t;n-=t;if(this.nb===8){this.b[this.p++]=this.cur;this.cur=0;this.nb=0}}};
BW.prototype.align=function(){if(this.nb)this.put(0,8-this.nb)};
BW.prototype.bits=function(){return this.p*8+this.nb};
function flacSub(w,x,n){
 let c=true;for(let i=1;i<n;i++)if(x[i]!==x[0]){c=false;break}
 if(c){w.put(0,1);w.put(0,6);w.put(0,1);w.put(x[0]&0xFFFF,16);return}
 const s0=w.p,n0=w.nb,c0=w.cur;
 let best=-1;
 if(n>=16){const S=[0,0,0,0,0];
  for(let i=4;i<n;i++){const a=x[i],b=x[i-1],c1=x[i-2],d=x[i-3],e=x[i-4];
   S[0]+=a<0?-a:a;let r=a-b;S[1]+=r<0?-r:r;r=a-2*b+c1;S[2]+=r<0?-r:r;r=a-3*b+3*c1-d;S[3]+=r<0?-r:r;r=a-4*b+6*c1-4*d+e;S[4]+=r<0?-r:r}
  best=0;for(let p=1;p<5;p++)if(S[p]<S[best])best=p}
 if(best>=0){const p=best,po=n===4096?4:0,psz=n>>po;
  w.put(0,1);w.put(8+p,6);w.put(0,1);
  for(let i=0;i<p;i++)w.put(x[i]&0xFFFF,16);
  w.put(0,2);w.put(po,4);
  const res=new Int32Array(n);
  for(let i=p;i<n;i++){const b=x[i-1],c1=x[i-2],d=x[i-3],e=x[i-4];res[i]=p===0?x[i]:p===1?x[i]-b:p===2?x[i]-2*b+c1:p===3?x[i]-3*b+3*c1-d:x[i]-4*b+6*c1-4*d+e}
  for(let m=0;m<(1<<po);m++){const a=m===0?p:m*psz,z=(m+1)*psz;let sum=0;
   for(let i=a;i<z;i++){const r=res[i];sum+=((r<<1)^(r>>31))>>>0}
   const cnt=z-a;let k=0;while(k<14&&(cnt*(1<<(k+1)))<=sum)k++;
   w.put(k,4);
   for(let i=a;i<z;i++){const r=res[i],u=((r<<1)^(r>>31))>>>0,q=u>>>k;let qq=q;while(qq>=8){w.put(0,8);qq-=8}w.put(1,qq+1);if(k)w.put(u&((1<<k)-1),k)}}
  if(w.bits()-(s0*8+n0)<=16*n+8)return;
  w.p=s0;w.nb=n0;w.cur=c0}
 w.put(0,1);w.put(1,6);w.put(0,1);for(let i=0;i<n;i++)w.put(x[i]&0xFFFF,16)}
function flacFrame(L,R,n,fn){const w=new BW(n*2*3+128);
 w.put(0xFF,8);w.put(0xF8,8);w.put(n===4096?12:7,4);w.put(0,4);w.put(1,4);w.put(4,3);w.put(0,1);
 if(fn<0x80)w.put(fn,8);else if(fn<0x800){w.put(0xC0|(fn>>6),8);w.put(0x80|(fn&63),8)}else if(fn<0x10000){w.put(0xE0|(fn>>12),8);w.put(0x80|((fn>>6)&63),8);w.put(0x80|(fn&63),8)}else{w.put(0xF0|(fn>>18),8);w.put(0x80|((fn>>12)&63),8);w.put(0x80|((fn>>6)&63),8);w.put(0x80|(fn&63),8)}
 if(n!==4096)w.put(n-1,16);
 let c=0;for(let i=0;i<w.p;i++)c=CRC8[c^w.b[i]];w.put(c,8);
 flacSub(w,L,n);flacSub(w,R,n);w.align();
 let q=0;for(let i=0;i<w.p;i++)q=((q<<8)&65535)^CRC16[((q>>8)^w.b[i])&255];w.put(q,16);
 return w.b.slice(0,w.p)}
function vorbisBlock(m){const te=new TextEncoder(),le=n=>{const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n,true);return a};
 const it=[["TITLE",m.title],["ARTIST",m.artist],["ALBUM",m.album],["GENRE",m.genre],["DATE",m.date],["COMMENT",m.comment]].filter(x=>x[1]).map(([k,v])=>te.encode(k+"="+v));
 const vd=te.encode("Radio du Coin"),parts=[le(vd.length),vd,le(it.length)];it.forEach(b=>parts.push(le(b.length),b));
 let len=0;parts.forEach(p=>len+=p.length);const o=new Uint8Array(4+len);o[0]=0x84;o[1]=len>>16&255;o[2]=len>>8&255;o[3]=len&255;let k=4;parts.forEach(p=>{o.set(p,k);k+=p.length});return o}
async function flacEncode(chunks,frames,sr,onP,meta){
 const BS=4096,out=[],L=new Int32Array(BS),R=new Int32Array(BS);let ci=0,co=0,done=0,fn=0;
 const hd=new BW(42);hd.put(0x664C6143,32);hd.put(meta?0:0x80,8);hd.put(34,24);hd.put(BS,16);hd.put(BS,16);hd.put(0,24);hd.put(0,24);hd.put(sr,20);hd.put(1,3);hd.put(15,5);
 hd.put(Math.floor(frames/4294967296)&15,4);hd.put(frames>>>0,32);for(let i=0;i<4;i++)hd.put(0,32);
 out.push(hd.b.slice(0,hd.p));
 if(meta)out.push(vorbisBlock(meta));
 while(done<frames){const n=Math.min(BS,frames-done);
  for(let i=0;i<n;i++){while(co>=chunks[ci].length){ci++;co=0}const ch=chunks[ci];L[i]=ch[co++];R[i]=ch[co++]}
  out.push(flacFrame(n===BS?L:L.subarray(0,n),n===BS?R:R.subarray(0,n),n,fn++));done+=n;
  if(fn%48===0){if(onP)onP(done/frames);await new Promise(r=>setTimeout(r,0))}}
 return new Blob(out,{type:"audio/flac"})}
// </FLAC>
const PCM_CODE=`class P extends AudioWorkletProcessor{constructor(){super();this.n=0;this.b=new Int16Array(8192);this.on=true;this.port.onmessage=e=>{if(e.data==="stop")this.on=false}}
flush(){if(!this.n)return;const c=this.b.slice(0,this.n);this.n=0;this.port.postMessage(c.buffer,[c.buffer])}
process(i,o){if(!this.on){this.flush();this.port.postMessage("end");return false}const a=i[0];if(!a||!a.length)return true;const L=a[0],R=a[1]||a[0];
for(let k=0;k<L.length;k++){let x=L[k],y=R[k];x=x<-1?-1:x>1?1:x;y=y<-1?-1:y>1?1:y;this.b[this.n++]=x<0?x*32768:x*32767;this.b[this.n++]=y<0?y*32768:y*32767;if(this.n>=8192)this.flush()}return true}}
registerProcessor("pcmcap",P)`;
async function pcmStart(){
 if(!pcmMod)pcmMod=ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([PCM_CODE],{type:"text/javascript"})));
 try{await pcmMod}catch(e){pcmMod=null;throw e}
 pcmChunks=[];pcmFrames=0;pcmEnd=null;
 pcmNode=new AudioWorkletNode(ctx,"pcmcap",{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:"explicit",outputChannelCount:[1]});
 pcmNode.port.onmessage=e=>{if(e.data==="end"){if(pcmEnd)pcmEnd();return}pcmChunks.push(new Int16Array(e.data));pcmFrames+=e.data.byteLength/4};
 recMix.connect(pcmNode);pcmSilent=ctx.createGain();pcmSilent.gain.value=0;pcmNode.connect(pcmSilent);pcmSilent.connect(ctx.destination)}
function pcmStop(){return new Promise(res=>{if(!pcmNode){res();return}const t=setTimeout(res,2000);pcmEnd=()=>{clearTimeout(t);res()};try{pcmNode.port.postMessage("stop")}catch(e){res()}}).then(()=>{try{recMix.disconnect(pcmNode)}catch(e){}try{pcmNode.disconnect()}catch(e){}try{pcmSilent.disconnect()}catch(e){}pcmNode=null;pcmSilent=null})}
const ascii=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\x20-\x7e]/g,"?");
function wavTags(m){const out=[],u8=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a},le32=n=>{const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n,true);return a},be32=n=>new Uint8Array([n>>>24&255,n>>>16&255,n>>>8&255,n&255]);
 const cat=l=>{let n=0;l.forEach(x=>n+=x.length);const o=new Uint8Array(n);let k=0;l.forEach(x=>{o.set(x,k);k+=x.length});return o};
 const sc=(id,t)=>{const d=cat([u8(ascii(t)),new Uint8Array([0])]),pad=d.length&1?new Uint8Array([0]):new Uint8Array(0);return cat([u8(id),le32(d.length),d,pad])};
 const info=cat([u8("INFO"),sc("INAM",m.title),sc("IART",m.artist),sc("IPRD",m.album),sc("IGNR",m.genre),sc("ICRD",m.date),sc("ICMT",m.comment),sc("ISFT","Radio du Coin")]);
 out.push(cat([u8("LIST"),le32(info.length),info]));
 const u16=t=>{const a=new Uint8Array(2+t.length*2);a[0]=255;a[1]=254;for(let i=0;i<t.length;i++){a[2+i*2]=t.charCodeAt(i)&255;a[3+i*2]=t.charCodeAt(i)>>8}return a};
 const fr=(id,body)=>cat([u8(id),be32(body.length),new Uint8Array([0,0]),body]);
 const tx=(id,t)=>fr(id,cat([new Uint8Array([1]),u16(String(t||""))]));
 const frames=cat([tx("TIT2",m.title),tx("TPE1",m.artist),tx("TALB",m.album),tx("TCON",m.genre),tx("TYER",m.year),fr("COMM",cat([new Uint8Array([1]),u8("fra"),u16(""),new Uint8Array([0,0]),u16(m.comment)]))]);
 const n=frames.length,ss=new Uint8Array([n>>21&127,n>>14&127,n>>7&127,n&127]),tag=cat([u8("ID3"),new Uint8Array([3,0,0]),ss,frames]),pad=tag.length&1?new Uint8Array([0]):new Uint8Array(0);
 out.push(cat([u8("id3 "),le32(tag.length),tag,pad]));return out}
function wavBlob(chunks,frames,sr,meta){const ex=meta?wavTags(meta):[];let exl=0;ex.forEach(x=>exl+=x.length);const dl=frames*4,h=new DataView(new ArrayBuffer(36)),d=new DataView(new ArrayBuffer(8)),w=(v,o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(h,0,"RIFF");h.setUint32(4,36+exl+8+dl,true);w(h,8,"WAVE");w(h,12,"fmt ");h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,2,true);h.setUint32(24,sr,true);h.setUint32(28,sr*4,true);h.setUint16(32,4,true);h.setUint16(34,16,true);
 w(d,0,"data");d.setUint32(4,dl,true);
 return new Blob([h.buffer].concat(ex,[d.buffer],chunks),{type:"audio/wav"})}

const RFM={leger:{n:"🪶 Léger · petit fichier",k:128000,h:"Petit fichier (environ 1 Mo par minute) qui se lit presque partout."},
 m4a:{n:"🎵 M4A / MP4 · AAC",k:192000,mt:"audio/mp4;codecs=mp4a.40.2",h:"M4A (audio MP4, AAC) : se lit partout, même sur iPhone et dans les messages. Environ 1,5 Mo par minute."},
 haut:{n:"💎 Haute qualité",k:256000,h:"Meilleure qualité en fichier compressé (environ 2 Mo par minute)."},
 flac:{n:"🧊 FLAC · sans perte",pcm:1,h:"Sans perte : le son exact, en fichier plus petit que le WAV (environ 5 à 7 Mo par minute). Limite de 10 minutes. Le fichier se prépare quand tu arrêtes (quelques secondes)."},
 wav:{n:"🎼 WAV · sans perte",pcm:1,h:"Sans perte et non compressé : environ 10 Mo par minute. Limite de 10 minutes. Se lit partout."}};
function fmtOk(f){const o=RFM[f];if(!o)return false;if(typeof MediaRecorder==="undefined"&&!o.pcm)return false;
 if(o.pcm)return typeof AudioWorkletNode!=="undefined"&&!!(ctx?ctx.audioWorklet:window.AudioContext&&AudioContext.prototype&&"audioWorklet" in AudioContext.prototype);
 if(o.mt)return MediaRecorder.isTypeSupported(o.mt);return true}
function fillRecFmt(){const sel=$("recf");if(!sel)return;try{const v=localStorage.getItem("rm_recfmt_v1");if(v&&RFM[v])recFmt=v}catch(e){}
 sel.innerHTML=Object.keys(RFM).filter(fmtOk).map(k=>'<option value="'+k+'">'+RFM[k].n+'</option>').join("");
 if(!fmtOk(recFmt))recFmt="leger";sel.value=recFmt;recFmtHint()}
function recFmtHint(){const e=$("recfh");if(e)e.textContent=RFM[recFmt].h+" Choisis avant d’enregistrer. (MP3 : un navigateur ne peut pas le fabriquer seul. Le M4A joue partout.)"}
function recUi(){const b=$("recb"),d=$("recd");
 if(rec){const s=Math.floor((Date.now()-recT0)/1000);b.textContent="⏹ Arrêter ("+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+")";b.classList.add("on")}
 else{b.textContent=recWork||"⏺ Enregistrer le mix";b.classList.remove("on")}
 b.disabled=!!recWork;{const sl=$("recf");if(sl)sl.disabled=!!rec||!!recWork}
 d.hidden=!recBlob;if(recBlob)d.textContent="⬇️ Télécharger l’enregistrement ("+(recBlob.size/1048576).toFixed(1)+" Mo)";{const m=$("recm");if(m)m.hidden=!(recBlob&&recDj)}}
async function finishPcm(fmt){const frames=pcmFrames,chunks=pcmChunks;pcmChunks=[];const sr=ctx.sampleRate;
 try{recWork="⏳ Préparation du fichier…";recUi();
  recBlob=!frames?null:fmt==="wav"?wavBlob(chunks,frames,sr,recMetaV):await flacEncode(chunks,frames,sr,p=>{recWork="⏳ Préparation du fichier… "+Math.round(p*100)+" %";recUi()},recMetaV);
  recExt=fmt}
 catch(e){recBlob=null;console.warn("Radio : fichier sans perte",e);setStatus("Impossible de préparer ce fichier. Essaie un autre format.")}
 recWork="";recUi();if(recBlob)setStatus("Enregistrement prêt ("+fmt.toUpperCase()+", "+(recBlob.size/1048576).toFixed(1)+" Mo) : touche « Télécharger ». Il reste dans cet appareil seulement.")}
function recMeta(){const d=new Date(recT0||Date.now()),p=x=>String(x).padStart(2,"0"),ds=d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()),hm=p(d.getHours())+"h"+p(d.getMinutes());
 const seen=tl.filter(x=>x.at>=recT0-1000&&x.at<=recEnd+1000).reverse().map(x=>x.t+" ("+x.s+")"),u=[...new Set(seen)].slice(0,40);
 return{title:"Mix du Coin "+ds+" "+hm,artist:"Mon mix · Radio du Coin",album:"Mes mix",genre:"Mix",year:String(d.getFullYear()),date:ds,
  comment:"Enregistré avec la Radio du Coin (Le Coin des Voisins)."+(u.length?" Titres entendus : "+u.join(" ; "):""),file:"Mix du Coin "+ds+" "+hm}}
function stopRec(){if(!rec)return;clearInterval(recTick);recTick=null;recEnd=Date.now();recMetaV=recMeta();
 if(rec.pcm){const fmt=rec.fmt;rec=null;recUi();pcmStop().then(()=>finishPcm(fmt));return}
 try{rec.stop()}catch(e){}}
async function startRec(){if(!on||!ctx){setStatus("Appuie sur ALLUMER d’abord.");return}if(!legalGate())return;if(recWork)return;
 const fo=RFM[recFmt]||RFM.leger;
 if(fo.pcm){
  try{await pcmStart()}catch(e){console.warn(e);setStatus("Ce format sans perte n’est pas disponible ici. Choisis un autre format.");return}
  if(rec)return;
  if(recUrl){try{URL.revokeObjectURL(recUrl)}catch(e){}recUrl=""}recBlob=null;
  rec={pcm:true,fmt:recFmt};recMaxS=600;recT0=Date.now();
  recTick=setInterval(()=>{recUi();if((Date.now()-recT0)/1000>=recMaxS){stopRec();setStatus("Limite de 10 minutes atteinte pour ce format : enregistrement arrêté.")}},1000);
  recUi();setStatus(decks.some(d=>d.ok&&d.mode==="plain")?"Enregistrement en cours. Les postes marqués « réglages indisponibles » ne peuvent pas être enregistrés.":"Enregistrement en cours…");return}
 if(typeof MediaRecorder==="undefined"){setStatus("L’enregistrement n’est pas disponible sur cet appareil.");return}
 const types=(fo.mt?[fo.mt]:[]).concat(["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"]),mt=types.find(t=>MediaRecorder.isTypeSupported(t))||"";
 try{rec=new MediaRecorder(recDest.stream,mt?{mimeType:mt,audioBitsPerSecond:fo.k||128000}:undefined)}catch(e){rec=null;setStatus("Impossible de démarrer l’enregistrement.");return}
 recChunks=[];recMaxS=MAXREC;recExt=/mp4/.test(mt)?"m4a":/ogg/.test(mt)?"ogg":"webm";
 rec.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};
 rec.onstop=()=>{const t=rec&&rec.mimeType||mt||"audio/webm";rec=null;recBlob=recChunks.length?new Blob(recChunks,{type:t}):null;recChunks=[];recUi();
  setStatus(recBlob?"Enregistrement prêt : touche « Télécharger ». Il reste dans cet appareil seulement.":"Rien n’a été enregistré.")};
 rec.start(1000);recT0=Date.now();recTick=setInterval(()=>{recUi();if((Date.now()-recT0)/1000>=recMaxS){stopRec();setStatus("Limite de 30 minutes atteinte : enregistrement arrêté.")}},1000);
 recUi();setStatus(decks.some(d=>d.ok&&d.mode==="plain")?"Enregistrement en cours. Les postes marqués « réglages indisponibles » ne peuvent pas être enregistrés.":"Enregistrement en cours…")}
$("recb").onclick=()=>{rec?stopRec():startRec()};
function djHint(){const e=$("recdjh");if(!e)return;e.textContent=recDj?"Le fichier porte un nom clair et, en FLAC ou WAV, des étiquettes (titre, artiste, titres entendus). Glisse-le dans Rekordbox, Serato DJ, Virtual DJ ou Traktor, ou ajoute le dossier à ta bibliothèque. La liste .m3u8 sert à importer une liste de lecture là où c’est permis. Le WebM (formats « léger » et « haut ») n’est pas lu par la plupart de ces logiciels : choisis FLAC, WAV ou M4A.":"Option pour préparer le fichier pour un logiciel de DJ."}
$("recdj").onchange=e=>{recDj=e.target.checked;try{localStorage.setItem("rm_recdj_v1",recDj?"1":"0")}catch(x){}
 if(recDj&&!rec&&!recWork&&(recFmt==="leger"||recFmt==="haut")){const o=[...$("recf").options].map(x=>x.value),pick=o.includes("flac")?"flac":o.includes("wav")?"wav":"";if(pick){recFmt=pick;$("recf").value=pick;try{localStorage.setItem("rm_recfmt_v1",pick)}catch(x){}recFmtHint();setStatus("Format réglé sur "+pick.toUpperCase()+" : les logiciels de DJ lisent ce format.")}}
 djHint();recUi()};
try{recDj=localStorage.getItem("rm_recdj_v1")==="1"}catch(e){}$("recdj").checked=recDj;djHint();
$("recm").onclick=()=>{if(!recBlob||!recMetaV)return;const m=recMetaV,txt="#EXTM3U\r\n#EXTINF:"+Math.max(-1,Math.round((recEnd-recT0)/1000))+","+m.artist+" - "+m.title+"\r\n"+m.file+"."+recExt+"\r\n",b=new Blob(["\ufeff"+txt],{type:"audio/x-mpegurl"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=m.file+".m3u8";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
$("recf").onchange=e=>{recFmt=e.target.value;try{localStorage.setItem("rm_recfmt_v1",recFmt)}catch(x){}recFmtHint()};
$("recd").onclick=()=>{if(!recBlob)return;if(recUrl)URL.revokeObjectURL(recUrl);recUrl=URL.createObjectURL(recBlob);
 const n=new Date(),p=x=>String(x).padStart(2,"0"),a=document.createElement("a");a.href=recUrl;a.download=(recDj&&recMetaV?recMetaV.file:"radio-du-coin-"+n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate())+"-"+p(n.getHours())+p(n.getMinutes()))+"."+recExt;
 document.body.appendChild(a);a.click();a.remove()};
function stopTitles(d){clearTimeout(d.tt0);clearInterval(d.tt);d.tt=null;d.title="";d.tried=false}
function stopDeck(d,quiet){clearTimeout(d.stT);clearTimeout(d.rtT);d.rt=0;d.rtS=null;if(d.ts)tsStop(d);[d.aC,d.aP].forEach(a=>{a.onended=a.onerror=a.onplaying=a.onloadedmetadata=a.onwaiting=a.onstalled=null;a.preload="none";a.pause();a.removeAttribute("src");try{a.load()}catch(e){}});
 stopDemo(d);stopTitles(d);d.st=null;d.cPz=false;d.ok=false;d.byDial=false;d.paused=false;d.mode="";d.eq=false;d.cued=d.ready=d.bad=false;d.pre=null;d.kk=[];d.bpm=0;d.k36=null;d.key=null;d.prev=false;d.want=false;d.touch=false;if(d.scr){d.scr=false;try{d.sw.port.postMessage({on:false,rate:0})}catch(e){}}if(!quiet){applyMix();paint()}}
function pauseDeck(d){clearTimeout(d.stT);clearTimeout(d.rtT);if(d.ts)tsStop(d);[d.aC,d.aP].forEach(a=>a.pause());stopDemo(d);d.ok=false;d.paused=true;paint()}
function onDeckFail(d){if(!on)return;renderDecks();
 if(uiMode==="simple"&&d.i===audible()&&simpAuto(d))return;
 if(auto&&audible()===d.i){const o=decks[1-d.i];if(live(o))fadeTo(o.i,fadeSecs());else autoStep()}}
function reTry(d,s,cors){ // connexion faible : jusqu'à 3 reprises (2 s, 5 s, 10 s), jamais de boucle sans fin
 if(d.st!==s||s.local||!on)return false;
 if(d.rtS!==s){d.rtS=s;d.rt=0}
 if(d.rt>=3)return false;
 const wait=[2000,5000,10000][d.rt];d.rt++;clearTimeout(d.rtT);clearTimeout(d.stT);
 setStatus("Connexion faible… je reprends « "+s.n+" » (essai "+d.rt+" sur 3).");
 if(d.rt===1){try{showToast("Connexion faible : je reprends la radio…")}catch(e){}}
 d.rtT=setTimeout(()=>{if(d.st!==s||!on)return;const a=cors?d.aC:d.aP;try{a.pause()}catch(e){}a.removeAttribute("src");try{a.load()}catch(e){}play(d,s,cors)},wait);
 return true}
function play(d,s,cors){if(d.ts)tsStop(d);const a=cors?d.aC:d.aP;d.mode=cors?"cors":"plain";d.eq=cors;
 clearTimeout(d.stT);
 a.onplaying=()=>{if(d.st===s){clearTimeout(d.stT);clearTimeout(d.rtT);if(d.rt>0)setStatus("C’est reparti : « "+s.n+" ».");d.rt=0;d.ok=true;if(cors)tsStart(d);paint()}};
 // coupure en cours d'écoute : on attend 9 secondes avant de reprendre le poste
 const slow=()=>{if(d.st!==s||s.local||!on)return;clearTimeout(d.stT);d.stT=setTimeout(()=>{if(d.st===s&&a.getAttribute("src")&&!a.paused&&a.readyState<3)reTry(d,s,cors)},9000)};
 a.onwaiting=a.onstalled=slow;
 a.onerror=()=>{if(d.st!==s||!a.getAttribute("src"))return;
  if(cors){a.onerror=a.onplaying=null;a.pause();a.removeAttribute("src");try{a.load()}catch(e){}play(d,s,false)}
  else{if(reTry(d,s,false))return;d.ok=false;d.bad=true;paint();onDeckFail(d)}};
 a.onended=()=>{if(d.st===s){if(!s.local&&reTry(d,s,cors))return;onDeckFail(d)}};
 a.src=s.u;a.volume=1;applyMix();renderDecks();a.play().catch(()=>{})}
// la connexion revient : un poste tombé en panne repart tout seul
addEventListener("online",()=>{if(!on)return;decks.forEach(d=>{const s=d.st;if(s&&!s.local&&d.bad&&!d.ok){d.bad=false;d.rt=0;d.rtS=s;setStatus("Connexion revenue : je reprends « "+s.n+" ».");play(d,s,true)}})});
function live(d){return d.ok||(d.cued&&d.ready)}
function startCued(d){if(!d.cued)return;d.cued=false;d.paused=false;d.aC.play().catch(()=>{});renderDecks()}
function setSpeed(d,v){v=Math.max(84,Math.min(116,Math.round(v*10)/10));d.spd=v;d.kk=[];d.bpm=0;try{d.aC.playbackRate=v/100}catch(e){}$("sp"+d.i).value=v;$("sv"+d.i).textContent=(v>=100?"+":"")+(v-100).toFixed(1)+"%"}
// fichier de l'appareil : lu directement depuis le téléphone/ordinateur, rien n'est envoyé en ligne
function playLocal(d,s){const a=d.aC,o=decks[1-d.i];d.mode="cors";d.eq=true;d.pre=null;d.bad=false;d.ready=false;d.cued=audible()!==d.i&&live(o);
 a.preload="auto";
 a.onloadedmetadata=()=>{if(d.st===s){d.ready=true;paint()}};
 a.onplaying=()=>{if(d.st===s){d.ok=true;d.ready=true;paint()}};
 a.onerror=()=>{if(d.st!==s||!a.getAttribute("src"))return;d.ok=false;d.bad=true;d.cued=false;setStatus("Cet appareil ne peut pas lire « "+s.n+" » (format non pris en charge).");paint();onDeckFail(d)};
 a.onended=()=>{if(d.st===s){d.ok=false;paint();onDeckFail(d)}};
 setTimeout(()=>{if(d.st===s&&!d.bad)d.ready=true},800);
 a.src=s.u;a.volume=1;setSpeed(d,100);
 if(!d.cued)a.play().catch(()=>{});
 renderDecks();anaStart(d,s)}
function loadDeck(d,s,byDial){if(!on)return;
 if(!byDial&&audible()!==d.i&&!live(decks[audible()])){cancelFade();cross=d.i;$("xf").value=cross*100}
 stopDeck(d,true);d.st=s;d.byDial=!!byDial;
 try{if(typeof bgAudioPlayer!=="undefined"&&bgAudioPlayer)bgAudioPlayer.pause()}catch(e){}
 if(s.local)playLocal(d,s);
 else{if(DEMO||String(s.u).startsWith("demo:")){startDemo(d,s);d.ok=true;d.eq=true;d.mode="demo"}else play(d,s,true);startTitles(d,s)}
 applyMix();paint();if(byDial&&navigator.vibrate)navigator.vibrate(25)}
function unlock(){tdecks().forEach(d=>[d.aC,d.aP].forEach(a=>{a.onended=a.onerror=a.onplaying=null;a.src=SILENT;a.play().catch(()=>{})}))}
function setStatus(t){$("xstat").textContent=t}
function nearest(){let best=null,bd=9;stations.forEach(s=>{const d=Math.abs(s.f-freq);if(d<bd){bd=d;best=s}});return{s:best,d:bd}}
function tune(){const{s,d}=nearest(),T=decks[tgt];sigNow=d<=.1?1:Math.max(0,1-(d-.1)/.25);
 if(!on){return}
 if(s&&d<=.1){clearTimeout(lostT);lostT=null;if(T.st!==s||!T.byDial){clearTimeout(dwellT);dwellT=setTimeout(()=>{if(on)loadDeck(decks[tgt],s,true)},300)}}
 else{clearTimeout(dwellT);dwellT=null;if(T.st&&T.byDial&&d>.35&&!lostT)lostT=setTimeout(()=>{stopDeck(decks[tgt]);lostT=null},600);if(d<=.35){clearTimeout(lostT);lostT=null}}
 applyMix()}
function setF(f,snap){f=Math.min(MAX,Math.max(MIN,Math.round(f*10)/10));
 if(snap){const{s,d}=nearest();if(s&&d<=.1){f=s.f;if(lastSnap!==s){lastSnap=s;if(navigator.vibrate)navigator.vibrate(10)}}else lastSnap=null}
 freq=f;$("needle").style.left=pct(f)+"%";$("freq").innerHTML=f.toFixed(1)+"<small> FM</small>";tune();save()}
function setVol(v){vol=Math.min(1,Math.max(0,v));if(master)master.gain.value=vol;if(cD.st&&!cMuted)cRoute();$("vol").value=vol*100;applyMix();save()}
function setEq(d,k,v){v=Math.max(-12,Math.min(12,Math.round(v)));d.eqv[k]=v;if(d.hi)[d.hi,d.mi,d.lo][k].gain.value=v}
function fromX(x){const r=dial.getBoundingClientRect();setF(MIN+Math.min(1,Math.max(0,(x-r.left)/r.width))*(MAX-MIN),true)}
dial.addEventListener("pointerdown",e=>{dragging=true;dial.setPointerCapture(e.pointerId);fromX(e.clientX);e.preventDefault()});
dial.addEventListener("pointermove",e=>{if(dragging)fromX(e.clientX)});
["pointerup","pointercancel"].forEach(t=>dial.addEventListener(t,()=>{dragging=false}));
dial.addEventListener("keydown",e=>{if(e.key==="ArrowRight")setF(freq+.1);if(e.key==="ArrowLeft")setF(freq-.1)});
$("vol").oninput=e=>setVol(e.target.value/100);
$("kv").oninput=e=>setVol(e.target.value/100);
$("kx").oninput=e=>{const x=$("xf");x.value=e.target.value;x.dispatchEvent(new Event("input"))};
["kx","kv"].forEach(id=>{const e=$(id);["pointerdown","touchstart","mousedown"].forEach(ev=>e.addEventListener(ev,()=>{kdrag=1},{passive:true}));["pointerup","pointercancel","touchend","touchcancel","mouseup","change","blur"].forEach(ev=>e.addEventListener(ev,()=>{kdrag=0}))});
$("ka0").onclick=()=>$("dp0").click();$("ka1").onclick=()=>$("dp1").click();
decks.forEach(d=>{[0,1,2].forEach(k=>{const el=$("e"+d.i+k);el.oninput=()=>setEq(d,k,Number(el.value));el.ondblclick=()=>{el.value=0;setEq(d,k,0)}});
 $("ds"+d.i).onchange=e=>{const s=allSt().find(x=>x.n===e.target.value);e.target.value="";if(!s)return;if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}loadDeck(d,s,false)};
 $("dp"+d.i).onclick=()=>{if(!d.st)return;if(d.cued){startCued(d);return}if(d.paused){if(d.st.local){d.paused=false;d.aC.play().catch(()=>{});paint()}else loadDeck(d,d.st,d.byDial)}else pauseDeck(d)};
 $("de"+d.i).onclick=()=>stopDeck(d);
 $("dc"+d.i).onclick=()=>{if(d.st&&d.st.local){copyText(d.st.n,"Nom du fichier copié : "+d.st.n);return}if(tdt(d))copyText(tdt(d)+(d.st?" — "+d.st.n:""),"Titre copié : "+tdt(d));else setStatus(d.st?"Ce poste n’envoie pas le titre.":"Mets d’abord un poste sur cette platine.")}});
[["mb","b"],["mt","t"],["mp","p"]].forEach(([id,k])=>{const el=$(id);el.value=eqm[k];el.oninput=()=>{eqm[k]=Number(el.value);setMaster();save()};el.ondblclick=()=>{el.value=0;el.oninput()}});
// tout au milieu : volume 50 %, graves / médiums / aigus / balance à zéro, filtre « normal », vitesse 100 %
function centerAll(){vol=.5;eqm={b:0,t:0,p:0};
 ["mb","mt","mp"].forEach(id=>{$(id).value=0});setMaster();
 ["vol","kv","svol"].forEach(id=>{const e=$(id);if(e)e.value=50});if(master)master.gain.value=vol;
 decks.forEach(d=>{[0,1,2].forEach(k=>{$("e"+d.i+k).value=0;setEq(d,k,0)});$("e"+d.i+"3").value=0;d.bal=0;if(d.pn)d.pn.pan.value=0;setSpeed(d,100)});
 $("fltv").value=0;fltSet(0);if(!pad.keep){pad.x=0;pad.y=0;pad.on=false}padApply();padUi();applyMix();save();simpKey=""}
function cancelFade(){clearInterval(fadeT);fadeT=null;clearTimeout(smartT);smartT=null;smartNow=null;bassRestore()}
function fadeTo(i,secs,done,tick){cancelFade();const from=cross,t0=performance.now(),dur=Math.max(.5,secs)*1000;
 fadeT=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/dur);cross=from+(i-from)*(p*p*(3-2*p));$("xf").value=cross*100;if(tick)tick(p);applyMix();
  if(p>=1){cancelFade();renderDecks();done&&done()}},100)}
const fadeSecs=()=>Number($("fs").value);

// ===== MIX INTELLIGENT : attend le bon moment du rythme, cale le tempo, échange les graves =====
const BASSCUT=-20;
function beatPos(d){if(!d||!d.st||d.cued||d.paused||!live(d))return null;
 if(loc(d)){const w=d.st.wv;if(!w||!w.bpm||d.aC.paused||d.scr)return null;const r=d.aC.playbackRate||1,bp=(curT(d)-w.off)*w.bpm/60;
  return{P:60000/(w.bpm*r),f:((bp%1)+1)%1,bar:(((bp-w.bar)%4)+4)%4,file:true}}
 if(!d.bpm)return null;const now=performance.now();if(!d.lastKick||now-d.lastKick>3000)return null;
 const P=60000/d.bpm;return{P,f:((now-d.lastKick)/P)%1,bar:-1,file:false}}
function msNext(b,unit){let beats;if(unit===4&&b.bar>=0){beats=(4-b.bar)%4;if(b.bar<.1)beats=0}else{beats=(1-b.f)%1;if(b.f<.1)beats=0}return beats*b.P}
function setLow(d,off){if(d.lo)d.lo.gain.value=Math.max(-30,d.eqv[2]+off)}
function bassTick(a,o,p){const q=Math.min(1,p/.5),r=Math.max(0,(p-.5)/.5);setLow(o,BASSCUT*(1-q));setLow(a,BASSCUT*r)}
function bassRestore(){const s=smartBass;if(!s)return;smartBass=null;setLow(s.a,0);setLow(s.o,0)}
const wrapB=(x,h)=>{x=((x+h)%(2*h)+2*h)%(2*h)-h;return x};
function smartPrep(b,o){const w=o.st&&o.st.wv,n=[];if(!loc(o)||!w||!w.bpm)return n;
 const ref=60000/b.P;let best=null;[1,2,.5].forEach(m=>{const nw=100*ref*m/w.bpm;if(nw>=84&&nw<=116&&(!best||Math.abs(nw-100)<Math.abs(best.nw-100)))best={nw,m}});
 if(!best){n.push("tempos trop différents ("+Math.round(ref)+" et "+Math.round(w.bpm)+" BPM) : pas de calage");return n}
 if(Math.abs(best.nw-(o.spd||100))>.2)setSpeed(o,best.nw);
 n.push("tempo calé à "+Math.round(ref)+" BPM"+(best.m!==1?" (temps "+(best.m===2?"doublés":"divisés par 2")+")":""));
 if(best.m===1){const bpO=(curT(o)-w.off)*w.bpm/60,barO=(((bpO-w.bar)%4)+4)%4,fO=((bpO%1)+1)%1;
  const dl=b.bar>=0?wrapB(b.bar-barO,2):wrapB(b.f-fO,.5);if(Math.abs(dl)>.02){seekT(o,curT(o)+dl*60/w.bpm)}
  n.push(b.bar>=0?"entrée sur la mesure":"entrée sur le temps")}
 return n}
function smartFade(i,secs,done,msg){const a=decks[1-i],o=decks[i];
 if(smartNow){const f=smartNow;f();return}
 cancelFade();const b=smartOn&&on?beatPos(a):null;
 if(!b){fadeTo(i,secs,done);setStatus(msg+(smartOn&&on?" · rythme pas encore détecté : je mélange tout de suite":""));return}
 let wait=msNext(b,4),unit="mesure";if(b.bar<0||wait>7000){wait=msNext(b,1);unit="temps"}
 const rem=b.file?(a.aC.duration-curT(a))/(a.aC.playbackRate||1)*1000:1e9;
 if(isFinite(rem)){const room=rem-secs*1000-300;if(room<0)wait=0;else if(wait>room){wait=msNext(b,1);if(wait>room)wait=0}}
 const go=()=>{clearTimeout(smartT);smartT=null;smartNow=null;if(!on||!live(o))return;
  const b2=beatPos(a)||b,notes=[];
  if(gainOf(i)<.15)smartPrep(b2,o).forEach(x=>notes.push(x));
  if(o.cued)startCued(o);
  fadeTo(i,secs,done,p=>bassTick(a,o,p));
  if(a.lo||o.lo){smartBass={a,o};bassTick(a,o,0);notes.push("graves échangés au milieu")}
  {const ka=deckKey(a),ko=deckKey(o);if(ka&&ko)notes.push(keyCompat(ka,ko)?"tonalités "+ka.cam+" et "+ko.cam+" compatibles ✓":"tonalités différentes ("+ka.cam+" → "+ko.cam+") : fondu court conseillé")}
  setStatus(msg+(notes.length?" · 🎯 "+notes.join(", "):""))};
 smartNow=go;smartT=setTimeout(go,wait);
 setStatus(msg+" · 🎯 j’attends "+(wait>150?(unit==="mesure"?"la prochaine mesure":"le prochain temps")+" ("+(wait/1000).toFixed(1).replace(".",",")+" s)":"le bon moment")+"… (retouche « Mixer » pour partir tout de suite)")}
function smartUi(){const b=$("smartb");b.textContent="🎯 Mix sur le temps : "+(smartOn?"oui":"non");b.classList.toggle("on",smartOn);b.setAttribute("aria-pressed",smartOn?"true":"false")}
try{if(localStorage.getItem("rm_smartmix_v1")==="0")smartOn=false}catch(e){}
$("smartb").onclick=()=>{smartOn=!smartOn;if(!smartOn&&smartNow){const f=smartNow;f()}try{localStorage.setItem("rm_smartmix_v1",smartOn?"1":"0")}catch(e){}smartUi()};
smartUi();
$("xf").oninput=e=>{cancelFade();cross=e.target.value/100;applyMix();renderDecks()};
$("fadeb").onclick=()=>{if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}
 const i=1-audible(),o=decks[i];
 if(o.st&&live(o)){smartFade(i,fadeSecs(),null,"Mélange vers la platine "+NAMES[i]+" : "+o.st.n)}
 else autoStep()};
$("tgb").onclick=()=>{tgt=1-tgt;lastSnap=null;tune();renderDecks()};
function pool(){const a0=decks[audible()];if((tab==="mine"||(a0.st&&a0.st.local))&&mine.length>1)return mine;const l=favs().map(n=>allSt().find(s=>s.n===n)).filter(Boolean);return l.length>=2?l:(inG()&&genreList.length>1?genreList:stations)}
async function autoStep(byTimer){if(busy||!on||!(stations.length||mine.length))return;
 if(byTimer){const c=decks[audible()];if(c.st&&c.st.local)return}
 busy=true;
 try{const a=decks[audible()],o=decks[1-a.i];
  const mixIn=s=>{smartFade(o.i,fadeSecs(),()=>{if(audible()===o.i&&a.st&&auto)stopDeck(a)},"Mélange vers "+NAMES[o.i]+" : "+s.n)};
  if(o.st&&o.st.local&&o.cued&&o.ready){mixIn(o.st);return}
  const p=pool().filter(s=>s!==a.st);if(!p.length){setStatus("Il faut au moins deux postes (ou deux pistes) pour mixer.");return}
  setStatus("Recherche d’un poste pour la platine "+NAMES[o.i]+"…");
  for(let k=0;k<4&&on;k++){const s=p[(autoIdx++)%p.length];loadDeck(o,s,false);
   const t0=Date.now();while(on&&!live(o)&&!o.bad&&o.st===s&&Date.now()-t0<12000)await new Promise(r=>setTimeout(r,400));
   if(live(o)){mixIn(s);return}
   setStatus(s.local?"« "+s.n+" » n’est pas lisible, j’essaie la suivante…":"« "+s.n+" » ne capte pas, j’essaie le suivant…")}
  setStatus("Aucun poste n’a répondu pour l’instant.")}
 finally{busy=false}}
function setAuto(v){auto=v;clearInterval(autoT);if(v&&on)autoT=setInterval(()=>autoStep(true),Number($("ai").value)*60000);
 $("autob").textContent="AUTO-MIX : "+(v?"oui":"non");$("autob").classList.toggle("on",v);
 setStatus(v?"Auto-mix actif : un nouveau poste tous les "+$("ai").value+" min, avec un fondu doux.":"Auto-mix arrêté.")}
$("autob").onclick=()=>setAuto(!auto);$("ai").onchange=()=>{if(auto)setAuto(true)};
$("power").onclick=()=>{if(!on&&!legal){safeAsk();return}on=!on;$("power").classList.toggle("on",on);$("power").textContent=on?"⏻ ÉTEINDRE":"⏻ ALLUMER";$("rb").classList.toggle("off",!on);
 if(on){ensureCtx();ctx.resume();unlock();tune();kick();if(auto)setAuto(true);setStatus("Choisis un poste dans chaque platine, ou glisse la règle.")}
 else{stopRec();setEcho(false);clearTimeout(dwellT);clearTimeout(lostT);cancelFade();clearInterval(autoT);decks.forEach(d=>stopDeck(d,true));cStop(true);if(noiseG)noiseG.gain.setTargetAtTime(0,ctx.currentTime,.03);centerAll();setStatus("Radio éteinte.")}paint()};
function renderDecks(){simpUpd();decks.forEach(d=>{const i=d.i;
 $("dn"+i).textContent=d.st?d.st.n+(d.st.f?" · "+d.st.f.toFixed(1):""):"— platine vide —";
 $("dl"+i).classList.toggle("g",d.ok);
 $("dt"+i).textContent=!d.st?"":d.st.local?(d.cued?"⏳ Prête : démarre au mélange":"📁 Fichier de ton appareil"):tdt(d)?"♪ "+tdt(d):(d.tried||DEMO?"Titre non fourni par ce poste":"Titre : recherche…");
 {const g=$("gy"+i),t=d.st?"🎧 Style : "+styTxt(d.st):"";g.textContent=t;g.title=t}
 $("db"+i).textContent=!d.st?"":(d.mode==="plain"?"Réglages sonores indisponibles pour ce poste":"");
 $("dk"+i).classList.toggle("na",d.mode==="plain");
 {const fb=$("fv"+i),isf=!!(d.st&&!d.st.local&&favs().includes(d.st.n));fb.hidden=!(d.st&&!d.st.local);fb.textContent=isf?"★":"☆";fb.classList.toggle("on",isf)}
 $("dp"+i).textContent=(d.paused||d.cued)?"▶":"⏸";$("lc"+i).hidden=!(d.st&&d.st.local);$("dg"+i).textContent=Math.round(gainOf(i)*d.vol*100)+"%";cueUi(d)});
 $("fadeb").textContent="🔀 Mixer vers "+NAMES[1-audible()];$("tgb").textContent="Règle → "+NAMES[tgt];dockText();tsUi()}
function paint(){renderList();renderDecks()}
const DPR=Math.min(2,window.devicePixelRatio||1),WH=62,SY=70,SH=40,HH=112,ROWS=10;
const SPCOL=Array.from({length:NB},(_,i)=>Array.from({length:ROWS},(_,r)=>"hsl("+Math.round(18+i*(205/NB))+",92%,"+(44+r*3.4)+"%)"));
function fit(c,H){const w=c.clientWidth;if(!w)return null;const pw=Math.round(w*DPR),ph=Math.round(H*DPR);if(c.width!==pw||c.height!==ph){c.width=pw;c.height=ph}const x=c.getContext("2d");x.setTransform(DPR,0,0,DPR,0,0);return{x,W:w}}
function prepBands(){const nyq=ctx.sampleRate/2,bn=f=>Math.max(0,Math.min(511,Math.round(f/nyq*512)));
 bandEdges=[bn(30),bn(250),bn(4000),bn(16000)];specEdges=[];for(let i=0;i<=NB;i++)specEdges.push(bn(40*Math.pow(400,i/NB)))}
function drawErr(e){if(derr++<3)console.warn("Radio : erreur d’affichage (ignorée)",e)}
function draw(){const now=performance.now();decks.forEach(d=>{try{if(loc(d)){drawWz(d);drawOv(d)}}catch(e){drawErr(e)}});
 decks.forEach(d=>{try{const c=$("wf"+d.i),f=fit(c,HH);if(!f)return;const x=f.x,W=f.W,PH=W-5,live=!!(on&&d.st&&d.ok);
  let raw=[0,0,0],bars=null,pk=0;
  if(live){
   if(d.an&&d.mode!=="plain"&&bandEdges.length){d.an.getByteFrequencyData(d.buf);const b=d.buf,E=bandEdges;
    const band=(a,z)=>{z=Math.max(a,z);let s=0,m=0;for(let k=a;k<=z;k++){s+=b[k];if(b[k]>m)m=b[k]}return(.5*s/(z-a+1)+.5*m)/255};
    raw=[band(E[0],E[1]),band(E[1]+1,E[2])*1.35,band(E[2]+1,E[3])*2.2];
    bars=new Array(NB);for(let i=0;i<NB;i++){const a=specEdges[i],z=Math.max(a,specEdges[i+1]-1);let m=0;for(let k=a;k<=z;k++)if(b[k]>m)m=b[k];bars[i]=m/255*(1+1.6*i/NB)}}
   else{const t=now/1000;raw=[.5+.3*Math.sin(t*4.1)+Math.random()*.12,.4+.25*Math.sin(t*5.3)+Math.random()*.12,.3+.2*Math.sin(t*7.7)+Math.random()*.12];
    bars=Array.from({length:NB},(_,i)=>Math.max(0,.4+.3*Math.sin(t*3.2+i*.55)+Math.random()*.25-i*.006))}
   pk=Math.max(raw[0],raw[1],raw[2],...bars)}
  d.pk=Math.max(pk,d.pk*.9975,.3);
  const n=raw.map(v=>Math.min(1,Math.pow(v/d.pk,1.1)));
  d.lf=live?d.lf+1:0;if(!live&&d.kk.length){d.kk=[];d.bpm=0}
  d.lowAvg=d.lowAvg*.9+n[0]*.1;d.nh.push(n[0]);if(d.nh.length>9)d.nh.shift();
  let nmn=1;if(d.nh.length>=9)for(let q=0;q<8;q++)if(d.nh[q]<nmn)nmn=d.nh[q];
  if(live&&d.nh.length>=9&&n[0]-nmn>.12&&now-d.lastKick>200){d.kick=1;d.lastKick=now;d.kk.push(now);if(d.kk.length>40)d.kk.shift();d.bpm=estBpm(d.kk)}
  d.kick*=.88;
  const en=(n[0]+n[1]+n[2])/3;d.eS=d.eS*.8+en*.2;d.eL=d.eL*.994+en*.006;
  if(live&&d.lf>300&&d.eS>.5&&d.eS>d.eL*1.9&&now-d.lastDrop>4000){d.dropF=1;d.lastDrop=now}
  d.dropF*=.94;
  if(++d.fc%2===0){d.h.push(n);const mx=Math.floor(PH/2);while(d.h.length>mx)d.h.shift()}
  // fond + ondes (graves bleus, médiums orange, aigus blancs)
  x.fillStyle="#05070b";x.fillRect(0,0,W,HH);x.fillStyle="#0a0e16";x.fillRect(0,0,W,WH);
  if(d.kick>.03){x.fillStyle="rgba(80,140,255,"+(d.kick*.22)+")";x.fillRect(0,0,W,WH)}
  const mid=WH/2,A=WH-4,gl=x.createLinearGradient(0,2,0,WH-2),gm=x.createLinearGradient(0,2,0,WH-2);
  gl.addColorStop(0,"#8bb8ff");gl.addColorStop(.5,"#2f6bff");gl.addColorStop(1,"#8bb8ff");
  gm.addColorStop(0,"#ffd9a0");gm.addColorStop(.5,"#ff8a1f");gm.addColorStop(1,"#ffd9a0");
  x.fillStyle="#1a2030";x.fillRect(0,mid-.5,W,1);
  d.h.forEach((v,k)=>{const px=PH-(d.h.length-k)*2,h0=v[0]*A,h1=v[1]*A*.8,h2=v[2]*A*.3;
   if(h0>1){x.fillStyle=gl;x.fillRect(px,mid-h0/2,2,h0)}
   if(h1>1){x.fillStyle=gm;x.fillRect(px,mid-h1/2,2,h1)}
   if(h2>1){x.fillStyle="rgba(226,242,255,.9)";x.fillRect(px,mid-h2/2,2,h2)}});
  x.save();x.shadowColor="#ff3b30";x.shadowBlur=6+10*d.kick;x.fillStyle="#ff3b30";x.fillRect(PH,0,2,WH);x.restore();
  // égaliseur (spectre en barres lumineuses avec crêtes)
  const bw=(W-2*(NB-1))/NB,rowH=SH/ROWS;
  for(let i=0;i<NB;i++){const v=bars?Math.min(1,Math.pow(bars[i]/d.pk,1.1)):0;
   d.sp[i]=Math.max(v,d.sp[i]*.82);d.pc[i]=Math.max(d.sp[i],d.pc[i]-.012);
   const lit=Math.round(d.sp[i]*ROWS),px=i*(bw+2);
   for(let r=0;r<ROWS;r++){x.fillStyle=r<lit?SPCOL[i][r]:"rgba(255,255,255,.05)";x.fillRect(px,SY+SH-(r+1)*rowH+1,bw,rowH-1.5)}
   if(d.pc[i]>.08){const pr=Math.min(ROWS-1,Math.round(d.pc[i]*ROWS));x.fillStyle="#fff";x.fillRect(px,SY+SH-(pr+1)*rowH-.5,bw,1.5)}}
  if(d.dropF>.04){x.fillStyle="rgba(255,255,255,"+(d.dropF*.2)+")";x.fillRect(0,0,W,HH);x.font="900 22px system-ui,sans-serif";x.fillStyle="rgba(255,157,46,"+Math.min(1,d.dropF*1.3)+")";x.fillText("DROP !",8,26)}
  if(loc(d)&&d.st.wv&&d.st.wv.bpm)d.bpm=d.st.wv.bpm*(d.spd||100)/100;const bt=d.bpm?Math.round(d.bpm)+" BPM":"";if(bt!==d.bpT){d.bpT=bt;$("bp"+d.i).textContent=bt}keyShow(d);const hit=d.kick>.45||d.dropF>.3;if(hit!==d.hitOn){d.hitOn=hit;$("dk"+d.i).classList.toggle("hit",hit)}}catch(e){drawErr(e)}});
 try{drawVu()}catch(e){drawErr(e)}}
function drawVu(){const f=fit($("vu"),36);if(!f)return;const x=f.x,W=f.W,SEG=26,bx=18,bw=(W-bx-4)/SEG;
 x.fillStyle="#05070b";x.fillRect(0,0,W,36);
 [anL,anR].forEach((an,ch)=>{let p=0;if(on&&an){an.getFloatTimeDomainData(vbuf);for(let k=0;k<vbuf.length;k++){const a=Math.abs(vbuf[k]);if(a>p)p=a}}
  const db=p>1e-4?20*Math.log10(p):-90,fr=Math.max(0,Math.min(1,(db+54)/54));
  vuS[ch]=Math.max(fr,vuS[ch]-.03);vuP[ch]=Math.max(vuS[ch],vuP[ch]-.008);
  const y=3+ch*17,lit=Math.round(vuS[ch]*SEG),pk=Math.min(SEG-1,Math.round(vuP[ch]*SEG));
  x.fillStyle="#9aa6bb";x.font="700 11px system-ui,sans-serif";x.fillText(ch?"D":"G",4,y+10);
  for(let s=0;s<SEG;s++){x.fillStyle=s<lit?(s>SEG*.84?"#ff4d3d":s>SEG*.65?"#ffc24a":"#46e05a"):"rgba(255,255,255,.06)";x.fillRect(bx+s*bw,y,bw-2,12)}
  if(vuP[ch]>.04){x.fillStyle="#fff";x.fillRect(bx+pk*bw,y,bw-2,12)}})}
function vuStick(){const o=$("vubar"),i=$("vui");if(!o||!i)return;let fx=false;
 if(on&&rootVis()&&!root.classList.contains("fsm")){const r=o.getBoundingClientRect(),rb=$("rb").getBoundingClientRect();
  if(r.top<0&&rb.bottom>60){fx=true;i.style.left=r.left+"px";i.style.width=r.width+"px"}}
 if(i.classList.contains("fx")!==fx){i.classList.toggle("fx",fx);if(!fx){i.style.left="";i.style.width=""}}}
window.addEventListener("scroll",vuStick,{passive:true});window.addEventListener("resize",vuStick);
// ===== mini-console toujours à portée de main : A, B, mélange et volume =====
function rootVis(){return!!root&&root.getClientRects().length>0}
// classe « rd-simple » sur la page : le lecteur Simple est collé en bas, le bouton Grand texte et les messages montent au-dessus
function simpCls(){try{const sp=uiMode==="simple"&&rootVis();const h=document.documentElement;if(sp!==h.classList.contains("rd-simple"))h.classList.toggle("rd-simple",sp)}catch(e){}}
try{const rv=document.getElementById("radio-view");if(rv&&window.MutationObserver)new MutationObserver(simpCls).observe(rv,{attributes:true,attributeFilter:["class","style"]})}catch(e){}
function vis(e){if(!e)return false;const r=e.getBoundingClientRect();return r.height>0&&r.bottom>0&&r.top<innerHeight}
function dockText(){if(!$("dock"))return;decks.forEach(d=>{const i=d.i,t=d.st,p=d.paused||d.cued;
 $("kn"+i).textContent=t?t.n:"— platine vide —";
 $("ks"+i).textContent=!t?"":(tdt(d)?"♪ "+tdt(d):styTxt(t));
 $("kp"+i).textContent=p?"▶":"⏸";
 $("ka"+i).setAttribute("aria-label","Platine "+NAMES[i]+(t?" : "+t.n+". ":", vide. ")+(t?(p?"Touche pour jouer.":"Touche pour mettre en pause."):""))})}
function dockUpd(){const k=$("dock");if(!k)return;let show=false;
 simpCls();
 if(on&&rootVis()&&uiMode==="adv")show=!(vis(document.querySelector("#rd-root .cf"))&&vis($("vol")));
 if(show!==dockOn){dockOn=show;k.hidden=!show;document.documentElement.classList.toggle("rd-dock",show);root.classList.toggle("dk",show);if(show)dockText()}
 if(show&&!kdrag){const x=$("xf").value,v=$("vol").value;if($("kx").value!==x)$("kx").value=x;if($("kv").value!==v)$("kv").value=v}}
// l'animation se replanifie AVANT de dessiner : une erreur d'affichage ne peut plus l'arrêter pour de bon
function loop(){if(!on||!rootVis()){raf=0;dockUpd();return}raf=requestAnimationFrame(loop);lastFr=performance.now();try{if(uiMode==="adv"){draw();vuStick();dockUpd();if((fcnt=(fcnt+1)&7)===0)platUpd()}else dockUpd()}catch(e){drawErr(e)}}
function kick(){if(!on)return;if(!raf){lastFr=performance.now();raf=requestAnimationFrame(loop)}}
// garde-fou : au retour sur la page, ou si l'animation reste figée plus de 1,5 s, on la relance (et le son si le navigateur l'a mis en veille)
function wake(){if(!on)return;
 if(ctx&&ctx.state!=="running"){try{ctx.resume().catch(()=>{})}catch(e){}}
 if(!rootVis())return;
 if(raf&&!document.hidden&&performance.now()-lastFr>1500){try{cancelAnimationFrame(raf)}catch(e){}raf=0}
 kick()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)wake()});
window.addEventListener("pageshow",wake);window.addEventListener("focus",wake);
setInterval(wake,1500);
function fillSelects(){const f=favs(),by=n=>allSt().find(s=>s.n===n),R=r=>stations.filter(s=>s.r===r).sort((a,b)=>a.f-b.f);
 const og=(t,l)=>l.length?'<optgroup label="'+t+'">'+l.map(s=>'<option value="'+esc(s.n)+'">'+esc(s.n)+(s.f?" "+s.f.toFixed(1):"")+"</option>").join("")+"</optgroup>":"";
 const h='<option value="">— choisir un poste —</option>'+og("📁 Ma musique",mine)+og("⭐ Favoris",f.map(by).filter(Boolean))+og("Montréal",R("mtl"))+og("Québec",R("qc"))+og("Ailleurs",R("autre"));
 decks.forEach(d=>{const s=$("ds"+d.i);s.innerHTML=h;s.value=""})}
const FSK="rm_fav_st_v1",favSt=()=>{try{return JSON.parse(localStorage.getItem(FSK)||"{}")||{}}catch(e){return{}}};
(function(){const o=favSt();Object.keys(o).forEach(n=>{const s=o[n];if(s&&s.u&&!extras.some(e=>e.u===s.u))extras.push(s)})})();
function toggleFav(n,s){let f=favs();const add=!f.includes(n);f=add?f.concat(n):f.filter(x=>x!==n);
 try{localStorage.setItem("rm_dial_fav_v1",JSON.stringify(f));if(s&&!s.f&&!s.local&&s.u){const o=favSt();if(add)o[n]={n:s.n,u:s.u,r:s.r||"gen",g:s.g,f:null,s:s.s};else delete o[n];localStorage.setItem(FSK,JSON.stringify(o))}}catch(e){}
 try{window.dispatchEvent(new Event("rm-fav-changed"))}catch(e){}
 if(add&&s&&!s.local&&s.u&&!extras.some(e=>e.u===s.u)&&!stations.some(e=>e.u===s.u))extras.push(s);
 renderList();fillSelects();renderDecks();setStatus(add?"⭐ « "+n+" » ajouté à tes favoris (gardé sur cet appareil).":"« "+n+" » retiré des favoris.")}
function renderList(){const L=$("list"),fv=favs();
 const items=(inG()?genreList.slice():allSt().filter(s=>tab==="fav"?fv.includes(s.n):s.r===tab)).sort((a,b)=>inG()?0:(a.f||0)-(b.f||0));
 L.innerHTML="";
 if(!items.length){L.innerHTML='<div class="empty">'+(tab==="art"?(curGenre?"Recherche en cours…":"Choisis un artiste ci-dessus (Pink Floyd, Metallica, Led Zeppelin…) ou écris son nom dans la recherche."):tab==="gen"?(curGenre?"Chargement…":"Choisis un style de musique ci-dessus (rap, hip-hop, house, pop, rock…) ou écris-en un dans la recherche.") :tab==="mine"?"Aucune musique pour l’instant. Touche « Ajouter ma musique » juste au-dessus.":tab==="fav"?"Aucun favori. Touche ☆ à côté d’un poste pour l’ajouter (l’auto-mix pige dans tes favoris).":"Aucun poste ici pour l’instant.")+"</div>";return}
 items.slice(0,150).forEach(s=>{const lit=tdecks().some(d=>d.st===s&&d.ok),r=document.createElement("div");r.className="st"+(lit?" act":"");
  r._s=s;r.innerHTML='<span class="grip" title="Glisse vers la platine A ou B" aria-hidden="true">⠿</span><span class="led'+(lit?" g":"")+'"></span><span class="fq"></span><span class="nm"></span><button class="ld" data-d="0" aria-label="Mettre sur la platine A">A</button><button class="ld" data-d="1" aria-label="Mettre sur la platine B">B</button><button class="ld" data-d="2" aria-label="Essayer sur la platine C (écoute d’essai)">C</button><button class="star" aria-label="Favori"></button>';
  r.querySelector(".fq").textContent=s.f?s.f.toFixed(1):(s.local?"📁":"🎧");r.querySelector(".nm").textContent=s.n;
  r.querySelectorAll(".ld").forEach(b=>{b.onclick=ev=>{ev.stopPropagation();if(!on&&s.local)$("power").click();if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}if(+b.dataset.d===2)cTry(s);else loadDeck(decks[+b.dataset.d],s,false)}});if(s.local){const cb=r.querySelector('.ld[data-d="2"]');if(cb)cb.remove()}
  const st=r.querySelector(".star");if(s.local){st.textContent="✕";st.style.color="#ff8a80";st.setAttribute("aria-label","Retirer de la liste");st.onclick=ev=>{ev.stopPropagation();removeLocal(s)}}else{st.textContent=fv.includes(s.n)?"★":"☆";st.onclick=ev=>{ev.stopPropagation();toggleFav(s.n,s)}}
  r.onclick=()=>{if(s.f)setF(s.f);else{if(!on&&s.local)$("power").click();if(on)loadDeck(decks[tgt],s,false);else setStatus("Appuie sur ALLUMER d’abord.")}};L.appendChild(r)})}
function selectTab(t){if((t==="gen"||t==="art")&&gTab!==t){curGenre="";genreList=[];gFold=false;gTab=t}tab=t;document.querySelectorAll("#rd-root .tab").forEach(x=>x.classList.toggle("a",x.dataset.t===t));renderChips();renderList()}
$("tabs").addEventListener("click",e=>{const b=e.target.closest(".tab");if(b)selectTab(b.dataset.t)});
$("genres").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b)pickGenre(b.dataset.g,tab==="art")});
$("gchg").onclick=()=>{gFold=false;renderChips();$("genres").scrollIntoView({block:"start",behavior:"smooth"})};
async function init(){if(inited)return;inited=true;$("status").textContent="Chargement des postes…";
 stations=DEMO?DEMOS:await load();
 if(!stations.length){inited=false;$("status").textContent="Impossible de charger la liste des postes. Vérifie ta connexion et rouvre l’onglet Radio. (« 📁 Ma musique » fonctionne quand même.)"}
 else $("status").textContent=DEMO?"Aperçu : postes simulés (mélodies + grosse caisse). Sur ton site, ce sont les vraies radios.":stations.length+" postes. Entre deux postes, c’est la friture.";
 if(stations.some(s=>s.r==="autre"))$("tab-autre").hidden=false;
 drawDots();fillSelects();renderChips();renderTitles();setVol(vol);setF(freq);renderList();renderDecks();if(favs().length&&tab==="mtl")selectTab("fav")}
// ma musique : fichiers de l'appareil (jamais envoyés en ligne)
const AUDIO_RE=/\.(mp3|m4a|m4b|aac|wav|wave|ogg|oga|opus|flac|aif|aiff|wma|mp4|webm|3gp|amr|caf|mka)$/i;
const fmtM=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+String(x%60).padStart(2,"0")};
function addFiles(fs,di){if(!legalGate())return;const l=[...fs].filter(f=>/^(audio|video)\//.test(f.type)||AUDIO_RE.test(f.name));
 if(!l.length){setStatus("Aucun fichier de musique reconnu. Essaie un MP3, M4A, WAV ou FLAC.");return}
 const added=l.map(f=>{const base=f.name.replace(/\.[^.]+$/,"").replace(/_/g," ").trim()||"Piste";let n=base,k=2;
  while(allSt().some(x=>x.n===n))n=base+" ("+(k++)+")";
  const s={n,f:null,u:URL.createObjectURL(f),r:"mine",local:true,file:f};mine.push(s);return s});
 fillSelects();
 if(di>=0&&on){loadDeck(decks[di],added[0],false);renderList();
  setStatus("Platine "+NAMES[di]+" : "+added[0].n+(added.length>1?" — les "+(added.length-1)+" autre(s) sont dans « 📁 Ma musique ».":""))}
 else{selectTab("mine");setStatus(added.length+(added.length>1?" pistes ajoutées":" piste ajoutée")+". Touche A ou B pour la mettre sur une platine.")}}
function removeLocal(s){decks.forEach(d=>{if(d.st===s)stopDeck(d)});try{URL.revokeObjectURL(s.u)}catch(e){}mine=mine.filter(x=>x!==s);fillSelects();paint()}
$("addf").onclick=()=>{fileTarget=-1;$("file").click()};
$("file").onchange=e=>{const fs=[...e.target.files],t=fileTarget;fileTarget=-1;e.target.value="";const n0=mine.length;if(fs.length)addFiles(fs,t);if(uiMode==="simple"&&mine.length>n0){simpSource("mine");simpPlay(mine[n0])}};
const hasFiles=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files");
decks.forEach(d=>{const el=$("dk"+d.i),sk=$("sk"+d.i),sp=$("sp"+d.i);
 $("df"+d.i).onclick=()=>{if(!on)$("power").click();fileTarget=d.i;$("file").click()};
 el.addEventListener("dragover",e=>{if(hasFiles(e)){e.preventDefault();el.classList.add("drop")}});
 el.addEventListener("dragleave",()=>el.classList.remove("drop"));
 el.addEventListener("drop",e=>{el.classList.remove("drop");if(!hasFiles(e))return;e.preventDefault();e.stopPropagation();addFiles(e.dataTransfer.files,on?d.i:-1)});
 sk.oninput=()=>{const du=d.aC.duration;if(isFinite(du)&&du>0)d.aC.currentTime=sk.value/1000*du};
 ["pointerdown","touchstart"].forEach(t=>sk.addEventListener(t,()=>{d.seeking=true}));
 ["pointerup","pointercancel","touchend","change"].forEach(t=>sk.addEventListener(t,()=>{d.seeking=false}));
 sp.oninput=()=>setSpeed(d,Number(sp.value));sp.ondblclick=()=>setSpeed(d,100)});
$("root").addEventListener("dragover",e=>{if(hasFiles(e))e.preventDefault()});
$("root").addEventListener("drop",e=>{if(!hasFiles(e))return;e.preventDefault();addFiles(e.dataTransfer.files,-1)});
// position/temps des pistes + mélange automatique juste avant la fin d'une piste
setInterval(()=>{if(!on)return;decks.forEach(d=>{const s=d.st;if(!s||!s.local)return;const a=d.aC,du=a.duration,ct=curT(d)||0;
 if(isFinite(du)&&du>0){if(!d.seeking)$("sk"+d.i).value=Math.round(ct/du*1000);$("lt"+d.i).textContent=fmtM(ct);$("ll"+d.i).textContent="-"+fmtM(du-ct);
  if(auto&&d.ok&&audible()===d.i&&du-ct<=fadeSecs()+1&&d.pre!==s&&!busy){d.pre=s;autoStep()}}})},500);
// effets sonores : fabriqués dans le navigateur (aucun fichier à télécharger), ils passent dans le mix et dans l'enregistrement
const FX=[["horn","📣","Corne"],["siren","🚨","Sirène"],["laser","🔫","Laser"],["rise","🌊","Montée"],["boom","💥","Impact"],["kick","🥁","Kick"],["clap","👏","Clap"],["scr","💿","Scratch"],["rew","⏪","Rembobiner"],["stab","🎹","Accord"],["wob","🐝","Wobble"],["snare","🪘","Snare"],["hat","✨","Charley"],["bell","🔔","Cloche"],["water","💧","Goutte"],["zap","⚡","Zap"]];
// réglages simples des effets et des sons : intensité, durée (étirer), écho, tenir pour prolonger
const SUS={horn:1,siren:1,wob:1},NAT={horn:1.15,siren:2.45,laser:.4,rise:2.35,boom:1.35,kick:.32,clap:.25,rew:.82,stab:.6,wob:1.75,snare:.25,hat:.1,bell:1.65,water:.22,zap:.32,scr:.48};
const pf=p=>p>0?.75+.5*Math.min(1,p):1;
function fxPlay(k,o){if(!on||!ctx){setStatus("Appuie sur ALLUMER d’abord.");return null}ctx.resume();o=o||{};
 if(k==="scr"&&scPat(audible(),"va"))return null;
 const hold=!!o.hold&&!!SUS[k],D=hold?14:fxD,t=ctx.currentTime+.005,srcs=[],vg=ctx.createGain();
 vg.gain.value=Math.max(0,fxI*pf(o.p));vg.connect(fxBus);
 let es=null;if(fxE>0&&dly){es=ctx.createGain();es.gain.value=Math.min(1,fxE*.9);vg.connect(es);es.connect(dly)}
 const out=vg,T=x=>t+(x<.07?x:x*D);
 const G=a=>{const g=ctx.createGain();g.gain.setValueAtTime(a,t);g.connect(out);return g};
 const osc=(ty,f)=>{const o=ctx.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);srcs.push(o);return o};
 const nz=()=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;srcs.push(s);return s};
 const flt=(ty,f,q)=>{const n=ctx.createBiquadFilter();n.type=ty;n.frequency.setValueAtTime(f,t);if(q)n.Q.value=q;return n};
 if(k==="horn"){const g=G(.0001),lp=flt("lowpass",3200);lp.connect(g);
  [440,554,659].forEach(f=>{const o=osc("sawtooth",f);o.frequency.linearRampToValueAtTime(f*1.025,T(.6));o.connect(lp);o.start(t);o.stop(T(1.15))});
  g.gain.linearRampToValueAtTime(.22,T(.03));g.gain.setValueAtTime(.22,T(.7));g.gain.linearRampToValueAtTime(.0001,T(1.1))}
 else if(k==="siren"){const o=osc("triangle",900),l=osc("sine",1.4),lg=ctx.createGain(),g=G(.0001);lg.gain.value=380;l.connect(lg);lg.connect(o.frequency);o.connect(g);
  g.gain.linearRampToValueAtTime(.3,T(.05));g.gain.setValueAtTime(.3,T(1.9));g.gain.linearRampToValueAtTime(.0001,T(2.4));o.start(t);l.start(t);o.stop(T(2.45));l.stop(T(2.45))}
 else if(k==="laser"){const o=osc("sawtooth",2600),lp=flt("lowpass",6000),g=G(.3);o.frequency.exponentialRampToValueAtTime(140,T(.32));
  o.connect(lp);lp.connect(g);g.gain.exponentialRampToValueAtTime(.0001,T(.38));o.start(t);o.stop(T(.4))}
 else if(k==="rise"){const n=nz(),bp=flt("bandpass",300,2.5),g=G(.0001),o=osc("sine",200),og=G(.0001);
  bp.frequency.exponentialRampToValueAtTime(9000,T(2.2));n.connect(bp);bp.connect(g);
  g.gain.exponentialRampToValueAtTime(.7,T(2.1));g.gain.linearRampToValueAtTime(.0001,T(2.3));
  o.frequency.exponentialRampToValueAtTime(1800,T(2.2));og.gain.exponentialRampToValueAtTime(.12,T(2.1));og.gain.linearRampToValueAtTime(.0001,T(2.3));o.connect(og);
  n.start(t);o.start(t);n.stop(T(2.35));o.stop(T(2.35))}
 else if(k==="boom"){const o=osc("sine",140),g=G(.9),n=nz(),lp=flt("lowpass",500),ng=G(.5);
  o.frequency.exponentialRampToValueAtTime(30,T(.7));g.gain.exponentialRampToValueAtTime(.0001,T(1.3));o.connect(g);o.start(t);o.stop(T(1.35));
  n.connect(lp);lp.connect(ng);ng.gain.exponentialRampToValueAtTime(.0001,T(.7));n.start(t);n.stop(T(.75))}
 else if(k==="kick"){const o=osc("sine",170),g=G(.95);o.frequency.exponentialRampToValueAtTime(42,T(.17));g.gain.exponentialRampToValueAtTime(.0001,T(.3));o.connect(g);o.start(t);o.stop(T(.32))}
 else if(k==="clap"){const n=nz(),bp=flt("bandpass",1600,.9),g=G(.0001);n.connect(bp);bp.connect(g);
  [0,.012,.024].forEach(dt=>{g.gain.setValueAtTime(.8,T(dt));g.gain.exponentialRampToValueAtTime(.08,T(dt)+.01)});
  g.gain.setValueAtTime(.6,T(.036));g.gain.exponentialRampToValueAtTime(.0001,T(.22));n.start(t);n.stop(T(.25))}
 else if(k==="rew"){const o=osc("sawtooth",2400),bp=flt("bandpass",1800,4),g=G(.0001);o.frequency.exponentialRampToValueAtTime(90,T(.75));bp.frequency.exponentialRampToValueAtTime(260,T(.75));
  o.connect(bp);bp.connect(g);g.gain.linearRampToValueAtTime(.35,T(.04));g.gain.setValueAtTime(.35,T(.55));g.gain.linearRampToValueAtTime(.0001,T(.8));o.start(t);o.stop(T(.82))}
 else if(k==="stab"){const lp=flt("lowpass",5000),g=G(.0001);lp.frequency.exponentialRampToValueAtTime(500,T(.5));lp.connect(g);g.gain.linearRampToValueAtTime(.075,T(.01));g.gain.exponentialRampToValueAtTime(.0001,T(.55));
  [220,261.63,329.63,440].forEach(f=>[-7,7].forEach(c=>{const o=osc("sawtooth",f);o.detune.value=c;o.connect(lp);o.start(t);o.stop(T(.6))}))}
 else if(k==="wob"){const o=osc("sawtooth",55),o2=osc("square",55.3),lp=flt("lowpass",300,6),l=osc("sine",3.5),lg=ctx.createGain(),g=G(.0001);lg.gain.value=260;l.connect(lg);lg.connect(lp.frequency);o.connect(lp);o2.connect(lp);lp.connect(g);
  g.gain.linearRampToValueAtTime(.4,T(.03));g.gain.setValueAtTime(.4,T(1.4));g.gain.linearRampToValueAtTime(.0001,T(1.7));[o,o2,l].forEach(x=>{x.start(t);x.stop(T(1.75))})}
 else if(k==="snare"){const n=nz(),hp=flt("highpass",1500),g=G(.0001),o=osc("triangle",190),og=G(.0001);n.connect(hp);hp.connect(g);g.gain.linearRampToValueAtTime(.7,T(.003));g.gain.exponentialRampToValueAtTime(.0001,T(.22));
  o.frequency.exponentialRampToValueAtTime(120,T(.1));og.gain.linearRampToValueAtTime(.5,T(.003));og.gain.exponentialRampToValueAtTime(.0001,T(.12));o.connect(og);n.start(t);n.stop(T(.25));o.start(t);o.stop(T(.14))}
 else if(k==="hat"){const n=nz(),hp=flt("highpass",7000),g=G(.5);n.connect(hp);hp.connect(g);g.gain.exponentialRampToValueAtTime(.0001,T(.09));n.start(t);n.stop(T(.1))}
 else if(k==="bell"){const g=G(.0001);g.gain.linearRampToValueAtTime(.3,T(.004));g.gain.exponentialRampToValueAtTime(.0001,T(1.6));
  [[1,1],[2.76,.5],[5.4,.3],[8.93,.18]].forEach(([m,a])=>{const o=osc("sine",660*m),pg=ctx.createGain();pg.gain.value=a;o.connect(pg);pg.connect(g);o.start(t);o.stop(T(1.65))})}
 else if(k==="water"){const o=osc("sine",600),g=G(.0001);o.frequency.exponentialRampToValueAtTime(1500,T(.09));g.gain.linearRampToValueAtTime(.5,T(.01));g.gain.exponentialRampToValueAtTime(.0001,T(.2));o.connect(g);o.start(t);o.stop(T(.22))}
 else if(k==="zap"){const o=osc("square",1800),g=G(.22),n=nz(),hp=flt("highpass",3000),ng=G(.0001);o.frequency.exponentialRampToValueAtTime(60,T(.25));g.gain.exponentialRampToValueAtTime(.0001,T(.3));o.connect(g);o.start(t);o.stop(T(.32));
  n.connect(hp);hp.connect(ng);ng.gain.linearRampToValueAtTime(.3,T(.01));ng.gain.exponentialRampToValueAtTime(.0001,T(.2));n.start(t);n.stop(T(.22))}
 else{const o=osc("sawtooth",300),bp=flt("bandpass",1500,3),g=G(.4);
  [[.06,950],[.12,200],[.2,1150],[.26,260],[.36,800],[.42,320]].forEach(([dt,f])=>o.frequency.linearRampToValueAtTime(f,T(dt)));
  o.connect(bp);bp.connect(g);g.gain.setValueAtTime(.4,T(.38));g.gain.linearRampToValueAtTime(.0001,T(.46));o.start(t);o.stop(T(.48))}
 const nat=(NAT[k]||1)*fxD,v={vg,srcs,end:t+nat,hold:hold,rel:false,press:p=>{try{vg.gain.setTargetAtTime(Math.max(0,fxI*pf(p)),ctx.currentTime,.03)}catch(e){}}};
 if(!hold)setTimeout(()=>{try{vg.disconnect()}catch(e){}if(es)try{es.disconnect()}catch(e){}},(nat+1.5)*1000);
 return v}
function fxRelease(v){if(!v||!v.hold||v.rel)return;v.rel=true;const now=ctx.currentTime,at=Math.max(now,v.end);
 try{v.vg.gain.cancelScheduledValues(at);v.vg.gain.setTargetAtTime(0,at,.06)}catch(e){}
 setTimeout(()=>{try{v.vg.disconnect()}catch(e){}v.srcs.forEach(x=>{try{x.stop()}catch(e){}})},Math.max(0,(at-now))*1000+800)}
$("pads").innerHTML=FX.map(([k,e,n])=>'<button class="pad" data-k="'+k+'" aria-label="'+n+'"><b>'+e+'</b><span>'+n+'</span></button>').join("");
$("pads").addEventListener("pointerdown",e=>{const b=e.target.closest(".pad");if(!b)return;e.preventDefault();if(kmOn){kmPick("fx_"+b.dataset.k);return}holdPad("p"+e.pointerId,"fx_"+b.dataset.k,{p:prs(e),hold:fxH})});
$("pads").addEventListener("click",e=>{const b=e.target.closest(".pad");if(b&&e.detail===0){if(kmOn)kmPick("fx_"+b.dataset.k);else holdPad("c"+b.dataset.k,"fx_"+b.dataset.k,{})}});
function setEcho(v){echoOn=v;if(echoSend)echoSend.gain.setTargetAtTime(v?.55:0,ctx.currentTime,.03);$("echob").textContent="🔁 Écho : "+(v?"oui":"non");$("echob").classList.toggle("on",v)}
$("echob").onclick=()=>{if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}setEcho(!echoOn)};
$("fxv").oninput=e=>{fxVol=e.target.value/100;if(fxBus)fxBus.gain.setTargetAtTime(fxVol,ctx.currentTime,.02)};
// ===== PETITE TABLE : réglages des sons (intensité, durée, écho, tenir) + plateaux de scratch =====
const FXS_KEY="rm_fxset_v1";
function fxSetUi(){$("fxi").value=Math.round(fxI*100);$("fxd").value=Math.round(fxD*100);$("fxe").value=Math.round(fxE*100);
 $("fxil").textContent=fxI<.02?"muet":Math.abs(fxI-1)<.02?"normale":(fxI<1?"douce ":"forte ")+Math.round(fxI*100)+" %";
 $("fxdl").textContent=Math.abs(fxD-1)<.02?"normale":(fxD<1?"courte ×":"longue ×")+String(fxD.toFixed(1)).replace(".",",");
 $("fxel").textContent=fxE<.02?"sans écho":Math.round(fxE*100)+" %";
 const h=$("fxh");h.textContent="✋ Tenir pour prolonger : "+(fxH?"oui":"non");h.classList.toggle("on",fxH);h.setAttribute("aria-pressed",fxH?"true":"false")}
function fxSave(){try{localStorage.setItem(FXS_KEY,JSON.stringify({i:fxI,d:fxD,e:fxE,h:fxH}))}catch(e){}}
(function(){try{const o=JSON.parse(localStorage.getItem(FXS_KEY)||"null");if(o){if(isFinite(o.i))fxI=Math.max(0,Math.min(1.5,o.i));if(isFinite(o.d))fxD=Math.max(.5,Math.min(3,o.d));if(isFinite(o.e))fxE=Math.max(0,Math.min(1,o.e));fxH=!!o.h}}catch(e){}})();
$("fxi").oninput=e=>{fxI=e.target.value/100;fxSetUi();fxSave()};
$("fxd").oninput=e=>{fxD=e.target.value/100;fxSetUi();fxSave()};
$("fxe").oninput=e=>{fxE=e.target.value/100;fxSetUi();fxSave()};
$("fxh").onclick=()=>{fxH=!fxH;fxSetUi();fxSave()};
$("fxr").onclick=()=>{fxI=1;fxD=1;fxE=0;fxH=false;fxSetUi();fxSave()};
["fxi","fxd","fxe"].forEach(id=>$(id).ondblclick=()=>{$(id).value=id==="fxe"?0:100;$(id).oninput({target:$(id)})});
fxSetUi();
window.addEventListener("blur",()=>Object.keys(hpads).forEach(releaseKey));
// plateaux : vrai scratch pour une musique de l'appareil, bruit de scratch ajouté au mix pour une radio
let scrBuf=null;
function scrMake(){if(scrBuf)return scrBuf;const sr=ctx.sampleRate,n=Math.round(sr*.5),b=ctx.createBuffer(1,n,sr),x=b.getChannelData(0);let lp=0;
 for(let i=0;i<n;i++){const ph=(i/sr*170)%1,saw=ph*2-1,nz=Math.random()*2-1;lp+=(nz-lp)*.35;x[i]=.55*saw+.9*lp}
 for(let i=0;i<400;i++){const g=i/400;x[i]*=g;x[n-1-i]*=g}
 return scrBuf=b}
const plt=[0,1].map(i=>({i,el:$("plt"+i),rot:$("plt"+i).querySelector(".plr"),ang:0,id:null,a0:0,t0:0,v:null,sg:0,lastMv:0,tm:null,memo:""}));
const pltAng=(p,e)=>{const r=p.el.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
const pltReal=p=>{const d=decks[p.i];return !!(d.st&&loc(d)&&!d.cued)};
function pltStart(p){const d=decks[p.i];p.sg=0;p.lastMv=0;
 if(scBegin(p.i,null)){p.sc=true;return}
 if(pltReal(p)){d.touch=true;d.jt0=0;startScratch(d);return}
 const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=scrMake();src.loop=true;src.playbackRate.value=.3;
 bp.type="bandpass";bp.frequency.value=1100;bp.Q.value=.9;g.gain.value=0;src.connect(bp);bp.connect(g);g.connect(fxBus);
 let es=null;if(fxE>0&&dly){es=ctx.createGain();es.gain.value=Math.min(1,fxE*.9);g.connect(es);es.connect(dly)}
 src.start();p.v={src,g,es}}
function pltMove(p,da,dt){const d=decks[p.i];
 if(p.sc){scMove(p.i,da/360*1.8);return}
 if(pltReal(p)){jogMsg(d,da/360*jogTpr);return}
 const v=p.v;if(!v)return;const tps=Math.abs(da)/360*1000/dt,now=ctx.currentTime,sg=da>0?1:-1;
 v.src.playbackRate.setTargetAtTime(Math.max(.15,Math.min(4,.25+tps*1.5)),now,.02);
 const lv=Math.min(1,tps*1.1)*.55*fxI;
 if(p.sg&&sg!==p.sg){v.g.gain.cancelScheduledValues(now);v.g.gain.setValueAtTime(0,now);v.g.gain.linearRampToValueAtTime(lv,now+.03)}
 else v.g.gain.setTargetAtTime(lv,now,.02);
 p.sg=sg;p.lastMv=performance.now();clearTimeout(p.tm);p.tm=setTimeout(()=>{if(p.v)p.v.g.gain.setTargetAtTime(0,ctx.currentTime,.03)},90)}
function pltStop(p){const d=decks[p.i];clearTimeout(p.tm);
 if(p.sc){p.sc=false;scEnd(p.i)}
 if(d.touch){d.touch=false;stopScratch(d)}
 const v=p.v;p.v=null;if(v){const n=ctx.currentTime;v.g.gain.cancelScheduledValues(n);v.g.gain.setTargetAtTime(0,n,.03);setTimeout(()=>{try{v.src.stop();v.g.disconnect();if(v.es)v.es.disconnect()}catch(e){}},400)}
 p.el.classList.remove("dn")}
plt.forEach(p=>{const el=p.el;
 el.addEventListener("pointerdown",e=>{if(p.id!==null)return;if(!on||!ctx){const m="Appuie sur ALLUMER d’abord.";setStatus(m);$("pld"+p.i).textContent=m;return}
  e.preventDefault();ctx.resume();p.id=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch(x){}
  p.a0=pltAng(p,e);p.t0=performance.now();el.classList.add("dn");pltStart(p)});
 el.addEventListener("pointermove",e=>{if(e.pointerId!==p.id)return;const a=pltAng(p,e);let da=a-p.a0;if(da>180)da-=360;if(da<-180)da+=360;p.a0=a;if(!da)return;
  const t=performance.now(),dt=Math.max(4,t-p.t0);p.t0=t;p.ang+=da;p.rot.style.transform="rotate("+p.ang+"deg)";pltMove(p,da,dt)});
 const end=e=>{if(e.pointerId!==p.id)return;p.id=null;pltStop(p)};
 el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);el.addEventListener("lostpointercapture",end);
 el.addEventListener("keydown",e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;e.preventDefault();if(e.repeat||p.id!==null||!on||!ctx)return;
  const dir=e.key==="ArrowRight"?1:-1;p.id="k";pltStart(p);let n=0;
  const iv=setInterval(()=>{const da=(n<4?1:-1)*dir*30;p.ang+=da;p.rot.style.transform="rotate("+p.ang+"deg)";pltMove(p,da,22);if(++n>=8){clearInterval(iv);p.id=null;pltStop(p)}},22)})});
// molette d'une table de DJ sur une radio en direct : bruit de scratch (un flux en direct ne peut pas être scratché pour de vrai)
function pltJogStart(d){const p=plt[d.i];if(p.id!==null||p.v||!on||!ctx||!d.st||loc(d))return;ctx.resume();p.id="m";p.t0=performance.now();p.el.classList.add("dn");pltStart(p)}
function pltJogStop(d){const p=plt[d.i];clearTimeout(d.sIdle);if(p.id==="m"){p.id=null;pltStop(p)}}
function pltJog(d,tk){const p=plt[d.i];if(p.id===null)pltJogStart(d);if(p.id!=="m")return;
 const t=performance.now(),dt=Math.max(4,t-(p.t0||t-16)),da=tk/jogTpr*360;p.t0=t;if(!da)return;p.ang+=da;p.rot.style.transform="rotate("+p.ang+"deg)";pltMove(p,da,dt);
 if(!d.touch){clearTimeout(d.sIdle);d.sIdle=setTimeout(()=>pltJogStop(d),450)}}
// ===== vrai scratch : le son suit le doigt (position, pas vitesse), sur la radio (dernières secondes gardées) ou ta musique =====
const SC_CODE=`class Z extends AudioWorkletProcessor{constructor(){super();this.b=null;this.p=0;this.p0=0;this.tg=0;this.r=0;this.g=0;this.on=false;this.fin=false;this.pat=null;this.k=0;this.c=0;
this.port.onmessage=e=>{const m=e.data;if(m.buf)this.b=m.buf;if(!this.b)return;const max=this.b[0].length-2;
if(m.on){this.on=true;this.fin=false;this.p=this.p0=this.tg=Math.max(0,Math.min(max,m.pos));this.r=0;this.g=0;this.k=0;this.pat=m.pat||null}
if(m.move!==undefined){this.pat=null;this.tg=Math.max(0,Math.min(max,this.tg+m.move*sampleRate))}
if(m.stop){this.fin=true}}}
process(i,o){if(!this.on||!this.b)return true;const L=o[0][0],R=o[0][1]||L,A=this.b[0],B=this.b[1],max=A.length-2,sr=sampleRate;
for(let k=0;k<L.length;k++){let gate=1;const q=this.pat;
if(q){const t=this.k++/sr;if(t>=q.D){this.pat=null;this.fin=true;this.port.postMessage({done:true,pos:this.p})}else{let n;
if(q.k==="rew")n=this.p0+(t-3*t*t/q.D)*sr;else if(q.k==="frein")n=this.p0+(t-t*t/(2*q.D))*sr;else{n=this.p0-q.A*sr*(1-Math.cos(2*Math.PI*t/q.T))/2;if(q.k==="ha")gate=((t*4/q.T)%1)<.55?1:0}
n=Math.max(0,Math.min(max,n));this.r=n-this.p;this.p=n}}
else{let w=(this.tg-this.p)/(sr*.03);w=w>6?6:w<-6?-6:w;this.r+=(w-this.r)*.012;this.p=Math.max(0,Math.min(max,this.p+this.r))}
const want=this.fin?0:gate*Math.min(1,Math.abs(this.r)*6);this.g+=(want-this.g)*.02;
const i0=this.p|0,f=this.p-i0;L[k]=(A[i0]*(1-f)+A[i0+1]*f)*this.g;R[k]=(B[i0]*(1-f)+B[i0+1]*f)*this.g}
this.c+=L.length;if(this.c>=1024){this.c=0;this.port.postMessage({pos:this.p})}
if(this.fin&&this.g<.002){this.on=false;this.fin=false}
return true}}
registerProcessor("rsc",Z)`;
let scMod=null,scReady=false;
function scLoad(){if(!ctx||!ctx.audioWorklet)return;if(!scMod)scMod=ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([SC_CODE],{type:"text/javascript"}))).then(()=>{scReady=true}).catch(()=>{scMod=null})}
function scKind(d){if(!on||!ctx||!d.st||d.cued||!scReady)return"";
 if(loc(d))return d.scFor===d.st?"file":(d.st.file&&d.st.file.size<=80*1048576?"prep":"");
 const T=d.ts;return T&&T.sc&&T.sc.length*TS_CH>ctx.sampleRate*1.5?"radio":""}
async function scPrep(d){const s=d.st;if(!s||!s.file||!ctx||d.scFor===s||d.scBusy===s||s.file.size>80*1048576)return;d.scBusy=s;
 try{const b=await ctx.decodeAudioData(await s.file.arrayBuffer());if(d.st===s){d.scBuf=[b.getChannelData(0).slice(),(b.numberOfChannels>1?b.getChannelData(1):b.getChannelData(0)).slice()];d.scFor=s;platUpd()}}catch(e){}
 if(d.scBusy===s)d.scBusy=null}
function scEnd(i){const d=decks[i],S=d.sc;if(!S||!S.on)return;S.on=false;S.n.port.postMessage({stop:true});const now=ctx.currentTime;
 if(S.rad){const T=d.ts;if(T&&T.back){if(T.bus)T.bus.gain.setTargetAtTime(1,now+.008,.008)}else{d.sg.gain.cancelScheduledValues(now);d.sg.gain.setTargetAtTime(1,now+.008,.008)}}
 else if(S.st===d.st){try{d.aC.currentTime=S.pos/ctx.sampleRate}catch(e){}if(S.was&&!d.paused)d.aC.play().catch(()=>{})}
 platBtn()}
function scBegin(i,pat){const d=decks[i];if(ctx&&!scReady)scLoad();const k=scKind(d);
 if(k==="prep"){scPrep(d);return false}
 if(!k)return false;scEnd(i);ctx.resume();
 if(!d.sc){const n=new AudioWorkletNode(ctx,"rsc",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});n.connect(d.in);const S=d.sc={n,has:null,pos:0,on:false};
  n.port.onmessage=e=>{S.pos=e.data.pos;if(e.data.done)scEnd(i)}}
 const S=d.sc,m={on:true,pat:pat||null},tr=[],now=ctx.currentTime;S.st=d.st;
 if(k==="radio"){const a=d.ts.sc,N=a.length*TS_CH,c0=new Float32Array(N),c1=new Float32Array(N);let o=0;
  for(const c of a){for(let j=0;j<c.length&&o<N;j+=2,o++){c0[o]=c[j]/32768;c1[o]=c[j+1]/32768}}
  m.buf=[c0,c1];tr.push(c0.buffer,c1.buffer);m.pos=Math.max(0,o-Math.round(ctx.sampleRate*1.2));S.rad=true;S.has=null;
  d.sg.gain.cancelScheduledValues(now);d.sg.gain.setTargetAtTime(0,now,.004);if(d.ts.bus)d.ts.bus.gain.setTargetAtTime(0,now,.004)}
 else{if(S.has!==d.st){m.buf=[d.scBuf[0].slice(),d.scBuf[1].slice()];tr.push(m.buf[0].buffer,m.buf[1].buffer);S.has=d.st}
  S.rad=false;S.was=!d.aC.paused;d.aC.pause();m.pos=S.pos=d.aC.currentTime*ctx.sampleRate}
 S.n.port.postMessage(m,tr);S.on=true;platBtn();return true}
function scMove(i,secs){const S=decks[i].sc;if(S&&S.on)S.n.port.postMessage({move:secs})}
// les boutons « une touche »
function scPat(i,k){const d=decks[i];if(!on||!ctx){setStatus("Appuie sur ALLUMER d’abord.");return false}
 const b=d.bpm>60&&d.bpm<190?60/d.bpm:.5;
 const P={va:{k:"va",T:b/2,A:.22,D:b*2},ha:{k:"ha",T:b,A:.3,D:b*2},vite:{k:"va",T:b/4,A:.08,D:b*1.5},rew:{k:"rew",D:.8},frein:{k:"frein",D:1.1}}[k];
 if(!scBegin(i,P))return false;
 const p=plt[i];p.el.classList.add("dn");clearTimeout(p.pt);p.pt=setTimeout(()=>{if(p.id===null)p.el.classList.remove("dn")},P.D*1000);return true}
const scNon=i=>{const d=decks[i];setStatus(!on?"Appuie sur ALLUMER d’abord.":!d.st?"Mets d’abord un poste ou une chanson sur la platine "+NAMES[i]+".":loc(d)?"Je prépare ta chanson pour le scratch : réessaie dans un instant.":d.mode==="cors"?"Encore une ou deux secondes : la platine "+NAMES[i]+" se prépare.":"Ce poste ne laisse pas toucher à son son : essaie un autre poste.")};
function platBtn(){plt.forEach(p=>{const d=decks[p.i],k=scKind(d),w=p.el.parentElement;w.classList.toggle("pret",k==="radio"||k==="file")})}
[0,1].forEach(i=>{const w=plt[i].el.parentElement;
 w.querySelectorAll(".scbtn").forEach(b=>b.onclick=()=>{if(!scPat(i,b.dataset.sc))scNon(i)});
 const z=w.querySelector(".sstrip");let id=null,x0=0,y0=0,xl=0,go=false,tm=null;
 const start=()=>{if(go||id===null)return;clearTimeout(tm);if(scBegin(i,null)){go=true;z.classList.add("dn")}else{scNon(i);id=null}};
 z.addEventListener("pointerdown",e=>{if(id!==null)return;id=e.pointerId;x0=xl=e.clientX;y0=e.clientY;go=false;try{z.setPointerCapture(id)}catch(x){}tm=setTimeout(start,140)});
 z.addEventListener("pointermove",e=>{if(e.pointerId!==id)return;if(!go){const dx=Math.abs(e.clientX-x0);if(dx<4||dx<Math.abs(e.clientY-y0))return;start();if(!go)return}
  const dx=e.clientX-xl;xl=e.clientX;if(dx)scMove(i,dx/Math.max(120,z.clientWidth)*1.6)});
 const end=e=>{if(e.pointerId!==id)return;clearTimeout(tm);id=null;if(go){go=false;z.classList.remove("dn");scEnd(i)}};
 z.addEventListener("pointerup",end);z.addEventListener("pointercancel",end);z.addEventListener("lostpointercapture",end);
 z.addEventListener("keydown",e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;e.preventDefault();if(scBegin(i,null)){scMove(i,e.key==="ArrowRight"?.18:-.18);setTimeout(()=>{if(id===null)scEnd(i)},260)}else scNon(i)})});
/* le globe (morceaux/globe.js) passe par ici pour jouer un poste */
window.rmRadioPoste={jouer(p){let s=allSt().find(e=>e.u===p.u);if(!s){s={n:p.n,f:null,u:p.u,r:"gen",g:"monde",tg:[]};extras.push(s)}if(!on){$("power").click();clearTimeout(dwellT);dwellT=null}if(!on)return"avis";if(uiMode==="adv")loadDeck(decks[tgt],s,false);else simpPlay(s);return"ok"},
 etat(){const d=decks.find(d=>d.st&&d.st===decks[audible()].st)||decks[0],s=d.st;return s&&on?{u:s.u,n:s.n,ok:!!d.ok,panne:!!d.bad}:{}},arreter(){const d=decks[audible()];if(d&&d.st)stopDeck(d,true);renderDecks()},favoris:()=>favs(),favori(p){let s=allSt().find(e=>e.u===p.u)||{n:p.n,f:null,u:p.u,r:"gen",g:"monde",tg:[]};toggleFav(s.n,s)}};
window.__radioScratch={prep:()=>{if(ctx){scLoad();decks.forEach(d=>{if(loc(d))scPrep(d)})}},etat:()=>[0,1].map(i=>({kind:scKind(decks[i]),on:!!(decks[i].sc&&decks[i].sc.on),pos:decks[i].sc?decks[i].sc.pos:0,sg:decks[i].sg?decks[i].sg.gain.value:null,niv:decks[i].an?(()=>{const f=new Float32Array(decks[i].an.fftSize);decks[i].an.getFloatTimeDomainData(f);return Math.round(Math.sqrt(f.reduce((t,x)=>t+x*x,0)/f.length)*1000)/1000})():null}))};
function platUpd(){platBtn();plt.forEach(p=>{const d=decks[p.i],sp=!!(d.st&&live(d)&&!d.paused),tx=!d.st?"Pas de musique ici":d.cued?"Musique en attente":loc(d)?"Vrai scratch · "+d.st.n.slice(0,16):scKind(d)?"Vrai scratch · "+d.st.n.slice(0,16):d.mode==="cors"?"Presque prêt…":"Ce poste : bruit seulement",m=tx+"|"+sp;
 if(m===p.memo)return;p.memo=m;$("pld"+p.i).textContent=tx;p.el.classList.toggle("on",sp)})}
decks.forEach(d=>{$("fv"+d.i).onclick=()=>{const s=d.st;if(s&&!s.local)toggleFav(s.n,s)}});
decks.forEach(d=>{const el=$("e"+d.i+"3");el.oninput=()=>{d.bal=Number(el.value);if(d.pn)d.pn.pan.value=d.bal/100};el.ondblclick=()=>{el.value=0;el.oninput()}});
// effets généraux : salle (réverb), robot, hachoir, filtre DJ
const EFN={rev:["revb","🏛 Salle : "],robot:["robb","🤖 Robot : "],gate:["gatb","✂️ Hachoir : "]};
function efSet(k,v){efv[k]=v;const b=$(EFN[k][0]);b.textContent=EFN[k][1]+(v?"oui":"non");b.classList.toggle("on",v);if(!ctx)return;const t=ctx.currentTime;
 if(k==="rev")revSend.gain.setTargetAtTime(v?.55:0,t,.05);else if(k==="robot")ringSend.gain.setTargetAtTime(v?.9:0,t,.05);
 else{gateG.gain.setTargetAtTime(v?.5:1,t,.02);gateDepth.gain.setTargetAtTime(v?.5:0,t,.02)}}
Object.keys(EFN).forEach(k=>{$(EFN[k][0]).onclick=()=>{if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}efSet(k,!efv[k])}});
function fltSet(v){efv.flt=v;$("fltl").textContent=v===0?"normal":v<0?"sourd "+(-v)+" %":"aigu "+v+" %";if(!ctx)return;const t=ctx.currentTime;
 filtL.frequency.setTargetAtTime(v<0?22000*Math.pow(200/22000,-v/100):22000,t,.03);filtH.frequency.setTargetAtTime(v>0?10*Math.pow(400,v/100):10,t,.03);
 filtL.Q.value=v<0?2:.7;filtH.Q.value=v>0?2:.7}
$("fltv").oninput=e=>fltSet(Number(e.target.value));$("fltv").ondblclick=()=>{$("fltv").value=0;fltSet(0)};
// MES SONS : échantillonneur (micro, fichier, capture du mix). Gardé seulement dans cet appareil (IndexedDB), rien n'est envoyé en ligne.
const SMN=8,SMAX_REC=20,SMAX=30;
const smp=Array.from({length:SMN},(_,k)=>({k,name:"",buf:null,vol:1,loop:false,src:null,g:null,wav:null}));
$("spads").innerHTML=smp.map(p=>'<button class="pad sp" data-k="'+p.k+'" aria-label="Pad '+(p.k+1)+'"><b>'+(p.k+1)+'</b><span id="rd-spn'+p.k+'">vide</span></button>').join("");
const smHelp=t=>{$("smhelp").textContent=t};
function smUi(){smp.forEach(p=>{const b=document.querySelector('#rd-spads .pad[data-k="'+p.k+'"]');b.classList.toggle("fill",!!p.buf);b.classList.toggle("sel",smSet&&p.k===smSel);b.classList.toggle("pl",!!p.src);b.classList.toggle("lp",p.loop&&!!p.buf);$("spn"+p.k).textContent=p.buf?(p.name||"Son "+(p.k+1)):"vide"});
 $("smed").hidden=!smSet;$("smset").textContent="⚙️ Régler un pad : "+(smSet?"oui":"non");$("smset").classList.toggle("on",smSet);
 $("smrec").textContent=smRec&&smRec.kind==="mic"?"⏹ Arrêter ("+smRec.sec+" s)":"🎙 Enregistrer ma voix";$("smcap").textContent=smRec&&smRec.kind==="mix"?"⏹ Arrêter ("+smRec.sec+" s)":"🎚 Capturer le mix";
 $("smrec").classList.toggle("on",!!smRec&&smRec.kind==="mic");$("smcap").classList.toggle("on",!!smRec&&smRec.kind==="mix")}
function smEdUi(){const p=smp[smSel];$("smti").textContent="Pad "+(smSel+1)+" · "+(p.buf?(p.name||"son enregistré")+" ("+p.buf.duration.toFixed(1)+" s)":"vide");$("smnm").value=p.name;$("smvol").value=Math.round(p.vol*100);$("smloop").textContent="🔁 Boucle : "+(p.loop?"oui":"non");$("smloop").classList.toggle("on",p.loop)}
function smPick(k){smSel=k;smEdUi();smUi()}
function smStopPad(p){if(!p.src)return;const s=p.src,g=p.g;p.src=null;try{g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.015);s.stop(ctx.currentTime+.09)}catch(e){}}
function smStopAll(){if(ctx)smp.forEach(smStopPad);smUi()}
function smPlay(p,o){o=o||{};if(p.src&&p.loop){smStopPad(p);smUi();return null}smStopPad(p);p.hs=null;
 const s=ctx.createBufferSource(),g=ctx.createGain(),hold=!!o.hold&&!p.loop,rate=1/Math.max(.5,fxD);
 s.buffer=p.buf;s.loop=p.loop||hold;s.playbackRate.value=rate;g.gain.value=p.vol*fxI*pf(o.p);s.connect(g);g.connect(smBus);
 if(fxE>0&&dly){const es=ctx.createGain();es.gain.value=Math.min(1,fxE*.9);g.connect(es);es.connect(dly)}
 p.src=s;p.g=g;if(hold)p.hs={s,g,t0:performance.now(),nat:p.buf.duration/rate};
 s.onended=()=>{if(p.src===s)p.src=null;smUi()};s.start();smUi();return p.hs?p:null}
function smRelease(p){const h=p.hs;if(!h||p.src!==h.s)return;p.hs=null;if((performance.now()-h.t0)/1000<h.nat){try{h.s.loop=false}catch(e){}}else smStopPad(p)}
function smTap(k,o){if(!on||!ctx){setStatus("Appuie sur ALLUMER d’abord.");smHelp("Appuie sur ALLUMER (en haut) avant d’utiliser les pads.");return}ctx.resume();const p=smp[k];
 if(!p.buf){smSet=true;smPick(k);smHelp("Pad "+(k+1)+" vide : enregistre ta voix, importe un son ou capture le mix.");return}
 if(smSet)smPick(k);return smPlay(p,o)}
$("spads").addEventListener("pointerdown",e=>{const b=e.target.closest(".pad");if(!b)return;e.preventDefault();if(kmOn){kmPick("sm_"+(+b.dataset.k+1));return}holdPad("p"+e.pointerId,"sm_"+(+b.dataset.k+1),{p:prs(e),hold:fxH})});
$("spads").addEventListener("click",e=>{const b=e.target.closest(".pad");if(b&&e.detail===0){if(kmOn)kmPick("sm_"+(+b.dataset.k+1));else holdPad("c"+b.dataset.k,"sm_"+(+b.dataset.k+1),{})}});
$("smset").onclick=()=>{smSet=!smSet;if(smSet)smEdUi();smUi()};
$("smstop").onclick=smStopAll;
// stockage local
function idb(){return new Promise((res,rej)=>{if(!window.indexedDB){rej();return}const r=indexedDB.open("rm_sampler_v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("pads");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function dbRun(mode,f){try{const db=await idb();return await new Promise((res,rej)=>{const t=db.transaction("pads",mode),st=t.objectStore("pads");const out=f(st);t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}catch(e){return null}}
const smSaveT={};
function smSave(p,now){clearTimeout(smSaveT[p.k]);const go=()=>{if(p.wav)dbRun("readwrite",st=>st.put({name:p.name,vol:p.vol,loop:p.loop,wav:p.wav},p.k))};if(now)go();else smSaveT[p.k]=setTimeout(go,500)}
async function smLoad(){if(smLoaded)return;smLoaded=true;
 const rows=await dbRun("readonly",st=>{const q=st.getAll(),kk=st.getAllKeys();return{q,kk}});if(!rows||!rows.q.result)return;let n=0;
 for(let i=0;i<rows.kk.result.length;i++){const p=smp[rows.kk.result[i]],v=rows.q.result[i];if(!p||!v||!v.wav)continue;
  try{p.buf=await ctx.decodeAudioData(v.wav.slice(0));p.wav=v.wav;p.name=v.name||"";p.vol=v.vol==null?1:v.vol;p.loop=!!v.loop;n++}catch(e){}}
 smUi();smEdUi();if(n)smHelp(n+" son"+(n>1?"s":"")+" retrouvé"+(n>1?"s":"")+" sur cet appareil.")}
function toWav(b){const nc=Math.min(2,b.numberOfChannels),n=b.length,sr=b.sampleRate,ab=new ArrayBuffer(44+n*nc*2),v=new DataView(ab);
 const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};w(0,"RIFF");v.setUint32(4,36+n*nc*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,nc,true);v.setUint32(24,sr,true);v.setUint32(28,sr*nc*2,true);v.setUint16(32,nc*2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*nc*2,true);
 const ch=[];for(let c=0;c<nc;c++)ch.push(b.getChannelData(c));let o=44;for(let i=0;i<n;i++)for(let c=0;c<nc;c++){const s=Math.max(-1,Math.min(1,ch[c][i]));v.setInt16(o,s<0?s*32768:s*32767,true);o+=2}return ab}
function smCut(b,from,to){const sr=b.sampleRate,a=Math.max(0,Math.floor(from*sr)),z=Math.min(b.length,Math.floor(to*sr)),len=Math.max(1,z-a),nc=Math.min(2,b.numberOfChannels),o=ctx.createBuffer(nc,len,sr);
 for(let c=0;c<nc;c++)o.copyToChannel(b.getChannelData(c).subarray(a,a+len),0===c?0:c);return o}
function smPrep(b,voice){let a=0,z=b.length,pk=0;const nc=Math.min(2,b.numberOfChannels),ch=[];for(let c=0;c<nc;c++)ch.push(b.getChannelData(c));
 if(voice){const th=.03;for(a=0;a<b.length;a++){let hit=false;for(let c=0;c<nc;c++)if(Math.abs(ch[c][a])>th){hit=true;break}if(hit)break}a=Math.max(0,a-Math.floor(b.sampleRate*.02));if(a>=b.length-100)a=0;
  for(z=b.length-1;z>a;z--){let hit=false;for(let c=0;c<nc;c++)if(Math.abs(ch[c][z])>th){hit=true;break}if(hit)break}z=Math.min(b.length,z+Math.floor(b.sampleRate*.05))}
 const o=smCut(b,a/b.sampleRate,z/b.sampleRate);
 if(voice){for(let c=0;c<o.numberOfChannels;c++){const x=o.getChannelData(c);for(let i=0;i<x.length;i++)if(Math.abs(x[i])>pk)pk=Math.abs(x[i])}
  if(pk>.01&&pk<.85){const g=Math.min(8,.9/pk);for(let c=0;c<o.numberOfChannels;c++){const x=o.getChannelData(c);for(let i=0;i<x.length;i++)x[i]*=g}}}
 return o}
function smAssign(p,buf,name){smStopPad(p);p.buf=buf;p.wav=toWav(buf);if(name!=null)p.name=name.slice(0,14);smSave(p,true);smEdUi();smUi()}
// enregistrement : micro ou mix
function smRecStop(){if(!smRec)return;try{smRec.mr.stop()}catch(e){}}
async function smStart(kind){
 if(smRec){smRecStop();return}
 if(!on||!ctx){smHelp("Appuie sur ALLUMER (en haut) d’abord.");return}
 if(!legalGate()){smHelp("Lis d’abord l’avis (plus haut, près du bouton d’enregistrement).");return}
 if(typeof MediaRecorder==="undefined"){smHelp("L’enregistrement n’est pas disponible sur cet appareil.");return}
 ctx.resume();let stream,own=false;
 try{if(kind==="mic"){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){smHelp("Ce navigateur ne peut pas utiliser le micro ici.");return}stream=await navigator.mediaDevices.getUserMedia({audio:true});own=true}else stream=recDest.stream}
 catch(e){smHelp("Micro refusé ou introuvable. Autorise le micro pour ce site dans ton navigateur, puis réessaie.");return}
 const types=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"],mt=types.find(t=>MediaRecorder.isTypeSupported(t))||"",pad=smp[smSel],max=kind==="mic"?SMAX_REC:SMAX,ch=[];
 let mr;try{mr=new MediaRecorder(stream,mt?{mimeType:mt}:undefined)}catch(e){if(own)stream.getTracks().forEach(t=>t.stop());smHelp("Impossible de démarrer l’enregistrement.");return}
 const r=smRec={mr,kind,pad,sec:0,t0:performance.now()};
 r.tm=setInterval(()=>{r.sec=Math.floor((performance.now()-r.t0)/1000);smUi();if(r.sec>=max)smRecStop()},250);
 mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
 mr.onstop=async()=>{clearInterval(r.tm);if(own)stream.getTracks().forEach(t=>t.stop());smRec=null;smUi();
  try{const blob=new Blob(ch,{type:mr.mimeType||mt||"audio/webm"});if(blob.size<200)throw 0;const raw=await ctx.decodeAudioData(await blob.arrayBuffer());
   const cut=smPrep(raw,true);smAssign(pad,cut,pad.name||(kind==="mic"?"Ma voix":"Mix"));smHelp("Pad "+(pad.k+1)+" : son enregistré ("+cut.duration.toFixed(1)+" s). Touche le pad pour l’entendre.")}
  catch(e){smHelp("Rien n’a pu être enregistré. Réessaie.")}};
 mr.start();smHelp(kind==="mic"?"Parle ou fais ton bruit maintenant… (touche « Arrêter » quand tu as fini, "+max+" s maximum). Un casque évite que la musique entre dans le micro.":"Capture du mix en cours… touche « Arrêter » pour finir ("+max+" s maximum).");smUi()}
$("smrec").onclick=()=>{if(smRec&&smRec.kind!=="mic")return;smStart("mic")};
$("smcap").onclick=()=>{if(smRec&&smRec.kind!=="mix")return;smStart("mix")};
// importer un son ou une chanson (30 s gardées, à partir du début choisi)
$("smimp").onclick=()=>{if(!on||!ctx){smHelp("Appuie sur ALLUMER (en haut) d’abord.");return}if(!legalGate()){smHelp("Lis d’abord l’avis (plus haut, près du bouton d’enregistrement).");return}$("smfile").click()};
$("smfile").onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
 if(f.size>60*1048576){smHelp("Ce fichier est trop gros (60 Mo maximum). Choisis un fichier plus court.");return}
 smHelp("Lecture du fichier…");const pad=smp[smSel];
 try{const raw=await ctx.decodeAudioData(await f.arrayBuffer());let off=Math.max(0,Number($("smoff").value)||0),note="";
  if(off>=raw.duration-.5){off=0;note=" (le début demandé dépassait la durée : j’ai pris le début du fichier)"}
  const cut=smCut(raw,off,off+SMAX),nm=f.name.replace(/\.[^.]+$/,"");
  smAssign(pad,cut,nm);smHelp("Pad "+(pad.k+1)+" : "+Math.round(cut.duration)+" s gardées"+(raw.duration>off+SMAX+1?" (les "+SMAX+" s à partir de "+Math.round(off)+" s)":"")+"."+note)}
 catch(err){smHelp("Cet appareil ne peut pas lire ce fichier (format non pris en charge).")}};
$("smnm").oninput=e=>{const p=smp[smSel];p.name=e.target.value.slice(0,14);$("spn"+p.k).textContent=p.buf?(p.name||"Son "+(p.k+1)):"vide";smSave(p)};
$("smvol").oninput=e=>{const p=smp[smSel];p.vol=e.target.value/100;if(p.src&&p.g)p.g.gain.setTargetAtTime(p.vol,ctx.currentTime,.02);smSave(p)};
$("smloop").onclick=()=>{const p=smp[smSel];p.loop=!p.loop;if(p.src)p.src.loop=p.loop;smEdUi();smUi();smSave(p)};
$("smclr").onclick=()=>{const p=smp[smSel];if(!p.buf)return;if(ctx)smStopPad(p);p.buf=null;p.wav=null;p.name="";p.loop=false;p.vol=1;dbRun("readwrite",st=>st.delete(p.k));smEdUi();smUi();smHelp("Pad "+(p.k+1)+" vidé.")}
// ---- avis important : à accepter une fois (gardé dans l'appareil seulement) ----
const LGK="rm_legal_v2";let legal=false;try{legal=localStorage.getItem(LGK)==="1"}catch(e){}
// l’écran d’avis de l’entrée du site inclut déjà « Ton ouïe et ton matériel » : une fois accepté là, on ne le redemande pas ici
try{window.addEventListener("rm-legal-accepted",()=>{legal=true;try{lgUi()}catch(e){}})}catch(e){}
function lgUi(){const b=$("lg");b.classList.toggle("ok",legal);if(!legal)b.classList.remove("open");$("lgt").textContent=legal?"ℹ️ Avis et conditions · lu ✅":"⚖️ AVIS IMPORTANT · à lire avant d’enregistrer ou d’ajouter ta musique";$("lgo").hidden=legal;$("lgt").setAttribute("aria-expanded",legal?String(b.classList.contains("open")):"true")}
$("lgt").onclick=()=>{if(!legal)return;$("lg").classList.toggle("open");lgUi()};
$("lgo").onclick=()=>{legal=true;try{localStorage.setItem(LGK,"1")}catch(e){}lgUi();setStatus("Merci ! Tu peux maintenant enregistrer et ajouter ta musique.");if(/^Lis d’abord l’avis/.test($("smhelp").textContent))smHelp("Merci ! Touche un pad pour y mettre un son.")};
$("lgf").onclick=()=>{selectTab("guide");const g=document.querySelector("#rd-guide details.lgl");if(g){g.open=true;if(window.rmPane)window.rmPane(g);g.scrollIntoView({block:"start",behavior:"smooth"})}};
// ---- avis « ouïe et matériel » : à accepter (case à cocher) avant d'allumer la radio la première fois sur cet appareil ----
function safeAsk(){
 let e=document.getElementById("rd-safe");
 if(!e){e=document.createElement("div");e.id="rd-safe";e.hidden=true;e.setAttribute("role","dialog");e.setAttribute("aria-modal","true");e.setAttribute("aria-labelledby","rd-safet");
  e.innerHTML='<div class="sfc"><h3 id="rd-safet">⚠️ Avant d’allumer : ton ouïe et tes haut-parleurs</h3><ul>'
   +'<li>Commence avec le <b>volume bas</b> (sur la radio et sur ton appareil), puis monte doucement.</li>'
   +'<li>Un <b>volume fort</b>, l’<b>égaliseur</b> (graves, aigus), les <b>effets</b>, la <b>balance</b> et le <b>carré de l’auto</b> peuvent <b>abîmer ton ouïe</b> (surtout avec un casque) ou <b>faire sauter un haut-parleur</b>, un casque, un amplificateur ou un autoradio.</li>'
   +'<li><b>Les enfants</b> : seulement avec un adulte à côté.</li>'
   +'<li>Tu règles tout <b>à tes risques</b>. <b>Le Coin des Voisins et la personne qui gère le site ne sont en aucun cas responsables</b> des dommages à l’ouïe, au matériel ou autres, dans la mesure permise par la loi.</li>'
   +'<li>Les conditions complètes sont dans la version Avancée, onglet Guide.</li></ul>'
   +'<label class="sfk"><input type="checkbox" id="rd-sfk"><span>J’ai lu et j’accepte</span></label>'
   +'<div class="sfb"><button type="button" id="rd-sfc">Annuler</button><button type="button" id="rd-sfo" disabled>✅ J’accepte et j’allume</button></div></div>';
  document.body.appendChild(e);
  const k=document.getElementById("rd-sfk"),o=document.getElementById("rd-sfo"),c=document.getElementById("rd-sfc");
  const close=()=>{e.hidden=true;try{if(safeFrom&&safeFrom.focus)safeFrom.focus({preventScroll:true})}catch(x){}};
  k.onchange=()=>{o.disabled=!k.checked};
  c.onclick=()=>{close();setStatus("La radio reste éteinte. Touche ALLUMER quand tu es prêt.")};
  o.onclick=()=>{if(!k.checked)return;legal=true;try{localStorage.setItem(LGK,"1")}catch(x){}lgUi();close();$("power").click()};
  e.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();c.onclick();return}
   if(ev.key==="Tab"){const f=[k,c,o].filter(x=>!x.disabled),i=f.indexOf(document.activeElement);if(!f.length)return;ev.preventDefault();f[(i+(ev.shiftKey?-1:1)+f.length)%f.length].focus()}});
 }
 safeFrom=document.activeElement;
 document.getElementById("rd-sfk").checked=false;document.getElementById("rd-sfo").disabled=true;e.hidden=false;
 try{document.getElementById("rd-sfk").focus({preventScroll:true})}catch(x){}}
function legalGate(){if(legal)return true;const b=$("lg");if(window.rmPane)window.rmPane(b);b.scrollIntoView({block:"center",behavior:"smooth"});b.classList.remove("pulse");void b.offsetWidth;b.classList.add("pulse");setStatus("Lis l’avis près du bouton d’enregistrement, puis touche « J’ai compris ».");return false}
lgUi();
// ---- Aide : touche ❓, puis touche ou survole un bouton pour lire à quoi il sert (rien ne se déclenche) ----
const HP=[],root=document.getElementById("rd-root"),FXH={horn:"Une corne de brume (un accord).",siren:"Une sirène qui monte et descend.",laser:"Un tir laser qui plonge vers le grave.",rise:"Une montée de tension qui s’intensifie, pour annoncer un « drop ».",boom:"Un gros impact grave.",kick:"Un coup de grosse caisse.",clap:"Un claquement de mains.",scr:"Un bruit de scratch de disque.",rew:"Un bruit de rembobinage de cassette.",stab:"Un accord de synthé court et sec.",wob:"Une basse « wobble » (style dubstep).",snare:"Une caisse claire.",hat:"Un charley (petite cymbale).",bell:"Une cloche.",water:"Une goutte d’eau.",zap:"Un zap électrique."};
const R=(re,n,t)=>{const x=new RegExp("^(?:"+re+")$");HP.push([el=>{const i=el.id;return i&&i.slice(0,3)==="rd-"?i.slice(3).match(x):null},n,t])};
const Cs=(sel,n,t)=>HP.push([el=>el.matches(sel)?[el.id,el.id&&el.id.slice(-1)]:null,n,t]);
const LT=m=>NAMES[+m[1]];
R("power","Allumer / Éteindre","Met la radio en marche ou l’arrête. Rien ne joue tant qu’elle n’est pas allumée.");
R("helpb","Aide","Allumée, elle te dit à quoi sert chaque bouton quand tu le touches ou que tu passes dessus (rien ne se déclenche). Retouche-la pour fermer l’aide.");
R("hbx|hbt|hbd|hbar","Bulle d’aide","Ici s’écrit l’explication du bouton touché. Touche ✖ pour fermer l’aide.");
R("dn(\\d)",m=>"Nom de la platine "+LT(m),"Le poste de radio ou la musique qui joue sur cette platine.");
R("gy(\\d)",m=>"Style de la platine "+LT(m),"Le style de musique du poste qui joue : celui que tu as choisi dans « Styles », sinon celui que le poste annonce. Certains postes n’en indiquent aucun.");
R("gcur|gcurt|gchg","Style choisi","Le style que tu as choisi. Les postes de ce style sont juste en dessous. Touche « Changer de style » pour rouvrir la liste des styles.");
R("dock","Mini-console","Reste en bas de l’écran quand tu es loin des platines : A et B (pause ou lecture), le mélange A–B et le volume.");
Cs("#rd-dock .dka",m=>"Platine "+NAMES[+m[1]]+" (mini-console)",()=>"Montre ce qui joue sur cette platine. Touche pour mettre en pause ou relancer.");
R("kx","Mélange A–B (mini-console)","Glisse vers A ou vers B pour choisir ce qu’on entend. Même réglage que le mélange plus haut.");
R("kv","Volume général (mini-console)","Le volume de toute la radio. Même réglage que « Volume » dans les réglages généraux.");
R("padp|pdd","Carré de l’auto","Glisse le point où tu veux dans le carré, même en oblique (la croix sert seulement de repère) : à gauche ou à droite, le son va vers l’enceinte de ce côté ; vers le haut ou le bas, vers l’avant ou l’arrière. Les 4 petites enceintes s’allument selon l’endroit. Avec 2 haut-parleurs ou des écouteurs, l’avant/arrière est simulé (devant = son plus clair, derrière = plus feutré). Double-touche pour revenir au centre.");
R("pdon","Carré : actif ou inactif","Inactif : le carré est figé et le son reste pareil partout. Actif : tu peux glisser le point. Il repart toujours au centre, inactif.");
R("pdc","Remettre au centre","Ramène le point au milieu : le son est pareil partout.");
R("pdk","Garder ma position","Coché : la prochaine fois que tu ouvres la radio, le carré est comme tu l’as laissé. Décoché : il repart au centre.");
R("lockb|dklk|slk","Verrou","🔒 : les curseurs, les pads, les effets et les plateaux ne réagissent plus au toucher, pour que tu puisses faire défiler la page sans rien accrocher. 🔓 : tout réagit. Ton choix est gardé sur cet appareil. Une table MIDI marche toujours.");
R("tl(\\d)|stl","Revenir au direct","Reviens à ce que la radio joue en ce moment. Quand le bouton est rouge, tu es déjà en direct.");
Cs(".tsb[data-b]","Reculer ou avancer dans la toune","⏪ recule de 10 secondes jusqu’à 1 heure dans ce que le poste a joué depuis que tu l’as mis ; ⏩ avance vers le direct. Ça dure tant que tu ne changes pas de poste, ne mets pas en pause et n’éteins pas la radio. Marche seulement avec les postes qui laissent analyser le son. Tout reste dans ton appareil, rien n’est envoyé en ligne. Sur un appareil qui ne sait pas compresser le son, la mémoire est limitée à 5 minutes.");
R("tk(\\d)","Remonter dans le temps","Glisse vers la gauche pour reculer dans ce que le poste a joué depuis que tu l’as mis. Tout à droite : le direct.");
R("ti(\\d)|stsi|tr(\\d)|sts","Retard sur le direct","Montre de combien tu es en retard sur la radio en direct, ou combien de temps est gardé en mémoire.");
R("bp(\\d)","BPM (tempo)","La vitesse de la musique, en battements par minute. Elle se calcule en écoutant la grosse caisse : elle apparaît après quelques secondes sur un rythme régulier.");
R("dl(\\d)","Voyant de lecture","Vert : cette platine joue. Éteint : vide, en pause ou en attente.");
R("dt(\\d)","Titre","Le titre de la chanson, quand le poste le donne.");
R("wf(\\d)",m=>"Analyseur de la platine "+LT(m),"Montre le son en direct : barres de couleur (graves à gauche, aigus à droite) et ondes graves / médiums / aigus. Ça s’illumine sur la grosse caisse et sur les « drops ». Sur ta musique perso : glisse le doigt de gauche à droite pour scratcher.");
R("ds(\\d)",m=>"Choisir un poste pour "+LT(m),"Liste des postes de radio : choisis-en un pour le mettre sur cette platine.");
R("dp(\\d)",m=>"Lecture / Pause · platine "+LT(m),"Arrête ou relance cette platine. Sur une radio en direct, ça coupe le son et le remet.");
R("de(\\d)",m=>"Éjecter · platine "+LT(m),"Vide cette platine (arrête le poste ou la musique).");
R("dc(\\d)","Copier le titre","Copie le titre qui joue pour le chercher ou le noter.");
R("df(\\d)",m=>"Charger un fichier · platine "+LT(m),"Choisis une musique de ton appareil. Elle reste sur ton appareil : rien n’est envoyé en ligne.");
R("dg(\\d)","Niveau réel","La force de cette platine dans le mix : crossfader × volume de la platine.");
R("db(\\d)","Information","Un message sur cette platine (par exemple si les réglages de son ne marchent pas pour ce poste).");
R("dk(\\d)",m=>"Platine "+LT(m),"Joue un poste de radio ou une musique de ton appareil. Deux platines, A et B, pour passer de l’une à l’autre.");
R("lc(\\d)","Outils de ta musique perso","Position, vitesse, repères, synchro et scratch pour une musique de ton appareil.");
R("l[tl](\\d)","Temps","Temps écoulé à gauche, temps restant à droite.");
R("sk(\\d)","Position dans la piste","Glisse pour aller à un autre endroit de la musique.");
R("s[pv](\\d)",m=>"Vitesse (pitch) · platine "+LT(m),"Accélère ou ralentit la musique de −16 % à +16 %, comme le curseur de tempo d’une table. Sert à accorder le tempo avec l’autre platine.");
R("cu(\\d)","CUE (repère de départ)","En lecture : revient au repère et met en pause. En pause ailleurs : place le repère ici. En pause sur le repère : garde le doigt appuyé pour écouter, relâche pour revenir. Pour ta musique perso.");
R("h(\\d)(\\d)",m=>"Repère rapide "+(+m[2]+1),"Premier appui : mémorise l’endroit où tu es (le bouton s’allume). Ensuite : revient tout de suite à cet endroit. Pour ta musique perso.");
R("hx(\\d)","Effacer les repères","Efface les 4 repères rapides et le CUE de cette platine.");
R("sy(\\d)","SYNC (synchroniser)","Règle la vitesse de ta musique pour avoir le même BPM que l’autre platine. Il faut que les deux jouent depuis quelques secondes (le BPM doit s’afficher). Ça règle le tempo, pas le placement exact des temps.");
R("sm(\\d)","Mode scratch","Allumé : la molette de ta table (ou ton doigt sur l’onde) gratte le disque comme un vinyle. Éteint : la molette freine un peu en lecture et cherche dans la piste en pause.");
R("e(\\d)(\\d)",m=>["Aigus","Médiums","Graves","Balance","Volume"][+m[2]]+" · platine "+LT(m),m=>["Les sons aigus (voix, cymbales) de cette platine : monte ou baisse de −12 à +12.","Les sons moyens (voix, guitares) de cette platine : monte ou baisse de −12 à +12.","Les sons graves (basse, grosse caisse) de cette platine : monte ou baisse de −12 à +12.","Pousse le son de cette platine vers la gauche ou la droite. Double-clic : retour au centre.","La force de cette platine dans le mélange. Double-clic : retour au maximum."][+m[2]]);
R("xf","Crossfader (mélange A ↔ B)","À gauche : seulement la platine A. À droite : seulement la B. Au milieu : les deux ensemble.");
R("fadeb","Mixer vers l’autre platine","Fait glisser le mélange tout seul, en douceur, vers l’autre platine.");
R("smartb|smarth","Mix sur le temps","Oui : avant de lancer le fondu, la radio attend le prochain temps ou la prochaine mesure, cale le tempo de ta musique perso sur l’autre platine et échange les graves pendant le fondu. Non : le fondu part tout de suite. Retouche « Mixer » pendant l’attente pour partir sans attendre.");
R("tbl","Petite table","Deux plateaux pour scratcher : des boutons en une touche, une bande à glisser et le plateau rond.");
R("plt(\\d)",m=>"Plateau de scratch "+NAMES[+m[1]],"Glisse le doigt en rond. C’est un vrai scratch, sur la radio comme sur ta musique. Tenir sans bouger arrête le son tant que tu tiens.");
R("fxi|fxil","Intensité des sons","La force des effets et de « Mes sons » : de muet à 150 %. Double-clic : retour à normal.");
R("fxd|fxdl","Durée du son","Raccourcit (jusqu’à moitié) ou allonge (jusqu’à 3 fois) les effets. Pour « Mes sons », allonger joue plus lentement, donc plus grave.");
R("fxe|fxel","Écho des sons","Ajoute un écho qui traîne après chaque effet ou son de pad. À zéro : sans écho. Différent du bouton « Écho » plus bas, qui agit sur tout le mix.");
R("fxh","Tenir pour prolonger","Oui : la sirène, la corne et le wobble durent tant que tu gardes le doigt (ou la touche) appuyé, puis s’éteignent doucement. Les sons de « Mes sons » bouclent tant que tu tiens. Un simple toucher joue la durée normale.");
R("fxr","Tout remettre normal","Remet l’intensité, la durée et l’écho à leur valeur normale et coupe « Tenir pour prolonger ».");
R("recf|recfh","Format du fichier","À choisir avant d’enregistrer. Léger et Haute qualité : petits fichiers WebM. M4A : si ton appareil le permet. FLAC et WAV : sans perte, jusqu’à 10 minutes. Pas de MP3 : un navigateur ne sait pas le fabriquer seul.");
R("recdj|recdjh","Préparer pour un logiciel de DJ","Donne un nom clair au fichier et, en FLAC ou WAV, y met des étiquettes (titre, artiste, titres entendus) pour Rekordbox, Serato DJ, Virtual DJ ou Traktor. Ajoute aussi un bouton pour une liste de lecture .m3u8.");
R("recm","Liste de lecture (.m3u8)","Télécharge une petite liste qui nomme le fichier enregistré. Certains logiciels de DJ savent l’importer.");
R("autob","Auto-mix","Si « oui », la radio change de poste toute seule de temps en temps et mélange les deux en douceur.");
R("fs","Durée du fondu","Combien de temps dure le passage d’une platine à l’autre.");
R("ai","Fréquence de l’auto-mix","Toutes les combien de minutes l’auto-mix change de poste.");
R("xstat|status","Messages","Ici s’écrivent les explications et les messages de la radio.");
R("vubar|vut|vu","Niveau du mix (toujours visible en haut)","La force du son qui sort, à gauche et à droite. Évite le rouge : baisse le volume.");
HP.push([el=>el.matches("#rd-pads .pad")?[0,el.dataset.k]:null,m=>{const f=FX.find(x=>x[0]===m[1]);return"Effet · "+(f?f[2]:"")},m=>(FXH[m[1]]||"Un effet sonore")+" Il s’ajoute à ton mix et à l’enregistrement."]);
HP.push([el=>el.matches("#rd-spads .pad")?[0,el.dataset.k]:null,m=>{const p=smp[+m[1]];return"Mes sons · pad "+(+m[1]+1)+(p.buf?" · "+(p.name||"son"):" · vide")},m=>smp[+m[1]].buf?"Joue ce son. Avec « Boucle », un deuxième appui l’arrête. Touche d’abord « Régler un pad » pour le modifier.":"Pad vide : touche-le pour y mettre un son (ta voix, un fichier ou le mix)."]);
R("kmf|kms","Touches des pads","Les pads se jouent au doigt, avec la touche écrite en bleu dans leur coin, ou avec ta table de mixage.");
Cs("#rd-root .kmt",()=>"Assigner les touches",()=>"Active ce mode, touche un pad, puis appuie sur une lettre ou un chiffre de ton clavier pour l’y associer. Retouche (ou « Terminé ») pour finir.");
Cs("#rd-root .kmd",()=>"Retirer sa touche",()=>"Enlève la touche de clavier du pad choisi.");
Cs("#rd-root .kmi",()=>"Avec ma table",()=>"Puis appuie sur le bouton ou le pad de ta table de mixage qui doit jouer ce pad (la table doit être connectée).");
Cs("#rd-root .kmr",()=>"Touches de départ",()=>"Remet les touches d’origine : 1 à 8 pour Mes sons, Q W E R T Y U I et A S D F G H J K pour les effets.");
Cs("#rd-root .kmx",()=>"Terminé",()=>"Quitte le mode d’assignation : les pads rejouent normalement au toucher.");
R("spads|smp","Mes sons","8 pads qui jouent des sons à toi : ta voix, tes bruits ou un extrait de chanson.");
R("echob","Écho","Ajoute des répétitions du son (écho) à tout le mix.");
R("fxv","Volume des effets","La force des 16 boutons d’effets et des pads « Mes sons ».");
R("revb","Salle (réverbération)","Donne l’impression d’une grande salle : le son résonne.");
R("robb","Robot","Donne un son métallique de robot, surtout aux voix.");
R("gatb","Hachoir","Coupe le son très vite, en rafale (effet « stutter »).");
R("fltv|fltl","Filtre DJ","Au milieu : rien. À gauche : le son devient sourd (graves seulement). À droite : il ne reste que les aigus. Double-clic : retour au milieu.");
R("smset","Régler un pad","Allumé : toucher un pad le choisit pour le modifier (enregistrer, importer, nom, volume, boucle).");
R("smstop","Arrêter les sons","Coupe tous les pads « Mes sons » (par exemple ceux en boucle).");
R("smti","Pad choisi","Le pad que tu es en train de régler.");
R("smrec","Enregistrer ma voix","Touche pour enregistrer avec le micro (20 s maximum), retouche pour arrêter. Le son va sur le pad choisi. Le navigateur demandera la permission d’utiliser le micro.");
R("smcap","Capturer le mix","Enregistre 30 s maximum de ce que tu entends (radios, musique, effets) et le met sur le pad choisi. Retouche pour arrêter avant.");
R("smimp","Importer un son ou une chanson","Choisis un fichier de ton appareil. On garde 30 secondes, à partir du début indiqué à côté.");
R("smoff","Début (secondes)","À quelle seconde du fichier commencer l’extrait de 30 s quand tu importes.");
R("smnm","Nom du pad","Donne un nom court à ce son : il s’écrit sur le pad.");
R("smvol","Volume du pad","La force de ce son : de 0 % à 200 % (il peut être plus fort que l’original).");
R("smloop","Boucle","Allumée : le son tourne en rond jusqu’à ce que tu retouches le pad.");
R("smclr","Vider ce pad","Efface le son de ce pad (de ton appareil aussi).");
R("smhelp","Message","Explications et résultats de « Mes sons ».");
R("recb","Enregistrer le mix","Enregistre tout ce que tu entends (radios, musique, effets, pads), jusqu’à 30 minutes. Retouche pour arrêter, puis télécharge.");
R("recd","Télécharger","Enregistre le fichier du mix sur ton appareil.");
R("tls","Titres entendus","La liste des chansons annoncées par les postes que tu as écoutés.");
R("tcopy","Tout copier","Copie toute la liste des titres.");R("tclear","Effacer la liste","Vide la liste des titres entendus.");
R("vol","Volume général","La force du son de tout le mix.");
R("mb","Graves (général)","Les graves de tout le mix.");R("mt","Aigus (général)","Les aigus de tout le mix.");R("mp","Balance (générale)","Pousse tout le mix vers la gauche ou la droite.");
R("midid","Table de mixage","Pour brancher une table ou un contrôleur DJ (Pioneer, Numark…) et jouer avec ses vrais boutons. Chrome ou Edge seulement.");
R("midic","Connecter ma table","Cherche ta table branchée en USB et applique ses réglages si on la connaît. Autorise l’accès MIDI si le navigateur le demande.");
R("midiw","Configurer pas à pas","Le logiciel te demande une commande à la fois : tu la bouges sur ta table et c’est enregistré.");
R("midist","État de la table","Dit si ta table est détectée et ce qui se passe.");
R("midip","Préréglage de table","Une liste de tables connues avec leurs réglages.");
R("midia","Appliquer ce préréglage","Applique les réglages de la table choisie dans la liste.");
R("midisens","Sensibilité de la molette","Plus haut : la molette réagit plus fort. Plus bas : plus doucement.");
R("midis","Passer / Annuler","Saute la commande demandée, ou arrête la configuration.");
R("midir","Tout effacer","Efface tous les réglages de la table gardés sur ton appareil.");
R("midilast","Dernier signal reçu","Montre le dernier bouton ou curseur bougé sur ta table. Utile pour vérifier qu’elle est reconnue.");
R("midil","Liste des commandes","Chaque ligne est une commande du logiciel avec le bouton de ta table qui la contrôle.");
Cs("#rd-midil .iv",()=>"Inverser le sens",()=>"Si le curseur ou la molette va à l’envers, touche ce bouton pour inverser.");
Cs("#rd-midil .mr button",()=>"🎯 Apprendre",()=>"Touche, puis bouge ou appuie sur la commande de ta table : elle est liée à cette ligne.");
Cs("#rd-midil .mr",()=>"Une commande",()=>"Le nom de la commande du logiciel, et le bouton de ta table qui la contrôle.");
R("phs","Écouteurs (casque)","Écoute une platine dans un casque avant de la mélanger, sans que la salle l’entende.");
R("pha|phb",m=>"Écouteurs · platine "+(m[0]==="pha"?"A":"B"),"Envoie cette platine dans les écouteurs. Il faut d’abord choisir la sortie des écouteurs.");
R("phv","Volume du casque","La force du son dans les écouteurs.");
R("phd","Choisir la sortie des écouteurs","Choisis la deuxième sortie audio (casque, carte son de la table…). Chrome ou Edge sur ordinateur.");
Cs('.ld[data-d="2"]',"Essayer sur la platine C","Essaie ce poste sur C sans toucher à ce qui joue sur A et B. C est muet au départ : touche « Écouter C » pour l’entendre.");
R("clisten","Écouter C ou couper C","Muet au départ. Touche pour entendre C : A et B se mettent alors en sourdine (ils continuent de défiler, sans bruit). Retouche pour revenir à A et B.");
R("chp|chpl","C dans les écouteurs seulement","Envoie C vers la sortie des écouteurs que tu as choisie, pendant que A et B restent sur les haut-parleurs. Ordinateur avec Chrome ou Edge seulement.");
R("csA|csB",m=>"Mettre C sur "+(m[0]==="csA"?"A":"B"),"Envoie le poste de C sur cette platine, avec son historique (tu peux reculer dedans). C se libère. Il peut y avoir un très court blanc au passage.");
R("phst","Écouteurs : état","Dit si la sortie des écouteurs est choisie.");
R("dial|needle","Règle des postes","Glisse le doigt ou la souris dessus pour changer de poste, comme sur une vraie radio.");
R("freq","Fréquence","La fréquence du poste où se trouve la règle.");
R("tgb","Règle → A / B","Choisit sur quelle platine la règle envoie les postes (A ou B). Touche pour changer.");
HP.push([el=>el.matches("#rd-tabs .tab")?[0,el.dataset.t]:null,m=>{const t={mtl:"Montréal",qc:"Québec",gen:"Styles",art:"Artistes",fav:"Favoris",mine:"Ma musique",guide:"Guide",autre:"Ailleurs"}[m[1]];return"Onglet « "+t+" »"},m=>({mtl:"Les postes de radio de la région de Montréal.",qc:"Les postes de radio de la région de Québec.",gen:"Des radios classées par style de musique : hip-hop, rap, house, rock, jazz…",art:"Des postes consacrés à un artiste ou à un groupe (Pink Floyd, Metallica…). Ce sont des postes de fans ou de sélection musicale trouvés sur internet.",fav:"Tes postes préférés (marqués ☆ ou ★). Gardés sur ton appareil. L’auto-mix pige dedans.",mine:"Ta musique à toi (fichiers de ton appareil).",guide:"Le mode d’emploi : la radio et les tables de mixage.",autre:"Des postes d’ailleurs trouvés par la recherche."})[m[1]]]);
R("gq|gqb|gs","Chercher un style, un artiste ou un poste","Écris un style (underground, polka…), un artiste (dans l’onglet 🎤 Artistes) ou le nom d’un poste (CKOI…) et touche Chercher. Touche ensuite ☆ pour le garder dans tes favoris.");
Cs("#rd-genres .chip",()=>tab==="art"?"Artiste":"Style de musique",()=>tab==="art"?"Touche pour chercher des postes consacrés à cet artiste. Ensuite touche A ou B sur le poste voulu.":"Touche pour charger des radios de ce style. Ensuite touche A ou B sur le poste voulu.");
Cs("#rd-genres .cg",()=>tab==="art"?"Famille d’artistes":"Famille de styles",()=>tab==="art"?"Un titre qui regroupe des artistes d’un même genre.":"Un titre qui regroupe des styles proches.");
R("genres","Styles","Touche un style pour charger des radios de ce genre.");
R("addf|mine","Ajouter ma musique","Choisis des fichiers de ton appareil (MP3, M4A, WAV, FLAC…). Ils restent sur ton appareil. Si tu fermes la page, il faudra les rechoisir.");
Cs("#rd-list .grip",()=>"Poignée pour glisser",()=>"Attrape ⠿ et glisse le poste sur la platine A ou B (ou sur les tuiles A / B en bas). Avec une souris, tu peux aussi attraper toute la ligne.");
Cs("#rd-list .ld",()=>"Mettre sur une platine",()=>"Charge ce poste (ou cette musique) sur la platine A ou B, selon la lettre.");
Cs("#rd-list .star",()=>"Favori / Retirer",()=>"☆ : garde ce poste dans tes favoris. ★ : le retire. ✕ : retire une musique de la liste.");
Cs("#rd-list .st",()=>"Un poste",()=>"Touche pour l’écouter : sur la règle des postes, ou sur la platine choisie par « Règle → ». Tu peux aussi le glisser sur la platine A ou B.");
R("list","Liste","Les postes ou les musiques de l’onglet choisi.");
R("guide","Guide","Le mode d’emploi du logiciel et des tables de mixage.");
Cs("#rd-guide summary",()=>"Section du guide",()=>"Touche pour ouvrir ou fermer cette section.");
R("fsb","Plein écran","Agrandit la radio sur tout l’écran (ordinateur ou téléphone) avec la barre du haut et le crossfader toujours visibles. Retouche pour quitter (ou touche Échap).");
R("fv(\\d)","Favori ⭐","Ajoute le poste qui joue à tes favoris (☆ devient ★). Retouche pour le retirer. Les favoris sont gardés sur ton appareil, même ceux trouvés par style ou par recherche.");
R("wz(\\d)",m=>"Forme d’onde · platine "+LT(m),"La musique défile : graves en bleu, médiums en orange, aigus en blanc. La ligne blanche au centre est l’endroit joué. Les traits sont les temps (rouge = début de mesure). Glisse pour reculer ou avancer (scratch). Les drapeaux sont tes repères.");
R("ov(\\d)",m=>"Aperçu de la piste · platine "+LT(m),"Toute la musique en petit. Touche ou glisse pour aller à un autre endroit.");
R("n[mp](\\d)",m=>"Petit coup de "+(m[0][1]==="m"?"frein (−)":"accélérateur (+)"),"Tiens appuyé : la musique ralentit ou accélère un peu, pour caler les temps avec l’autre platine pendant que tu regardes la grille.");
R("lg|lgb","Avis important","Les règles à connaître avant d’enregistrer ou d’ajouter ta musique : droits d’auteur, musique en public, postes de radio, absence de garantie.");
R("lgt","Avis et conditions","Touche pour lire (ou cacher) l’avis important. Il faut l’accepter une fois pour pouvoir enregistrer ou ajouter ta musique.");
R("lgo","J’ai compris","Confirme que tu as lu l’avis. C’est gardé sur ton appareil : le message ne revient plus en grand.");
R("lgf","Conditions complètes","Ouvre le Guide à la page « Avis et conditions d’utilisation » avec tous les détails.");
R("root|rb","Radio du Coin","Une table de mixage à deux platines pour les radios du Québec et ta propre musique. Touche ou passe sur un bouton pour savoir à quoi il sert.");
const hpVal=(v,m,el)=>typeof v==="function"?v(m,el):v;
function helpFor(el){for(let e=el;e&&e!==root.parentElement;e=e.parentElement){for(const h of HP){const m=h[0](e);if(m)return[hpVal(h[1],m,e),hpVal(h[2],m,e),e]}}return null}
function helpTitles(){root.querySelectorAll("[id]").forEach(el=>{if(el.id==="rd-hov"||el.id==="rd-root")return;const r=helpFor(el);if(r&&r[2]===el)el.title=r[0]+" — "+r[1]})}
let helpOn=false,hlEl=null;
function hpShow(el,y){if(y!=null)$("hbar").classList.toggle("tp",y>innerHeight*.5);const r=el&&helpFor(el);if(hlEl)hlEl.classList.remove("hl");hlEl=null;if(!r)return;hlEl=r[2];hlEl.classList.add("hl");$("hbt").textContent=r[0];$("hbd").textContent=r[1]}
function hpAt(x,y){const l=document.elementsFromPoint(x,y);for(const e of l)if(e!==$("hov")&&root.contains(e)&&e!==root)return e;return null}
function helpSet(v){helpOn=v;root.classList.toggle("helping",v);$("hov").hidden=!v;$("hbar").hidden=!v;$("helpb").classList.toggle("on",v);$("helpb").textContent=v?"✖ Fermer l’aide":"❓ Aide";$("helpb").setAttribute("aria-pressed",v?"true":"false");
 if(v){$("hbt").textContent="Mode aide";$("hbd").textContent="Touche ou passe le doigt (ou la souris) sur un bouton : son rôle s’écrit ici. Rien ne se déclenche.";if(!HP.titled){HP.titled=1;helpTitles()}}
 else{if(hlEl)hlEl.classList.remove("hl");hlEl=null}}
// ---- plein écran (ordinateur et téléphone) ----
const fsb=$("fsb"),fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;let fsPseudo=false;
function fsApply(v){root.classList.toggle("fsm",v);if(!v)root.classList.remove("fsx");fsb.textContent=v?"✖ Quitter":"⛶";fsb.classList.toggle("on",v);fsb.setAttribute("aria-label",v?"Quitter le plein écran":"Plein écran")}
async function fsToggle(){if(root.classList.contains("fsm")){fsPseudo=false;if(fsEl()===root){try{await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}fsApply(false);return}
 const rq=root.requestFullscreen||root.webkitRequestFullscreen;
 if(rq){try{await rq.call(root);fsApply(true);return}catch(e){}}
 fsPseudo=true;root.classList.add("fsx");fsApply(true)}
document.addEventListener("fullscreenchange",()=>{if(!fsEl()&&!fsPseudo)fsApply(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&fsPseudo&&!helpOn)fsToggle()});
fsb.onclick=fsToggle;
$("helpb").onclick=()=>helpSet(!helpOn);$("hbx").onclick=()=>helpSet(false);
const hv=$("hov");
hv.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"||e.pointerType==="touch"||e.pointerType==="pen")hpShow(hpAt(e.clientX,e.clientY),e.clientY)});
hv.addEventListener("pointerdown",e=>hpShow(hpAt(e.clientX,e.clientY),e.clientY));
hv.addEventListener("click",e=>{e.preventDefault();hpShow(hpAt(e.clientX,e.clientY),e.clientY)});
hv.addEventListener("contextmenu",e=>e.preventDefault());
root.addEventListener("focusin",e=>{if(helpOn)hpShow(e.target)});
root.addEventListener("keydown",e=>{if(!helpOn)return;if(e.key==="Escape"){helpSet(false);return}if((e.key==="Enter"||e.key===" ")&&e.target!==$("helpb")&&e.target!==$("hbx")){e.preventDefault();e.stopPropagation();hpShow(e.target)}},true);
helpTitles();
$("helpb").addEventListener("pointermove",()=>{if(helpOn)hpShow($("helpb"))});

// ---- forme d'onde en 3 couleurs (graves bleus, médiums orange, aigus blancs), tempo et grille de temps : calculés dans l'appareil ----
// ---- tonalité (notation Camelot, comme dans les logiciels de DJ) : profils de Krumhansl, tout est calculé dans l'appareil ----
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const NMAJ=["Do","Ré♭","Ré","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si♭","Si"],NMIN=["Do","Do♯","Ré","Mi♭","Mi","Fa","Fa♯","Sol","Sol♯","La","Si♭","Si"];
function keyOf(c36){ // 36 cases (3 par demi-ton, Do = 0) -> tonalité ou null
 let bo=0,bs=-1;for(let o=-1;o<=1;o++){let sc=0;for(let p=0;p<12;p++){const v=c36[(3*p+o+36)%36];sc+=v*v}if(sc>bs){bs=sc;bo=o}}
 const ch=[];for(let p=0;p<12;p++)ch.push(c36[(3*p+bo+36)%36]+.5*(c36[(3*p+bo+35)%36]+c36[(3*p+bo+37)%36]));
 let m=0;for(const v of ch)m+=v;m/=12;let sx=0;const x=ch.map(v=>{v-=m;sx+=v*v;return v});if(!(sx>1e-12))return null;
 let best=null;
 for(let mi=0;mi<2;mi++){const P=mi?KMIN:KMAJ;let pm=0;for(const v of P)pm+=v;pm/=12;let sp=0;for(const v of P)sp+=(v-pm)*(v-pm);
  for(let t=0;t<12;t++){let c=0;for(let i=0;i<12;i++)c+=x[(i+t)%12]*(P[i]-pm);const r=c/Math.sqrt(sx*sp);if(!best||r>best.r)best={pc:t,min:!!mi,r}}}
 if(!best||best.r<.5)return null;
 const maj=best.min?(best.pc+3)%12:best.pc,num=((maj*7)%12+7)%12+1;
 return{cam:num+(best.min?"A":"B"),num,min:best.min,r:best.r,name:(best.min?NMIN:NMAJ)[best.pc]+(best.min?" mineur":" majeur")}}
const keyCompat=(a,b)=>!!(a&&b&&(a.num===b.num||(a.min===b.min&&(Math.abs(a.num-b.num)===1||Math.abs(a.num-b.num)===11))));
function fftInPlace(re,im){const n=re.length;
 for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const h=len>>1,ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);
  for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<h;k++){const a=i+k,b=a+h,tr=re[b]*cr-im[b]*ci,ti=re[b]*ci+im[b]*cr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr}}}}
const keyMap=(n,sr,fmin)=>{const m=new Int16Array(n/2).fill(-1);for(let k=1;k<n/2;k++){const f=k*sr/n;if(f<fmin||f>1800)continue;m[k]=((Math.round((69+12*Math.log2(f/440))*3)%36)+36)%36}return m};
function keyAdd(acc,mag,map){const f=new Float64Array(36);let t=0;for(let k=1;k<map.length;k++){const i=map[k];if(i>=0){f[i]+=mag[k];t+=mag[k]}}if(!(t>0))return false;for(let i=0;i<36;i++)acc[i]+=f[i]/t;return true}
async function keyOfBuffer(buf,yl){ // une quarantaine d'extraits répartis dans la pièce
 const sr=buf.sampleRate;let n=8192;while(sr/n>1.4)n<<=1;const L=buf.length;if(L<n*6)return null;
 const c0=buf.getChannelData(0),c1=buf.numberOfChannels>1?buf.getChannelData(1):c0,map=keyMap(n,sr,65),re=new Float64Array(n),im=new Float64Array(n),acc=new Float64Array(36),win=new Float64Array(n);
 for(let i=0;i<n;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/(n-1));
 const NF=44,a=Math.floor(L*.08),z=Math.floor(L*.92)-n;let used=0;
 for(let j=0;j<NF;j++){const st=a+Math.floor((z-a)*j/(NF-1));for(let i=0;i<n;i++){re[i]=(c0[st+i]+c1[st+i])*.5*win[i];im[i]=0}
  fftInPlace(re,im);const mag=new Float64Array(n/2);for(let k=0;k<n/2;k++)mag[k]=Math.sqrt(Math.sqrt(re[k]*re[k]+im[k]*im[k]));
  if(keyAdd(acc,mag,map))used++;if(yl&&(j&3)===3)await yl()}
 return used>=8?keyOf(acc):null}
function deckKey(d){return loc(d)?(d.st&&d.st.wv&&d.st.wv.key)||null:d.key||null}
function keyShow(d){const e=$("ky"+d.i),k=deckKey(d),o=decks[1-d.i],ko=o?deckKey(o):null,live=!loc(d),cp=!!(k&&ko&&keyCompat(k,ko)),sig=k?k.cam+(live?"~":"")+(cp?"+":""):"";
 if(sig===d.kyT)return;d.kyT=sig;if(!k){e.hidden=true;e.textContent="";return}
 e.hidden=false;e.textContent=(live?"≈ ":"")+k.cam;e.style.setProperty("--kc","hsl("+((k.num-1)*30)+",70%,62%)");e.classList.toggle("cp",cp);
 e.title="Tonalité "+(live?"approximative ":"")+k.cam+" = "+k.name+(ko?(cp?" — compatible avec l’autre platine (mélange harmonieux)":" — différente de l’autre platine"):"")}
// radios en direct : on écoute la musique quelques secondes, puis on estime la tonalité (approximative, elle suit les changements de chanson)
let keyMapL=null,keyMapSr=0;
function keyTick(){if(!ctx||!on||uiMode!=="adv"||document.hidden)return;
 if(!keyMapL||keyMapSr!==ctx.sampleRate){keyMapL=keyMap(16384,ctx.sampleRate,100);keyMapSr=ctx.sampleRate}
 decks.forEach(d=>{try{if(!d.ka||loc(d)||!d.st||!d.ok||d.paused||d.mode==="plain"||d.byDial&&!d.st)return;
  if(d.kSt!==d.st){d.kSt=d.st;d.k36=null;d.key=null;d.kn=0}
  d.ka.getFloatFrequencyData(d.kf);const mag=new Float64Array(d.kf.length);let pk=-200;for(let k=0;k<mag.length;k++){const v=d.kf[k];if(v>pk)pk=v;mag[k]=v>-105?Math.sqrt(Math.pow(10,v/20)):0}
  if(pk<-85)return;if(!d.k36)d.k36=new Float64Array(36);
  for(let i=0;i<36;i++)d.k36[i]*=.965;
  if(keyAdd(d.k36,mag,keyMapL)){d.kn=(d.kn||0)+1;if(d.kn>=10&&(d.kn%3===0||!d.key))d.key=keyOf(d.k36)}}catch(e){}})}
setInterval(keyTick,1000);
const WCPS=100,WZS=8,HCOL=["#ff4fa3","#29d6c9","#ffd23f","#a78bfa"];
async function anaTrack(s){if(s.wv||s.wvBusy||s.wvFail||!s.file)return;if(s.file.size>60*1048576){s.wvFail=1;return}
 s.wvBusy=true;const yl=()=>new Promise(r=>setTimeout(r,0));
 try{const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;let oc=null;for(const r of[11025,22050,44100]){try{oc=new OAC(2,1,r);break}catch(e){}}
  const buf=await oc.decodeAudioData(await s.file.arrayBuffer());
  const sr=buf.sampleRate,hop=Math.round(sr/WCPS),N=Math.floor(buf.length/hop);if(N<300)throw 0;
  const c0=buf.getChannelData(0),c1=buf.numberOfChannels>1?buf.getChannelData(1):c0,a1=1-Math.exp(-2*Math.PI*200/sr),a2=1-Math.exp(-2*Math.PI*2500/sr);
  let l=0,m=0;const low=new Float32Array(N),mid=new Float32Array(N),hi=new Float32Array(N);
  for(let i=0;i<N;i++){let sl=0,sm=0,sh=0;for(let k=i*hop,e=k+hop;k<e;k++){const x=(c0[k]+c1[k])*.5;l+=a1*(x-l);m+=a2*(x-m);const md=m-l,hg=x-m;sl+=l*l;sm+=md*md;sh+=hg*hg}
   low[i]=Math.sqrt(sl/hop);mid[i]=Math.sqrt(sm/hop);hi[i]=Math.sqrt(sh/hop);if((i&1023)===1023)await yl()}
  const nz=a=>{const t=[];for(let i=0;i<a.length;i+=7)t.push(a[i]);t.sort((x,y)=>x-y);const sc=t[Math.floor(t.length*.98)]||t[t.length-1]||1;for(let i=0;i<a.length;i++)a[i]=Math.min(1,Math.pow(a[i]/sc,.85))};
  const o=new Float32Array(N);for(let i=1;i<N;i++){const dd=low[i]-low[i-1];o[i]=dd>0?dd:0}
  const ok=new Float32Array(N),mx=new Float32Array(N);for(let i=1;i<N-1;i++)ok[i]=.25*o[i-1]+.5*o[i]+.25*o[i+1];for(let i=1;i<N-1;i++)mx[i]=Math.max(ok[i-1],ok[i],ok[i+1]);
  await yl();
  const seg=Math.min(N,12000);let bL=60,bV=-1;for(let L=33;L<=86;L++){let sc=0;for(let i=0;i+L<seg;i++)sc+=ok[i]*ok[i+L];if(sc>bV){bV=sc;bL=L}}
  let c=6000/bL;while(c<75)c*=2;while(c>=150)c/=2;
  let best={s:-1,bpm:c,ph:0},avg=0;for(let i=0;i<N;i++)avg+=mx[i];avg/=N;
  for(let bpm=c-3;bpm<=c+3.001;bpm+=.05){const P=6000/bpm;for(let ph=0;ph<P;ph+=1){let sc=0,cn=0;for(let t=ph;t<N-1;t+=P){sc+=mx[Math.round(t)];cn++}sc/=cn;if(sc>best.s)best={s:sc,bpm,ph}}}
  const conf=best.s/(avg+1e-9),P=6000/best.bpm;let bar=0,bs=-1;const bsum=[0,0,0,0];{let k=0;for(let t=best.ph;t<N-1;t+=P,k++)bsum[k%4]+=mx[Math.round(t)]}bsum.forEach((v,i)=>{if(v>bs){bs=v;bar=i}});
  nz(low);nz(mid);nz(hi);const OV=500,ov=new Float32Array(OV);for(let j=0;j<OV;j++){const a=Math.floor(j*N/OV),z=Math.max(a+1,Math.floor((j+1)*N/OV));let mm=0;for(let i=a;i<z;i++){const v=low[i]*.9+mid[i]*.5+hi[i]*.3;if(v>mm)mm=v}ov[j]=Math.min(1,mm/1.2)}
  let key=null;try{key=await keyOfBuffer(buf,yl)}catch(e){}
  s.wv={low,mid,hi,N,ov,bpm:conf>1.5?Math.round(best.bpm*100)/100:0,off:best.ph/WCPS,bar,conf,key}}
 catch(e){s.wvFail=1}
 s.wvBusy=false}
function anaStart(d,s){if(s.wv||s.wvBusy||s.wvFail)return;setTimeout(async()=>{await anaTrack(s);renderDecks()},250)}
function wzH(){return root.classList.contains("fsm")?130:84}
function drawWz(d){const c=$("wz"+d.i);if(c.hidden)return;const H=wzH(),f=fit(c,H);if(!f)return;const x=f.x,W=f.W,s=d.st,w=s&&s.wv;x.fillStyle="#05070b";x.fillRect(0,0,W,H);
 if(!w){x.fillStyle="#9aa6bb";x.font="14px system-ui,sans-serif";x.textAlign="center";x.fillText(s&&s.wvBusy?"Analyse de la piste…":"",W/2,H/2+5);return}
 const tc=curT(d)||0,pps=W/WZS,cy=H/2,hh=cy-5;
 for(let px=0;px<W;px++){const i=Math.floor((tc+(px-W/2)/pps)*WCPS);if(i<0||i>=w.N)continue;const a=w.low[i]*hh,b=w.mid[i]*hh*.8,h=w.hi[i]*hh*.3;
  x.fillStyle="#2f6fe0";x.fillRect(px,cy-a,1,a*2);x.fillStyle="#ff9d2e";x.fillRect(px,cy-b,1,b*2);x.fillStyle="rgba(226,242,255,.9)";x.fillRect(px,cy-h,1,h*2)}
 if(w.bpm){const P=60/w.bpm,k0=Math.ceil((tc-WZS/2-w.off)/P),k1=Math.floor((tc+WZS/2-w.off)/P);
  for(let k=k0;k<=k1;k++){const px=Math.round(W/2+(w.off+k*P-tc)*pps),dn=(((k-w.bar)%4)+4)%4===0;x.fillStyle=dn?"rgba(255,70,70,.95)":"rgba(255,255,255,.28)";x.fillRect(px,0,dn?2:1,H);if(!dn){x.fillStyle="#fff";x.fillRect(px-1,0,3,7);x.fillRect(px-1,H-7,3,7)}}}
 const mk=(t,col,tx)=>{const px=W/2+(t-tc)*pps;if(px<-10||px>W+10)return;x.fillStyle=col;x.fillRect(px,0,2,H);x.beginPath();x.moveTo(px-1,0);x.lineTo(px+12,0);x.lineTo(px+12,13);x.lineTo(px-1,13);x.closePath();x.fill();x.fillStyle="#000";x.font="bold 11px system-ui,sans-serif";x.textAlign="left";x.fillText(tx,px+3,11)};
 if(s.cue)mk(s.cue,"#ff9d2e","C");(s.hc||[]).forEach((t,k)=>{if(t!=null)mk(t,HCOL[k],String(k+1))});
 x.fillStyle="#fff";x.shadowColor="#fff";x.shadowBlur=8;x.fillRect(W/2-1,0,2,H);x.shadowBlur=0}
function drawOv(d){const c=$("ov"+d.i);if(c.hidden)return;const f=fit(c,30);if(!f)return;const x=f.x,W=f.W,s=d.st,w=s&&s.wv;x.fillStyle="#05070b";x.fillRect(0,0,W,30);if(!w)return;
 const du=d.aC.duration||1,fr=Math.min(1,(curT(d)||0)/du),OV=w.ov.length,bw=W/OV;
 for(let j=0;j<OV;j++){const h=w.ov[j]*13+1;x.fillStyle=j/OV<fr?"#8fb7ff":"#3b4a66";x.fillRect(j*bw,15-h,Math.max(1,bw),h*2)}
 (s.hc||[]).forEach((t,k)=>{if(t!=null){x.fillStyle=HCOL[k];x.fillRect(t/du*W,0,2,30)}});if(s.cue){x.fillStyle="#ff9d2e";x.fillRect(s.cue/du*W,0,2,30)}
 x.fillStyle="#fff";x.fillRect(fr*W-1,0,2,30)}
decks.forEach(d=>{const i=d.i,ov=$("ov"+i);let dn=false;const sk=e=>{const r=ov.getBoundingClientRect(),du=d.aC.duration;if(!isFinite(du)||!loc(d)||d.cued)return;seekT(d,Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*du)};
 ov.addEventListener("pointerdown",e=>{e.preventDefault();dn=true;try{ov.setPointerCapture(e.pointerId)}catch(x){}sk(e)});ov.addEventListener("pointermove",e=>{if(dn)sk(e)});["pointerup","pointercancel"].forEach(t=>ov.addEventListener(t,()=>{dn=false}));
 const nj=(el,sg)=>{el.addEventListener("pointerdown",e=>{e.preventDefault();if(loc(d)){try{d.aC.playbackRate=(d.spd||100)/100*(1+sg*.06)}catch(x){}}});["pointerup","pointercancel","pointerleave"].forEach(t=>el.addEventListener(t,()=>{if(loc(d)){try{d.aC.playbackRate=(d.spd||100)/100}catch(x){}}}))};nj($("nm"+i),-1);nj($("np"+i),1)});
// repères (CUE), tempo (BPM + SYNC), scratch, volume de platine, écouteurs
function loc(d){return !!(d.st&&d.st.local)}
function curT(d){return d.scr&&ctx?d.swPos/ctx.sampleRate:d.aC.currentTime}
function seekT(d,t){const du=d.aC.duration;t=Math.max(0,isFinite(du)?Math.min(du-.05,t):t);try{d.aC.currentTime=t}catch(e){}if(d.scr&&d.sw){d.swPos=t*ctx.sampleRate;d.sw.port.postMessage({pos:d.swPos})}}
function cueUi(d){const i=d.i,l=loc(d),h=(d.st&&d.st.hc)||[];$("cu"+i).classList.toggle("on",!!d.prev);
 [0,1,2,3].forEach(k=>$("h"+i+k).classList.toggle("set",l&&h[k]!=null));$("sm"+i).classList.toggle("on",d.scrMode);$("wf"+i).classList.toggle("sc",l);const nf=!!(d.st&&d.st.wvFail);$("wz"+i).hidden=nf;$("ov"+i).hidden=nf}
function cuePress(d){if(!loc(d)){setStatus("Le repère CUE sert pour ta musique perso (bouton 📁).");return}
 const s=d.st,a=d.aC;if(d.cued)return;
 if(!a.paused){seekT(d,s.cue||0);a.pause();d.paused=true;d.ok=false;paint();return}
 if(Math.abs(curT(d)-(s.cue||0))<.15){d.prev=true;d.paused=false;a.play().catch(()=>{})}
 else{s.cue=curT(d);setStatus("Repère CUE placé à "+fmtM(s.cue))}
 renderDecks()}
function cueRelease(d){if(!d.prev)return;d.prev=false;const s=d.st;if(!s)return;d.aC.pause();seekT(d,s.cue||0);d.paused=true;d.ok=false;paint()}
function hotPress(d,k){if(!loc(d)){setStatus("Les repères servent pour ta musique perso (bouton 📁).");return}
 const s=d.st,h=s.hc||(s.hc=[null,null,null,null]);
 if(h[k]==null){h[k]=curT(d);setStatus("Repère "+(k+1)+" placé à "+fmtM(h[k]))}
 else{seekT(d,h[k]);if(d.aC.paused&&!d.cued){d.paused=false;d.aC.play().catch(()=>{})}}
 renderDecks()}
function hotClear(d){if(!loc(d))return;d.st.hc=[null,null,null,null];d.st.cue=0;setStatus("Repères effacés.");renderDecks()}
function estBpm(ts){if(ts.length<7)return 0;const f=[];for(let i=1;i<ts.length;i++){let iv=ts[i]-ts[i-1];if(iv<250||iv>1100)continue;while(iv>800)iv/=2;while(iv<400)iv*=2;f.push(iv)}
 if(f.length<5)return 0;const bins={};
 f.forEach(iv=>{const r=Math.round(60000/iv);bins[r]=(bins[r]||0)+1;bins[r-1]=(bins[r-1]||0)+.5;bins[r+1]=(bins[r+1]||0)+.5});
 let best=0,bs=0;for(const r in bins)if(bins[r]>bs){bs=bins[r];best=+r}
 const near=f.filter(iv=>Math.abs(60000/iv-best)<=2.5);if(near.length<3)return 0;return Math.round(60000/(near.reduce((a,b)=>a+b,0)/near.length)*10)/10}
function syncDeck(d){const o=decks[1-d.i];
 if(!d.bpm||!o.bpm){setStatus("Synchro : il faut que les deux platines jouent un rythme régulier depuis quelques secondes.");return}
 let adj=d,ref=o;if(!loc(adj)){if(loc(o)){adj=o;ref=d}else{setStatus("La synchro règle la vitesse de ta musique perso (pas celle d’un poste de radio).");return}}
 const nw=(adj.spd||100)*ref.bpm/adj.bpm;
 if(nw<84||nw>116){setStatus("Écart de tempo trop grand ("+Math.round(adj.bpm)+" et "+Math.round(ref.bpm)+" BPM) : la vitesse va de −16 % à +16 %.");return}
 setSpeed(adj,nw);adj.bpm=ref.bpm;let ph="Le tempo est réglé, pas les temps exacts (ajuste avec − / + ou en glissant l’onde).";
 const wa=adj.st.wv,wr=loc(ref)&&ref.st.wv;
 if(wa&&wa.bpm&&wr&&wr.bpm){const fa=((curT(adj)-wa.off)*wa.bpm/60),fr=((curT(ref)-wr.off)*wr.bpm/60);let dl=(fr-fa)%1;if(dl>.5)dl-=1;if(dl<-.5)dl+=1;seekT(adj,curT(adj)+dl*60/wa.bpm);ph="Les temps sont aussi alignés (à vérifier à l’oreille et sur la grille)."}
 setStatus("Synchro : platine "+NAMES[adj.i]+" réglée sur "+Math.round(ref.bpm)+" BPM ("+(nw>=100?"+":"")+(nw-100).toFixed(1)+" %). "+ph)}
function jogBend(d,tk){const a=d.aC;d.bendV=Math.max(-.35,Math.min(.35,tk*.012*jogSens));a.playbackRate=Math.max(.25,(d.spd||100)/100*(1+d.bendV));clearTimeout(d.bendT);d.bendT=setTimeout(()=>{a.playbackRate=(d.spd||100)/100},140)}
const SW_CODE=`class S extends AudioWorkletProcessor{constructor(){super();this.b=null;this.p=0;this.r=0;this.t=0;this.on=false;this.c=0;
this.port.onmessage=e=>{const m=e.data;if(m.buf)this.b=m.buf;if(m.pos!==undefined)this.p=m.pos;if(m.rate!==undefined)this.t=m.rate;if(m.on!==undefined){this.on=m.on;if(!m.on)this.r=0}}}
process(i,o){const L=o[0][0],R=o[0][1]||L;if(!this.on||!this.b)return true;const A=this.b[0],B=this.b[1],n=A.length;
for(let k=0;k<L.length;k++){this.r+=(this.t-this.r)*.004;const q=this.p,i0=Math.floor(q);let x=0,y=0;if(i0>=0&&i0<n-1){const f=q-i0;x=A[i0]*(1-f)+A[i0+1]*f;y=B[i0]*(1-f)+B[i0+1]*f}L[k]=x;R[k]=y;this.p+=this.r}
this.c+=L.length;if(this.c>=1024){this.c=0;this.port.postMessage(this.p)}return true}}
registerProcessor("scr",S)`;
async function prepScratch(d){const s=d.st;if(d.sbFor===s&&d.sw)return true;
 if(!s||!s.file)return false;
 if(!ctx.audioWorklet){setStatus("Ce navigateur ne gère pas le scratch (essaie Chrome ou Edge).");return false}
 if(s.file.size>80*1048576){setStatus("Ce fichier est trop gros pour le scratch (80 Mo maximum).");return false}
 try{if(!swMod)swMod=ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([SW_CODE],{type:"text/javascript"})));await swMod}
 catch(e){swMod=null;setStatus("Le scratch n’est pas disponible ici.");return false}
 setStatus("Préparation du scratch…");
 if(!d.sw){d.sw=new AudioWorkletNode(ctx,"scr",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});d.sw.connect(d.in);d.sw.port.onmessage=e=>{d.swPos=e.data}}
 try{const buf=await ctx.decodeAudioData(await s.file.arrayBuffer());
  const c0=buf.getChannelData(0).slice(),c1=(buf.numberOfChannels>1?buf.getChannelData(1):buf.getChannelData(0)).slice();
  d.sw.port.postMessage({buf:[c0,c1],on:false},[c0.buffer,c1.buffer]);d.sbFor=s;setStatus("Scratch prêt : glisse sur l’onde ou tourne la molette.");return true}
 catch(e){setStatus("Impossible de préparer ce fichier pour le scratch.");return false}}
async function startScratch(d){d.want=true;if(d.scr||d.prepB||!loc(d)||!ctx||d.cued)return;
 d.prepB=true;let ok=false;try{ok=await prepScratch(d)}catch(e){ok=false}d.prepB=false;
 if(!ok||!d.want||!loc(d)||d.scr)return;
 const a=d.aC;d.wasPlaying=!a.paused;a.pause();d.swPos=a.currentTime*ctx.sampleRate;d.sw.port.postMessage({pos:d.swPos,rate:0,on:true});d.scr=true;renderDecks()}
function stopScratch(d){d.want=false;if(!d.scr)return;d.scr=false;d.sw.port.postMessage({on:false,rate:0});try{d.aC.currentTime=d.swPos/ctx.sampleRate}catch(e){}if(d.wasPlaying)d.aC.play().catch(()=>{});renderDecks()}
function scratchRate(d,r){r=Math.max(-8,Math.min(8,r));if(d.sw)d.sw.port.postMessage({rate:r});clearTimeout(d.sDec);d.sDec=setTimeout(()=>{if(d.sw)d.sw.port.postMessage({rate:0})},90)}
function jogMsg(d,tk){if(!loc(d)||d.cued){if(d.st&&!loc(d)&&(d.touch||d.scrMode))pltJog(d,tk);return}const now=performance.now();
 if(d.touch||d.drag||d.scr||d.scrMode){const dt=Math.max(4,now-(d.jt0||now-16));d.jt0=now;startScratch(d);if(d.scr)scratchRate(d,tk*1000/dt/(jogTpr*jogSens/1.8));
  if(!d.touch&&!d.drag){clearTimeout(d.sIdle);d.sIdle=setTimeout(()=>stopScratch(d),450)}}
 else if(d.aC.paused)seekT(d,curT(d)+tk*.03*jogSens);
 else jogBend(d,tk)}
function setPfl(d,v){if(v&&!phOk){setStatus("Choisis d’abord la sortie des écouteurs (section « Écouteurs »).");return}d.pfl=v;if(d.pf)d.pf.gain.setTargetAtTime(v?1:0,ctx.currentTime,.02);
 const b=$(d.i?"phb":"pha");b.textContent="🎧 Platine "+NAMES[d.i]+" : "+(v?"oui":"non");b.classList.toggle("on",v)}
$("pha").onclick=()=>setPfl(decks[0],!decks[0].pfl);$("phb").onclick=()=>setPfl(decks[1],!decks[1].pfl);
$("phv").oninput=e=>{if(phG)phG.gain.setTargetAtTime(e.target.value/100,ctx.currentTime,.02)};
async function pickPh(){if(!on){$("phst").textContent="Appuie sur ALLUMER d’abord.";return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.selectAudioOutput||!HTMLMediaElement.prototype.setSinkId){$("phst").textContent="Ce navigateur ne peut pas envoyer le son vers une deuxième sortie. Essaie Chrome ou Edge sur ordinateur.";return}
 try{const dv=await navigator.mediaDevices.selectAudioOutput();await phAudio.setSinkId(dv.deviceId);await phAudio.play();phOk=true;$("phst").textContent="Écouteurs : "+(dv.label||"sortie choisie")+" ✅ Touche 🎧 sur une platine pour l’entendre."}
 catch(e){$("phst").textContent="Sortie non choisie ("+((e&&e.name)||"erreur")+")."}}
$("phd").onclick=pickPh;
decks.forEach(d=>{const i=d.i,cu=$("cu"+i),cv=$("wf"+i);
 cu.addEventListener("pointerdown",e=>{e.preventDefault();cuePress(d)});
 ["pointerup","pointercancel","pointerleave"].forEach(t=>cu.addEventListener(t,()=>cueRelease(d)));
 cu.addEventListener("click",e=>{if(e.detail===0){cuePress(d);cueRelease(d)}});
 [0,1,2,3].forEach(k=>{$("h"+i+k).onclick=()=>hotPress(d,k)});
 $("hx"+i).onclick=()=>hotClear(d);$("sy"+i).onclick=()=>syncDeck(d);
 $("sm"+i).onclick=()=>{d.scrMode=!d.scrMode;setStatus(d.scrMode?"Mode scratch : la molette (ou ton doigt sur l’onde) fait « zigouigoui ».":"Mode scratch arrêté.");renderDecks()};
 const vs=$("e"+i+"4");vs.oninput=()=>{d.vol=vs.value/100;applyMix();renderDecks()};vs.ondblclick=()=>{vs.value=100;vs.oninput()};
 let dr=null;
 [cv,$("wz"+i)].forEach(cv=>{
 cv.addEventListener("pointerdown",e=>{if(!loc(d)||d.cued)return;e.preventDefault();dr={x:e.clientX,t:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch(x){}d.drag=true;startScratch(d)});
 cv.addEventListener("pointermove",e=>{if(!dr)return;const now=performance.now(),dt=Math.max(4,now-dr.t),dx=e.clientX-dr.x;dr.x=e.clientX;dr.t=now;if(d.scr)scratchRate(d,-dx/dt*1000/(cv.id==="rd-wz"+i?cv.clientWidth/WZS:60))});
 ["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>{if(!dr)return;dr=null;d.drag=false;stopScratch(d)}))})});
// table de mixage / contrôleur DJ (Web MIDI) : les réglages restent dans l'appareil, rien n'est envoyé en ligne
const MIDI_KEY="rm_midi_v2";
const ACT=[["xf","Crossfader (A ↔ B)","f"],["vol","Volume général (master)","f"],["phvol","Volume des écouteurs","f"],["mix","Mixer vers l’autre platine","b"],["auto","Auto-mix oui / non","b"],["rec","Enregistrer / Arrêter","b"],["echo","Écho oui / non","b"],["pow","Allumer / Éteindre","b"]];
["a","b"].forEach(X=>{const N="Platine "+X.toUpperCase()+" · ";
 ACT.push([X+"_play",N+"Lecture / Pause","b"],[X+"_cue",N+"CUE","b",1],[X+"_sync",N+"SYNC (tempo)","b"],[X+"_pfl",N+"Écouteurs (casque)","b"],[X+"_fav",N+"Favori ⭐","b"],
  [X+"_vol",N+"Volume (curseur)","f"],[X+"_hi",N+"Aigus","f"],[X+"_mid",N+"Médiums","f"],[X+"_lo",N+"Graves","f"],[X+"_sp",N+"Vitesse (pitch)","f"],
  [X+"_jog",N+"Molette (jog)","j"],[X+"_jt",N+"Molette touchée (scratch)","b",1],[X+"_sm",N+"Mode scratch","b"],
  [X+"_h1",N+"Repère 1","b"],[X+"_h2",N+"Repère 2","b"],[X+"_h3",N+"Repère 3","b"],[X+"_h4",N+"Repère 4","b"])});
FX.forEach(([k,e,n])=>ACT.push(["fx_"+k,"Effet · "+n,"b",1]));
ACT.push(["ef_rev","Effet · Salle (réverb) oui / non","b"],["ef_robot","Effet · Robot oui / non","b"],["ef_gate","Effet · Hachoir oui / non","b"],["ef_flt","Effet · Filtre (curseur)","f"],["smstop","Mes sons · Tout arrêter","b"]);
smp.forEach(p=>ACT.push(["sm_"+(p.k+1),"Mes sons · Pad "+(p.k+1),"b",1]));
const ACTM=Object.fromEntries(ACT.map(a=>[a[0],a]));
const ESS=["xf","vol","a_vol","a_hi","a_mid","a_lo","a_play","a_cue","a_sync","a_sp","b_vol","b_hi","b_mid","b_lo","b_play","b_cue","b_sync","b_sp"];
const PRESETS=[
 {id:"ddj200",name:"Pioneer DDJ-200",re:/ddj[-\s]?200/i,tpr:1024,note:"Réglages Pioneer DDJ-200 appliqués."},
 {id:"ddj",name:"Pioneer DDJ-400 / FLX4 / SB3 (même disposition, à vérifier)",re:/ddj[-\s]?(400|flx4|flx6|sb\d|rb|rr|sr)/i,tpr:1024,note:"Réglages Pioneer (disposition DDJ) appliqués — à vérifier."},
 {id:"party",name:"Numark Party Mix",re:/party\s?mix/i,tpr:340,note:"Réglages Numark Party Mix appliqués."}];
function presetMap(id){const m={},al={},o={};m.xf="c6:31";
 if(id==="party"){m.xf="c15:8";m.vol="c15:10";
  [["a",0,4],["b",1,5]].forEach(([X,ch,pc])=>{m[X+"_play"]="n"+ch+":0";m[X+"_cue"]="n"+ch+":1";m[X+"_sync"]="n"+ch+":2";m[X+"_sm"]="n"+ch+":7";m[X+"_pfl"]="n"+ch+":27";
   m[X+"_jog"]="c"+ch+":6";o[X+"_jog"]={jm:"auto"};m[X+"_sp"]="c"+ch+":9";m[X+"_vol"]="c"+ch+":28";m[X+"_lo"]="c"+ch+":25";m[X+"_hi"]="c"+ch+":24";
   for(let k=0;k<4;k++)m[X+"_h"+(k+1)]="n"+pc+":"+(20+k)})}
 else{[["a",0,7],["b",1,9]].forEach(([X,ch,pc])=>{m[X+"_play"]="n"+ch+":11";m[X+"_cue"]="n"+ch+":12";m[X+"_sync"]="n"+ch+":88";m[X+"_jog"]="c"+ch+":33";al["c"+ch+":34"]=X+"_jog";o[X+"_jog"]={jm:"c64"};
   m[X+"_jt"]="n"+ch+":54";m[X+"_sp"]="c"+ch+":0";m[X+"_vol"]="c"+ch+":19";m[X+"_lo"]="c"+ch+":15";m[X+"_mid"]="c"+ch+":11";m[X+"_hi"]="c"+ch+":7";m[X+"_pfl"]="n"+ch+":84";
   for(let k=0;k<4;k++)m[X+"_h"+(k+1)]="n"+pc+":"+k})}
 return{m,al,o}}
let midiAcc=null,midiS={map:{},opt:{},alias:{},tpr:512,sens:1,preset:""},midiRev={},learning=null,wiz=null,lastB={k:"",t:0},lj={k:"",v:[]},held={},midiLast="",midiTried=false,lastQ=false;
try{const s=JSON.parse(localStorage.getItem(MIDI_KEY)||"null");if(s&&s.map)midiS=Object.assign(midiS,s)}catch(e){}
function midiRebuild(){midiRev={};Object.keys(midiS.alias).forEach(k=>{midiRev[k]=midiS.alias[k]});Object.keys(midiS.map).forEach(id=>{midiRev[midiS.map[id]]=id});jogTpr=midiS.tpr||512;jogSens=midiS.sens||1}midiRebuild();
function midiSave(){try{localStorage.setItem(MIDI_KEY,JSON.stringify(midiS))}catch(e){}kmPaint()}
const setMidiSt=t=>{$("midist").textContent=t};
function keyTxt(k){const m=k&&k.match(/^([nc])(\d+):(\d+)$/);return m?(m[1]==="n"?"Bouton ":"Curseur ")+m[3]+" · canal "+(+m[2]+1):"—"}
function midiList(){const L=$("midil");L.innerHTML="";
 ACT.forEach(([id,n,ty])=>{const r=document.createElement("div"),k=midiS.map[id];r.className="mr"+(learning===id?" lr":"");
  r.innerHTML='<span class="mn"></span><span class="mb"></span><button class="sm iv" aria-label="Inverser le sens">↕</button><button class="sm" aria-label="Apprendre cette commande">🎯</button>';
  r.querySelector(".mn").textContent=n;r.querySelector(".mb").textContent=learning===id?"Bouge la commande…":keyTxt(k);
  const iv=r.querySelector(".iv");if(!k||(ty!=="f"&&ty!=="j"))iv.hidden=true;else{const op=midiS.opt[id]||{};iv.classList.toggle("on",!!op.inv);iv.onclick=()=>{midiS.opt[id]=Object.assign({},midiS.opt[id],{inv:!(midiS.opt[id]&&midiS.opt[id].inv)});midiSave();midiList()}}
  r.querySelector("button:last-child").onclick=()=>{if(learning===id)stopLearn();else startLearn(id)};L.appendChild(r)})}
function startLearn(id,fromWiz){if(!fromWiz)wiz=null;learning=id;lj={k:"",v:[]};midiList();$("midis").hidden=false;$("midis").textContent=wiz!=null?"⏭ Passer":"✖ Annuler";
 const ty=ACTM[id][2];setMidiSt((wiz!=null?"("+(wiz+1)+"/"+ESS.length+") ":"")+(ty==="j"?"Tourne la molette doucement vers la DROITE (sens des aiguilles d’une montre) : ":"Bouge ou appuie sur la commande de ta table pour : ")+ACTM[id][1]+"…")}
function stopLearn(msg){learning=null;wiz=null;$("midis").hidden=true;midiList();if(msg)setMidiSt(msg);if(kmReady&&kmMsg.startsWith("🎛 Appuie")){kmMsg=msg?(/^Enregistré/.test(msg)?"✅ "+msg:msg):"";kmRender();kmPaint()}}
function wizNext(){const i=wiz==null?0:wiz+1;if(i>=ESS.length){stopLearn("Configuration terminée ✅ Essaie ta table ! (🎯 pour les autres boutons : repères, écouteurs, molette…)");return}wiz=i;startLearn(ESS[i],true)}
function midiBind(id,key,opt){Object.keys(midiS.map).forEach(o=>{if(midiS.map[o]===key)delete midiS.map[o]});Object.keys(midiS.alias).forEach(k=>{if(midiS.alias[k]===id||k===key)delete midiS.alias[k]});
 midiS.map[id]=key;if(opt)midiS.opt[id]=opt;else delete midiS.opt[id];midiRebuild();midiSave();lastB={k:key,t:performance.now()};
 if(wiz!=null)wizNext();else stopLearn("Enregistré : "+ACTM[id][1]+" → "+keyTxt(key))}
function applyPreset(p){const r=presetMap(p.id);midiS.map=r.m;midiS.alias=r.al;midiS.opt=r.o;midiS.tpr=p.tpr;midiS.preset=p.id;midiRebuild();midiSave();midiList();return p.note}
function jogDec(v,jm){if(jm==="c64")return v-64;if(jm==="tc")return v<64?v:v-128;return v<=16?v:v>=112?v-128:v-64}
function midiAct(id,v){const m=id.match(/^([ab])_(.+)$/),dk=m?decks[m[1]==="a"?0:1]:null,p=m?m[2]:id,r=v/127;
 if(p==="xf"){const el=$("xf");el.value=Math.round(r*100);el.dispatchEvent(new Event("input"))}
 else if(p==="vol"&&!dk)setVol(r);
 else if(p==="phvol"){const el=$("phv");el.value=Math.round(r*100);el.dispatchEvent(new Event("input"))}
 else if(p==="vol"){const el=$("e"+dk.i+"4");el.value=Math.round(r*100);el.dispatchEvent(new Event("input"))}
 else if(p==="hi"||p==="mid"||p==="lo"){const k={hi:0,mid:1,lo:2}[p],val=Math.round(r*24-12);$("e"+dk.i+k).value=val;setEq(dk,k,val)}
 else if(p==="sp"){if(loc(dk))setSpeed(dk,84+r*32)}
 else if(p==="play")$("dp"+dk.i).click();
 else if(p==="cue")cuePress(dk);
 else if(p==="sync")syncDeck(dk);
 else if(p==="pfl")setPfl(dk,!dk.pfl);
 else if(p==="fav"){const s=dk.st;if(s&&!s.local)toggleFav(s.n,s)}
 else if(p==="jt"){dk.touch=true;if(loc(dk)&&!dk.cued)startScratch(dk);else pltJogStart(dk)}
 else if(p==="sm")$("sm"+dk.i).click();
 else if(/^h[1-4]$/.test(p))hotPress(dk,+p[1]-1);
 else if(id.startsWith("sm_"))holdPad("m"+id,id,{hold:fxH});
 else if(id==="smstop")smStopAll();
 else if(id==="ef_rev"||id==="ef_robot"||id==="ef_gate"){const k=id.slice(3);if(on)efSet(k,!efv[k])}
 else if(id==="ef_flt"){const el=$("fltv");el.value=Math.round(r*200-100);el.dispatchEvent(new Event("input"))}
 else if(id==="mix")$("fadeb").click();else if(id==="auto")$("autob").click();else if(id==="rec")$("recb").click();else if(id==="echo")$("echob").click();else if(id==="pow")$("power").click();
 else if(id.startsWith("fx_"))holdPad("m"+id,id,{hold:fxH})}
function midiRel(id){if(id.startsWith("fx_")||id.startsWith("sm_")){releaseKey("m"+id);return}const m=id.match(/^([ab])_(.+)$/);if(!m)return;const dk=decks[m[1]==="a"?0:1];
 if(m[2]==="cue")cueRelease(dk);else if(m[2]==="jt"){dk.touch=false;stopScratch(dk);pltJogStop(dk)}}
function showLast(){if(lastQ)return;lastQ=true;requestAnimationFrame(()=>{lastQ=false;$("midilast").textContent="Dernier signal reçu : "+midiLast})}
function onMidi(e){const dt=e.data;if(!dt||dt.length<2||dt[0]>=0xF0)return;const s=dt[0],a=dt[1],b=dt[2]||0,cmd=s&0xF0,ch=s&15;let t,press=true;
 if(cmd===0x90&&b>0)t="n";else if(cmd===0x80||(cmd===0x90&&b===0)){t="n";press=false}else if(cmd===0xB0)t="c";else return;
 const k=t+ch+":"+a;if(press){midiLast=(t==="n"?"bouton ":"curseur ")+a+" · canal "+(ch+1)+(t==="c"?" · valeur "+b:"");showLast()}
 if(learning){if(!press)return;const ty=ACTM[learning][2];if(k===lastB.k&&performance.now()-lastB.t<1000)return;
  if(ty==="f"){if(t!=="c")return;midiBind(learning,k);return}
  if(ty==="j"){if(t!=="c")return;if(lj.k!==k)lj={k,v:[]};lj.v.push(b);
   if(lj.v.length>=4){const m=[...lj.v].sort((x,y)=>x-y)[2],jm=(m>=40&&m<=88)?"c64":"tc",neg=jm==="c64"?m<64:m>=64;lj={k:"",v:[]};midiBind(learning,k,{jm,inv:neg})}
   else setMidiSt("…continue de tourner la molette ("+lj.v.length+"/4)");return}
  if(t==="c"&&b<64)return;midiBind(learning,k);return}
 const id=midiRev[k];if(!id)return;const A=ACTM[id],ty=A[2],op=midiS.opt[id]||{};
 if(ty==="f"){if(t==="c")midiAct(id,op.inv?127-b:b);return}
 if(ty==="j"){if(t!=="c")return;let tk=jogDec(b,op.jm||"auto");if(op.inv)tk=-tk;if(tk)jogMsg(decks[id[0]==="a"?0:1],tk);return}
 if(t==="n"){if(press)midiAct(id,127);else if(A[3])midiRel(id);return}
 if(b>=64){if(!held[k]){held[k]=1;midiAct(id,127)}}else if(held[k]){held[k]=0;if(A[3])midiRel(id)}}
function fillPresets(){$("midip").innerHTML='<option value="">— préréglage d’une table —</option>'+PRESETS.map(p=>'<option value="'+p.id+'">'+esc(p.name)+"</option>").join("")}
function midiScan(){const n=[];let pm=null;midiAcc.inputs.forEach(i=>{i.onmidimessage=onMidi;const nm=i.name||"Table";n.push(nm);if(!pm)pm=PRESETS.find(p=>p.re.test(nm))||null});
 if(learning)return;
 if(!n.length){setMidiSt("Aucune table détectée. Branche-la (USB) ou associe-la (Bluetooth), puis touche « Connecter ma table ».");return}
 let msg="✅ Table détectée : "+n.join(", ");
 if(pm){if(!Object.keys(midiS.map).length){msg+=" — "+applyPreset(pm)+" Si un bouton ne répond pas, touche 🎯 pour le régler."}
  else if(midiS.preset!==pm.id)msg+=" — un préréglage existe pour cette table : choisis-le plus bas puis « Appliquer »."}
 else if(!Object.keys(midiS.map).length)msg+=" — touche « Configurer pas à pas » (une seule fois).";
 setMidiSt(msg)}
async function midiConnect(){
 if(!navigator.requestMIDIAccess){setMidiSt("Ce navigateur ne sait pas parler aux tables de mixage. Utilise Chrome ou Edge sur ordinateur, ou Chrome sur Android (pas Safari ni iPhone).");return false}
 try{if(!midiAcc){midiAcc=await navigator.requestMIDIAccess();midiAcc.onstatechange=midiScan}}
 catch(e){setMidiSt("Accès refusé. Autorise les « appareils MIDI » pour ce site dans ton navigateur, puis réessaie.");return false}
 try{localStorage.setItem("rm_midi_on","1")}catch(e){}
 midiScan();return true}
$("midic").onclick=()=>{midiConnect()};
$("midiw").onclick=async()=>{if(!midiAcc&&!(await midiConnect()))return;wiz=null;wizNext()};
$("midis").onclick=()=>{if(wiz!=null)wizNext();else stopLearn("Annulé.")};
$("midir").onclick=()=>{midiS.map={};midiS.alias={};midiS.opt={};midiS.preset="";midiRebuild();midiSave();stopLearn("Réglages de la table effacés.")};
$("midia").onclick=()=>{const p=PRESETS.find(x=>x.id===$("midip").value);if(!p){setMidiSt("Choisis d’abord un préréglage dans la liste.");return}setMidiSt(applyPreset(p)+" Si un bouton ne répond pas, touche 🎯 pour le régler.")};
$("midisens").value=Math.round((midiS.sens||1)*100);$("midisens").oninput=e=>{midiS.sens=e.target.value/100;midiRebuild();midiSave()};
fillPresets();midiList();fillRecFmt();
// pads tenus : le son dure tant que le doigt (ou la touche) reste appuyé, si « Tenir pour prolonger » est actif
const hpads={};
const prs=e=>e&&e.pressure>0&&e.pressure<1?e.pressure:(e&&e.pressure===1&&e.pointerType==="pen"?1:.5);
function holdPad(key,id,o){o=o||{};const fx=id.startsWith("fx_");let v=null;
 if(hpads[key])releaseKey(key);
 v=fx?fxPlay(id.slice(3),o):smTap(+id.slice(3)-1,o);
 const b=padEl(id),keep=!!(v&&(fx?v.hold:v.hs));
 if(b){b.classList.add("hit");if(!keep)setTimeout(()=>b.classList.remove("hit"),160)}
 if(keep)hpads[key]={v,fx,id}}
function releaseKey(key){const h=hpads[key];if(!h)return;delete hpads[key];if(h.fx)fxRelease(h.v);else smRelease(h.v);const b=padEl(h.id);if(b)setTimeout(()=>b.classList.remove("hit"),80)}
function pressKey(key,p){const h=hpads[key];if(!h)return;if(h.fx)h.v.press(p);else if(h.v.hs){try{h.v.g.gain.setTargetAtTime(h.v.vol*fxI*pf(p),ctx.currentTime,.03)}catch(e){}}}
document.addEventListener("pointerup",e=>releaseKey("p"+e.pointerId));
document.addEventListener("pointercancel",e=>releaseKey("p"+e.pointerId));
document.addEventListener("pointermove",e=>{if(hpads["p"+e.pointerId])pressKey("p"+e.pointerId,prs(e))});
document.addEventListener("keyup",e=>{if(e.key&&e.key.length===1)releaseKey("k"+e.key.toLowerCase())});
// ===== PADS : au doigt, au clavier (une lettre ou un chiffre, au choix) ou avec la table de mixage =====
// Les touches choisies restent seulement sur cet appareil (rien n'est envoyé en ligne).
const PK="rm_padkeys_v1",PADS=FX.map(([k,e,n])=>({id:"fx_"+k,n})).concat(smp.map(p=>({id:"sm_"+(p.k+1),n:"Pad "+(p.k+1)}))),PKDEF={};
"qwertyuiasdfghjk".split("").forEach((c,i)=>{PKDEF["fx_"+FX[i][0]]=c});for(let i=1;i<=SMN;i++)PKDEF["sm_"+i]=String(i);
try{pkUser=JSON.parse(localStorage.getItem(PK)||"{}")||{}}catch(e){pkUser={}}
if(typeof pkUser!=="object"||Array.isArray(pkUser))pkUser={};
const pkOf=id=>Object.prototype.hasOwnProperty.call(pkUser,id)?String(pkUser[id]||""):(PKDEF[id]||"");
const pkSave=()=>{try{localStorage.setItem(PK,JSON.stringify(pkUser))}catch(e){}};
const padEl=id=>id.startsWith("fx_")?document.querySelector('#rd-pads .pad[data-k="'+id.slice(3)+'"]'):document.querySelector('#rd-spads .pad[data-k="'+(+id.slice(3)-1)+'"]');
const padName=id=>(PADS.find(p=>p.id===id)||{n:id}).n;
function kmPaint(){if(!kmReady)return;
 PADS.forEach(p=>{const b=padEl(p.id);if(!b)return;let i=b.querySelector(".kb");if(!i){i=document.createElement("i");i.className="kb";b.appendChild(i)}
  const k=pkOf(p.id),m=midiS&&midiS.map&&midiS.map[p.id];i.textContent=(k?k.toUpperCase():"")+(m?"🎛":"");i.hidden=!i.textContent;
  if(k)b.setAttribute("aria-keyshortcuts",k.toUpperCase());else b.removeAttribute("aria-keyshortcuts");
  b.classList.toggle("ksel",kmOn&&kmSel===p.id)});
 root.classList.toggle("kmo",kmOn)}
function kmRender(){const sel=kmSel&&PADS.find(p=>p.id===kmSel),k=sel?pkOf(sel.id):"";
 const h=kmOn
  ?'<button type="button" class="big on kmt">⌨ Assigner les touches : oui</button><div class="kmm" role="status">'+(kmMsg?esc(kmMsg):sel?'Pad « <b>'+esc(sel.n)+'</b> » choisi (touche actuelle : <b>'+(k?esc(k.toUpperCase()):"aucune")+'</b>). Appuie maintenant sur une <b>lettre</b> ou un <b>chiffre</b> de ton clavier.':'Touche d’abord le pad que tu veux régler.')+'</div>'
   +'<div class="rec"><button type="button" class="big kmd"'+(sel?"":" disabled")+'>🗑 Retirer sa touche</button><button type="button" class="big kmi"'+(sel?"":" disabled")+'>🎛 Avec ma table</button></div>'
   +'<div class="rec"><button type="button" class="big kmr">↺ Touches de départ</button><button type="button" class="big kmx">✅ Terminé</button></div>'
  :'<button type="button" class="big kmt">⌨ Assigner les touches : non</button><p class="hint">Les pads se jouent <b>au doigt</b>, avec la <b>touche du clavier</b> écrite en bleu dans le coin de chaque pad, ou avec ta <b>table de mixage</b> (🎛, plus bas). Touche « Assigner » pour changer une touche.</p>';
 ["kmf","kms"].forEach(i=>{const e=$(i);if(e)e.innerHTML=h})}
function kmPick(id){kmSel=id;kmMsg="";kmRender();kmPaint()}
function kmAssign(id,k){const lost=[];PADS.forEach(p=>{if(p.id!==id&&pkOf(p.id)===k){pkUser[p.id]="";lost.push(p.n)}});pkUser[id]=k;pkSave();
 kmMsg="✅ « "+padName(id)+" » se joue maintenant avec la touche "+k.toUpperCase()+(lost.length?" (retirée de « "+lost.join(" », « ")+" »)":"")+". Touche un autre pad pour continuer, ou « Terminé ».";kmRender();kmPaint()}
function kmEnd(){kmOn=false;kmSel="";kmMsg="";kmRender();kmPaint()}
root.addEventListener("click",e=>{const b=e.target.closest(".kmt,.kmd,.kmi,.kmr,.kmx");if(!b)return;
 if(b.classList.contains("kmt")){if(kmOn)kmEnd();else{kmOn=true;kmSel="";kmMsg="";kmRender();kmPaint()}return}
 if(b.classList.contains("kmx")){kmEnd();return}
 if(b.classList.contains("kmr")){pkUser={};pkSave();kmMsg="↺ Touches de départ remises (1 à 8 pour Mes sons, Q W E R T Y U I / A S D F G H J K pour les effets).";kmRender();kmPaint();return}
 if(!kmSel)return;
 if(b.classList.contains("kmd")){pkUser[kmSel]="";pkSave();kmMsg="🗑 « "+padName(kmSel)+" » n’a plus de touche de clavier.";kmRender();kmPaint();return}
 if(b.classList.contains("kmi")){
  if(!midiAcc){kmMsg="Connecte d’abord ta table : ouvre « 🎛 Brancher une table de mixage » plus bas et touche « Connecter ma table ». Ensuite reviens ici.";kmRender();return}
  startLearn(kmSel);kmMsg="🎛 Appuie sur le bouton ou le pad de ta table qui doit jouer « "+padName(kmSel)+" »…";kmRender()}});
document.addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const t=e.target;
 if(t&&(t.isContentEditable||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||(t.tagName==="INPUT"&&!/^(range|checkbox|radio|button|file)$/i.test(t.type))))return;
 if(!rootVis()||helpOn)return;
 if(kmOn&&e.key==="Escape"){kmEnd();return}
 const k=e.key&&e.key.length===1?e.key.toLowerCase():"";
 if(!/^[a-z0-9]$/.test(k))return;
 if(kmOn){e.preventDefault();if(!kmSel){kmMsg="Touche d’abord le pad que tu veux régler, puis appuie sur la touche.";kmRender();return}kmAssign(kmSel,k);return}
 if(!on||e.repeat||uiMode!=="adv")return;
 const p=PADS.find(q=>pkOf(q.id)===k);if(!p)return;
 e.preventDefault();holdPad("k"+k,p.id,{hold:fxH})});
kmReady=true;kmRender();kmPaint();

// ===== VERSIONS : Simple (juste écouter) · Avancée (table complète) · Pro (à venir) =====
const MDK="rm_mode_v1",SIMPSTY=[["pop","🎤 Pop"],["rock","🎸 Rock"],["hip hop","🎧 Hip-hop"],["jazz","🎷 Jazz"],["classical","🎻 Classique"],["country","🤠 Country"],["electro","💃 Électro"],["reggae","🌴 Reggae"],["latin","🌶 Latino"],["chanson","🥖 Chanson française"],["relax","🌙 Relaxation"],["kids","🧒 Enfants"]];
function setMode(m,noSave){if(m!=="simple"&&m!=="adv"&&m!=="pro")m="simple";uiMode=m;if(m!=="adv")cStop(true);
 root.classList.toggle("md-simple",m==="simple");root.classList.toggle("md-adv",m==="adv");root.classList.toggle("md-pro",m==="pro");
 [["simple","md-simple"],["adv","md-adv"],["pro","md-pro"]].forEach(([k,id])=>{const b=$(id);b.setAttribute("aria-pressed",k===m?"true":"false");b.classList.toggle("on",k===m)});
 if(!noSave)try{localStorage.setItem(MDK,m)}catch(e){}
 if(m==="simple"&&auto)setAuto(false);
 if(m==="adv"){kick();try{draw()}catch(e){}}
 dockUpd();simpKey="";simpUpd();if(m==="simple")simpRender()}
document.querySelectorAll("#rd-mdbar .md").forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$("sgoadv").onclick=()=>setMode("adv");
function simpSource(src,sub){simpSrc=src;simpSub=sub||"";
 document.querySelectorAll("#rd-simple .sbig").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===src?"true":"false"));
 $("spick").hidden=false;simpRender()}
document.querySelectorAll("#rd-simple .sbig").forEach(b=>b.onclick=()=>{const k=b.dataset.s;simpSource(k,k===simpSrc?simpSub:"")});
// le lecteur Simple est collé en bas : son bouton « Grand texte » et les messages montent d'autant, peu importe la longueur du texte
try{if(window.ResizeObserver&&$("splay"))new ResizeObserver(()=>{const h=$("splay").offsetHeight;if(h>0)document.documentElement.style.setProperty("--sph",h+"px")}).observe($("splay"))}catch(e){}
function simpItems(l){const L=$("slist");L.innerHTML="";
 l.slice(0,60).forEach(s=>{const b=document.createElement("button");b.className="sit";b._s=s;b.innerHTML='<span class="sfq"></span><span class="snm"></span><span class="sgo" aria-hidden="true">▶</span>';
  b.querySelector(".sfq").textContent=s.f?s.f.toFixed(1):(s.local?"📁":"🎧");b.querySelector(".snm").textContent=s.n;b.setAttribute("aria-label","Écouter "+s.n);b.onclick=()=>simpPlay(s);L.appendChild(b)});
 simpKey="";simpUpd()}
async function simpRender(){const ch=$("schips"),L=$("slist"),h=$("shint");if(!simpSrc){$("spick").hidden=true;return}
 ch.innerHTML="";L.innerHTML="";$("slg").hidden=true;$("saddf").hidden=true;
 const chip=(t,o,fn)=>{const b=document.createElement("button");b.className="schip"+(o?" on":"");b.textContent=t;b.setAttribute("aria-pressed",o?"true":"false");b.onclick=fn;ch.appendChild(b)};
 if(simpSrc==="radio"){if(!simpSub||!/^(mtl|qc|fav)$/.test(simpSub))simpSub="mtl";
  [["mtl","Montréal"],["qc","Québec"],["fav","⭐ Mes favoris"]].forEach(([k,t])=>chip(t,simpSub===k,()=>{simpSub=k;simpRender()}));
  const fv=favs(),l=allSt().filter(s=>!s.local&&(simpSub==="fav"?fv.includes(s.n):s.r===simpSub)).sort((a,b)=>(a.f||0)-(b.f||0));
  simpList=l;h.textContent=l.length?"Touche une radio pour l’écouter.":simpSub==="fav"?"Pas encore de favori. Écoute une radio, puis touche ☆ pour la garder ici.":stations.length?"Aucune radio ici.":"Aucune radio pour l’instant. Vérifie ta connexion internet, puis rouvre la radio. « Ma musique » fonctionne quand même.";simpItems(l)}
 else if(simpSrc==="net"){if(!SIMPSTY.some(x=>x[0]===simpSub))simpSub="";
  SIMPSTY.forEach(([k,t])=>chip(t,simpSub===k,()=>{simpSub=k;simpRender()}));
  if(!simpSub){simpList=[];h.textContent="Choisis un style de musique ci-dessus.";return}
  const tag=simpSub;h.textContent="Chargement…";let l=[];try{l=await loadGenre(tag)}catch(e){}
  if(simpSrc!=="net"||simpSub!==tag)return;simpList=l;h.textContent=l.length?"Touche une radio pour l’écouter.":"Aucune radio trouvée pour ce style. Vérifie ta connexion ou essaie un autre style.";simpItems(l)}
 else{simpSub="";
  if(!legal){$("slg").hidden=false;simpList=[];h.textContent="";return}
  $("saddf").hidden=false;simpList=mine.slice();h.textContent=mine.length?"Touche un titre pour l’écouter. Ta musique reste sur cet appareil.":"Touche « Choisir ma musique » : choisis des fichiers de ton téléphone ou de ton ordinateur. Ils restent sur cet appareil, rien n’est envoyé en ligne.";simpItems(mine)}}
$("slgo").onclick=()=>{$("lgo").click();simpRender()};
$("saddf").onclick=()=>{fileTarget=-1;$("file").click()};
function simpPlay(s){if(!s)return;simpMsg="";
 if(!on){$("power").click();clearTimeout(dwellT);dwellT=null}
 if(!on)return;
 const d=decks[0],o=decks[1];cancelFade();cross=0;$("xf").value=0;tgt=0;if(o.st)stopDeck(o,true);
 loadDeck(d,s,false);applyMix();simpKey="";simpUpd()}
function simpStep(dir){const n=simpList.length;if(!n){simpMsg="Choisis d’abord quelque chose à écouter, plus haut.";simpKey="";simpUpd();return false}
 const i=simpList.indexOf(decks[audible()].st);simpPlay(simpList[i<0?0:(i+dir+n)%n]);return true}
function simpAuto(d){const s=d.st;if(!s||simpList.indexOf(s)<0)return false;
 return !!s.local&&simpList.length>1&&simpStep(1)}
$("sprev").onclick=()=>simpStep(-1);$("snext").onclick=()=>simpStep(1);
$("splayb").onclick=()=>{const d=decks[audible()];if(!d.st||!on){simpMsg="Choisis d’abord quelque chose à écouter, plus haut.";simpKey="";simpUpd();return}$("dp"+d.i).click()};
$("sfav").onclick=()=>{const s=decks[audible()].st;if(s&&!s.local)toggleFav(s.n,s)};
$("svol").oninput=e=>setVol(e.target.value/100);
function simpUpd(){const el=$("snow");if(!el||!decks[0])return;
 const d=decks[audible()],s=d.st,st=!s?"none":d.bad?"bad":d.paused?"pause":d.ok?"play":d.cued?"wait":"load";
 const now=s?s.n:"Rien ne joue pour l’instant",sub=!s?"":s.local?"📁 Ta musique":tdt(d)?"♪ "+tdt(d):(d.tried||DEMO?"Titre non fourni par ce poste":"Titre : recherche…"),
  sty=s?"🎧 Style : "+styTxt(s):"",msg=st==="bad"?"Ce poste ne capte pas. Touche ⏭ pour essayer le suivant.":st==="load"?"Connexion…":simpMsg,
  vv=String(Math.round(vol*100)),fv=s&&!s.local&&favs().includes(s.n)?1:0,key=[st,now,sub,sty,msg,vv,fv,simpList.length].join("|");
 if(st==="play")simpFails=0;
 if(key===simpKey)return;simpKey=key;
 el.textContent=now;$("ssub").textContent=sub;$("ssty").textContent=sty;$("sstat").textContent=msg;
 const pb=$("splayb");pb.textContent=st==="play"?"⏸":st==="load"?"⏳":"▶";pb.setAttribute("aria-label",st==="play"?"Mettre en pause":"Jouer");
 const f=$("sfav");f.hidden=!s||s.local;f.textContent=fv?"★":"☆";f.setAttribute("aria-label",fv?"Retirer des favoris":"Ajouter aux favoris");
 document.querySelectorAll("#rd-slist .sit").forEach(b=>b.classList.toggle("act",b._s===s));
 if(document.activeElement!==$("svol"))$("svol").value=vv}
R("md-simple|md-adv|md-pro","Version de la radio","Simple : juste écouter (radio, musique internet ou ta musique). Avancée : la table de mix complète. Pro : à venir.");
{let m0="simple";try{m0=localStorage.getItem(MDK)||"simple"}catch(e){}setMode(m0,true)}
// petits accès pour l’onglet « Télé » (liste des postes, poste en cours, éteindre la radio du site)
window.__radioStations=()=>{try{return(stations||[]).filter(s=>!s.local&&/^https?:\/\//.test(s.u)).map(s=>({n:s.n,f:s.f,u:s.u,r:s.r}))}catch(e){return[]}};
window.__radioNow=()=>{try{const d=decks[audible()];return d&&d.st&&!d.st.local&&/^https?:\/\//.test(d.st.u)?{n:d.st.n,u:d.st.u}:null}catch(e){return null}};
window.__radioOff=()=>{try{if(on)$("power").click()}catch(e){}};
// pause de la radio pendant une explication du guide (vidéo). Retourne : >0 = mise en pause, 0 = rien ne jouait, -1 = enregistrement en cours (on ne touche à rien).
// Si un poste en direct a un « recul » à garder (plus de 20 s), on coupe seulement le son : le recul continue de se remplir. Sinon, même geste que le bouton ⏸ de chaque platine.
let holdSt=null;
window.__radioHold=()=>{try{if(!on||!ctx||!master)return 0;if(rec)return -1;
 if(window.__radioHeld())return 1;
 holdSt=null;
 const pl=decks.filter(d=>d.st&&!d.bad&&!d.paused&&!d.cued),cOn=!!cD.st&&!cMuted;
 if(!pl.length&&!cOn)return 0;
 const keep=pl.some(d=>d.ts&&!d.st.local&&tsBuf(d)>20)||(cOn&&cD.ts&&tsBuf(cD)>20);
 if(keep){holdSt={m:true,c:cOn};master.gain.value=0}
 else{holdSt={m:false,ds:pl.map(d=>d.i),c:cOn};pl.forEach(d=>$("dp"+d.i).click())}
 if(cOn)$("clisten").click();
 return 1}catch(e){holdSt=null;return 0}};
window.__radioHeld=()=>{try{const h=holdSt;if(!h||!on)return false;return h.m?(!!master&&master.gain.value===0):(h.ds.some(i=>decks[i].paused)||(h.c&&cMuted&&!!cD.st))}catch(e){return false}};
// lecture seule : la radio joue-t-elle vraiment (son audible, rien en pause) ? Et : un enregistrement est-il en cours ?
window.__radioPlaying=()=>{try{if(!on||!ctx||!master||master.gain.value===0)return false;return decks.some(d=>d.st&&!d.bad&&!d.paused&&!d.cued)||(!!cD.st&&!cMuted)}catch(e){return false}};
window.__radioRec=()=>{try{return!!rec}catch(e){return false}};
window.__radioBack=()=>{try{const h=holdSt;holdSt=null;if(!h||!on)return 0;
 if(h.m){if(master)master.gain.value=vol}else h.ds.forEach(i=>{const d=decks[i];if(d.paused&&d.st)$("dp"+i).click()});
 if(h.c&&cMuted&&cD.st)$("clisten").click();
 return 1}catch(e){return 0}};

// ===== platine C : écoute d’essai (un petit poste à part : il ne touche pas à A ni à B) =====
// C essaie un poste, avec le même recul que A et B. « → A » ou « → B » envoie le poste sur la platine, avec son historique.
const cPhone=()=>{try{return!!(navigator.userAgentData&&navigator.userAgentData.mobile)||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||"")||(matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<700)}catch(e){return false}};
cD.capMax=cPhone()?1200:0;
function cBuild(){const d=cD;if(d.in)return;d.in=ctx.createGain();d.src=ctx.createMediaElementSource(d.aC);d.sg=ctx.createGain();d.tg=ctx.createGain();d.src.connect(d.sg);d.sg.connect(d.in);d.tg.connect(d.in);
 cSpk=ctx.createGain();cSpk.gain.value=0;d.in.connect(cSpk);cSpk.connect(ctx.destination);cHpG=ctx.createGain();cHpG.gain.value=0;d.in.connect(cHpG);cHpG.connect(phG);cRoute()}
const cHpOk=()=>!!(phOk&&cD.mode==="cors");
function cRoute(){if(!ctx||!soloG)return;const d=cD,L=!!d.st&&!cMuted,hp=L&&cHpOn&&cHpOk(),solo=L&&!hp,t=ctx.currentTime;
 soloG.gain.setTargetAtTime(solo?0:1,t,.04);
 if(cSpk)cSpk.gain.setTargetAtTime(solo&&d.mode==="cors"?vol:0,t,.04);
 if(cHpG)cHpG.gain.setTargetAtTime(hp?1:0,t,.04);
 if(d.mode==="plain")d.aP.volume=solo?vol:0;
 decks.forEach(x=>{if(solo){if(x.st&&x.st.local&&x.ok&&!x.aC.paused){x.cPz=true;x.aC.pause()}}else if(x.cPz){x.cPz=false;if(x.st&&x.st.local)x.aC.play().catch(()=>{})}});
 cUi()}
function cPlay(s,cors){const d=cD,a=cors?d.aC:d.aP;d.mode=cors?"cors":"plain";d.eq=cors;clearTimeout(d.stT);
 a.onplaying=()=>{if(d.st===s){clearTimeout(d.stT);d.ok=true;d.bad=false;if(!d.t0)d.t0=performance.now();if(cors)tsStart(d);cRoute();paint()}};
 a.onerror=()=>{if(d.st!==s||!a.getAttribute("src"))return;
  if(cors){a.onerror=a.onplaying=null;a.pause();a.removeAttribute("src");try{a.load()}catch(e){}cPlay(s,false)}
  else{d.ok=false;d.bad=true;cUi();setStatus("C : « "+s.n+" » ne répond pas. Essaie un autre poste.")}};
 a.onended=()=>{if(d.st===s){d.ok=false;d.bad=true;cUi();setStatus("C : « "+s.n+" » s’est arrêté. Essaie un autre poste.")}};
 d.stT=setTimeout(()=>{if(d.st===s&&!d.ok&&!d.bad){d.bad=true;cUi();setStatus("C : « "+s.n+" » met trop de temps à répondre. Essaie un autre poste.")}},15000);
 a.src=s.u;a.volume=cors?1:0;cRoute();a.play().catch(()=>{})}
function cTry(s){if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}
 if(DEMO||String(s.u).startsWith("demo:")||s.local){setStatus("La platine C sert à essayer de vrais postes en ligne.");return}
 if(cPend){setStatus("Un instant : je finis de passer un poste sur une platine.");return}
 const keep=!cMuted&&!!cD.st;cStop(false,true);const d=cD;d.st=s;d.ok=false;d.bad=false;d.title="";d.paused=false;d.t0=0;cMuted=!keep;
 try{$("cbox").open=true}catch(e){}
 cPlay(s,true);if(!cTimer)cTimer=setInterval(cUi,1000);paint();
 setStatus("C : j’essaie « "+s.n+" »… "+(keep?"(tu écoutes C)":"(muet : touche « Écouter C » pour l’entendre)"))}
function cStop(full,noRoute){const d=cD;if(full&&!d.st&&!d.ts&&!cPend&&!cTimer)return;clearTimeout(d.stT);if(d.ts)tsStop(d);
 [d.aC,d.aP].forEach(a=>{a.onended=a.onerror=a.onplaying=null;try{a.pause()}catch(e){}a.removeAttribute("src");try{a.load()}catch(e){}});
 d.st=null;d.ok=false;d.bad=false;d.mode="";d.eq=false;d.t0=0;if(full){cMuted=true;cPend=null;clearInterval(cTimer);cTimer=0}
 if(!noRoute)cRoute();if(full)paint()}
// historique de C : on en prend une copie, puis on le recolle avant ce que la platine garde
function cSnap(){const T=cD.ts;if(!T||!ctx)return null;const H={mode:T.mode,dcfg:T.dcfg};
 if(T.mode==="opus"){H.segs=T.segs.slice();const c=T.cur;if(c&&c.o>0){let sd=0;for(const x of c.D)sd+=x;H.segs.push({f0:c.f0,f1:c.f0+Math.round(sd*ctx.sampleRate/1e6),u:c.u.slice(0,c.o),L:c.L.slice(),D:c.D.slice()})}
  if(!H.segs.length)return null;H.f0=H.segs[0].f0;H.f1=H.segs[H.segs.length-1].f1;H.sec=(H.f1-H.f0)/ctx.sampleRate}
 else{H.ch=T.ch.slice();if(!H.ch.length)return null;H.sec=H.ch.length*TS_CH/ctx.sampleRate}
 return H}
function cMerge(d,H){const T=d.ts;if(!T||!H||T.mode!==H.mode||!ctx)return false;const sr=ctx.sampleRate;
 if(H.mode==="opus"){const s0=T.segs.length?T.segs[0].f0:(T.cur?T.cur.f0:T.head),off=s0-H.f1;
  if(!T.dcfg&&H.dcfg)T.dcfg=H.dcfg;
  T.segs=H.segs.map(g=>({f0:g.f0+off,f1:g.f1+off,u:g.u,L:g.L,D:g.D})).concat(T.segs);
  while(T.segs.length>1&&T.encEnd-T.segs[0].f0>T.cap*sr)T.segs.shift();T.first=T.segs[0].f0}
 else{const cap=Math.ceil(T.cap*sr/TS_CH)+2,n0=H.ch.length;T.ch=H.ch.concat(T.ch);T.first-=n0*TS_CH;while(T.ch.length>cap){T.ch.shift();T.first+=TS_CH}}
 tsUi();return true}
function cSend(k){if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}const s=cD.st;if(!s||cPend)return;const d=decks[k];
 cPend={k,s};loadDeck(d,s,false);const t0=performance.now();setStatus("Je passe « "+s.n+" » sur la platine "+NAMES[k]+"…");cUi();
 const iv=setInterval(()=>{
  if(!cPend||cPend.s!==s||d.st!==s){clearInterval(iv);if(cPend&&cPend.s===s)cPend=null;cUi();return}
  if(d.ok){clearInterval(iv);let H=null,got=false;try{H=cSnap()}catch(e){H=null}
   if(d.ts&&H){try{got=cMerge(d,H)}catch(e){got=false}}
   const sec=got&&H?H.sec:0;cPend=null;cStop(true);
   setStatus("« "+s.n+" » est passé sur "+NAMES[k]+(got?" avec son historique ("+tsFmt(sec)+" de recul possible). C est libre. Il peut y avoir un très court blanc au passage.":(d.ts?". C est libre (l’historique n’a pas pu suivre).":". C est libre. Ce poste ne permet pas de reculer.")));return}
  if(performance.now()-t0>15000){clearInterval(iv);cPend=null;cUi();setStatus("La platine "+NAMES[k]+" n’arrive pas à jouer « "+s.n+" ». C continue.")}},150)}
function cUi(){const d=cD,s=d.st,box=$("cbox");if(!box)return;
 const L=!!s&&!cMuted,hp=L&&cHpOn&&cHpOk(),solo=L&&!hp;
 $("cname").textContent=s?s.n:"C est libre : touche « C » à côté d’un poste dans la liste.";
 $("cstate").textContent=!s?"":d.bad?"⚠️ Ce poste ne répond pas.":!d.ok?"⏳ Connexion…":cMuted?"🔇 Connecté, tu ne l’entends pas encore (muet)":hp?"🎧 Tu l’écoutes dans les écouteurs":"🔊 Tu l’écoutes";
 $("csum").textContent=s?(cMuted?"muet · ":"écoute · ")+s.n:"libre";
 const bt=$("clisten");bt.disabled=!on||!s;bt.classList.toggle("listen",L);bt.textContent=!s?"🔇 Muet — choisis d’abord un poste":L?"🔊 Tu écoutes C — touche pour couper":"🔇 Muet — touche pour écouter C";
 $("csA").disabled=!on||!s||!!cPend;$("csB").disabled=!on||!s||!!cPend;
 const w=$("cwho");w.className="cwho"+(hp?" h":solo?" c":"");
 w.textContent=!on?"Appuie sur ALLUMER pour commencer.":hp?"🎧 C dans les écouteurs · A et B sur les haut-parleurs":solo?"🔊 Tu entends C seulement · A et B en sourdine (ils continuent)":"🔊 Tu entends A et B"+(s?" · C est muet":"");
 const can=!!(navigator.mediaDevices&&navigator.mediaDevices.selectAudioOutput&&HTMLMediaElement.prototype.setSinkId);
 $("chp").disabled=!can;$("chpl").classList.toggle("off",!can);$("chp").checked=can&&cHpOn;
 $("chpn").textContent=can?"Envoie C seulement vers la sortie que tu as choisie (casque). A et B restent sur les haut-parleurs. Si tu n’as pas encore choisi la sortie, je te la demande."+(cHpOn&&s&&d.mode==="plain"?" Ce poste-ci ne peut pas aller dans les écouteurs seuls.":""):"Ce navigateur ne peut pas choisir une deuxième sortie (Chrome ou Edge sur ordinateur le peuvent). Quand tu écoutes C, A et B se mettent en sourdine : ils continuent de défiler sans bruit. Les fichiers de « Ma musique » se mettent vraiment en pause.";
 $("cnorec").hidden=!(s&&d.ok&&!d.ts);
 const mb=s&&d.t0?(performance.now()-d.t0)/1000*16/1000:0;
 $("cdata").textContent=s&&d.t0?"Données utilisées par C depuis la connexion : environ "+(mb<1?mb.toFixed(2):mb.toFixed(1)).replace(".",",")+" Mo (≈ 58 Mo par heure et par poste ouvert).":"Un poste ouvert utilise environ 58 Mo par heure. Sur un forfait mobile, préfère le Wi-Fi."}
function cWire(){const r0=$("tr0"),host=$("ctr");if(!r0||!host)return;const r=r0.cloneNode(true);r.id="rd-tr2";r.hidden=true;r._k=undefined;r.querySelectorAll("[id]").forEach(e=>{e.id=e.id.replace(/0$/,"2")});host.appendChild(r);
 r.querySelectorAll(".tsb[data-b]").forEach(b=>{b.onclick=()=>tsBack(cD,+b.dataset.b)});$("tl2").onclick=()=>tsGo(cD,0);
 const k=$("tk2");k.oninput=()=>{tsDrag[2]=1;$("ti2").textContent="⏪ Retard : "+tsFmt(tsBuf(cD)-Number(k.value))};k.onchange=()=>{tsDrag[2]=0;const dl=tsBuf(cD)-Number(k.value);tsGo(cD,dl);cD.ts&&(cD.ts_k=0);tsUi()};
 $("clisten").onclick=()=>{if(!on){setStatus("Appuie sur ALLUMER d’abord.");return}if(!cD.st)return;cMuted=!cMuted;cRoute();
  setStatus(cMuted?"C est muet. A et B reviennent.":(cHpOn&&cHpOk()?"C joue dans les écouteurs.":"Tu entends C seulement. A et B sont en sourdine : ils continuent de défiler."))};
 $("chp").onchange=async()=>{if($("chp").checked){if(!phOk)await pickPh();if(!phOk){cHpOn=false;$("chp").checked=false;setStatus("Je n’ai pas de sortie d’écouteurs : C reste sur les haut-parleurs.")}else{cHpOn=true;setStatus("Écouteurs : C sort à part (A et B restent sur les haut-parleurs).")}}else{cHpOn=false;setStatus("Écouteurs décochés : C s’entend comme le reste.")}cRoute()};
 $("csA").onclick=()=>cSend(0);$("csB").onclick=()=>cSend(1);
 const ph=cPhone();$("cwarn").hidden=!ph;$("cbox").open=!ph;cUi()}
cWire();
window.__radioC=()=>{const d=cD,T=d.ts;return{st:d.st&&d.st.n,ok:d.ok,mode:d.mode,muted:cMuted,hp:cHpOn,pend:!!cPend,soloG:soloG?soloG.gain.value:null,spk:cSpk?cSpk.gain.value:null,ts:T?{mode:T.mode,sec:Math.round(tsBuf(d)),delay:Math.round(tsDelay(d)),cap:T.cap,first:T.first,head:T.head,segs:T.segs?T.segs.length:0}:null}};
// le party du jeu « Chez moi » ouvre cette radio-ci dans un cadre : il peut juste savoir si elle joue pis baisser le son quand on s'éloigne
let partyG=null;
window.rmParty={info:()=>{try{const d=decks[audible()];return d&&d.st&&!d.paused?{n:String(d.st.n||'').slice(0,60),t:String(tdt(d)||'').slice(0,140),g:((d.st.g||'')+' '+(d.st.tg||[]).join(' ')).slice(0,120)}:null}catch(e){return null}},joue:()=>!!on&&decks.some(d=>d.st&&d.ok&&!d.paused),/* le jeu place le son selon où t’es sur le dance floor : balance, basses, voile. Rien ne change tant que le jeu l’appelle pas */espace:(pa,db,hz)=>{if(!partyG||!ctx)return;let e=window.__rmEsp;if(!e){const s=ctx.createBiquadFilter(),f=ctx.createBiquadFilter(),p=ctx.createStereoPanner?ctx.createStereoPanner():null;s.type='lowshelf';s.frequency.value=110;f.type='lowpass';f.frequency.value=20000;f.Q.value=.4;partyG.disconnect(ctx.destination);partyG.connect(s);s.connect(f);/* pas de distorsion : on baisse le tout d’autant qu’on monte les basses, pis un limiteur en sécurité */const a=ctx.createGain(),li=ctx.createDynamicsCompressor(),z=ctx.createGain();li.threshold.value=-3;li.knee.value=0;li.ratio.value=20;li.attack.value=.002;li.release.value=.12;z.gain.value=.82;f.connect(a);a.connect(li);li.connect(z);if(p){z.connect(p);p.connect(ctx.destination)}else z.connect(ctx.destination);e=window.__rmEsp={s,f,p,a,li,z}}const t=ctx.currentTime,b=(x,a,c,d)=>Number.isFinite(+x)?Math.max(a,Math.min(c,+x)):d;const B=b(db,-12,7,0);e.s.gain.setTargetAtTime(B,t,.12);e.a.gain.setTargetAtTime(Math.pow(10,-Math.max(0,B)*.85/20),t,.12);e.f.frequency.setTargetAtTime(b(hz,400,20000,20000),t,.12);e.p&&e.p.pan.setTargetAtTime(b(pa,-.9,.9,0),t,.1)},volume:v=>{if(partyG&&ctx)partyG.gain.setTargetAtTime(Math.max(0,Math.min(1,+v||0)),ctx.currentTime,.12)},niveau:()=>{try{const d=decks[audible()];if(!d||!d.an||d.mode==="plain")return -1;d.an.getByteFrequencyData(d.buf);let m=0;for(let i=1;i<5;i++)m=Math.max(m,d.buf[i]);return m?Math.max(0,(m-120)/135):-1}catch(e){return -1}}};
if(location.hash==="#table-de-mixage"){let n=0;const t=setInterval(()=>{let u=null;try{u=getCurrentUser()}catch(e){}if(++n>1200)clearInterval(t);if(!u)return;clearInterval(t);try{window.switchMainTab("radio");setMode("adv",true)}catch(e){}},500)}
window.openRadioTab=()=>{init();kick();if(uiMode==="adv")draw();else simpRender();if(!midiTried){midiTried=true;try{if(localStorage.getItem("rm_midi_on")==="1"&&navigator.requestMIDIAccess)midiConnect()}catch(e){}}};
// ===== reculer la toune : on garde en mémoire (sur l'appareil, rien en ligne) le poste en direct, jusqu'à 1 heure =====
// Seulement pour les postes qui laissent analyser le son (même condition que les graves / aigus). Vidé dès qu'on change de poste, met en pause, éjecte ou éteint.
// Si l'appareil sait compresser le son (Opus) : jusqu'à 1 h (environ 58 Mo). Sinon : son brut, 5 min seulement.
const TS_CODE=`class T extends AudioWorkletProcessor{constructor(){super();this.n=0;this.b=new Int16Array(8192);this.on=true;this.port.onmessage=e=>{if(e.data==="stop")this.on=false}}
process(i){if(!this.on)return false;const a=i[0];if(!a||!a.length)return true;const L=a[0],R=a[1]||a[0];
for(let k=0;k<L.length;k++){let x=L[k],y=R[k];x=x<-1?-1:x>1?1:x;y=y<-1?-1:y>1?1:y;this.b[this.n++]=x<0?x*32768:x*32767;this.b[this.n++]=y<0?y*32768:y*32767;if(this.n>=8192){const c=this.b;this.b=new Int16Array(8192);this.n=0;this.port.postMessage(c.buffer,[c.buffer])}}return true}}
registerProcessor("tscap",T)`;
const tdt=d=>d.ts&&d.ts.back?tsTitleAt(d):d.title;
function tsProbe(){try{if(typeof AudioEncoder==="undefined"||typeof AudioDecoder==="undefined"||typeof AudioData==="undefined"||typeof EncodedAudioChunk==="undefined")return;
 const c={codec:"opus",sampleRate:ctx.sampleRate,numberOfChannels:2,bitrate:128000};
 Promise.all([AudioEncoder.isConfigSupported(c),AudioDecoder.isConfigSupported({codec:"opus",sampleRate:ctx.sampleRate,numberOfChannels:2})]).then(x=>{if(x[0].supported&&x[1].supported){tsOpus=true;tsOpusCfg=c}}).catch(()=>{})}catch(e){}}
function tsBuf(d){const T=d.ts;return T&&ctx?(T.head-T.first)/ctx.sampleRate:0}
function tsDelay(d){const T=d.ts;if(!T||!T.back||!ctx)return 0;return Math.max(0,(T.head-T.pos)/ctx.sampleRate+Math.max(0,T.t-ctx.currentTime))}
function tsTitleAt(d){const T=d.ts;if(!T)return d.title;const f=T.head-Math.round(tsDelay(d)*ctx.sampleRate);let t="";for(const x of T.ti){if(x.f<=f)t=x.t;else break}return t}
function tsPack(d,T,c,m){if(d.ts!==T)return;const sr=ctx.sampleRate;if(m&&m.decoderConfig&&!T.dcfg)T.dcfg=m.decoderConfig;
 const fr=Math.round(c.timestamp*sr/1e6);let cu=T.cur;
 if(cu&&fr-cu.f0>=sr){T.segs.push({f0:cu.f0,f1:fr,u:cu.u.slice(0,cu.o),L:cu.L,D:cu.D});T.encEnd=fr;T.cur=cu=null;
  while(T.segs.length>1&&T.encEnd-T.segs[0].f0>T.cap*sr)T.segs.shift();T.first=T.segs[0].f0}
 if(!cu)cu=T.cur={f0:fr,u:new Uint8Array(32768),o:0,L:[],D:[]};
 if(cu.o+c.byteLength>cu.u.length){const u=new Uint8Array(cu.u.length*2);u.set(cu.u);cu.u=u}
 c.copyTo(cu.u.subarray(cu.o,cu.o+c.byteLength));cu.o+=c.byteLength;cu.L.push(c.byteLength);cu.D.push(c.duration||20000)}
function tsStart(d){if(!ctx||d.ts||DEMO||!d.st||d.st.local||d.mode!=="cors"||!d.src)return;
 const sr=ctx.sampleRate,low=!!(navigator.deviceMemory&&navigator.deviceMemory<=2);
 const T=d.ts={mode:"pcm",cap:0,ch:[],segs:[],cur:null,encEnd:0,enc:null,dcfg:null,S:null,first:0,head:0,back:false,pos:0,t:0,bus:null,srcs:[],node:null,sil:null,ti:[{f:0,t:d.title||""}],lt:d.title||"",ts:""};
 let push;
 if(tsOpus){try{T.enc=new AudioEncoder({output:(c,m)=>tsPack(d,T,c,m),error:()=>{if(d.ts===T)tsStop(d)}});T.enc.configure(tsOpusCfg);T.mode="opus"}catch(e){T.enc=null}}
 if(T.mode==="opus"){T.cap=Math.min(window.RADIO_TS_CAP||(low?1200:3600),d.capMax||1e9);
  push=buf=>{if(d.ts!==T)return;try{const a=new Int16Array(buf),n=a.length>>1,f=new Float32Array(n*2);for(let i=0;i<n;i++){f[i]=a[2*i]/32768;f[n+i]=a[2*i+1]/32768}
   const ad=new AudioData({format:"f32-planar",sampleRate:sr,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(T.head*1e6/sr),data:f});T.head+=n;T.enc.encode(ad);ad.close()}catch(e){if(d.ts===T)tsStop(d)}}}
 else{T.cap=Math.min(window.RADIO_TS_CAP||(low?150:300),d.capMax||1e9);const cap=Math.ceil(T.cap*sr/TS_CH)+2;
  push=buf=>{if(d.ts!==T)return;T.ch.push(new Int16Array(buf));while(T.ch.length>cap){T.ch.shift();T.first+=TS_CH}T.head=T.first+T.ch.length*TS_CH}}
 T.sc=[];{const garde=push,max=Math.ceil(8*sr/TS_CH);push=buf=>{if(d.ts!==T)return;T.sc.push(new Int16Array(buf));if(T.sc.length>max)T.sc.shift();garde(buf)}}
 T.sil=ctx.createGain();T.sil.gain.value=0;T.sil.connect(ctx.destination);
 const attach=n=>{if(d.ts!==T){try{n.disconnect()}catch(e){}return}T.node=n;d.src.connect(n);n.connect(T.sil)};
 const fallback=()=>{try{const sp=ctx.createScriptProcessor(TS_CH,2,1);sp.onaudioprocess=e=>{const a=e.inputBuffer,L=a.getChannelData(0),R=a.numberOfChannels>1?a.getChannelData(1):L,o=new Int16Array(a.length*2);
   for(let k=0;k<a.length;k++){let x=L[k],y=R[k];x=x<-1?-1:x>1?1:x;y=y<-1?-1:y>1?1:y;o[2*k]=x<0?x*32768:x*32767;o[2*k+1]=y<0?y*32768:y*32767}push(o.buffer)};attach(sp)}catch(e){if(d.ts===T)tsStop(d)}};
 if(ctx.audioWorklet&&window.AudioWorkletNode){
  if(!tsMod)tsMod=ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([TS_CODE],{type:"text/javascript"})));
  tsMod.then(()=>{if(d.ts!==T)return;const n=new AudioWorkletNode(ctx,"tscap",{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:"explicit",outputChannelCount:[1]});n.port.onmessage=e=>push(e.data);attach(n)}).catch(()=>{tsMod=null;if(d.ts===T)fallback()})}
 else fallback();
 if(!tsTimer)tsTimer=setInterval(tsTick,200);tsUi()}
function tsKill(T,fast){const b=T.bus,S=T.srcs;T.bus=null;T.srcs=[];if(!b)return;try{b.gain.cancelScheduledValues(ctx.currentTime);b.gain.setTargetAtTime(0,ctx.currentTime,.006)}catch(e){}
 setTimeout(()=>{S.forEach(s=>{try{s.stop()}catch(e){}try{s.disconnect()}catch(e){}});try{b.disconnect()}catch(e){}},fast?30:150)}
function tsClose(T){const S=T.S;T.S=null;if(S){S.dead=true;S.q=[];try{S.dec.close()}catch(e){}}}
function tsStop(d){const T=d.ts;if(!T)return;d.ts=null;if(ctx){tsKill(T,true);tsClose(T);
  try{if(T.node){d.src.disconnect(T.node);T.node.disconnect();if(T.node.port)T.node.port.postMessage("stop");if("onaudioprocess" in T.node)T.node.onaudioprocess=null}}catch(e){}
  try{if(T.enc)T.enc.close()}catch(e){}
  try{T.sil.disconnect()}catch(e){}
  if(d.sg){d.sg.gain.cancelScheduledValues(ctx.currentTime);d.sg.gain.value=1}}
 T.ch=[];T.segs=[];T.cur=null;tsUi()}
function tsLive(d){const T=d.ts;if(!T)return;tsKill(T,false);tsClose(T);T.back=false;d.sg.gain.cancelScheduledValues(ctx.currentTime);d.sg.gain.setTargetAtTime(1,ctx.currentTime,.01);tsUi();renderDecks()}
// lecture du passé compressé : on décode les morceaux d'une seconde, à mesure
function tsOpen(d,T,pos){tsClose(T);const i=T.segs.findIndex(s=>pos>=s.f0&&pos<s.f1);if(i<0||!T.dcfg)return false;
 const S={dec:null,nextF:T.segs[i].f0,skip:pos-T.segs[i].f0,q:[],qs:0,ts:0,dead:false,idle:0};
 try{S.dec=new AudioDecoder({output:ad=>tsDecOut(T,S,ad),error:()=>{S.dead=true}});
  S.dec.configure({codec:"opus",sampleRate:T.dcfg.sampleRate||ctx.sampleRate,numberOfChannels:T.dcfg.numberOfChannels||2,description:T.dcfg.description})}catch(e){return false}
 T.S=S;tsFeed(d,T);return true}
function tsFeed(d,T){const S=T.S;if(!S||S.dead)return;const sr=ctx.sampleRate;
 while(S.qs+S.dec.decodeQueueSize*.021<4&&S.dec.decodeQueueSize<400){const seg=T.segs.find(s=>s.f0>=S.nextF);if(!seg)break;let o=0;
  for(let k=0;k<seg.L.length;k++){const L=seg.L[k];S.dec.decode(new EncodedAudioChunk({type:"key",timestamp:S.ts,duration:seg.D[k],data:seg.u.subarray(o,o+L)}));S.ts+=seg.D[k];o+=L}
  S.nextF=seg.f1}}
function tsDecOut(T,S,ad){try{if(S.dead||T.S!==S){ad.close();return}
 const n=ad.numberOfFrames,sro=ad.sampleRate,L=new Float32Array(n),R=ad.numberOfChannels>1?new Float32Array(n):L;
 ad.copyTo(L,{planeIndex:0,format:"f32-planar"});if(R!==L)ad.copyTo(R,{planeIndex:1,format:"f32-planar"});ad.close();
 let a=0;if(S.skip>0){const sk=Math.round(S.skip*sro/ctx.sampleRate);if(sk>=n){S.skip-=n*ctx.sampleRate/sro;return}a=sk;S.skip=0}
 S.q.push({L:a?L.subarray(a):L,R:a?R.subarray(a):R,n:n-a,sr:sro});S.qs+=(n-a)/sro}catch(e){S.dead=true}}
function tsSched(d){const T=d.ts;if(!T||!T.back||!T.bus)return;const sr=ctx.sampleRate,now=ctx.currentTime;
 if(T.mode==="opus"){const S=T.S;if(!S||S.dead){tsLive(d);setStatus("Le retour en arrière a eu un problème : retour au direct.");return}
  while(T.t<now+2.5&&S.q.length){const b=S.q.shift();S.qs-=b.n/b.sr;const ab=ctx.createBuffer(2,b.n,b.sr);ab.copyToChannel(b.L,0);ab.copyToChannel(b.R,1);
   const s=ctx.createBufferSource();s.buffer=ab;s.connect(T.bus);const st=Math.max(T.t,now+.005);s.start(st);T.srcs.push(s);
   s.onended=()=>{const j=T.srcs.indexOf(s);if(j>=0)T.srcs.splice(j,1);try{s.disconnect()}catch(e){}};
   T.t=st+b.n/b.sr;T.pos+=Math.round(b.n*sr/b.sr)}
  tsFeed(d,T);
  if(!S.q.length&&!S.dec.decodeQueueSize&&T.t<now+.05&&!T.segs.some(x=>x.f0>=S.nextF)){if(++S.idle>=3)tsLive(d)}else S.idle=0;
  return}
 while(T.t<now+2.5){let k=Math.floor((T.pos-T.first)/TS_CH);
  if(k<0){T.pos=T.first;k=0}
  if(k>=T.ch.length){tsLive(d);return}
  const off=T.pos-T.first-k*TS_CH,a=T.ch[k],n=TS_CH-off,ab=ctx.createBuffer(2,n,sr),L=ab.getChannelData(0),R=ab.getChannelData(1);
  for(let i=0;i<n;i++){L[i]=a[2*(off+i)]/32768;R[i]=a[2*(off+i)+1]/32768}
  const s=ctx.createBufferSource();s.buffer=ab;s.connect(T.bus);const st=Math.max(T.t,now+.005);s.start(st);T.srcs.push(s);
  s.onended=()=>{const j=T.srcs.indexOf(s);if(j>=0)T.srcs.splice(j,1);try{s.disconnect()}catch(e){}};
  T.t=st+n/sr;T.pos+=n}}
function tsGo(d,delay){const T=d.ts;if(!T||!ctx)return;const sr=ctx.sampleRate,buf=tsBuf(d),op=T.mode==="opus";
 if(delay<=.4){if(T.back){tsLive(d);setStatus("🔴 Retour au direct.")}return}
 if((op?(T.encEnd-T.first)/sr:buf)<4){setStatus("Je viens de commencer à garder ce poste en mémoire : réessaie dans quelques secondes.");return}
 const max=buf-1.5,min=op?(T.head-T.encEnd)/sr+1:.4,want=delay;delay=Math.max(min,Math.min(delay,max));
 const pos=T.head-Math.round(delay*sr);
 if(op&&!tsOpen(d,T,pos)){setStatus("Je n’arrive pas à remonter jusque-là pour l’instant. Réessaie dans un moment.");return}
 tsKill(T,false);const now=ctx.currentTime;T.bus=ctx.createGain();T.bus.gain.value=0;T.bus.connect(d.tg);T.bus.gain.setTargetAtTime(1,now+.012,.006);
 T.back=true;T.pos=pos;T.t=now+.03;
 d.sg.gain.cancelScheduledValues(now);d.sg.gain.setTargetAtTime(0,now,.008);
 tsSched(d);tsUi();renderDecks();
 const lim=want>max+1?(" (c’est le plus loin que j’ai gardé : "+tsFmt(buf)+(!op&&buf>=T.cap-3?" — cet appareil ne peut pas en garder plus":"")+")"):"";
 setStatus("⏪ Tu écoutes le passé : "+tsFmt(delay)+" de retard"+lim+". Touche « Direct » pour revenir.")}
function tsBack(d,n){if(!d.ts){setStatus("Le retour en arrière marche seulement sur un poste de radio en direct qui joue.");return}
 if(n<0&&tsDelay(d)<=.4){setStatus("Tu es déjà en direct : on ne peut pas avancer plus.");return}
 tsGo(d,Math.max(0,tsDelay(d)+n))}
function tsTick(){let any=false;tdecks().forEach(d=>{const T=d.ts;if(!T)return;any=true;
  if(d.title!==T.lt){T.lt=d.title;T.ti.push({f:T.head,t:d.title||""});if(T.ti.length>300)T.ti.splice(1,1)}
  if(T.back){tsSched(d);if(d.ts&&T.back){const tt=tsTitleAt(d);if(tt!==T.ts){T.ts=tt;renderDecks()}}}});
 tsUi();if(!any){clearInterval(tsTimer);tsTimer=0}}
window.__radioTs=()=>decks.map(d=>{const T=d.ts;return T&&{mode:T.mode,sec:Math.round(tsBuf(d)),delay:Math.round(tsDelay(d)),bytes:T.mode==="opus"?T.segs.reduce((a,s)=>a+s.u.length,0)+(T.cur?T.cur.o:0):T.ch.length*TS_CH*4}});
function tsUi(){tdecks().forEach(d=>{const i=d.i,row=$("tr"+i);if(!row)return;const T=d.ts,show=!!T&&d.ok&&!d.paused,buf=T?tsBuf(d):0,dl=show?tsDelay(d):0,key=[show,Math.floor(buf),Math.round(dl),tsDrag[i]].join("|");
  if(row._k!==key){row._k=key;row.hidden=!show;
   if(show){const k=$("tk"+i);k.max=String(Math.max(1,Math.floor(buf)));if(!tsDrag[i])k.value=String(Math.max(0,Math.floor(buf-dl)));
    $("ti"+i).textContent=dl>.5?"⏪ Retard : "+tsFmt(dl)+" — tu entends le passé":"🔴 En direct · mémoire : "+tsFmt(buf);
    $("tl"+i).classList.toggle("on",dl<=.5)}}});
 const ss=$("sts");if(ss){const a=decks[audible()],T=a&&a.ts,show=uiMode==="simple"&&!!T&&a.ok&&!a.paused,dl=show?tsDelay(a):0,buf=T?tsBuf(a):0,key=[show,Math.floor(buf),Math.round(dl),a&&a.i].join("|");
  if(ss._k!==key){ss._k=key;ss.hidden=!show;if(show){$("stsi").textContent=dl>.5?"⏪ Retard : "+tsFmt(dl)+" — tu entends le passé":"🔴 En direct";$("stl").classList.toggle("on",dl<=.5)}}};tsMark()}
// petite bulle d’explication sur les boutons de recul que l’appareil ne peut pas tenir
function tsMark(){[[$("tr0"),decks[0]],[$("tr1"),decks[1]],[$("tr2"),cD],[$("sts"),decks[audible()]]].forEach(r=>{const el=r[0],d=r[1],T=d&&d.ts;if(!el||el.hidden)return;const buf=T?tsBuf(d):0;
  el.querySelectorAll(".tsb[data-b]").forEach(b=>{const n=+b.dataset.b;let c="",t="";
   if(T&&n>0){if(n>T.cap){c="lim";t=T.mode==="opus"?"⚠️ Cet appareil a peu de mémoire : il garde seulement "+tsDur(T.cap)+" en arrière. Reculer de "+tsDur(n)+" ne marche pas ici.":"⚠️ Cet appareil ne sait pas compresser le son : il garde seulement "+tsDur(T.cap)+" en arrière. Reculer de "+tsDur(n)+" ne marche pas ici."}
    else if(n>buf+1){c="wait";t="⏳ Pas encore assez gardé : j’ai seulement "+tsFmt(buf)+" depuis que ce poste joue. Je recule le plus loin possible."}}
   if((b.dataset.tip||"")!==t){if(t)b.dataset.tip=t;else delete b.dataset.tip;b.classList.toggle("lim",c==="lim");b.classList.toggle("wait",c==="wait");if(tipEl===b)tipShow(b,false,true)}})})}
function tipShow(b,hold,keep){const t=b.dataset.tip;if(!t){tipHide();return}let e=document.getElementById("rd-tsbub");if(!e){e=document.createElement("div");e.id="rd-tsbub";e.setAttribute("role","status");document.body.appendChild(e)}
 tipEl=b;e.textContent=t;e.classList.add("show");const r=b.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight,vw=document.documentElement.clientWidth;
 const x=Math.min(Math.max(8,r.left+r.width/2-w/2),Math.max(8,vw-w-8));let y=r.top-h-12,dn=false;if(y<8){y=r.bottom+12;dn=true}
 e.style.left=x+"px";e.style.top=y+"px";e.style.setProperty("--ax",Math.round(r.left+r.width/2-x)+"px");e.classList.toggle("dn",dn);
 if(!keep){clearTimeout(tipT);if(hold)tipT=setTimeout(tipHide,4500)}}
function tipHide(){clearTimeout(tipT);tipEl=null;const e=document.getElementById("rd-tsbub");if(e)e.classList.remove("show")}
const tipB=e=>{const t=e.target;return t&&t.closest?t.closest(".tsb[data-tip]"):null};
root.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const b=tipB(e);if(b)tipShow(b)});
root.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse")return;const t=e.target&&e.target.closest?e.target.closest(".tsb"):null;if(t&&tipEl===t)tipHide()});
root.addEventListener("focusin",e=>{const b=tipB(e);if(b)tipShow(b)});root.addEventListener("focusout",()=>tipHide());
root.addEventListener("click",e=>{const b=tipB(e);if(b)tipShow(b,true)},true);
window.addEventListener("scroll",tipHide,true);
decks.forEach(d=>{const i=d.i;
 $("tr"+i).querySelectorAll(".tsb[data-b]").forEach(b=>{b.onclick=()=>tsBack(d,+b.dataset.b)});
 $("tl"+i).onclick=()=>tsGo(d,0);
 const k=$("tk"+i);k.oninput=()=>{tsDrag[i]=1;$("ti"+i).textContent="⏪ Retard : "+tsFmt(tsBuf(d)-Number(k.value))};
 k.onchange=()=>{tsDrag[i]=0;const dl=tsBuf(d)-Number(k.value);tsGo(d,dl);d.ts&&(d.ts_k=0);tsUi()}});
{const ss=$("sts");if(ss){ss.querySelectorAll(".tsb[data-b]").forEach(b=>{b.onclick=()=>tsBack(decks[audible()],+b.dataset.b)});$("stl").onclick=()=>tsGo(decks[audible()],0)}}
// ===== carré de l’auto : gauche/droite + avant/arrière (l’avant/arrière est simulé : devant = clair, derrière = feutré)
const PADK="rm_pad_v1";
try{const s=JSON.parse(localStorage.getItem(PADK)||"null");if(s&&s.keep){pad.keep=true;pad.on=s.on===true;pad.x=Math.max(-1,Math.min(1,+s.x||0));pad.y=Math.max(-1,Math.min(1,+s.y||0))}}catch(e){}
function padSave(){try{if(pad.keep)localStorage.setItem(PADK,JSON.stringify({keep:true,on:pad.on,x:+pad.x.toFixed(3),y:+pad.y.toFixed(3)}));else localStorage.removeItem(PADK)}catch(e){}}
function padApply(){if(!ctx||!padLP)return;const t=ctx.currentTime,x=pad.on?pad.x:0,y=pad.on?pad.y:0,b=Math.max(0,-y),f=Math.max(0,y);
 if(padP)padP.pan.setTargetAtTime(x,t,.03);padLP.frequency.setTargetAtTime(22000*Math.pow(.1,b),t,.03);padHS.gain.setTargetAtTime(-7*b+3*f,t,.03);padG.gain.setTargetAtTime((1-.25*b)*(1-.4*Math.abs(x)),t,.03)}
function padTxt(){if(!pad.on)return"Inactif : le son reste pareil partout.";const bx=Math.abs(pad.x)>.12,by=Math.abs(pad.y)>.12,mm=Math.max(Math.abs(pad.x),Math.abs(pad.y))<.45?"un peu ":"";
 if(bx&&by)return"Le son va "+mm+"vers "+(pad.y>0?"l’avant":"l’arrière")+(pad.x<0?" à gauche.":" à droite.");const a=[];if(Math.abs(pad.x)>.12)a.push(pad.x<0?"vers la gauche":"vers la droite");if(Math.abs(pad.y)>.12)a.push(pad.y>0?"vers l’avant":"vers l’arrière");return a.length?"Le son va "+a.join(" et ")+".":"Au centre : le son est pareil partout."}
function padUi(){const d=$("pdd");if(!d)return;const P=$("padp");if(P)P.querySelectorAll(".spk").forEach(s=>{const c=s.dataset.c,sx=c[1]==="l"?-1:1,sy=c[0]==="f"?1:-1,w=((1+sx*pad.x)/2)*((1+sy*pad.y)/2),lv=pad.on?Math.min(1,w*2.2):.55;s.style.opacity=(.3+.7*lv).toFixed(2);s.style.transform="scale("+(.85+.5*lv).toFixed(2)+")"});d.style.left=(50+pad.x*40)+"%";d.style.top=(50-pad.y*40)+"%";$("padx").classList.toggle("off",!pad.on);const b=$("pdon");b.textContent=pad.on?"✅ Actif":"⛔ Inactif";b.setAttribute("aria-pressed",String(pad.on));$("pdk").checked=pad.keep;$("pdi").textContent=padTxt()+(pad.keep?" 💾 Position gardée.":"");
 const p=$("padp");if(p)p.setAttribute("aria-valuetext",padTxt())}
function padSet(x,y){pad.x=Math.max(-1,Math.min(1,x));pad.y=Math.max(-1,Math.min(1,y));if(Math.abs(pad.x)<.05)pad.x=0;if(Math.abs(pad.y)<.05)pad.y=0;padApply();padUi();padSave()}
{const pp=$("padp");let drag=false;
 const pt=e=>{const r=pp.getBoundingClientRect();padSet(((e.clientX-r.left)/r.width-.5)/.4,-((e.clientY-r.top)/r.height-.5)/.4)};
 pp.addEventListener("pointerdown",e=>{if(locked||!pad.on)return;e.preventDefault();drag=true;try{pp.setPointerCapture(e.pointerId)}catch(x){}pp.focus({preventScroll:true});pt(e)});
 pp.addEventListener("pointermove",e=>{if(drag)pt(e)});
 const end=()=>{drag=false};pp.addEventListener("pointerup",end);pp.addEventListener("pointercancel",end);
 pp.addEventListener("dblclick",()=>{if(!locked&&pad.on)padSet(0,0)});
 pp.addEventListener("keydown",e=>{if(!pad.on)return;const k=e.key,s=e.shiftKey?.25:.1;let x=pad.x,y=pad.y;if(k==="ArrowLeft")x-=s;else if(k==="ArrowRight")x+=s;else if(k==="ArrowUp")y+=s;else if(k==="ArrowDown")y-=s;else if(k==="Home"||k==="0"){x=0;y=0}else return;e.preventDefault();padSet(x,y)})}
$("pdon").onclick=()=>{pad.on=!pad.on;padApply();padUi();padSave();setStatus(pad.on?"🚗 Carré actif : glisse le point pour envoyer le son où tu veux.":"🚗 Carré inactif : le son reste pareil partout.")};
$("pdc").onclick=()=>padSet(0,0);
$("pdk").onchange=e=>{pad.keep=e.target.checked;padSave();padUi();setStatus(pad.keep?"💾 Le carré gardera ta position la prochaine fois.":"Le carré repartira au centre la prochaine fois.")};
padUi();window.__radioPad=()=>({on:pad.on,x:pad.x,y:pad.y,keep:pad.keep,pan:padP?padP.pan.value:null,lp:padLP?padLP.frequency.value:null,hs:padHS?padHS.gain.value:null,g:padG?padG.gain.value:null});
// ===== verrou : curseurs, pads et effets ne réagissent plus au toucher, pour défiler sans rien accrocher =====
const LKEY="rm_lock_v1",LKSEL='input[type=range]:not(#rd-svol),.pad,.plt,.deck canvas.sc,.deck canvas.wz,.deck canvas.ov,#rd-echob,#rd-revb,#rd-robb,#rd-gatb,#rd-fxh,#rd-fxr,.cuer button,#rd-padx .padp';
let locked=false,lkT=0;
let lkEx=false;try{const v=localStorage.getItem(LKEY);lkEx=v!==null;locked=v===null?!!(window.matchMedia&&matchMedia("(pointer:coarse)").matches):v==="1"}catch(e){}
function lockUi(){root.classList.toggle("rd-lock",locked);root.classList.toggle("rd-lock-s",locked&&lkEx);
 [["lockb",locked?"🔒 Verrouillé":"🔓 Libre"],["dklk",locked?"🔒":"🔓"],["slk",locked&&lkEx?"🔒":"🔓"]].forEach(x=>{const b=$(x[0]);if(b){b.textContent=x[1];b.setAttribute("aria-pressed",String(locked))}})}
function setLock(v,quiet){locked=v;lkEx=true;try{localStorage.setItem(LKEY,v?"1":"0")}catch(e){}lockUi();
 if(!quiet)setStatus(v?"🔒 Verrouillé : les curseurs, les pads et les effets ne bougent plus quand tu fais défiler la page.":"🔓 Libre : tu peux régler les curseurs et les effets.")}
function lockToast(){let t=document.getElementById("rd-lktoast");if(!t){t=document.createElement("div");t.id="rd-lktoast";t.setAttribute("role","status");document.body.appendChild(t)}
 t.textContent="🔒 Verrouillé. Touche le cadenas pour régler.";t.classList.add("show");clearTimeout(lkT);lkT=setTimeout(()=>t.classList.remove("show"),2600)}
$("lockb").onclick=()=>setLock(!locked);$("dklk").onclick=()=>setLock(!locked);$("slk").onclick=()=>setLock(!(locked&&lkEx));
root.addEventListener("click",e=>{if(!locked||!e.isTrusted||root.classList.contains("helping"))return;const x=e.clientX,y=e.clientY;
 const l=root.querySelectorAll(root.classList.contains("rd-lock-s")?LKSEL+",#rd-svol":LKSEL);for(let i=0;i<l.length;i++){const r=l[i].getBoundingClientRect();if(r.width&&r.height&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){lockToast();return}}},true);
lockUi();
// ===== glisser un poste (ou un style) sur la platine A ou B — en plus des boutons A / B =====
const dnd={s:null,tag:"",lab:"",id:null,sx:0,sy:0,x:0,y:0,grip:false,act:false,g:null,vy:0,raf:0};
function dndTarget(x,y){const l=document.elementsFromPoint(x,y);for(const e of l){const k=e.closest&&e.closest("#rd-dk0,#rd-dk1,#rd-ka0,#rd-ka1");if(k)return{i:+k.id.slice(-1),el:k}}return null}
function dndHi(t){root.querySelectorAll(".dnd-over").forEach(e=>{if(!t||e!==t.el)e.classList.remove("dnd-over")});if(t)t.el.classList.add("dnd-over")}
function dndStart(){dnd.act=true;const g=document.createElement("div");g.className="dndg";g.textContent="🎵 "+dnd.lab;root.appendChild(g);dnd.g=g;root.classList.add("dnd");
 try{const sel=window.getSelection&&window.getSelection();if(sel&&sel.removeAllRanges)sel.removeAllRanges()}catch(e){}}
function dndScroll(){dnd.raf=0;if(!dnd.act||!dnd.vy)return;window.scrollBy(0,dnd.vy);dndHi(dndTarget(dnd.x,dnd.y));dnd.raf=requestAnimationFrame(dndScroll)}
function dndMove(e){if(e.pointerId!==dnd.id)return;dnd.x=e.clientX;dnd.y=e.clientY;
 if(!dnd.act){if(Math.hypot(e.clientX-dnd.sx,e.clientY-dnd.sy)<(dnd.grip?3:7))return;dndStart()}
 e.preventDefault();dnd.g.style.transform="translate("+Math.round(Math.min(e.clientX+14,innerWidth-40))+"px,"+Math.round(e.clientY+16)+"px)";
 const t=dndTarget(e.clientX,e.clientY);dndHi(t);
 const H=innerHeight,z=90;dnd.vy=t?0:e.clientY<z?-Math.ceil((z-e.clientY)/5):e.clientY>H-z?Math.ceil((e.clientY-(H-z))/5):0;
 if(dnd.vy&&!dnd.raf)dnd.raf=requestAnimationFrame(dndScroll)}
function dndEnd(e,cancel){if(e&&e.pointerId!==dnd.id)return;
 document.removeEventListener("pointermove",dndMove,true);document.removeEventListener("pointerup",dndUp,true);document.removeEventListener("pointercancel",dndCancel,true);document.removeEventListener("keydown",dndKey,true);
 cancelAnimationFrame(dnd.raf);dnd.raf=0;const was=dnd.act,s=dnd.s,tag=dnd.tag,lab=dnd.lab;
 const t=was&&!cancel&&e?dndTarget(e.clientX,e.clientY):null;
 if(dnd.g){dnd.g.remove();dnd.g=null}root.classList.remove("dnd");dndHi(null);dnd.act=false;dnd.id=null;dnd.s=null;dnd.tag="";
 if(was){const sw=ev=>{if(!ev.isTrusted)return;ev.stopPropagation();ev.preventDefault()};window.addEventListener("click",sw,true);setTimeout(()=>window.removeEventListener("click",sw,true),80)}
 if(t)dndDrop(t.i,s,tag,lab);else if(was&&!cancel)setStatus("Pour mettre « "+lab+" » sur une platine, lâche-le sur la platine A ou B (ou sur les tuiles A / B en bas).")}
const dndUp=e=>dndEnd(e,false),dndCancel=e=>dndEnd(e,true),dndKey=e=>{if(e.key==="Escape")dndEnd({pointerId:dnd.id},true)};
async function dndDrop(i,s,tag,lab){const d=decks[i];if(!on)$("power").click();if(!on)return;
 if(s){loadDeck(d,s,false);setStatus("« "+s.n+" » mis sur la platine "+NAMES[i]+".");return}
 setStatus("Recherche d’un poste « "+lab+" »…");
 const l=await loadGenre(tag,!GENRES.some(x=>x[0]===tag));
 if(!l.length){setStatus("Aucun poste trouvé pour « "+lab+" ». Essaie un autre style.");return}
 l.forEach(x=>{if(!extras.some(e=>e.u===x.u))extras.push(x)});fillSelects();
 if(!on)return;loadDeck(d,l[0],false);setStatus("« "+l[0].n+" » (style "+lab+") mis sur la platine "+NAMES[i]+".")}
root.addEventListener("pointerdown",e=>{if(dnd.id!==null||(e.pointerType==="mouse"&&e.button!==0))return;const t=e.target;if(!t||!t.closest)return;
 const grip=!!t.closest(".grip"),row=t.closest("#rd-list .st"),chip=t.closest("#rd-genres .chip[data-g]");
 let s=null,tag="",lab="";
 if(row&&row._s&&(grip||(e.pointerType!=="touch"&&!t.closest("button")))){s=row._s;lab=s.n}
 else if(chip&&e.pointerType!=="touch"){tag=chip.dataset.g;lab=chip.textContent}
 else return;
 dnd.s=s;dnd.tag=tag;dnd.lab=lab;dnd.id=e.pointerId;dnd.sx=dnd.x=e.clientX;dnd.sy=dnd.y=e.clientY;dnd.grip=grip;dnd.act=false;
 document.addEventListener("pointermove",dndMove,true);document.addEventListener("pointerup",dndUp,true);document.addEventListener("pointercancel",dndCancel,true);document.addEventListener("keydown",dndKey,true)});
setVol(vol);setF(freq);renderDecks();renderTitles();if(uiMode==="adv")draw();
document.getElementById("logout-btn")?.addEventListener("click",()=>{if(on)$("power").click()});
})();
// curseurs colorés : remplit la partie « utilisée » (depuis le milieu pour graves / aigus / balance)
(function(){
 function upd(el){var mn=+el.min||0,mx=+el.max||100,v=+el.value,r=mx>mn?Math.max(0,Math.min(1,(v-mn)/(mx-mn))):0,a=-1,b=r;
  if(mn<0&&mx>0){var c=-mn/(mx-mn);a=Math.min(c,r);b=Math.max(c,r)}
  var k=a.toFixed(4)+"|"+b.toFixed(4);if(el._rk!==k){el._rk=k;el.style.setProperty("--a",a.toFixed(4));el.style.setProperty("--b",b.toFixed(4))}}
 function all(){var l=document.querySelectorAll("#rd-root input[type=range]");for(var i=0;i<l.length;i++)upd(l[i])}
 document.addEventListener("input",function(e){var t=e.target;if(t&&t.type==="range"&&t.closest&&t.closest("#rd-root"))upd(t)},true);
 var MID="#rd-vol,#rd-kv,#rd-svol,#rd-mb,#rd-mt,#rd-mp,#rd-xf,#rd-kx,#rd-fltv,#rd-smvol,#rd-sp0,#rd-sp1,#rd-e00,#rd-e01,#rd-e02,#rd-e03,#rd-e10,#rd-e11,#rd-e12,#rd-e13";
 function init(){try{document.querySelectorAll(MID).forEach(function(e){e.classList.add("mid")})}catch(e){}all();setInterval(function(){if(document.hidden)return;var v=document.getElementById("radio-view");if(!v||!v.classList.contains("hidden"))all()},250)}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
;
// ===== Radio avancée : les sections rangées en onglets, comme un logiciel de DJ (rien n'est enlevé) =====
(function(){
 const root=document.getElementById("rd-root");if(!root)return;const $=id=>document.getElementById("rd-"+id);
 const rb=$("rb"),xs=$("xstat"),tbl=$("tbl"),pads=$("pads"),smp=$("smp");if(!rb||!xs||!tbl||!pads||!smp)return;
 const fx=pads.closest(".fxs");
 // les réglages des sons vont avec les effets
 [tbl.querySelector(".fxset"),$("fxh")&&$("fxh").parentElement,$("fxn")].forEach(e=>{if(e)fx.appendChild(e)});
 tbl.querySelector("h4").textContent="SCRATCH";
 const bar=document.createElement("div");bar.className="ptabs";bar.setAttribute("role","tablist");bar.setAttribute("aria-label","Sections de la table");
 xs.after(bar);
 const P=[["postes","📻 Postes"],["scratch","💿 Scratch"],["effets","🎉 Effets"],["sons","🎙 Mes sons"],["enreg","⏺ Enregistrer"],["regl","⚙️ Réglages"]];
 const met=(k,l)=>l.forEach(e=>{if(e)e.setAttribute("data-pane",k)});
 const rec=$("recb")&&$("recb").closest(".rec"),ligne=id=>$(id)&&$(id).closest(".mxr");
 const cbox=$("cbox"),sec=rb.querySelector(".sec");
 if(cbox){cbox.removeAttribute("open");if(sec)sec.after(cbox);else bar.after(cbox)}
 met("postes",[sec,cbox,$("tabs"),$("gs"),$("arth"),$("genres"),$("gcur"),$("mine"),$("dndh"),$("list"),$("guide")]);
 met("scratch",[tbl]);met("effets",[fx]);met("sons",[smp]);
 met("enreg",[$("lg"),$("recf")&&$("recf").closest("label"),$("recfh"),$("recdj")&&$("recdj").closest("label"),$("recdjh"),rec,rec&&rec.nextElementSibling,rb.querySelector("details.tl:not(.midi)")]);
 met("regl",[ligne("smartb"),ligne("fs"),rb.querySelector(".mst:not(#rd-phs)"),$("padx"),$("midid"),$("phs")]);
 function voir(k,garde){if(!P.some(p=>p[0]===k))k="postes";
  root.querySelectorAll("[data-pane]").forEach(e=>e.classList.toggle("pane-on",e.getAttribute("data-pane")===k));
  bar.querySelectorAll(".ptab").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===k?"true":"false"));
  if(garde)try{localStorage.setItem("rm_pane_v1",k)}catch(e){}
  if(k==="scratch"&&window.__radioScratch)window.__radioScratch.prep();
  window.dispatchEvent(new Event("resize"))}
 P.forEach(([k,t])=>{const b=document.createElement("button");b.type="button";b.className="ptab";b.dataset.p=k;b.setAttribute("role","tab");b.textContent=t;b.onclick=()=>voir(k,true);bar.appendChild(b)});
 window.rmPane=el=>{const e=el&&el.closest&&el.closest("[data-pane]");if(e)voir(e.getAttribute("data-pane"),false)};
 let k="postes";try{k=localStorage.getItem("rm_pane_v1")||"postes"}catch(e){}voir(k,false);
})();
