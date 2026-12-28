/* La salle des jeux du Coin des Voisins. Chargée seulement quand on ouvre l’onglet Jeux, ou si une partie nous attend. */
// ===== 🎲 Jeux au tour par tour : les règles seulement (aucun affichage ici) =====
// Chaque jeu : init(rnd) -> d ; move(d, tp, mv) -> {ok,d,next,over} | {ok:false,err}
// tp = 0 (celui qui a lancé le défi) ou 1 ; next = qui joue ensuite ; over = {w:0|1|"="} quand c'est fini.
(function(root){
 "use strict";
 const G={},H={};
 const ok=(d,next,over)=>({ok:true,d:d,next:next,over:over||null});
 const bad=e=>({ok:false,err:e});
 // hasard à graine (pour les tests) ; en vrai on passe Math.random
 function mkRng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 const shuffle=(arr,rnd)=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=arr[i];arr[i]=arr[j];arr[j]=t}return arr};
 const setAt=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1);
 const cnt=(s,c)=>{let n=0;for(let i=0;i<s.length;i++)if(s[i]===c)n++;return n};

 const META={
  tic:{n:"Tic-tac-toe",e:"❌",b:"3 en ligne, vite fait",r:"Chacun son tour, tu places ton signe dans une case libre. Le premier qui aligne 3 signes (en ligne, en colonne ou en diagonale) gagne."},
  p4:{n:"Puissance 4",e:"🔴",b:"Aligne 4 jetons",r:"Touche une colonne : ton jeton tombe tout en bas. Le premier qui aligne 4 jetons (en ligne, en colonne ou en diagonale) gagne."},
  dam:{n:"Dames",e:"♟️",b:"Le grand classique",r:"Tes pions avancent en diagonale. Si tu peux sauter par-dessus un pion de l’autre, tu dois le faire (et continuer si tu peux). Un pion qui atteint le bout devient une dame ♛ qui avance aussi à reculons. Celui qui ne peut plus jouer perd."},
  nav:{n:"Bataille navale",e:"🚢",b:"Coule toute la flotte",r:"Chacun a 5 bateaux cachés, placés au hasard. À ton tour, tu choisis 4 cases où tirer. Touché ou raté, tu le vois tout de suite. Le premier qui coule tous les bateaux de l’autre gagne."},
  pen:{n:"Pendu",e:"🔤",b:"Devine le mot caché",r:"Un mot est caché (avec un indice). À tour de rôle, tu essaies une lettre. Bonne lettre : tu rejoues. Mauvaise lettre : c’est à l’autre, et TON dessin de pendu avance (chacun a le sien). Celui qui trouve la dernière lettre gagne. Si quelqu’un arrive à 7 erreurs, la partie s’arrête et celui qui a trouvé le plus de bonnes lettres gagne (égalité s’il y en a autant)."},
  mas:{n:"Code secret",e:"🎯",b:"Trouve les 4 couleurs",r:"Un code de 4 couleurs est caché (une couleur peut revenir). À tour de rôle, vous essayez un code ; on vous dit combien sont bien placées et combien sont à la mauvaise place. Les essais sont visibles pour les deux. Le premier qui trouve le code gagne."},
  mem:{n:"Mémoire",e:"🃏",b:"Retrouve les paires",r:"Retourne 2 cartes. Si c’est une paire, tu la gardes et tu rejoues. Sinon, les cartes restent visibles pour l’autre, et c’est son tour. Le plus de paires à la fin gagne."},
  pc:{n:"Points et carrés",e:"🔲",b:"Ferme des carrés",r:"À ton tour, tu traces un trait entre deux points voisins. Si tu fermes un carré, il est à toi et tu rejoues. Celui qui a le plus de carrés à la fin gagne."},
  oth:{n:"Othello",e:"⚫",b:"Encercle les pions",r:"Pose un pion pour encercler une ou plusieurs rangées de pions de l’autre : ils changent de couleur. Si tu ne peux pas jouer, ton tour est passé. Quand plus personne ne peut jouer, celui qui a le plus de pions gagne."},
  yum:{n:"Yum",e:"🎲",b:"Les 5 dés",r:"À ton tour, tu lances 5 dés jusqu’à 3 fois (tu peux garder des dés), puis tu inscris le résultat dans une case de ta feuille. Chaque case ne sert qu’une fois. Le plus de points après 13 tours gagne (bonus de 35 si le haut de la feuille atteint 63)."}
 };
 const ORDER=["p4","dam","oth","tic","nav","pen","mas","mem","pc","yum"];

 // ---------- 1. Tic-tac-toe ----------
 const L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 H.ticLine=b=>{for(const l of L3){const c=b[l[0]];if(c!=="."&&b[l[1]]===c&&b[l[2]]===c)return l}return null};
 G.tic={
  init:()=>({b:".........",l:-1}),
  move(d,tp,mv){
   const i=+mv;if(!(i>=0&&i<9)||d.b[i]!==".")return bad("Cette case est déjà prise.");
   const b=setAt(d.b,i,tp===0?"X":"O"),nd={b:b,l:i};
   if(H.ticLine(b))return ok(nd,null,{w:tp});
   if(b.indexOf(".")<0)return ok(nd,null,{w:"="});
   return ok(nd,1-tp);
  }
 };

 // ---------- 2. Puissance 4 (6 rangées x 7 colonnes, rangée 0 en haut) ----------
 const PR=6,PC=7;
 H.p4Win=(b,i)=>{
  const c=b[i];if(c===".")return null;const r=(i/PC)|0,k=i%PC;
  for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
   const cells=[i];
   for(const s of[1,-1]){let x=r+dr*s,y=k+dc*s;while(x>=0&&x<PR&&y>=0&&y<PC&&b[x*PC+y]===c){cells.push(x*PC+y);x+=dr*s;y+=dc*s}}
   if(cells.length>=4)return cells;
  }
  return null;
 };
 G.p4={
  init:()=>({b:".".repeat(PR*PC),l:-1}),
  move(d,tp,mv){
   const col=+mv;if(!(col>=0&&col<PC))return bad("Colonne invalide.");
   let r=-1;for(let x=PR-1;x>=0;x--)if(d.b[x*PC+col]==="."){r=x;break}
   if(r<0)return bad("Cette colonne est pleine.");
   const i=r*PC+col,b=setAt(d.b,i,tp===0?"X":"O"),nd={b:b,l:i};
   if(H.p4Win(b,i))return ok(nd,null,{w:tp});
   if(b.indexOf(".")<0)return ok(nd,null,{w:"="});
   return ok(nd,1-tp);
  }
 };

 // ---------- 3. Dames (8x8, captures obligatoires, dames qui avancent d’une case) ----------
 const DR=[[-1,-1],[-1,1],[1,-1],[1,1]];
 const own=(ch,tp)=>tp===0?(ch==="w"||ch==="W"):(ch==="b"||ch==="B");
 const foe=(ch,tp)=>tp===0?(ch==="b"||ch==="B"):(ch==="w"||ch==="W");
 H.damMoves=function(d,tp){
  const B=d.b.split(""),jumps=[],steps=[];
  for(let s=0;s<64;s++){
   const ch=B[s];if(!own(ch,tp))continue;
   const king=ch==="W"||ch==="B",r0=(s/8)|0,c0=s%8;
   const tb=B.slice();tb[s]=".";
   (function dfs(pos,isK,path,caps){
    const r=(pos/8)|0,c=pos%8;let any=false;
    const ds=DR.filter(x=>isK||(tp===0?x[0]<0:x[0]>0));
    for(const dd of ds){
     const dr=dd[0],dc=dd[1],lr=r+2*dr,lc=c+2*dc;
     if(lr<0||lr>7||lc<0||lc>7)continue;
     const m=(r+dr)*8+c+dc,l=lr*8+lc;
     if(!foe(tb[m],tp)||tb[l]!==".")continue;
     any=true;
     const keep=tb[m];tb[m]="x";
     const promo=!isK&&(tp===0?lr===0:lr===7);
     if(promo)jumps.push({p:path.concat(l),x:caps.concat(m)});
     else dfs(l,isK,path.concat(l),caps.concat(m));
     tb[m]=keep;
    }
    if(!any&&caps.length)jumps.push({p:path,x:caps});
   })(s,king,[s],[]);
   const dirs=DR.filter(x=>king||(tp===0?x[0]<0:x[0]>0));
   for(const dd of dirs){const r=r0+dd[0],c=c0+dd[1];if(r<0||r>7||c<0||c>7)continue;if(B[r*8+c]===".")steps.push({p:[s,r*8+c],x:[]})}
  }
  return jumps.length?jumps:steps;
 };
 G.dam={
  init(){let b="";for(let r=0;r<8;r++)for(let c=0;c<8;c++){const dark=(r+c)%2===1;b+=!dark?".":r<3?"b":r>4?"w":"."}return{b:b,q:0,l:null}},
  move(d,tp,mv){
   if(!Array.isArray(mv)||mv.length<2)return bad("Coup invalide.");
   const path=mv.map(Number),L=H.damMoves(d,tp);
   const m=L.find(x=>x.p.length===path.length&&x.p.every((v,i)=>v===path[i]));
   if(!m)return bad(L.length&&L[0].x.length?"Tu dois capturer quand c’est possible.":"Ce coup n’est pas permis.");
   const B=d.b.split(""),from=path[0],to=path[path.length-1];let ch=B[from];
   B[from]=".";m.x.forEach(i=>{B[i]="."});
   const lr=(to/8)|0;
   if(ch==="w"&&lr===0)ch="W";else if(ch==="b"&&lr===7)ch="B";
   B[to]=ch;
   const man=d.b[from]==="w"||d.b[from]==="b";
   const q=(m.x.length||man)?0:(d.q||0)+1;
   const nd={b:B.join(""),q:q,l:[from,to]};
   if(!H.damMoves(nd,1-tp).length)return ok(nd,null,{w:tp});
   if(q>=80)return ok(nd,null,{w:"="});
   return ok(nd,1-tp);
  }
 };

 // ---------- 4. Bataille navale (10x10, 5 bateaux, 4 tirs par tour) ----------
 const NS=10,SHIPS=[5,4,3,3,2],SALVO=4;
 H.NS=NS;H.SHIPS=SHIPS;H.SALVO=SALVO;
 function navPlace(rnd){
  const g=new Array(NS*NS).fill(".");
  SHIPS.forEach((len,k)=>{
   for(let t=0;t<800;t++){
    const h=rnd()<.5,r=Math.floor(rnd()*(h?NS:NS-len+1)),c=Math.floor(rnd()*(h?NS-len+1:NS)),cells=[];
    for(let i=0;i<len;i++)cells.push(h?r*NS+c+i:(r+i)*NS+c);
    if(cells.every(x=>g[x]===".")){cells.forEach(x=>{g[x]=String(k+1)});break}
   }
  });
  return g.join("");
 }
 // bateaux coulés : numéros (1..5) dont toutes les cases sont touchées
 H.navSunk=(fleet,shots)=>{const out=[];SHIPS.forEach((len,k)=>{const id=String(k+1);let all=true,n=0;for(let i=0;i<fleet.length;i++)if(fleet[i]===id){n++;if(shots[i]!=="x")all=false}if(n&&all)out.push(id)});return out};
 G.nav={
  init(rnd){return{f:[navPlace(rnd),navPlace(rnd)],s:[".".repeat(NS*NS),".".repeat(NS*NS)],l:[]}},
  move(d,tp,mv){
   if(!Array.isArray(mv))return bad("Choisis tes cases.");
   const cells=mv.map(Number),mine=d.s[tp],free=cnt(mine,"."),need=Math.min(SALVO,free);
   if(new Set(cells).size!==cells.length)return bad("Deux fois la même case.");
   if(cells.length!==need)return bad("Choisis exactement "+need+" case"+(need>1?"s":"")+".");
   for(const i of cells)if(!(i>=0&&i<NS*NS)||mine[i]!==".")return bad("Tu as déjà tiré sur une de ces cases.");
   const foeF=d.f[1-tp];let s=mine;
   cells.forEach(i=>{s=setAt(s,i,foeF[i]!=="."?"x":"o")});
   const S=[d.s[0],d.s[1]];S[tp]=s;
   const nd={f:d.f,s:S,l:cells};
   let alive=false;for(let i=0;i<foeF.length;i++)if(foeF[i]!=="."&&s[i]!=="x"){alive=true;break}
   if(!alive)return ok(nd,null,{w:tp});
   return ok(nd,1-tp);
  }
 };

 // ---------- 5. Pendu à deux ----------
 const WORDS=[
  ["ECUREUIL","animal"],["ORIGNAL","animal"],["CASTOR","animal"],["RATON","animal"],["MARMOTTE","animal"],["PINGOUIN","animal"],["GIRAFE","animal"],["DAUPHIN","animal"],["PERROQUET","animal"],["HERISSON","animal"],
  ["CANARD","animal"],["TORTUE","animal"],["GRENOUILLE","animal"],["PAPILLON","animal"],["LIBELLULE","animal"],["ESCARGOT","animal"],["HIBOU","animal"],["RENARD","animal"],["LAPIN","animal"],["CHEVAL","animal"],
  ["MOUTON","animal"],["CHAMEAU","animal"],["KANGOUROU","animal"],["ELEPHANT","animal"],["COCCINELLE","animal"],["BELUGA","animal"],
  ["POUTINE","à manger"],["CROISSANT","à manger"],["FRAMBOISE","à manger"],["BLEUET","à manger"],["FRAISE","à manger"],["ORANGE","à manger"],["BANANE","à manger"],["CAROTTE","à manger"],["TOURTIERE","à manger"],["SIROP","à manger"],
  ["BAGUETTE","à manger"],["CONFITURE","à manger"],["OMELETTE","à manger"],["SPAGHETTI","à manger"],["CHOCOLAT","à manger"],["BISCUIT","à manger"],["FROMAGE","à manger"],["CITROUILLE","à manger"],["CONCOMBRE","à manger"],["PATATE","à manger"],
  ["CHAUDRON","dans la maison"],["PARAPLUIE","dans la maison"],["TELEPHONE","dans la maison"],["ORDINATEUR","dans la maison"],["FENETRE","dans la maison"],["ESCALIER","dans la maison"],["FAUTEUIL","dans la maison"],["BALANCOIRE","dans la cour"],["COUVERTURE","dans la maison"],["OREILLER","dans la maison"],
  ["HORLOGE","dans la maison"],["MARTEAU","outil"],["TOURNEVIS","outil"],["BRICOLAGE","passe-temps"],["LUNETTES","à porter"],["CHAPEAU","à porter"],["TUQUE","à porter"],["MITAINES","à porter"],["BOTTES","à porter"],["FOULARD","à porter"],
  ["ERABLE","nature"],["CASCADE","nature"],["MONTAGNE","nature"],["RIVIERE","nature"],["TEMPETE","météo"],["ORAGE","météo"],["BROUILLARD","météo"],["FORET","nature"],["CAMPAGNE","nature"],["GLACIER","nature"],
  ["SOLEIL","météo"],["NEIGE","météo"],["VERGLAS","météo"],["ARCENCIEL","météo"],
  ["HOCKEY","sport"],["PATINOIRE","sport"],["TRAINEAU","hiver"],["PISCINE","été"],["BICYCLETTE","transport"],["VOISINAGE","quartier"],["TROTTOIR","quartier"],["CLOCHER","quartier"],["JARDIN","quartier"],["BARBECUE","été"],
  ["PIQUENIQUE","été"],["CABANE","quartier"],["MARCHE","quartier"],["BIBLIOTHEQUE","quartier"],["BOULANGERIE","quartier"],["POMPIER","métier"],["FACTEUR","métier"],["JARDINIER","métier"],["INFIRMIERE","métier"],["MUSICIEN","métier"]
 ];
 H.WORDS=WORDS;
 G.pen={
  init(rnd){const w=WORDS[Math.floor(rnd()*WORDS.length)];return{w:w[0],t:w[1],g:"",m:[0,0],h:[0,0],l:null}},
  move(d,tp,mv){
   const L=String(mv||"").toUpperCase();
   if(!/^[A-Z]$/.test(L))return bad("Choisis une lettre de A à Z.");
   if(d.g.indexOf(L)>=0)return bad("Cette lettre a déjà été essayée.");
   const g=d.g+L,hit=d.w.indexOf(L)>=0;
   // chacun a son propre pendu : seul celui qui se trompe voit son dessin avancer
   const M=Array.isArray(d.m)?d.m.slice():[+d.m||0,0];if(!hit)M[tp]++;
   // bonnes lettres trouvées par chacun (sert à départager si quelqu’un arrive à 7 erreurs)
   const Hh=Array.isArray(d.h)?d.h.slice():[0,0];if(hit)Hh[tp]++;
   const nd={w:d.w,t:d.t,g:g,m:M,h:Hh,l:{p:tp,c:L,h:hit}};
   if(hit){
    if(d.w.split("").every(c=>g.indexOf(c)>=0))return ok(nd,null,{w:tp});
    return ok(nd,tp);
   }
   if(M[tp]>=7)return ok(nd,null,{w:Hh[0]===Hh[1]?"=":(Hh[0]>Hh[1]?0:1)});
   return ok(nd,1-tp);
  }
 };

 // ---------- 6. Code secret (4 couleurs parmi 6) ----------
 const MC=6,MN=4,MMAX=16;
 H.MC=MC;H.MN=MN;H.MMAX=MMAX;
 H.masFb=(code,guess)=>{
  let exact=0;const a=new Array(MC).fill(0),b=new Array(MC).fill(0);
  for(let i=0;i<MN;i++){if(code[i]===guess[i])exact++;else{a[code[i]]++;b[guess[i]]++}}
  let w=0;for(let c=0;c<MC;c++)w+=Math.min(a[c],b[c]);
  return[exact,w];
 };
 G.mas={
  init(rnd){const c=[];for(let i=0;i<MN;i++)c.push(Math.floor(rnd()*MC));return{c:c,h:[]}},
  move(d,tp,mv){
   if(!Array.isArray(mv)||mv.length!==MN)return bad("Choisis 4 couleurs.");
   const g=mv.map(Number);
   if(g.some(x=>!(x>=0&&x<MC&&x%1===0)))return bad("Couleur invalide.");
   const fb=H.masFb(d.c,g),h=d.h.concat([[g.join(""),fb[0],fb[1],tp]]),nd={c:d.c,h:h};
   if(fb[0]===MN)return ok(nd,null,{w:tp});
   if(h.length>=MMAX)return ok(nd,null,{w:"="});
   return ok(nd,1-tp);
  }
 };

 // ---------- 7. Mémoire (20 cartes, 10 paires) ----------
 const MP=10;
 H.MP=MP;
 G.mem={
  init(rnd){const c=[];for(let i=0;i<MP;i++){c.push(i);c.push(i)}shuffle(c,rnd);return{c:c,o:".".repeat(c.length),s:[0,0],l:null}},
  move(d,tp,mv){
   if(!Array.isArray(mv)||mv.length!==2)return bad("Retourne deux cartes.");
   const i=+mv[0],j=+mv[1],n=d.c.length;
   if(i===j||!(i>=0&&i<n&&j>=0&&j<n)||d.o[i]!=="."||d.o[j]!==".")return bad("Ces cartes ne sont pas permises.");
   if(d.c[i]===d.c[j]){
    const o=setAt(setAt(d.o,i,String(tp)),j,String(tp)),s=[d.s[0],d.s[1]];s[tp]++;
    const nd={c:d.c,o:o,s:s,l:null,p:[i,j,tp]};
    if(o.indexOf(".")<0)return ok(nd,null,{w:s[0]>s[1]?0:s[1]>s[0]?1:"="});
    return ok(nd,tp);
   }
   return ok({c:d.c,o:d.o,s:d.s,l:[i,j,tp],p:null},1-tp);
  }
 };

 // ---------- 8. Points et carrés (4x4 points = 3x3 carrés) ----------
 // traits horizontaux 0..11 (rangée r 0..3, colonne c 0..2 : r*3+c), verticaux 12..23 (rangée r 0..2, colonne c 0..3 : 12+r*4+c)
 H.pcBox=(r,c)=>[r*3+c,(r+1)*3+c,12+r*4+c,12+r*4+c+1];
 G.pc={
  init:()=>({e:".".repeat(24),o:".".repeat(9),s:[0,0],l:-1}),
  move(d,tp,mv){
   const i=+mv;if(!(i>=0&&i<24)||d.e[i]!==".")return bad("Ce trait est déjà tracé.");
   const e=setAt(d.e,i,String(tp));let o=d.o;const s=[d.s[0],d.s[1]];let got=0;
   for(let r=0;r<3;r++)for(let c=0;c<3;c++){
    const k=r*3+c;if(o[k]!==".")continue;
    if(H.pcBox(r,c).every(x=>e[x]!==".")){o=setAt(o,k,String(tp));s[tp]++;got++}
   }
   const nd={e:e,o:o,s:s,l:i};
   if(e.indexOf(".")<0)return ok(nd,null,{w:s[0]>s[1]?0:s[1]>s[0]?1:"="});
   return ok(nd,got?tp:1-tp);
  }
 };

 // ---------- 9. Othello 6x6 ----------
 const ON=6,OD=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
 H.ON=ON;
 H.othFlips=function(b,i,p){
  if(b[i]!==".")return[];
  const r0=(i/ON)|0,c0=i%ON,out=[],q=String(p),o=String(1-p);
  for(const dd of OD){
   let r=r0+dd[0],c=c0+dd[1];const line=[];
   while(r>=0&&r<ON&&c>=0&&c<ON&&b[r*ON+c]===o){line.push(r*ON+c);r+=dd[0];c+=dd[1]}
   if(line.length&&r>=0&&r<ON&&c>=0&&c<ON&&b[r*ON+c]===q)for(const x of line)out.push(x);
  }
  return out;
 };
 H.othHas=(b,p)=>{for(let i=0;i<ON*ON;i++)if(H.othFlips(b,i,p).length)return true;return false};
 H.othMoves=(b,p)=>{const o=[];for(let i=0;i<ON*ON;i++)if(H.othFlips(b,i,p).length)o.push(i);return o};
 G.oth={
  init(){let b=".".repeat(ON*ON);b=setAt(b,2*ON+2,"1");b=setAt(b,3*ON+3,"1");b=setAt(b,2*ON+3,"0");b=setAt(b,3*ON+2,"0");return{b:b,l:-1,ps:0}},
  move(d,tp,mv){
   const i=+mv;if(!(i>=0&&i<ON*ON))return bad("Case invalide.");
   const f=H.othFlips(d.b,i,tp);if(!f.length)return bad("Tu dois encercler au moins un pion de l’autre.");
   let b=setAt(d.b,i,String(tp));f.forEach(x=>{b=setAt(b,x,String(tp))});
   const nd={b:b,l:i,ps:0};
   if(H.othHas(b,1-tp))return ok(nd,1-tp);
   if(H.othHas(b,tp)){nd.ps=1;return ok(nd,tp)}
   const a=cnt(b,"0"),c=cnt(b,"1");
   return ok(nd,null,{w:a>c?0:c>a?1:"="});
  }
 };

 // ---------- 10. Yum (5 dés, 13 cases) ----------
 const YC=["1","2","3","4","5","6","3k","4k","fh","ss","ls","yum","ch"];
 H.YC=YC;
 H.yNames={"1":"Les as","2":"Les 2","3":"Les 3","4":"Les 4","5":"Les 5","6":"Les 6","3k":"Brelan (3 pareils)","4k":"Carré (4 pareils)","fh":"Full (3 + 2)","ss":"Petite suite (4)","ls":"Grande suite (5)","yum":"YUM (5 pareils)","ch":"Chance"};
 H.yScore=function(c,dice){
  const n=[0,0,0,0,0,0,0];dice.forEach(v=>{n[v]++});const sum=dice.reduce((a,b)=>a+b,0),mx=Math.max.apply(null,n.slice(1));
  if(/^[1-6]$/.test(c))return n[+c]*(+c);
  if(c==="3k")return mx>=3?sum:0;
  if(c==="4k")return mx>=4?sum:0;
  if(c==="fh"){const v=n.slice(1).filter(x=>x>0).sort().join("");return v==="23"?25:0}
  const has=(a)=>a.every(x=>n[x]>0);
  if(c==="ss")return(has([1,2,3,4])||has([2,3,4,5])||has([3,4,5,6]))?30:0;
  if(c==="ls")return(has([1,2,3,4,5])||has([2,3,4,5,6]))?40:0;
  if(c==="yum")return mx===5?50:0;
  if(c==="ch")return sum;
  return 0;
 };
 H.yUp=s=>{let t=0;["1","2","3","4","5","6"].forEach(k=>{if(s[k]!=null)t+=s[k]});return t};
 H.yTotal=s=>{let t=0;Object.keys(s).forEach(k=>{t+=s[k]});return t+(H.yUp(s)>=63?35:0)};
 G.yum={
  init:()=>({s:[{},{}],l:null}),
  move(d,tp,mv){
   if(!mv||typeof mv!=="object"||YC.indexOf(mv.c)<0)return bad("Choisis une case de ta feuille.");
   const dice=Array.isArray(mv.d)?mv.d.map(Number):[];
   if(dice.length!==5||dice.some(v=>!(v>=1&&v<=6&&v%1===0)))return bad("Dés invalides.");
   if(d.s[tp][mv.c]!=null)return bad("Cette case est déjà remplie.");
   const sc=H.yScore(mv.c,dice),S=[Object.assign({},d.s[0]),Object.assign({},d.s[1])];S[tp][mv.c]=sc;
   const nd={s:S,l:{p:tp,c:mv.c,d:dice,v:sc}};
   if(Object.keys(S[0]).length>=13&&Object.keys(S[1]).length>=13){
    const a=H.yTotal(S[0]),b=H.yTotal(S[1]);
    return ok(nd,null,{w:a>b?0:b>a?1:"="});
   }
   return ok(nd,1-tp);
  }
 };

 const R={G:G,H:H,META:META,ORDER:ORDER,mkRng:mkRng,shuffle:shuffle};
 root.rmJeuxCore=R;
 if(typeof module!=="undefined"&&module.exports)module.exports=R;
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🎲 Jeux au tour par tour : 2e vague, règles seulement (1/2) =====
// Allumettes, Cinq en ligne, Awalé, Serpents et échelles, Dominos, Huit fou, Dix mille.
// Même contrat que jeuxcore.js : init(rnd) -> d ; move(d, tp, mv) -> {ok,d,next,over} | {ok:false,err}
// Les dés et les tirages « en direct » sont envoyés dans le coup (comme au Yum) : le noyau vérifie seulement qu’ils sont valides.
(function(root){
 "use strict";
 const C=root.rmJeuxCore||(typeof require!=="undefined"?require("./jeuxcore.js"):null);
 if(!C||C.G.all)return;
 const G=C.G,H=C.H,META=C.META,ORDER=C.ORDER,shuffle=C.shuffle;
 const ok=(d,next,over)=>({ok:true,d:d,next:next,over:over||null});
 const bad=e=>({ok:false,err:e});
 const setAt=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1);
 const isDie=v=>typeof v==="number"&&v>=1&&v<=6&&v%1===0;
 const asObj=mv=>typeof mv==="string"?{a:mv}:(mv&&typeof mv==="object"&&!Array.isArray(mv)?mv:null);
 const RANKS="A23456789TJQK",SUITS="SHDC";
 H.RANKS=RANKS;H.SUITS=SUITS;
 H.deck52=()=>{const o=[];for(const s of SUITS)for(const r of RANKS)o.push(r+s);return o};

 // ----- catégories du salon (les 10 premiers jeux + la 2e vague) -----
 C.CATS=[
  {id:"cla",n:"Classiques",e:"♟️"},
  {id:"rap",n:"Rapides",e:"⚡"},
  {id:"car",n:"Cartes et dés",e:"🃏"}
 ];
 const CAT0={p4:"cla",dam:"cla",oth:"cla",nav:"cla",tic:"rap",pen:"rap",mas:"rap",mem:"rap",pc:"rap",yum:"car"};
 Object.keys(CAT0).forEach(k=>{if(META[k])META[k].cat=CAT0[k]});

 // ---------- 11. Allumettes (Nim, 4 rangées, qui prend la dernière perd) ----------
 META.all={n:"Allumettes",e:"🔥",b:"Évite la dernière !",cat:"rap",r:"Il y a 4 rangées d’allumettes (1, 3, 5 et 7). À ton tour, tu choisis une rangée et tu retires autant d’allumettes que tu veux de cette rangée (au moins une). Celui qui doit prendre la toute dernière allumette perd."};
 G.all={
  init:()=>({r:[1,3,5,7],l:null}),
  move(d,tp,mv){
   if(!Array.isArray(mv)||mv.length!==2)return bad("Choisis une rangée et des allumettes.");
   const row=+mv[0],n=+mv[1];
   if(!(row>=0&&row<4)||row%1||!(n>=1)||n%1||n>d.r[row])return bad("Ce coup n’est pas permis.");
   const r=d.r.slice();r[row]-=n;
   const nd={r:r,l:{p:tp,row:row,n:n}};
   if(r.every(x=>x===0))return ok(nd,null,{w:1-tp});
   return ok(nd,1-tp);
  }
 };

 // ---------- 12. Cinq en ligne (13 x 13) ----------
 const CN=13;H.c5N=CN;
 META.c5={n:"Cinq en ligne",e:"⭕",b:"Aligne 5 pions",cat:"cla",r:"À tour de rôle, tu poses un pion sur une intersection libre du quadrillage. Le premier qui aligne 5 pions (ou plus) en ligne, en colonne ou en diagonale gagne."};
 H.c5Win=(b,i)=>{
  const c=b[i];if(c==="."||c===undefined)return null;const r=(i/CN)|0,k=i%CN;
  for(const dd of[[0,1],[1,0],[1,1],[1,-1]]){
   const cells=[i];
   for(const s of[1,-1]){let x=r+dd[0]*s,y=k+dd[1]*s;while(x>=0&&x<CN&&y>=0&&y<CN&&b[x*CN+y]===c){cells.push(x*CN+y);x+=dd[0]*s;y+=dd[1]*s}}
   if(cells.length>=5)return cells;
  }
  return null;
 };
 G.c5={
  init:()=>({b:".".repeat(CN*CN),l:-1}),
  move(d,tp,mv){
   const i=+mv;if(!(i>=0&&i<CN*CN)||i%1||d.b[i]!==".")return bad("Cette intersection est déjà prise.");
   const b=setAt(d.b,i,tp===0?"X":"O"),nd={b:b,l:i};
   if(H.c5Win(b,i))return ok(nd,null,{w:tp});
   if(b.indexOf(".")<0)return ok(nd,null,{w:"="});
   return ok(nd,1-tp);
  }
 };

 // ---------- 13. Awalé (12 trous, 25 graines pour gagner) ----------
 // trous 0..5 : côté du joueur 0 (de gauche à droite pour lui) ; 6..11 : côté du joueur 1. On sème dans le sens des index.
 META.awa={n:"Awalé",e:"🌰",b:"Sème et capture",cat:"cla",r:"Chaque trou contient 4 graines. À ton tour, tu prends toutes les graines d’un trou de ton côté et tu les sèmes une par une dans les trous suivants (vers la droite pour toi, puis de l’autre côté en revenant). Si ta dernière graine tombe chez l’autre et que son trou contient alors 2 ou 3 graines, tu les prends (et les trous d’avant aussi, tant qu’ils en ont 2 ou 3). Interdit de prendre toutes ses graines d’un coup. Si l’autre n’a plus rien, tu dois lui en donner. Le premier à 25 graines gagne."};
 H.awSow=function(p,i){
  const a=p.slice();let n=a[i];a[i]=0;let k=i;
  while(n>0){k=(k+1)%12;if(k===i)continue;a[k]++;n--}
  return{p:a,last:k};
 };
 H.awMoves=function(p,tp){
  const mine=[],lo=tp*6,oLo=(1-tp)*6;
  for(let i=lo;i<lo+6;i++)if(p[i]>0)mine.push(i);
  let opp=0;for(let i=oLo;i<oLo+6;i++)opp+=p[i];
  if(opp>0)return mine;
  return mine.filter(i=>{const r=H.awSow(p,i);let s=0;for(let k=oLo;k<oLo+6;k++)s+=r.p[k];return s>0});
 };
 G.awa={
  init:()=>({p:[4,4,4,4,4,4,4,4,4,4,4,4],s:[0,0],l:-1,q:0,cp:[]}),
  move(d,tp,mv){
   const i=+mv;
   if(!(i>=0&&i<12)||i%1)return bad("Trou invalide.");
   if(i<tp*6||i>=tp*6+6)return bad("Choisis un trou de ton côté.");
   if(d.p[i]<=0)return bad("Ce trou est vide.");
   if(H.awMoves(d.p,tp).indexOf(i)<0)return bad("L’autre n’a plus de graines : tu dois lui en donner.");
   const r=H.awSow(d.p,i);let p=r.p;const s=[d.s[0],d.s[1]],caps=[],oLo=(1-tp)*6;
   if(r.last>=oLo&&r.last<oLo+6){
    const got=[];let k=r.last;
    while(k>=oLo&&(p[k]===2||p[k]===3)){got.push(k);k--}
    if(got.length){
     let left=0;for(let x=oLo;x<oLo+6;x++)if(got.indexOf(x)<0)left+=p[x];
     if(left>0){const q=p.slice();got.forEach(x=>{s[tp]+=q[x];q[x]=0;caps.push(x)});p=q}
    }
   }
   const nd={p:p,s:s,l:i,q:(d.q||0)+1,cp:caps};
   if(s[tp]>=25)return ok(nd,null,{w:tp});
   if(!H.awMoves(p,1-tp).length||nd.q>=160){
    const s2=[s[0],s[1]];for(let x=0;x<12;x++)s2[x<6?0:1]+=p[x];
    nd.s=s2;nd.fin=1;
    return ok(nd,null,{w:s2[0]>s2[1]?0:s2[1]>s2[0]?1:"="});
   }
   return ok(nd,1-tp);
  }
 };

 // ---------- 14. Serpents et échelles (7 x 7 = 49 cases, 2 dés) ----------
 const SN=49;
 H.SN=SN;
 H.serJump={3:15,8:21,17:29,24:36,30:43,16:5,26:9,33:20,41:27,44:22,47:31};
 META.ser={n:"Serpents et échelles",e:"🐍",b:"Pur plaisir, vite fait",cat:"rap",r:"À ton tour, tu lances 2 dés et tu avances de leur total. Une échelle te fait monter, un serpent te fait redescendre. Il faut arriver pile sur la case 49 : si tu dépasses, tu recules du surplus. Le premier arrivé gagne. Ici, c’est la chance qui décide !"};
 G.ser={
  init:()=>({p:[0,0],l:null}),
  move(d,tp,mv){
   const r=mv&&mv.r;if(!Array.isArray(r)||r.length!==2||!r.every(isDie))return bad("Lancer invalide.");
   const from=d.p[tp];let to=from+r[0]+r[1];
   if(to>SN)to=SN-(to-SN);
   const via=to;if(H.serJump[to])to=H.serJump[to];
   const p=d.p.slice();p[tp]=to;
   const nd={p:p,l:{p:tp,r:r,from:from,via:via,to:to}};
   if(to===SN)return ok(nd,null,{w:tp});
   return ok(nd,1-tp);
  }
 };

 // ---------- 15. Dominos (double-six, 28 pièces) ----------
 const dsum=a=>a.reduce((s,t)=>s+(+t[0])+(+t[1]),0);
 H.domAll=()=>{const o=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)o.push(""+a+b);return o};
 H.domEnds=c=>c.length?[c[0][0],c[c.length-1][1]]:null;
 H.domCan=(hand,c)=>{
  if(!c.length)return hand.slice();
  const e=H.domEnds(c);
  return hand.filter(t=>(+t[0]===e[0])||(+t[1]===e[0])||(+t[0]===e[1])||(+t[1]===e[1]));
 };
 H.domSum=dsum;
 META.dom={n:"Dominos",e:"🧱",b:"Colle les pièces bout à bout",cat:"cla",r:"Chacun reçoit 7 pièces. À ton tour, tu poses une pièce dont un bout est pareil à un bout de la rangée (à gauche ou à droite). Si tu ne peux pas jouer, tu pioches jusqu’à pouvoir; s’il n’y a plus de pièces à piger, tu passes. Le premier qui n’a plus de pièces gagne. Si personne ne peut plus jouer, celui qui a le moins de points sur ses pièces gagne."};
 G.dom={
  init(rnd){const all=shuffle(H.domAll(),rnd);return{h:[all.slice(0,7),all.slice(7,14)],y:all.slice(14),c:[],l:null,ps:0}},
  move(d,tp,mv){
   const mx=asObj(mv);if(!mx)return bad("Coup invalide.");
   const hand=d.h[tp],can=H.domCan(hand,d.c);
   if(mx.a==="draw"){
    if(can.length)return bad("Tu as déjà une pièce à jouer.");
    if(!d.y.length)return bad("Il n’y a plus de pièces à piger.");
    const y=d.y.slice(),t=y.shift(),h=[d.h[0].slice(),d.h[1].slice()];h[tp].push(t);
    return ok({h:h,y:y,c:d.c,l:{p:tp,dr:1},ps:d.ps},tp);
   }
   if(mx.a==="pass"){
    if(can.length||d.y.length)return bad("Tu ne peux pas passer maintenant.");
    const nd={h:d.h,y:d.y,c:d.c,l:{p:tp,ps:1},ps:d.ps+1};
    if(nd.ps>=2){const a=dsum(d.h[0]),b=dsum(d.h[1]);return ok(nd,null,{w:a<b?0:b<a?1:"="})}
    return ok(nd,1-tp);
   }
   const t=String(mx.t||"");
   if(hand.indexOf(t)<0)return bad("Tu n’as pas cette pièce.");
   const A=+t[0],B=+t[1];let c=d.c.slice(),side=mx.e;
   if(!c.length){c=[[A,B]];side="R"}
   else{
    const L=c[0][0],R=c[c.length-1][1];
    if(side==="L"){if(A===L)c.unshift([B,A]);else if(B===L)c.unshift([A,B]);else return bad("Cette pièce ne va pas de ce côté.")}
    else if(side==="R"){if(A===R)c.push([A,B]);else if(B===R)c.push([B,A]);else return bad("Cette pièce ne va pas de ce côté.")}
    else return bad("Choisis un côté.");
   }
   const h=[d.h[0].slice(),d.h[1].slice()];h[tp].splice(h[tp].indexOf(t),1);
   const nd={h:h,y:d.y,c:c,l:{p:tp,t:t,e:side},ps:0};
   if(!h[tp].length)return ok(nd,null,{w:tp});
   return ok(nd,1-tp);
  }
 };

 // ---------- 16. Huit fou (52 cartes, les 8 sont des jokers) ----------
 H.hfCan=(hand,top,s)=>hand.filter(c=>c[0]==="8"||c[0]===top[0]||c[1]===s);
 META.hf={n:"Huit fou",e:"♠️",b:"Vide ta main en premier",cat:"car",r:"Chacun reçoit 7 cartes. À ton tour, tu poses une carte de la même couleur (♠ ♥ ♦ ♣) ou de la même valeur que la carte du dessus. Un 8 se joue en tout temps : tu choisis alors la nouvelle couleur. Si tu ne peux pas jouer, tu pioches jusqu’à pouvoir; s’il n’y a plus de cartes, tu passes. Le premier qui n’a plus de cartes gagne."};
 G.hf={
  init(rnd){
   const dk=shuffle(H.deck52(),rnd);
   let ti=14;while(dk[ti][0]==="8")ti++;
   const top=dk[ti];dk.splice(ti,1);
   return{h:[dk.slice(0,7),dk.slice(7,14)],y:dk.slice(14),t:top,s:top[1],l:null,ps:0};
  },
  move(d,tp,mv){
   const mx=asObj(mv);if(!mx)return bad("Coup invalide.");
   const hand=d.h[tp],can=H.hfCan(hand,d.t,d.s);
   if(mx.a==="draw"){
    if(can.length)return bad("Tu as déjà une carte à jouer.");
    if(!d.y.length)return bad("Il n’y a plus de cartes à piger.");
    const y=d.y.slice(),c=y.shift(),h=[d.h[0].slice(),d.h[1].slice()];h[tp].push(c);
    return ok({h:h,y:y,t:d.t,s:d.s,l:{p:tp,dr:1},ps:d.ps},tp);
   }
   if(mx.a==="pass"){
    if(can.length||d.y.length)return bad("Tu ne peux pas passer maintenant.");
    const nd={h:d.h,y:d.y,t:d.t,s:d.s,l:{p:tp,ps:1},ps:d.ps+1};
    if(nd.ps>=2){const a=d.h[0].length,b=d.h[1].length;return ok(nd,null,{w:a<b?0:b<a?1:"="})}
    return ok(nd,1-tp);
   }
   const c=String(mx.c||"");
   if(hand.indexOf(c)<0)return bad("Tu n’as pas cette carte.");
   if(can.indexOf(c)<0)return bad("Cette carte ne va pas : même couleur ou même valeur que la carte du dessus.");
   let s=c[1];
   if(c[0]==="8"){if(SUITS.indexOf(mx.s)<0)return bad("Choisis la nouvelle couleur.");s=mx.s}
   const h=[d.h[0].slice(),d.h[1].slice()];h[tp].splice(h[tp].indexOf(c),1);
   const nd={h:h,y:d.y,t:c,s:s,l:{p:tp,c:c,s:s},ps:0};
   if(!h[tp].length)return ok(nd,null,{w:tp});
   return ok(nd,1-tp);
  }
 };

 // ---------- 17. Dix mille (version courte à 5 000 points, 6 dés) ----------
 const DIX=5000,DMIN=500;
 H.DIX=DIX;H.DMIN=DMIN;
 META.dix={n:"Dix mille",e:"🎰",b:"Les 6 dés, course à 5 000",cat:"car",r:"À ton tour, tu lances 6 dés. Seuls les dés qui comptent se gardent : chaque 1 vaut 100, chaque 5 vaut 50, trois dés pareils valent 100 fois leur chiffre (trois 1 = 1 000; un 4e dé pareil double, un 5e triple…), une suite 1-2-3-4-5-6 ou trois paires valent 1 500. Tu gardes au moins un dé qui compte, puis tu relances les autres… ou tu inscris tes points. Si un lancer ne contient aucun dé qui compte, tu perds tout ton tour ! Si tous tes dés comptent, tu relances les 6. Il faut 500 points dans un même tour pour commencer à inscrire. Le premier à 5 000 gagne (la vraie version se joue à 10 000, ici c’est plus court)."};
 H.dixScore=function(a){
  const n=[0,0,0,0,0,0,0];
  for(const v of a){if(!isDie(v))return 0;n[v]++}
  const len=a.length;if(!len)return 0;
  if(len===6&&n.slice(1).every(x=>x===1))return 1500;
  if(len===6&&n.slice(1).filter(x=>x===2).length===3)return 1500;
  let t=0;
  for(let f=1;f<=6;f++){
   const c=n[f];if(!c)continue;
   if(c>=3)t+=(f===1?1000:f*100)*(c-2);
   else if(f===1)t+=100*c;
   else if(f===5)t+=50*c;
   else return 0;
  }
  return t;
 };
 H.dixAny=function(a){
  const n=[0,0,0,0,0,0,0];a.forEach(v=>n[v]++);
  if(n[1]||n[5])return true;
  for(let f=2;f<=6;f++)if(n[f]>=3)return true;
  if(a.length===6){if(n.slice(1).every(x=>x===1))return true;if(n.slice(1).filter(x=>x===2).length===3)return true}
  return false;
 };
 function dixRoll(d0,tp,r,extra){
  const base={sc:d0.sc,on:d0.on,t:d0.t,n:d0.n};
  if(!H.dixAny(r))return ok({sc:d0.sc,on:d0.on,t:0,n:6,ro:null,l:{p:tp,f:1,ro:r,lost:d0.t,k:extra&&extra.k||null}},1-tp);
  return ok({sc:base.sc,on:base.on,t:base.t,n:base.n,ro:r,l:{p:tp,ro:r,k:extra&&extra.k||null,hot:!!(extra&&extra.hot)}},tp);
 }
 G.dix={
  init:()=>({sc:[0,0],on:[0,0],t:0,n:6,ro:null,l:null}),
  move(d,tp,mv){
   const mx=asObj(mv);if(!mx)return bad("Coup invalide.");
   if(mx.a==="roll"){
    if(d.ro)return bad("Tu dois d’abord garder des dés.");
    const r=mx.r;if(!Array.isArray(r)||r.length!==d.n||!r.every(isDie))return bad("Lancer invalide.");
    return dixRoll(d,tp,r,null);
   }
   if(mx.a==="keep"){
    if(!d.ro)return bad("Lance d’abord les dés.");
    if(!Array.isArray(mx.k))return bad("Choisis les dés à garder.");
    const k=[];for(const x of mx.k){const i=+x;if(!(i>=0&&i<d.ro.length)||i%1||k.indexOf(i)>=0)return bad("Dés invalides.");k.push(i)}
    const vals=k.map(i=>d.ro[i]),s=H.dixScore(vals);
    if(!s)return bad("Tous les dés que tu gardes doivent compter.");
    const t=d.t+s;let n=d.n-k.length,hot=false;if(n===0){n=6;hot=true}
    if(mx.b){
     if(!d.on[tp]&&t<DMIN)return bad("Pour commencer à inscrire, il faut au moins "+DMIN+" points dans un même tour.");
     const sc=d.sc.slice(),on=d.on.slice();sc[tp]+=t;on[tp]=1;
     const nd={sc:sc,on:on,t:0,n:6,ro:null,l:{p:tp,bank:t,ro:d.ro,k:vals}};
     if(sc[tp]>=DIX)return ok(nd,null,{w:tp});
     return ok(nd,1-tp);
    }
    const r=mx.r;if(!Array.isArray(r)||r.length!==n||!r.every(isDie))return bad("Lancer invalide.");
    return dixRoll({sc:d.sc,on:d.on,t:t,n:n},tp,r,{k:vals,hot:hot});
   }
   return bad("Coup invalide.");
  }
 };

 // ----- ordre d’affichage : l’ordre de ORDER est celui des jeux de départ, puis la 2e vague -----
 ["c5","awa","all","ser","dom","hf","dix"].forEach(k=>{if(ORDER.indexOf(k)<0)ORDER.push(k)});
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🎲 Jeux au tour par tour : 2e vague, règles seulement (2/2) =====
// Échecs, Backgammon, Crib. Même contrat que jeuxcore.js.
(function(root){
 "use strict";
 const C=root.rmJeuxCore||(typeof require!=="undefined"?require("./jeuxcore.js"):null);
 if(!C||C.G.ech)return;
 const G=C.G,H=C.H,META=C.META,ORDER=C.ORDER,shuffle=C.shuffle,mkRng=C.mkRng;
 const ok=(d,next,over)=>({ok:true,d:d,next:next,over:over||null});
 const bad=e=>({ok:false,err:e});
 const isDie=v=>typeof v==="number"&&v>=1&&v<=6&&v%1===0;
 const asObj=mv=>typeof mv==="string"?{a:mv}:(mv&&typeof mv==="object"&&!Array.isArray(mv)?mv:null);

 // =====================================================================
 // Échecs
 // =====================================================================
 // Plateau : chaîne de 64 caractères, index = rangée*8 + colonne, rangée 0 = en haut (rang 8, les noirs).
 // Blancs en MAJUSCULES (P N B R Q K), noirs en minuscules. Le joueur qui joue le premier coup est celui des blancs.
 META.ech={n:"Échecs",e:"♞",b:"Le roi des jeux",cat:"cla",r:"Chaque pièce se déplace à sa façon (roi 1 case, tour en ligne droite, fou en diagonale, dame les deux, cavalier en L, pion vers l’avant). Touche une de tes pièces : les cases où elle peut aller s’allument. Le but : mettre le roi de l’autre en échec et mat (impossible de s’en sortir). Le roque, la prise en passant et la promotion du pion sont permis. Partie nulle si plus aucun coup n’est possible sans être en échec (pat), si la même position revient 3 fois, après 50 coups sans prise ni pion, ou s’il ne reste pas assez de pièces. Le joueur qui lance la partie commence avec les blancs."};
 const isW=ch=>ch>="A"&&ch<="Z";
 const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
 const KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
 const BD=[[-1,-1],[-1,1],[1,-1],[1,1]],RD=[[-1,0],[1,0],[0,-1],[0,1]];
 const START="rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR";
 H.chStart=START;
 function attacked(b,sq,byW){
  const r=sq>>3,c=sq&7,pr=byW?r+1:r-1,pw=byW?"P":"p";
  if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===pw)return true;if(c<7&&b[pr*8+c+1]===pw)return true}
  const N=byW?"N":"n",K=byW?"K":"k",B=byW?"B":"b",R=byW?"R":"r",Q=byW?"Q":"q";
  for(let i=0;i<8;i++){
   let rr=r+KN[i][0],cc=c+KN[i][1];
   if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===N)return true;
   rr=r+KG[i][0];cc=c+KG[i][1];
   if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===K)return true;
  }
  for(let i=0;i<4;i++){
   let rr=r+BD[i][0],cc=c+BD[i][1];
   while(rr>=0&&rr<8&&cc>=0&&cc<8){const x=b[rr*8+cc];if(x!=="."){if(x===B||x===Q)return true;break}rr+=BD[i][0];cc+=BD[i][1]}
   rr=r+RD[i][0];cc=c+RD[i][1];
   while(rr>=0&&rr<8&&cc>=0&&cc<8){const x=b[rr*8+cc];if(x!=="."){if(x===R||x===Q)return true;break}rr+=RD[i][0];cc+=RD[i][1]}
  }
  return false;
 }
 H.chAttacked=attacked;
 H.chFromFen=function(fen){
  const p=fen.split(" ");let b="";
  for(const ch of p[0]){if(ch==="/")continue;if(ch>="1"&&ch<="8")b+=".".repeat(+ch);else b+=ch}
  const cs=p[2]&&p[2]!=="-"?p[2]:"",ep=p[3]&&p[3]!=="-"?(8-(+p[3][1]))*8+(p[3].charCodeAt(0)-97):-1;
  return{d:{b:b,cs:cs,ep:ep,hm:0,hs:[],wp:null,l:null,m:0},white:p[1]==="w"};
 };
 H.chPseudo=function(d,white){
  const b=d.b,out=[];
  for(let s=0;s<64;s++){
   const ch=b[s];if(ch==="."||isW(ch)!==white)continue;
   const r=s>>3,c=s&7,p=ch.toLowerCase();
   if(p==="p"){
    const dir=white?-1:1,sr=white?6:1,pr=white?0:7,r1=r+dir;
    if(r1<0||r1>7)continue;
    const t=r1*8+c;
    if(b[t]==="."){
     if(r1===pr){for(const q of"QRBN")out.push({f:s,t:t,p:q})}else out.push({f:s,t:t});
     if(r===sr&&b[(r+2*dir)*8+c]===".")out.push({f:s,t:(r+2*dir)*8+c});
    }
    for(const dc of[-1,1]){
     const cc=c+dc;if(cc<0||cc>7)continue;
     const t2=r1*8+cc,tc=b[t2];
     if(tc!=="."&&isW(tc)!==white){if(r1===pr){for(const q of"QRBN")out.push({f:s,t:t2,p:q})}else out.push({f:s,t:t2})}
     else if(tc==="."&&t2===d.ep)out.push({f:s,t:t2,ep:1});
    }
   }else if(p==="n"||p==="k"){
    const L=p==="n"?KN:KG;
    for(let i=0;i<8;i++){
     const rr=r+L[i][0],cc=c+L[i][1];if(rr<0||rr>7||cc<0||cc>7)continue;
     const x=b[rr*8+cc];if(x==="."||isW(x)!==white)out.push({f:s,t:rr*8+cc});
    }
    if(p==="k"){
     const cs=d.cs;
     if(white&&s===60&&!attacked(b,60,false)){
      if(cs.indexOf("K")>=0&&b[61]==="."&&b[62]==="."&&b[63]==="R"&&!attacked(b,61,false)&&!attacked(b,62,false))out.push({f:60,t:62,cas:1});
      if(cs.indexOf("Q")>=0&&b[59]==="."&&b[58]==="."&&b[57]==="."&&b[56]==="R"&&!attacked(b,59,false)&&!attacked(b,58,false))out.push({f:60,t:58,cas:1});
     }else if(!white&&s===4&&!attacked(b,4,true)){
      if(cs.indexOf("k")>=0&&b[5]==="."&&b[6]==="."&&b[7]==="r"&&!attacked(b,5,true)&&!attacked(b,6,true))out.push({f:4,t:6,cas:1});
      if(cs.indexOf("q")>=0&&b[3]==="."&&b[2]==="."&&b[1]==="."&&b[0]==="r"&&!attacked(b,3,true)&&!attacked(b,2,true))out.push({f:4,t:2,cas:1});
     }
    }
   }else{
    const dirs=p==="b"?BD:p==="r"?RD:BD.concat(RD);
    for(let i=0;i<dirs.length;i++){
     let rr=r+dirs[i][0],cc=c+dirs[i][1];
     while(rr>=0&&rr<8&&cc>=0&&cc<8){
      const x=b[rr*8+cc];
      if(x==="."){out.push({f:s,t:rr*8+cc})}
      else{if(isW(x)!==white)out.push({f:s,t:rr*8+cc});break}
      rr+=dirs[i][0];cc+=dirs[i][1];
     }
    }
   }
  }
  return out;
 };
 H.chApply=function(d,m,white){
  const a=d.b.split(""),ch=a[m.f];
  let capt=a[m.t]!==".";
  a[m.f]=".";
  if(m.ep){a[white?m.t+8:m.t-8]=".";capt=true}
  a[m.t]=m.p?(white?m.p:m.p.toLowerCase()):ch;
  if(m.cas){
   if(m.t===62){a[63]=".";a[61]="R"}else if(m.t===58){a[56]=".";a[59]="R"}
   else if(m.t===6){a[7]=".";a[5]="r"}else if(m.t===2){a[0]=".";a[3]="r"}
  }
  let cs=d.cs;
  const rm=x=>{cs=cs.replace(x,"")};
  if(m.f===60){rm("K");rm("Q")}
  if(m.f===4){rm("k");rm("q")}
  if(m.f===63||m.t===63)rm("K");
  if(m.f===56||m.t===56)rm("Q");
  if(m.f===7||m.t===7)rm("k");
  if(m.f===0||m.t===0)rm("q");
  const pawn=ch==="P"||ch==="p";
  return{b:a.join(""),cs:cs,ep:(pawn&&Math.abs(m.t-m.f)===16)?(m.f+m.t)>>1:-1,hm:(pawn||capt)?0:(d.hm||0)+1,hs:d.hs||[],wp:d.wp==null?null:d.wp,l:[m.f,m.t],m:d.m||0};
 };
 H.chInCheck=(d,white)=>{const k=d.b.indexOf(white?"K":"k");return k>=0&&attacked(d.b,k,!white)};
 H.chLegal=function(d,white){
  const out=[];
  for(const m of H.chPseudo(d,white)){
   const nd=H.chApply(d,m,white),k=nd.b.indexOf(white?"K":"k");
   if(k>=0&&attacked(nd.b,k,!white))continue;
   out.push(m);
  }
  return out;
 };
 H.chInsufficient=b=>{
  const o=[];for(let i=0;i<64;i++){const ch=b[i];if(ch!=="."&&ch!=="K"&&ch!=="k")o.push(ch.toLowerCase())}
  if(!o.length)return true;
  if(o.length===1&&(o[0]==="b"||o[0]==="n"))return true;
  return false;
 };
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
 // qui joue les blancs ? (celui qui a joué le premier coup ; avant ça : celui dont c’est le tour)
 H.chWhite=(d,g)=>d.wp!=null?d.wp:(g&&g.tp>=0?g.tp:0);
 G.ech={
  init:()=>({b:START,cs:"KQkq",ep:-1,hm:0,hs:[hash(START+"wKQkq-1")],wp:null,l:null,m:0}),
  move(d,tp,mv){
   const wp=d.wp==null?tp:d.wp,white=tp===wp;
   if(!Array.isArray(mv)||mv.length<2)return bad("Coup invalide.");
   const f=+mv[0],t=+mv[1];
   if(!(f>=0&&f<64&&t>=0&&t<64)||f%1||t%1)return bad("Coup invalide.");
   const pc=d.b[f];
   if(pc==="."||isW(pc)!==white)return bad("Ce n’est pas une de tes pièces.");
   const promo=String(mv[2]||"Q").toUpperCase();
   const legal=H.chLegal(d,white);
   const m=legal.find(x=>x.f===f&&x.t===t&&(!x.p||x.p===promo));
   if(!m)return bad(H.chInCheck(d,white)?"Ton roi est en échec : ce coup ne le protège pas.":"Cette pièce ne peut pas aller là.");
   const nd=H.chApply(d,m,white);nd.wp=wp;nd.m=(d.m||0)+1;
   const hk=hash(nd.b+(white?"b":"w")+nd.cs+nd.ep);
   nd.hs=nd.hm===0?[hk]:(d.hs||[]).concat([hk]);
   const opp=H.chLegal(nd,!white),chk=H.chInCheck(nd,!white);
   nd.ck=chk?1:0;
   if(!opp.length)return ok(nd,null,chk?{w:tp}:{w:"="});
   if(nd.hm>=100||H.chInsufficient(nd.b))return ok(nd,null,{w:"="});
   let rep=0;nd.hs.forEach(x=>{if(x===hk)rep++});
   if(rep>=3)return ok(nd,null,{w:"="});
   return ok(nd,1-tp);
  }
 };

 // =====================================================================
 // Backgammon
 // =====================================================================
 // 24 pointes (index 0..23). Nombre > 0 = pions du joueur 0 (il va de 23 vers 0, sa maison est 0..5),
 // nombre < 0 = pions du joueur 1 (il va de 0 vers 23, sa maison est 18..23). br = barre, of = sortis.
 META.bac={n:"Backgammon",e:"🏁",b:"Course et blocage",cat:"cla",r:"Chacun a 15 pions et doit les ramener dans sa maison, puis les sortir. À ton tour, tu lances 2 dés et tu déplaces tes pions de ces nombres (un double se joue 4 fois). Tu ne peux pas arrêter ton pion sur une pointe où l’autre a 2 pions ou plus. Si tu tombes sur un pion seul de l’autre, il est « mangé » et doit repartir de la barre. Si tu as un pion sur la barre, tu dois d’abord le rentrer. Tu dois jouer tous les dés que tu peux. Quand tous tes pions sont dans ta maison, tu peux les sortir. Le premier qui a sorti ses 15 pions gagne."};
 H.bgStart=()=>{const p=new Array(24).fill(0);p[23]=2;p[12]=5;p[7]=3;p[5]=5;p[0]=-2;p[11]=-5;p[16]=-3;p[18]=-5;return p};
 const own=(st,p,i)=>p===0?Math.max(st.pt[i],0):Math.max(-st.pt[i],0);
 const foeN=(st,p,i)=>p===0?Math.max(-st.pt[i],0):Math.max(st.pt[i],0);
 H.bgOwn=own;H.bgFoe=foeN;
 H.bgAllHome=(st,p)=>{
  if(st.br[p]>0)return false;
  for(let i=0;i<24;i++){if(own(st,p,i)>0){if(p===0?i>5:i<18)return false}}
  return true;
 };
 // coups d’un seul pion, avec un des dés de la liste (une seule fois par valeur de dé)
 H.bgSingles=function(st,p,dice){
  const out=[],seen={};
  for(const v of dice){
   if(seen[v])continue;seen[v]=1;
   if(st.br[p]>0){
    const t=p===0?24-v:v-1;
    if(foeN(st,p,t)<2)out.push({f:24,t:t,d:v});
    continue;
   }
   const home=H.bgAllHome(st,p);
   for(let i=0;i<24;i++){
    if(own(st,p,i)<=0)continue;
    const t=p===0?i-v:i+v;
    if(t>=0&&t<24){if(foeN(st,p,t)<2)out.push({f:i,t:t,d:v})}
    else if(home){
     const exact=p===0?(i-v===-1):(i+v===24);
     if(exact)out.push({f:i,t:"off",d:v});
     else{
      let higher=false;
      for(let k=0;k<24;k++){if(own(st,p,k)>0&&(p===0?k>i:k<i)){higher=true;break}}
      if(!higher)out.push({f:i,t:"off",d:v});
     }
    }
   }
  }
  return out;
 };
 H.bgApply=function(st,p,m){
  const pt=st.pt.slice(),br=st.br.slice(),of=st.of.slice(),s=p===0?1:-1;
  let hit=false;
  if(m.f===24)br[p]--;else pt[m.f]-=s;
  if(m.t==="off")of[p]++;
  else{
   if(foeN(st,p,m.t)===1){hit=true;br[1-p]++;pt[m.t]=0}
   pt[m.t]+=s;
  }
  return{pt:pt,br:br,of:of,hit:hit};
 };
 function without(a,v){const o=a.slice(),i=o.indexOf(v);if(i>=0)o.splice(i,1);return o}
 function seqMax(st,p,dice){
  if(!dice.length)return 0;
  const sg=H.bgSingles(st,p,dice);if(!sg.length)return 0;
  let best=1;
  if(dice.length>1){
   for(const m of sg){
    const n=1+seqMax(H.bgApply(st,p,m),p,without(dice,m.d));
    if(n>best)best=n;if(best===dice.length)break;
   }
  }
  return best;
 }
 // coups permis pour le prochain dé : on doit jouer le plus de dés possible (et le plus grand si un seul dé est jouable)
 H.bgLegal=function(st,p,dice){
  const sg=H.bgSingles(st,p,dice);
  if(!sg.length||dice.length===1)return sg;
  const lens=sg.map(m=>1+seqMax(H.bgApply(st,p,m),p,without(dice,m.d)));
  const M=Math.max.apply(null,lens);
  let out=sg.filter((m,i)=>lens[i]===M);
  if(M===1){
   const mx=Math.max.apply(null,out.map(m=>m.d));
   out=out.filter(m=>m.d===mx);
  }
  return out;
 };
 G.bac={
  init:()=>({pt:H.bgStart(),br:[0,0],of:[0,0],dc:[],ro:null,ph:"r",tm:[],l:null}),
  move(d,tp,mv){
   const mx=asObj(mv);if(!mx)return bad("Coup invalide.");
   if(mx.a==="roll"){
    if(d.ph!=="r")return bad("Tu as déjà lancé les dés.");
    const r=mx.r;if(!Array.isArray(r)||r.length!==2||!r.every(isDie))return bad("Lancer invalide.");
    const dc=r[0]===r[1]?[r[0],r[0],r[0],r[0]]:[r[0],r[1]];
    if(!H.bgLegal(d,tp,dc).length)return ok({pt:d.pt,br:d.br,of:d.of,dc:[],ro:null,ph:"r",tm:[],l:{p:tp,r:r,pass:1,mv:[]}},1-tp);
    return ok({pt:d.pt,br:d.br,of:d.of,dc:dc,ro:r,ph:"m",tm:[],l:d.l},tp);
   }
   if(mx.a==="mv"){
    if(d.ph!=="m")return bad("Lance d’abord les dés.");
    const f=+mx.f,t=mx.t==="off"?"off":+mx.t;
    const L=H.bgLegal(d,tp,d.dc).filter(m=>m.f===f&&m.t===t&&(mx.d==null||m.d===+mx.d));
    if(!L.length){
     if(d.br[tp]>0&&f!==24)return bad("Tu dois d’abord rentrer ton pion de la barre.");
     return bad("Ce déplacement n’est pas permis avec tes dés.");
    }
    L.sort((a,b)=>a.d-b.d);const m=L[0];
    const a=H.bgApply(d,tp,m),dc=without(d.dc,m.d),tm=(d.tm||[]).concat([{f:m.f,t:m.t,d:m.d,h:a.hit?1:0}]);
    const nd={pt:a.pt,br:a.br,of:a.of,dc:dc,ro:d.ro,ph:"m",tm:tm,l:d.l};
    if(a.of[tp]>=15){nd.l={p:tp,r:d.ro,mv:tm};nd.dc=[];return ok(nd,null,{w:tp})}
    if(!dc.length||!H.bgLegal(nd,tp,dc).length){
     return ok({pt:a.pt,br:a.br,of:a.of,dc:[],ro:null,ph:"r",tm:[],l:{p:tp,r:d.ro,mv:tm}},1-tp);
    }
    return ok(nd,tp);
   }
   return bad("Coup invalide.");
  }
 };

 // =====================================================================
 // Crib (cribbage, partie courte à 61 points)
 // =====================================================================
 META.cri={n:"Crib",e:"📌",b:"Cartes, 15 et pointage",cat:"car",r:"Chaque manche : chacun reçoit 6 cartes et en jette 2 dans la « boîte » (qui appartient au donneur). On retourne une carte de départ. Puis on pose les cartes à tour de rôle en additionnant le total (sans dépasser 31) : on marque 2 points si on fait 15 ou 31, des points pour une paire, un brelan, un carré ou une suite de 3 cartes ou plus, et 1 point pour la dernière carte. À la fin, chacun compte sa main de 4 cartes avec la carte de départ (15 = 2 points, paire = 2, suite, 4 cartes de la même couleur, valet de la couleur de départ = 1), puis le donneur compte la boîte. Valets, dames et rois valent 10, l’as vaut 1. Le premier à 61 points gagne."};
 const rv=c=>{const r=c[0];return r==="A"?1:(r==="T"||r==="J"||r==="Q"||r==="K")?10:+r};
 const ri=c=>H.RANKS.indexOf(c[0])+1;
 H.cRv=rv;H.cRi=ri;
 H.criScore=function(hand,starter,isCrib){
  const cards=hand.concat([starter]),items=[];let pts=0;
  let n15=0;
  for(let m=1;m<32;m++){let s=0;for(let i=0;i<5;i++)if(m&(1<<i))s+=rv(cards[i]);if(s===15)n15++}
  if(n15){pts+=2*n15;items.push([n15+" fois 15",2*n15])}
  let np=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(cards[i][0]===cards[j][0])np++;
  if(np){pts+=2*np;items.push([np+(np>1?" paires":" paire"),2*np])}
  for(let len=5;len>=3;len--){
   let cnt=0;
   for(let m=1;m<32;m++){
    let n=0;for(let i=0;i<5;i++)if(m&(1<<i))n++;
    if(n!==len)continue;
    const rs=[];for(let i=0;i<5;i++)if(m&(1<<i))rs.push(ri(cards[i]));
    rs.sort((a,b)=>a-b);
    let run=true;for(let i=1;i<rs.length;i++)if(rs[i]!==rs[i-1]+1){run=false;break}
    if(run)cnt++;
   }
   if(cnt){pts+=len*cnt;items.push([cnt>1?cnt+" suites de "+len:"suite de "+len,len*cnt]);break}
  }
  const s0=hand[0][1];
  if(hand.every(c=>c[1]===s0)){
   if(starter[1]===s0){pts+=5;items.push(["5 cartes de la même couleur",5])}
   else if(!isCrib){pts+=4;items.push(["4 cartes de la même couleur",4])}
  }
  if(hand.some(c=>c[0]==="J"&&c[1]===starter[1])){pts+=1;items.push(["valet de la couleur de départ",1])}
  return{pts:pts,items:items};
 };
 // points gagnés en posant la dernière carte de la séquence pc (pt = total après la pose)
 H.criPeg=function(pc,pt){
  let pts=0;const why=[];
  if(pt===15){pts+=2;why.push("15 pour 2")}
  if(pt===31){pts+=2;why.push("31 pour 2")}
  let k=1;while(k<pc.length&&pc[pc.length-1-k][0]===pc[pc.length-1][0])k++;
  if(k>=2){const v=k===2?2:k===3?6:12;pts+=v;why.push(k===2?"paire pour 2":k===3?"brelan pour 6":"carré pour 12")}
  for(let len=pc.length;len>=3;len--){
   const rs=pc.slice(pc.length-len).map(ri).sort((a,b)=>a-b);
   let run=true;for(let i=1;i<rs.length;i++)if(rs[i]!==rs[i-1]+1){run=false;break}
   if(run){pts+=len;why.push("suite de "+len+" pour "+len);break}
  }
  return{pts:pts,why:why};
 };
 H.WIN_CRI=61;
 H.criDeal=function(d){
  const rng=mkRng((d.z+d.rd*7919)>>>0),dk=shuffle(H.deck52(),rng);
  const so=(a)=>a.slice().sort((x,y)=>ri(x)-ri(y)||x.localeCompare(y));
  const pone=1-d.dl,h=[null,null];
  h[pone]=so(dk.slice(0,6));h[d.dl]=so(dk.slice(6,12));
  const sx=dk[12+Math.floor(rng()*40)];
  return{sc:d.sc,z:d.z,rd:d.rd,dl:d.dl,ph:"d",h:h,cr:[],sx:sx,st:null,pc:[],pt:0,pp:[[],[]],lr:d.lr||null,l:null};
 };
 H.criRem=(d,p)=>d.h[p].filter(c=>d.pp[p].indexOf(c)<0);
 H.criCan=(d,p)=>H.criRem(d,p).filter(c=>rv(c)+d.pt<=31);
 G.cri={
  init(rnd){
   const z=Math.floor(rnd()*2147483646)+1,dl=rnd()<.5?0:1;
   return H.criDeal({sc:[0,0],z:z,rd:0,dl:dl,lr:null});
  },
  move(d,tp,mv){
   const mx=asObj(mv);if(!mx)return bad("Coup invalide.");
   const pone=1-d.dl;
   if(d.ph==="d"){
    if(mx.a!=="disc")return bad("Choisis 2 cartes à jeter dans la boîte.");
    if(d.h[tp].length!==6)return bad("Tu as déjà jeté tes cartes.");
    const c=mx.c;if(!Array.isArray(c)||c.length!==2||c[0]===c[1]||c.some(x=>d.h[tp].indexOf(x)<0))return bad("Choisis 2 cartes différentes de ta main.");
    const h=[d.h[0].slice(),d.h[1].slice()];h[tp]=h[tp].filter(x=>c.indexOf(x)<0);
    const cr=d.cr.concat(c),nd={sc:d.sc.slice(),z:d.z,rd:d.rd,dl:d.dl,ph:"d",h:h,cr:cr,sx:d.sx,st:null,pc:[],pt:0,pp:[[],[]],lr:d.lr,l:{p:tp,disc:1}};
    if(h[0].length===6||h[1].length===6)return ok(nd,1-tp);
    nd.ph="p";nd.st=d.sx;
    if(d.sx[0]==="J"){nd.sc[d.dl]+=2;nd.l={p:d.dl,heels:1,pts:2};if(nd.sc[d.dl]>=H.WIN_CRI)return ok(nd,null,{w:d.dl})}
    return ok(nd,pone);
   }
   if(mx.a!=="play")return bad("Joue une carte.");
   const c=String(mx.c||"");
   if(H.criRem(d,tp).indexOf(c)<0)return bad("Tu n’as pas cette carte.");
   if(rv(c)+d.pt>31)return bad("Le total ne peut pas dépasser 31.");
   const pp=[d.pp[0].slice(),d.pp[1].slice()];pp[tp].push(c);
   const pc=d.pc.concat([c]);let pt=d.pt+rv(c);
   const sc=d.sc.slice(),sg=H.criPeg(pc,pt);let gain=sg.pts;const why=sg.why.slice();
   const nd={sc:sc,z:d.z,rd:d.rd,dl:d.dl,ph:"p",h:d.h,cr:d.cr,sx:d.sx,st:d.st,pc:pc,pt:pt,pp:pp,lr:d.lr,l:null};
   const rem=p=>H.criRem(nd,p),canP=p=>rem(p).some(x=>rv(x)+nd.pt<=31),o=1-tp;
   let next;
   if(pt===31){nd.pc=[];nd.pt=0;next=rem(o).length?o:(rem(tp).length?tp:-1)}
   else if(canP(o))next=o;
   else if(canP(tp))next=tp;
   else{gain+=1;why.push("dernière carte pour 1");nd.pc=[];nd.pt=0;next=rem(o).length?o:(rem(tp).length?tp:-1)}
   sc[tp]+=gain;nd.l={p:tp,c:c,pts:gain,why:why};
   if(sc[tp]>=H.WIN_CRI)return ok(nd,null,{w:tp});
   if(next>=0)return ok(nd,next);
   // fin des cartes : on compte (main du non-donneur, main du donneur, boîte)
   const st=d.st,hands=[];
   const steps=[[pone,d.h[pone],false],[d.dl,d.h[d.dl],false],[d.dl,d.cr,true]];
   for(const s of steps){
    const r=H.criScore(s[1],st,s[2]);
    sc[s[0]]+=r.pts;hands.push({p:s[0],c:s[1],pts:r.pts,items:r.items,crib:s[2]});
    if(sc[s[0]]>=H.WIN_CRI){nd.lr={st:st,dl:d.dl,hands:hands};return ok(nd,null,{w:s[0]})}
   }
   const lr={st:st,dl:d.dl,hands:hands};
   const nx=H.criDeal({sc:sc,z:d.z,rd:d.rd+1,dl:1-d.dl,lr:lr});
   nx.l=nd.l;
   return ok(nx,1-nx.dl);
  }
 };

 ["ech","bac","cri"].forEach(k=>{if(ORDER.indexOf(k)<0)ORDER.push(k)});
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🤖 L’ordinateur : joue les 20 jeux (3 niveaux : 1 facile, 2 moyen, 3 costaud) =====
// AI.move(k, d, tp, lv, rnd, st) -> coup (le même format que celui que l’interface envoie à jeuxcore)
// st = petit objet de mémoire propre à la partie (Mémoire, etc.) que l’appelant garde avec la partie.
// L’ordinateur ne triche pas : il ne regarde ni le mot caché, ni le code secret, ni la flotte, ni les cartes de l’autre.
(function(root){
 "use strict";
 const C=root.rmJeuxCore;if(!C)return;
 const G=C.G,H=C.H,shuffle=C.shuffle;
 const R={},RAND={};
 const pick=(a,r)=>a[Math.floor(r()*a.length)];
 const die=r=>1+Math.floor(r()*6);
 const now=()=>(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();
 const infl=1e9;

 // ------------------------------------------------------------------
 // coup légal au hasard (sert aussi de filet de sécurité)
 // ------------------------------------------------------------------
 RAND.tic=(d,tp,r)=>{const f=[];for(let i=0;i<9;i++)if(d.b[i]===".")f.push(i);return pick(f,r)};
 RAND.p4=(d,tp,r)=>{const f=[];for(let c=0;c<7;c++)if(d.b[c]===".")f.push(c);return pick(f,r)};
 RAND.dam=(d,tp,r)=>pick(H.damMoves(d,tp),r).p;
 RAND.nav=(d,tp,r)=>{const f=[];for(let i=0;i<100;i++)if(d.s[tp][i]===".")f.push(i);shuffle(f,r);return f.slice(0,Math.min(H.SALVO,f.length))};
 RAND.pen=(d,tp,r)=>{const f="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter(x=>d.g.indexOf(x)<0);return pick(f,r)};
 RAND.mas=(d,tp,r)=>[0,0,0,0].map(()=>Math.floor(r()*6));
 RAND.mem=(d,tp,r)=>{const f=[];for(let i=0;i<d.o.length;i++)if(d.o[i]===".")f.push(i);shuffle(f,r);return[f[0],f[1]]};
 RAND.pc=(d,tp,r)=>{const f=[];for(let i=0;i<24;i++)if(d.e[i]===".")f.push(i);return pick(f,r)};
 RAND.oth=(d,tp,r)=>pick(H.othMoves(d.b,tp),r);
 RAND.yum=(d,tp,r)=>{const f=H.YC.filter(c=>d.s[tp][c]==null);return{c:pick(f,r),d:[0,0,0,0,0].map(()=>die(r))}};
 RAND.all=(d,tp,r)=>{const rows=[0,1,2,3].filter(i=>d.r[i]>0),row=pick(rows,r);return[row,1+Math.floor(r()*d.r[row])]};
 RAND.c5=(d,tp,r)=>{const f=[];for(let i=0;i<169;i++)if(d.b[i]===".")f.push(i);return pick(f,r)};
 RAND.awa=(d,tp,r)=>pick(H.awMoves(d.p,tp),r);
 RAND.ser=(d,tp,r)=>({r:[die(r),die(r)]});
 RAND.dom=(d,tp,r)=>{
  const can=H.domCan(d.h[tp],d.c);if(!can.length)return d.y.length?{a:"draw"}:{a:"pass"};
  const t=pick(can,r);if(!d.c.length)return{t:t,e:"R"};
  const e=H.domEnds(d.c),sd=[];
  if(+t[0]===e[0]||+t[1]===e[0])sd.push("L");if(+t[0]===e[1]||+t[1]===e[1])sd.push("R");
  return{t:t,e:pick(sd,r)};
 };
 RAND.hf=(d,tp,r)=>{
  const can=H.hfCan(d.h[tp],d.t,d.s);if(!can.length)return d.y.length?{a:"draw"}:{a:"pass"};
  const c=pick(can,r);return c[0]==="8"?{c:c,s:pick(H.SUITS.split(""),r)}:{c:c};
 };
 RAND.dix=(d,tp,r)=>{
  if(!d.ro)return{a:"roll",r:Array.from({length:d.n},()=>die(r))};
  const subs=dixSubs(d.ro);const k=pick(subs,r).k,s=H.dixScore(k.map(i=>d.ro[i])),t=d.t+s;
  let n=d.n-k.length;if(n===0)n=6;
  if((d.on[tp]||t>=H.DMIN)&&r()<.5)return{a:"keep",k:k,b:1};
  return{a:"keep",k:k,r:Array.from({length:n},()=>die(r))};
 };
 RAND.ech=(d,tp,r,g)=>{const wp=d.wp==null?tp:d.wp,L=H.chLegal(d,tp===wp),m=pick(L,r);return m.p?[m.f,m.t,"Q"]:[m.f,m.t]};
 RAND.bac=(d,tp,r)=>{
  if(d.ph==="r")return{a:"roll",r:[die(r),die(r)]};
  const m=pick(H.bgLegal(d,tp,d.dc),r);return{a:"mv",f:m.f,t:m.t,d:m.d};
 };
 RAND.cri=(d,tp,r)=>{
  if(d.ph==="d")return{a:"disc",c:shuffle(d.h[tp].slice(),r).slice(0,2)};
  return{a:"play",c:pick(H.criCan(d,tp),r)};
 };
 function dixSubs(ro){
  const out=[];
  for(let m=1;m<(1<<ro.length);m++){
   const k=[];for(let i=0;i<ro.length;i++)if(m&(1<<i))k.push(i);
   const s=H.dixScore(k.map(i=>ro[i]));if(s)out.push({k:k,s:s});
  }
  return out;
 }

 // ------------------------------------------------------------------
 // outils de recherche (alpha-bêta à approfondissement itératif, avec une limite de temps)
 // ------------------------------------------------------------------
 function timeUp(S){return S.t&&now()>S.t}
 function iter(S,maxD,fn){
  // fn(depth) -> {mv,val} ou null si le temps est écoulé
  let best=null;
  for(let dp=1;dp<=maxD;dp++){
   const r=fn(dp);
   if(!r||S.out){break}
   best=r;
   if(Math.abs(r.val)>infl/2)break;
  }
  return best;
 }

 // ---------- Tic-tac-toe : parfait au niveau 3 ----------
 const L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 function ticWin(b,c){return L3.some(l=>b[l[0]]===c&&b[l[1]]===c&&b[l[2]]===c)}
 function ticMM(b,me,turn){
  // renvoie la valeur pour « me » : 1 gagne, 0 nul, -1 perd
  if(ticWin(b,me))return 1;if(ticWin(b,me==="X"?"O":"X"))return-1;
  if(b.indexOf(".")<0)return 0;
  let best=turn===me?-2:2;
  for(let i=0;i<9;i++){
   if(b[i]!==".")continue;
   const nb=b.slice(0,i)+turn+b.slice(i+1),v=ticMM(nb,me,turn==="X"?"O":"X");
   if(turn===me){if(v>best)best=v}else{if(v<best)best=v}
  }
  return best;
 }
 R.tic=(d,tp,lv,r)=>{
  const me=tp===0?"X":"O",op=me==="X"?"O":"X",free=[];
  for(let i=0;i<9;i++)if(d.b[i]===".")free.push(i);
  const wins=free.filter(i=>ticWin(d.b.slice(0,i)+me+d.b.slice(i+1),me));
  const blocks=free.filter(i=>ticWin(d.b.slice(0,i)+op+d.b.slice(i+1),op));
  if(lv===1){if(wins.length&&r()<.6)return pick(wins,r);if(blocks.length&&r()<.4)return pick(blocks,r);return pick(free,r)}
  if(lv===2){if(wins.length)return pick(wins,r);if(blocks.length&&r()<.9)return pick(blocks,r);if(free.indexOf(4)>=0&&r()<.7)return 4;return pick(free,r)}
  let best=-3,bl=[];
  free.forEach(i=>{const v=ticMM(d.b.slice(0,i)+me+d.b.slice(i+1),me,op);if(v>best){best=v;bl=[i]}else if(v===best)bl.push(i)});
  return pick(bl,r);
 };

 // ---------- Puissance 4 ----------
 const PR=6,PC=7;
 function p4Lines(){
  const L=[];
  for(let r=0;r<PR;r++)for(let c=0;c<PC;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
   const cells=[];let ok=true;
   for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=PR||cc<0||cc>=PC){ok=false;break}cells.push(rr*PC+cc)}
   if(ok)L.push(cells);
  }
  return L;
 }
 const P4L=p4Lines();
 function p4Eval(b,me){
  let s=0;const op=me==="X"?"O":"X";
  for(const l of P4L){
   let a=0,o=0;for(const i of l){if(b[i]===me)a++;else if(b[i]===op)o++}
   if(a&&o)continue;
   if(a===4)s+=100000;else if(a===3)s+=60;else if(a===2)s+=6;
   if(o===4)s-=100000;else if(o===3)s-=70;else if(o===2)s-=6;
  }
  for(let r=0;r<PR;r++){const v=b[r*PC+3];if(v===me)s+=4;else if(v===op)s-=4}
  return s;
 }
 function p4Drop(b,col,ch){for(let r=PR-1;r>=0;r--){if(b[r*PC+col]==="."){const nb=b.slice();nb[r*PC+col]=ch;return{b:nb,i:r*PC+col}}}return null}
 function p4Won(b,i){return H.p4Win(b.join(""),i)}
 const COLS=[3,2,4,1,5,0,6];
 R.p4=(d,tp,lv,r)=>{
  const me=tp===0?"X":"O",op=me==="X"?"O":"X",b=d.b.split("");
  const cols=COLS.filter(c=>b[c]===".");
  const immediate=ch=>{for(const c of cols){const x=p4Drop(b,c,ch);if(p4Won(x.b,x.i))return c}return-1};
  if(lv===1){const w=immediate(me);if(w>=0&&r()<.7)return w;const bl=immediate(op);if(bl>=0&&r()<.5)return bl;return pick(cols,r)}
  const depth=lv===2?3:6,S={t:now()+(lv===3?1200:500)};
  function nm(bb,dp,a,be,turn,last){
   // valeur du point de vue de « turn »
   if(last>=0&&p4Won(bb,last))return-(100000+dp);
   if(dp===0||timeUp(S))return p4Eval(bb,turn)*1;
   let any=false,best=-infl;
   for(const c of COLS){
    if(bb[c]!==".")continue;any=true;
    const x=p4Drop(bb,c,turn),v=-nm(x.b,dp-1,-be,-a,turn==="X"?"O":"X",x.i);
    if(v>best)best=v;if(best>a)a=best;if(a>=be)break;
   }
   return any?best:0;
  }
  let bestC=cols[0],bv=-infl;
  const res=iter(S,depth,dp=>{
   let cb=cols[0],cv=-infl,a=-infl,br=-infl;
   for(const c of cols){
    const x=p4Drop(b,c,me);let v;
    if(p4Won(x.b,x.i))v=100000+dp;else v=-nm(x.b,dp-1,-infl,-a,op,x.i);
    if(timeUp(S)&&dp>1){S.out=1;return null}
    const vn=v+r()*.5;
    if(vn>cv){cv=vn;cb=c}if(v>br){br=v;a=br-.5}
   }
   return{mv:cb,val:cv};
  });
  return res?res.mv:cols[0];
 };

 // ---------- Dames ----------
 function damApply(d,tp,m){return G.dam.move(d,tp,m.p)}
 function damEval(b,tp){
  let s=0;
  for(let i=0;i<64;i++){
   const ch=b[i];if(ch===".")continue;
   const mine=tp===0?(ch==="w"||ch==="W"):(ch==="b"||ch==="B"),king=ch==="W"||ch==="B",r=(i/8)|0,c=i%8;
   let v=king?3.2:1;
   if(!king){const adv=(ch==="w")?(7-r):r;v+=adv*.06;if(adv===0)v+=.15}
   if(c===0||c===7)v+=.05;
   s+=mine?v:-v;
  }
  return s;
 }
 R.dam=(d,tp,lv,r)=>{
  const L=H.damMoves(d,tp);
  if(L.length===1)return L[0].p;
  if(lv===1){const caps=L.filter(m=>m.x.length);return pick(caps.length&&r()<.7?caps:L,r).p}
  const S={t:now()+(lv===3?1300:500)},maxD=lv===2?3:8;
  function nm(dd,turn,dp,a,be){
   const ms=H.damMoves(dd,turn);
   if(!ms.length)return-1000-dp;
   if(dp===0||timeUp(S))return damEval(dd.b,turn);
   let best=-infl;
   for(const m of ms){
    const o=damApply(dd,turn,m);if(!o.ok)continue;
    let v;if(o.over)v=o.over.w==="="?0:(o.over.w===turn?1000+dp:-1000-dp);else v=-nm(o.d,o.next,dp-1,-be,-a);
    if(v>best)best=v;if(best>a)a=best;if(a>=be)break;
   }
   return best===-infl?0:best;
  }
  const res=iter(S,maxD,dp=>{
   let cb=L[0],cv=-infl,a=-infl,br=-infl;
   const ord=L.slice().sort((x,y)=>y.x.length-x.x.length);
   for(const m of ord){
    const o=damApply(d,tp,m);if(!o.ok)continue;
    let v;if(o.over)v=o.over.w==="="?0:(o.over.w===tp?1000+dp:-1000-dp);else v=-nm(o.d,o.next,dp-1,-infl,-a);
    if(timeUp(S)&&dp>1){S.out=1;return null}
    const vn=v+r()*.05;
    if(vn>cv){cv=vn;cb=m}if(v>br){br=v;a=br-.05}
   }
   return{mv:cb,val:cv};
  });
  return(res?res.mv:L[0]).p;
 };

 // ---------- Othello 6x6 ----------
 const OW=[100,-20,10,10,-20,100,-20,-50,-2,-2,-50,-20,10,-2,1,1,-2,10,10,-2,1,1,-2,10,-20,-50,-2,-2,-50,-20,100,-20,10,10,-20,100];
 function othPlay(b,i,p){const f=H.othFlips(b,i,p);let nb=b.split("");nb[i]=String(p);f.forEach(x=>{nb[x]=String(p)});return nb.join("")}
 function othEval(b,p,mob){
  let s=0;for(let i=0;i<36;i++){if(b[i]===String(p))s+=OW[i];else if(b[i]===String(1-p))s-=OW[i]}
  if(mob){s+=(H.othMoves(b,p).length-H.othMoves(b,1-p).length)*4}
  return s;
 }
 R.oth=(d,tp,lv,r)=>{
  const L=H.othMoves(d.b,tp);if(L.length===1)return L[0];
  if(lv===1){return r()<.5?pick(L,r):L.map(i=>[i,H.othFlips(d.b,i,tp).length]).sort((a,b)=>b[1]-a[1])[0][0]}
  const S={t:now()+(lv===3?1200:400)},maxD=lv===2?2:7;
  function nm(b,turn,dp,a,be,pass){
   // valeur du point de vue de « turn »
   const ms=H.othMoves(b,turn);
   if(!ms.length){
    if(pass||!H.othHas(b,1-turn)){const c0=(b.match(/0/g)||[]).length,c1=(b.match(/1/g)||[]).length,diff=(turn===0?c0-c1:c1-c0);return diff>0?10000+diff:diff<0?-10000+diff:0}
    return-nm(b,1-turn,dp,-be,-a,true);
   }
   if(dp===0||timeUp(S))return othEval(b,turn,true);
   let best=-infl;
   for(const i of ms){
    const v=-nm(othPlay(b,i,turn),1-turn,dp-1,-be,-a,false);
    if(v>best)best=v;if(best>a)a=best;if(a>=be)break;
   }
   return best;
  }
  const res=iter(S,maxD,dp=>{
   let cb=L[0],cv=-infl,a=-infl,br=-infl;
   for(const i of L){
    const v=-nm(othPlay(d.b,i,tp),1-tp,dp-1,-infl,-a,false),vn=v+r()*.3;
    if(timeUp(S)&&dp>1){S.out=1;return null}
    if(vn>cv){cv=vn;cb=i}if(v>br){br=v;a=br-.3}
   }
   return{mv:cb,val:cv};
  });
  return res?res.mv:L[0];
 };

 // ---------- Bataille navale ----------
 R.nav=(d,tp,lv,r)=>{
  const mine=d.s[tp],free=[];
  for(let i=0;i<100;i++)if(mine[i]===".")free.push(i);
  const need=Math.min(H.SALVO,free.length);
  if(lv===1)return shuffle(free.slice(),r).slice(0,need);
  // bateaux coulés : l’information est publique (l’écran les montre)
  const sunkIds=H.navSunk(d.f[1-tp],mine),sunkCells=new Set();
  for(let i=0;i<100;i++)if(d.f[1-tp][i]!=="."&&sunkIds.indexOf(d.f[1-tp][i])>=0)sunkCells.add(i);
  const hot=[];for(let i=0;i<100;i++)if(mine[i]==="x"&&!sunkCells.has(i))hot.push(i);
  const chosen=[];const take=i=>{if(chosen.indexOf(i)<0&&mine[i]==="."&&chosen.length<need)chosen.push(i)};
  const nb=i=>{const rr=(i/10)|0,cc=i%10,o=[];if(rr>0)o.push(i-10);if(rr<9)o.push(i+10);if(cc>0)o.push(i-1);if(cc<9)o.push(i+1);return o};
  if(lv===2){
   shuffle(hot,r).forEach(i=>shuffle(nb(i),r).forEach(take));
   const par=free.filter(i=>(((i/10)|0)+i%10)%2===0);shuffle(par,r).forEach(take);
   shuffle(free.slice(),r).forEach(take);return chosen;
  }
  // niveau 3 : carte de probabilité (tous les placements possibles des bateaux qui restent)
  const left=[];H.SHIPS.forEach((len,k)=>{if(sunkIds.indexOf(String(k+1))<0)left.push(len)});
  const hotSet=new Set(hot);
  const dens=new Array(100).fill(0);
  left.forEach(len=>{
   for(let h=0;h<2;h++)for(let rr=0;rr<(h?10:10-len+1);rr++)for(let cc=0;cc<(h?10-len+1:10);cc++){
    const cells=[];let ok=true,hits=0;
    for(let k=0;k<len;k++){const x=h?rr*10+cc+k:(rr+k)*10+cc;if(mine[x]==="o"||sunkCells.has(x)){ok=false;break}if(mine[x]==="x")hits++;cells.push(x)}
    if(!ok)continue;
    const w=1+hits*hits*20;
    cells.forEach(x=>{if(mine[x]===".")dens[x]+=w});
   }
  });
  const order=free.slice().sort((a,b)=>dens[b]-dens[a]+(r()-.5)*.01);
  // on évite de tirer les 4 cases collées ensemble : on prend les meilleures, mais pas deux voisines sauf si ce sont les meilleures
  order.forEach(take);
  return chosen;
 };

 // ---------- Pendu ----------
 const FREQ="EAISNRTOULDCMPVQGFBHJXYZKW";
 R.pen=(d,tp,lv,r)=>{
  const used=d.g,len=d.w.length;
  const pat=d.w.split("").map(c=>used.indexOf(c)>=0?c:".");
  const free=FREQ.split("").filter(x=>used.indexOf(x)<0);
  if(lv===1)return r()<.4?pick(free,r):free[Math.min(free.length-1,Math.floor(r()*r()*free.length*1.5))];
  const miss=used.split("").filter(c=>d.w.indexOf(c)<0);
  let cand=H.WORDS.filter(w=>w[0].length===len);
  if(lv===3)cand=cand.filter(w=>w[1]===d.t);
  cand=cand.filter(w=>{
   for(let i=0;i<len;i++){if(pat[i]!=="."){if(w[0][i]!==pat[i])return false}else if(used.indexOf(w[0][i])>=0)return false}
   return miss.every(m=>w[0].indexOf(m)<0);
  });
  if(!cand.length)return free[0];
  const cnt={};cand.forEach(w=>{const seen={};w[0].split("").forEach(c=>{if(used.indexOf(c)<0&&!seen[c]){seen[c]=1;cnt[c]=(cnt[c]||0)+1}})});
  const ls=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
  if(!ls.length)return free[0];
  return lv===2&&r()<.25?pick(ls.slice(0,3),r):ls[0];
 };

 // ---------- Code secret ----------
 function allCodes(){const o=[];for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let c=0;c<6;c++)for(let e=0;e<6;e++)o.push([a,b,c,e]);return o}
 const ALLC=allCodes();
 R.mas=(d,tp,lv,r)=>{
  if(lv===1)return RAND.mas(d,tp,r);
  const hist=d.h.map(x=>({g:x[0].split("").map(Number),e:x[1],w:x[2]}));
  const cons=ALLC.filter(c=>hist.every(h=>{const f=H.masFb(c,h.g);return f[0]===h.e&&f[1]===h.w}));
  if(!cons.length)return RAND.mas(d,tp,r);
  if(lv===2||cons.length<=2)return pick(cons,r);
  // niveau 3 : l’essai qui coupe le mieux les possibilités restantes
  const sample=cons.length>150?shuffle(cons.slice(),r).slice(0,150):cons;
  const pool=(hist.length===0)?[[0,0,1,1],[0,1,2,3],[0,0,1,2]]:sample.concat(cons.length>60?[]:ALLC.slice(0,0));
  let best=pool[0],bs=infl;
  for(const g of pool){
   const part={};let mx=0;
   for(const c of sample){const f=H.masFb(c,g),k=f[0]*10+f[1];part[k]=(part[k]||0)+1;if(part[k]>mx)mx=part[k]}
   const isC=cons.some(c=>c.join("")===g.join(""));
   const sc=mx-(isC?.5:0);
   if(sc<bs){bs=sc;best=g}
  }
  return best;
 };

 // ---------- Mémoire ----------
 R.mem=(d,tp,lv,r,st)=>{
  st.k=st.k||{};
  const known=st.k;
  // ce qu’on a vu de l’autre (les deux cartes sans paire) : on s’en souvient plus ou moins bien
  const learn=(i)=>{if(d.o[i]==="."&&(lv===3||r()<(lv===2?.75:.4)))known[i]=d.c[i]};
  if(d.l){learn(d.l[0]);learn(d.l[1])}
  // oublie ce qui est déjà pris
  Object.keys(known).forEach(k=>{if(d.o[+k]!==".")delete known[k]});
  // une paire connue ?
  const byV={};Object.keys(known).forEach(k=>{(byV[known[k]]=byV[known[k]]||[]).push(+k)});
  const pairV=Object.keys(byV).find(v=>byV[v].length>=2);
  if(pairV&&(lv>1||r()<.6)){return[byV[pairV][0],byV[pairV][1]]}
  const free=[];for(let i=0;i<d.o.length;i++)if(d.o[i]==="."&&known[i]==null)free.push(i);
  const unk=free.length?free:[];
  const all=[];for(let i=0;i<d.o.length;i++)if(d.o[i]===".")all.push(i);
  const i=unk.length?pick(unk,r):pick(all,r);
  const v=d.c[i];
  // la 2e carte : une carte connue qui va avec ?
  const mate=Object.keys(known).map(Number).find(k=>k!==i&&known[k]===v);
  let j;
  if(mate!=null&&(lv>1||r()<.6))j=mate;
  else{const rest=all.filter(x=>x!==i&&known[x]==null);j=rest.length?pick(rest,r):pick(all.filter(x=>x!==i),r)}
  if(d.c[i]!==d.c[j]){
   // ces deux cartes sont maintenant connues de tous
   [i,j].forEach(x=>{if(lv===3||r()<(lv===2?.8:.5))known[x]=d.c[x]});
  }
  return[i,j];
 };

 // ---------- Points et carrés ----------
 R.pc=(d,tp,lv,r)=>{
  const free=[];for(let i=0;i<24;i++)if(d.e[i]===".")free.push(i);
  const boxes=[];for(let rr=0;rr<3;rr++)for(let cc=0;cc<3;cc++)boxes.push(H.pcBox(rr,cc));
  const sides=(e,k)=>boxes[k].filter(x=>e[x]!==".").length;
  const edgeBoxes=i=>{const o=[];boxes.forEach((b,k)=>{if(b.indexOf(i)>=0&&d.o[k]===".")o.push(k)});return o};
  const gains=free.filter(i=>edgeBoxes(i).some(k=>sides(d.e,k)===3));
  if(gains.length&&(lv>1||r()<.6))return pick(gains,r);
  if(lv===1)return pick(free,r);
  const safe=free.filter(i=>edgeBoxes(i).every(k=>sides(d.e,k)<2));
  if(safe.length)return pick(safe,r);
  // plus de coup sûr : on donne le moins possible (la plus petite chaîne)
  let best=free[0],bs=infl;
  for(const i of free){
   // simule : combien de carrés l’autre pourra prendre à la suite
   const e=d.e.slice(0,i)+"1"+d.e.slice(i+1);
   let n=0,cur=e,go=true;
   while(go){go=false;for(let k=0;k<9;k++){if(d.o[k]!==".")continue;if(sides(cur,k)===3){const m=boxes[k].find(x=>cur[x]===".");cur=cur.slice(0,m)+"1"+cur.slice(m+1);n++;go=true;break}}}
   const sc=n+(lv===2?r()*1.5:r()*.1);
   if(sc<bs){bs=sc;best=i}
  }
  return best;
 };

 // ---------- Yum ----------
 const YE={"1":2.1,"2":4.2,"3":6.3,"4":8.4,"5":10.5,"6":12.6,"3k":14,"4k":9,fh:9,ss:15,ls:11,yum:4,ch:21};
 function yBest(dice,avail,up){
  let best=-infl,bc=avail[0];
  for(const c of avail){
   const s=H.yScore(c,dice);let v=s-YE[c];
   if(/^[1-6]$/.test(c)){v+=(s-(+c)*3)*.5}
   if(s===0)v-=(c==="yum"||c==="4k"?0:2);
   if(v>best){best=v;bc=c}
  }
  return{v:best,c:bc};
 }
 R.yum=(d,tp,lv,r)=>{
  const sheet=d.s[tp],avail=H.YC.filter(c=>sheet[c]==null);
  let dice=[0,0,0,0,0].map(()=>die(r));
  const samples=lv===3?50:lv===2?20:0;
  for(let roll=1;roll<3;roll++){
   let hold;
   if(lv===1){
    // garde les dés les plus fréquents
    const n=[0,0,0,0,0,0,0];dice.forEach(v=>n[v]++);let mv=1;for(let v=1;v<=6;v++)if(n[v]>n[mv]||(n[v]===n[mv]&&v>mv))mv=v;
    hold=dice.map(v=>v===mv);if(n[mv]===1&&r()<.5)hold=dice.map(()=>false);
   }else{
    let bv=-infl,bm=0;
    for(let m=0;m<32;m++){
     let tot=0;
     for(let s=0;s<samples;s++){
      const dd=dice.map((v,i)=>(m&(1<<i))?v:die(r));
      const rest=3-roll-1;let cur=dd;
      if(rest>0){ // un lancer de plus possible : approximation simple (on garde les plus fréquents)
       const n=[0,0,0,0,0,0,0];cur.forEach(v=>n[v]++);let mv=1;for(let v=1;v<=6;v++)if(n[v]>n[mv])mv=v;
       cur=cur.map(v=>v===mv?v:die(r));
      }
      tot+=yBest(cur,avail).v;
     }
     const v=tot/samples+r()*.01;
     if(v>bv){bv=v;bm=m}
    }
    hold=dice.map((v,i)=>!!(bm&(1<<i)));
   }
   if(hold.every(x=>x))break;
   dice=dice.map((v,i)=>hold[i]?v:die(r));
  }
  return{c:yBest(dice,avail).c,d:dice};
 };

 // ---------- Allumettes (Nim, qui prend la dernière perd) ----------
 const nimMemo={};
 function nimWin(r){
  const k=r.slice().sort().join(",");
  if(nimMemo[k]!=null)return nimMemo[k];
  const tot=r.reduce((a,b)=>a+b,0);
  if(tot===0)return nimMemo[k]=true;
  let w=false;
  for(let i=0;i<r.length&&!w;i++)for(let n=1;n<=r[i]&&!w;n++){const q=r.slice();q[i]-=n;if(!nimWin(q))w=true}
  return nimMemo[k]=w;
 }
 R.all=(d,tp,lv,r)=>{
  const mvs=[];for(let i=0;i<4;i++)for(let n=1;n<=d.r[i];n++){const q=d.r.slice();q[i]-=n;mvs.push({m:[i,n],win:!nimWin(q)})}
  const good=mvs.filter(x=>x.win);
  if(good.length&&r()<(lv===3?1:lv===2?.6:.15))return pick(good,r).m;
  return pick(mvs,r).m;
 };

 // ---------- Cinq en ligne ----------
 R.c5=(d,tp,lv,r)=>{
  const N=13,b=d.b,me=tp===0?"X":"O",op=me==="X"?"O":"X";
  const stones=[];for(let i=0;i<169;i++)if(b[i]!==".")stones.push(i);
  if(!stones.length)return 6*13+6;
  const near=new Set();
  stones.forEach(i=>{const rr=(i/N)|0,cc=i%N;for(let a=-2;a<=2;a++)for(let e=-2;e<=2;e++){const x=rr+a,y=cc+e;if(x>=0&&x<N&&y>=0&&y<N&&b[x*N+y]===".")near.add(x*N+y)}});
  const cand=Array.from(near);
  const line=(i,ch)=>{
   // valeur de poser ch en i : somme des formes sur les 4 directions
   const rr=(i/N)|0,cc=i%N;let tot=0;
   for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){
    let n=1,open=0;
    for(const s of[1,-1]){let x=rr+dr*s,y=cc+dc*s;while(x>=0&&x<N&&y>=0&&y<N&&b[x*N+y]===ch){n++;x+=dr*s;y+=dc*s}
     if(x>=0&&x<N&&y>=0&&y<N&&b[x*N+y]==="."){open++}}
    if(n>=5)tot+=100000;
    else if(n===4)tot+=open===2?10000:open===1?1500:0;
    else if(n===3)tot+=open===2?900:open===1?80:0;
    else if(n===2)tot+=open===2?60:open===1?8:0;
    else tot+=open;
   }
   return tot;
  };
  if(lv===1){
   for(const i of cand){if(line(i,me)>=100000&&r()<.8)return i}
   for(const i of cand){if(line(i,op)>=100000&&r()<.5)return i}
   return pick(cand,r);
  }
  const wDef=lv===3?1.15:.9;
  let best=cand[0],bv=-1;
  for(const i of cand){
   const v=line(i,me)+wDef*line(i,op)+r()*(lv===3?1:20)+(6-Math.abs(((i/N)|0)-6))*.2+(6-Math.abs(i%N-6))*.2;
   if(v>bv){bv=v;best=i}
  }
  return best;
 };

 // ---------- Awalé ----------
 function awaNode(d,tp,mv){return G.awa.move(d,tp,mv)}
 R.awa=(d,tp,lv,r)=>{
  const L=H.awMoves(d.p,tp);if(L.length===1)return L[0];
  if(lv===1){
   const caps=L.filter(i=>{const o=awaNode(d,tp,i);return o.ok&&o.d.cp&&o.d.cp.length});
   return pick(caps.length&&r()<.6?caps:L,r);
  }
  const S={t:now()+(lv===3?1200:400)},maxD=lv===2?3:9;
  function nm(dd,turn,dp,a,be){
   const ms=H.awMoves(dd.p,turn);
   if(!ms.length||dp===0||timeUp(S))return(dd.s[turn]-dd.s[1-turn])*10+(ms.length-H.awMoves(dd.p,1-turn).length)*.3;
   let best=-infl;
   for(const i of ms){
    const o=awaNode(dd,turn,i);if(!o.ok)continue;
    let v;
    if(o.over)v=o.over.w==="="?0:(o.over.w===turn?10000+dp:-10000-dp);
    else v=-nm(o.d,o.next,dp-1,-be,-a);
    if(v>best)best=v;if(best>a)a=best;if(a>=be)break;
   }
   return best===-infl?0:best;
  }
  const res=iter(S,maxD,dp=>{
   let cb=L[0],cv=-infl,a=-infl,br=-infl;
   for(const i of L){
    const o=awaNode(d,tp,i);if(!o.ok)continue;
    let v;
    if(o.over)v=o.over.w==="="?0:(o.over.w===tp?10000+dp:-10000-dp);
    else v=-nm(o.d,o.next,dp-1,-infl,-a);
    if(timeUp(S)&&dp>1){S.out=1;return null}
    const vn=v+r()*.2;
    if(vn>cv){cv=vn;cb=i}if(v>br){br=v;a=br-.2}
   }
   return{mv:cb,val:cv};
  });
  return res?res.mv:L[0];
 };

 // ---------- Serpents et échelles ----------
 R.ser=(d,tp,lv,r)=>RAND.ser(d,tp,r);

 // ---------- Dominos ----------
 R.dom=(d,tp,lv,r)=>{
  const hand=d.h[tp],can=H.domCan(hand,d.c);
  if(!can.length)return d.y.length?{a:"draw"}:{a:"pass"};
  if(lv===1)return RAND.dom(d,tp,r);
  if(!d.c.length){
   const dbl=can.filter(t=>t[0]===t[1]).sort().reverse();
   const t=dbl.length?dbl[0]:can.slice().sort((a,b)=>(+b[0]+ +b[1])-(+a[0]+ +a[1]))[0];
   return{t:t,e:"R"};
  }
  const e=H.domEnds(d.c);let best=null,bv=-infl;
  const cnt=v=>hand.filter(t=>+t[0]===v||+t[1]===v).length;
  for(const t of can){
   for(const sd of["L","R"]){
    const end=sd==="L"?e[0]:e[1];
    let newEnd;
    if(+t[0]===end)newEnd=+t[1];else if(+t[1]===end)newEnd=+t[0];else continue;
    const other=sd==="L"?e[1]:e[0];
    const pips=(+t[0])+(+t[1]);
    let v=pips*1+(t[0]===t[1]?2:0);
    if(lv===3){
     // garde des pièces qui vont avec les bouts qu’on laisse
     const rem=hand.filter(x=>x!==t);
     const mine=v2=>rem.filter(x=>+x[0]===v2||+x[1]===v2).length;
     v+=(mine(newEnd)+mine(other))*1.6;
     // on évite de laisser deux bouts identiques et connus pour piéger l’autre (peu de pièces restantes de ce chiffre)
     const seen=d.c.reduce((a,c)=>a+(c[0]===newEnd)+(c[1]===newEnd),0)+hand.filter(x=>+x[0]===newEnd||+x[1]===newEnd).length;
     v+=(seen>=6?1.5:0);
    }
    v+=r()*.2;
    if(v>bv){bv=v;best={t:t,e:sd}}
   }
  }
  return best||RAND.dom(d,tp,r);
 };

 // ---------- Huit fou ----------
 R.hf=(d,tp,lv,r)=>{
  const hand=d.h[tp],can=H.hfCan(hand,d.t,d.s);
  if(!can.length)return d.y.length?{a:"draw"}:{a:"pass"};
  if(lv===1)return RAND.hf(d,tp,r);
  const suitCnt=s=>hand.filter(c=>c[1]===s&&c[0]!=="8").length;
  const non8=can.filter(c=>c[0]!=="8");
  const choose8=(excl)=>{const rest=hand.filter(c=>c!==excl&&c[0]!=="8");let best="S",bn=-1;H.SUITS.split("").forEach(s=>{const n=rest.filter(c=>c[1]===s).length+r()*.1;if(n>bn){bn=n;best=s}});return best};
  if(non8.length){
   let best=non8[0],bv=-infl;
   non8.forEach(c=>{
    // jouer la carte qui laisse le plus de cartes de la même couleur, et se débarrasser des figures lourdes
    let v=suitCnt(c[1])*(lv===3?1:.5)+(c[0]==="K"||c[0]==="Q"||c[0]==="J"||c[0]==="T"?.3:0)+r()*.3;
    if(c[0]===d.t[0]&&c[1]!==d.s)v+=(lv===3?.4:0);
    if(v>bv){bv=v;best=c}
   });
   return{c:best};
  }
  const e8=can[0];return{c:e8,s:choose8(e8)};
 };

 // ---------- Dix mille ----------
 const DT3={5:1500,4:700,3:400,2:300,1:300},DT2={5:900,4:500,3:300,2:300,1:300},DT1={5:450,4:350,3:300,2:300,1:300};
 R.dix=(d,tp,lv,r)=>{
  if(!d.ro)return{a:"roll",r:Array.from({length:d.n},()=>die(r))};
  const subs=dixSubs(d.ro);
  let best=subs[0],bv=-infl;
  subs.forEach(x=>{
   const left=d.n-x.k.length;
   let v=lv===1?x.s+x.k.length*30:x.s+(left===0?400:left*45);
   v+=r()*5;
   if(v>bv){bv=v;best=x}
  });
  const k=best.k,t=d.t+best.s;let n=d.n-k.length;if(n===0)n=6;
  const hot=(d.n-k.length)===0;
  const T=lv===3?DT3:lv===2?DT2:DT1;
  const thr=hot?infl:(T[n]||300);
  const canBank=d.on[tp]||t>=H.DMIN;
  const winNow=d.sc[tp]+t>=H.DIX;
  const bank=canBank&&(winNow||t>=thr);
  if(bank)return{a:"keep",k:k,b:1};
  return{a:"keep",k:k,r:Array.from({length:n},()=>die(r))};
 };

 // ---------- Crib ----------
 function criPairVal(a,b){
  let v=0;
  if(H.cRv(a)+H.cRv(b)===15)v+=2;
  if(a[0]===b[0])v+=2;
  if(Math.abs(H.cRi(a)-H.cRi(b))===1)v+=1;
  if(a[0]==="5"||b[0]==="5")v+=.8;
  return v;
 };
 R.cri=(d,tp,lv,r)=>{
  if(d.ph==="d"){
   if(lv===1)return RAND.cri(d,tp,r);
   const hand=d.h[tp],isDealer=d.dl===tp;
   const seen=new Set(hand);const rest=H.deck52().filter(c=>!seen.has(c));
   let best=null,bv=-infl;
   for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){
    const keep=hand.filter((x,i)=>i!==a&&i!==b);
    let tot=0;
    const samp=lv===3?rest:rest.filter((x,i)=>i%2===0);
    samp.forEach(s=>{tot+=H.criScore(keep,s,false).pts});
    let v=tot/samp.length;
    if(lv===3){const cv=criPairVal(hand[a],hand[b]);v+=isDealer?cv:-cv}
    v+=r()*.1;
    if(v>bv){bv=v;best=[hand[a],hand[b]]}
   }
   return{a:"disc",c:best};
  }
  const can=H.criCan(d,tp);
  if(lv===1)return{a:"play",c:pick(can,r)};
  let best=can[0],bv=-infl;
  can.forEach(c=>{
   const pc=d.pc.concat([c]),pt=d.pt+H.cRv(c),sg=H.criPeg(pc,pt);
   let v=sg.pts*2;
   if(lv===3){
    if(pt===5||pt===10||pt===21||pt===26)v-=1.4;
    if(pt<15&&H.cRv(c)===5)v-=.4;
    v+=(10-H.cRv(c))*.05;
   }
   v+=r()*.2;
   if(v>bv){bv=v;best=c}
  });
  return{a:"play",c:best};
 };

 // ---------- Échecs ----------
 const PV={p:100,n:320,b:335,r:500,q:900,k:0};
 const PSP=[0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0];
 const PSN=[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50];
 const PSB=[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20];
 const PSK=[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20];
 function chEval(b,white){
  // valeur du point de vue des blancs puis ajustée
  let s=0,np=0;
  for(let i=0;i<64;i++){
   const ch=b[i];if(ch===".")continue;
   const w=ch>="A"&&ch<="Z",p=ch.toLowerCase(),idx=w?i:63-i;
   let v=PV[p];
   if(p==="p")v+=PSP[idx];else if(p==="n")v+=PSN[idx];else if(p==="b")v+=PSB[idx];else if(p==="k")v+=PSK[idx];
   else if(p==="r"){const rr=idx>>3;if(rr===1)v+=10}
   s+=w?v:-v;if(p!=="k"&&p!=="p")np++;
  }
  return white?s:-s;
 }
 R.ech=(d,tp,lv,r)=>{
  const wp=d.wp==null?tp:d.wp,white=tp===wp;
  const L=H.chLegal(d,white);
  const toMv=m=>m.p?[m.f,m.t,"Q"]:[m.f,m.t];
  if(L.length===1)return toMv(L[0]);
  // la promotion se fait toujours en dame ; on retire les autres promotions de la liste
  const M=L.filter(m=>!m.p||m.p==="Q");
  const capVal=m=>{const x=d.b[m.t];return x==="."?(m.ep?100:0):PV[x.toLowerCase()]};
  if(lv===1){
   // un peu au hasard, mais prend les prises faciles et donne parfois l’échec
   const caps=M.filter(m=>capVal(m)>0).sort((a,b)=>capVal(b)-capVal(a));
   if(caps.length&&r()<.65)return toMv(caps[0]);
   return toMv(pick(M,r));
  }
  const S={t:now()+(lv===3?1500:450)},maxD=lv===2?2:6;
  const order=(a,b)=>(capVal(b)+(b.p?800:0))-(capVal(a)+(a.p?800:0));
  function nm(dd,wh,dp,a,be,ply){
   // valeur du point de vue du camp qui joue (wh)
   const ms=H.chLegal(dd,wh).filter(m=>!m.p||m.p==="Q");
   if(!ms.length)return H.chInCheck(dd,wh)?-(30000-ply):0;
   if(dp<=0)return qs(dd,wh,a,be,0);
   if(timeUp(S))return chEval(dd.b,wh);
   ms.sort(order);
   let best=-infl;
   for(const m of ms){
    const nd=H.chApply(dd,m,wh),v=-nm(nd,!wh,dp-1,-be,-a,ply+1);
    if(v>best)best=v;if(best>a)a=best;if(a>=be)break;
   }
   return best;
  }
  function qs(dd,wh,a,be,q){
   const st=chEval(dd.b,wh);
   if(q>=4||timeUp(S))return st;
   if(st>=be)return st;if(st>a)a=st;
   const ms=H.chLegal(dd,wh).filter(m=>(dd.b[m.t]!=="."||m.ep)&&(!m.p||m.p==="Q")).sort(order);
   for(const m of ms){
    const nd=H.chApply(dd,m,wh),v=-qs(nd,!wh,-be,-a,q+1);
    if(v>=be)return v;if(v>a)a=v;
   }
   return a;
  }
  const res=iter(S,maxD,dp=>{
   let cb=M[0],cv=-infl,a=-infl,br=-infl;const NZ=lv===3?3:12;
   const ord=M.slice().sort(order);
   for(const m of ord){
    const nd=H.chApply(d,m,white);
    let v=-nm(nd,!white,dp-1,-infl,-a,1);
    if(timeUp(S)&&dp>1){S.out=1;return null}
    const vn=v+r()*NZ;
    if(vn>cv){cv=vn;cb=m}if(v>br){br=v;a=br-NZ}
   }
   return{mv:cb,val:cv};
  });
  return toMv(res?res.mv:M[0]);
 };

 // ---------- Backgammon ----------
 function bgPips(st,p){let n=0;for(let i=0;i<24;i++){const c=H.bgOwn(st,p,i);if(c)n+=c*(p===0?i+1:24-i)}return n+st.br[p]*25}
 function bgEval(st,p,lv){
  const o=1-p;
  let s=(bgPips(st,o)-bgPips(st,p))*1.0+st.of[p]*6-st.of[o]*6+st.br[o]*14-st.br[p]*18;
  // pointes faites et pions seuls exposés
  for(let i=0;i<24;i++){
   const mine=H.bgOwn(st,p,i),foe=H.bgFoe(st,p,i);
   if(mine>=2)s+=(lv===3?3.5:2)+((p===0?i<=5:i>=18)?1.5:0);
   if(mine===1){
    // pion seul : combien de pions adverses peuvent le toucher (distance ≤ 6 directement derrière)
    let shots=0;
    for(let k=0;k<24;k++){const f=H.bgFoe(st,p,k);if(!f)continue;const dist=p===0?(i-k):(k-i);if(dist>=1&&dist<=6)shots+=f}
    if(st.br[o]>0)shots+=1;
    if(shots)s-=(lv===3?3.5:2)*Math.min(shots,3)+((p===0?i:23-i)>12?0:2);
   }
  }
  return s;
 }
 R.bac=(d,tp,lv,r)=>{
  if(d.ph==="r")return{a:"roll",r:[die(r),die(r)]};
  const L=H.bgLegal(d,tp,d.dc);
  if(L.length===1)return{a:"mv",f:L[0].f,t:L[0].t,d:L[0].d};
  if(lv===1){
   const pr=L.filter(m=>m.t==="off"||H.bgFoe(d,tp,m.t)===1);
   const m=pick(pr.length&&r()<.5?pr:L,r);return{a:"mv",f:m.f,t:m.t,d:m.d};
  }
  let best=L[0],bv=-infl;
  L.forEach(m=>{
   const a=H.bgApply(d,tp,m);
   const nd={pt:a.pt,br:a.br,of:a.of};
   let v=bgEval(nd,tp,lv)+(a.hit?6:0)+(m.t==="off"?4:0);
   v+=r()*(lv===3?.4:3);
   if(v>bv){bv=v;best=m}
  });
  return{a:"mv",f:best.f,t:best.t,d:best.d};
 };

 // ------------------------------------------------------------------
 const AI={
  RAND:RAND,
  has:k=>!!R[k],
  // lv : 1 facile, 2 moyen, 3 costaud
  move(k,d,tp,lv,rnd,st){
   rnd=rnd||Math.random;lv=Math.max(1,Math.min(3,lv|0||2));st=st||{};
   let mv;
   try{mv=R[k](d,tp,lv,rnd,st)}catch(e){mv=null}
   // filet de sécurité : si le coup est refusé, on joue au hasard
   try{
    const o=G[k].move(d,tp,mv);
    if(o&&o.ok)return mv;
   }catch(e){}
   return RAND[k](d,tp,rnd);
  }
 };
 root.rmJeuxAI=AI;
 if(typeof module!=="undefined"&&module.exports)module.exports=AI;
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🎲 La salle des jeux (entre voisins) : au tour par tour, un coup à la fois, sans clavardage =====
// Les parties vivent dans state.gm (toutes petites fiches, nettoyées toutes seules) et suivent la synchro habituelle.
// Chaque fiche : {id,k,p:[uid,uid],s:"i|p|d|x",n,tp,d,w,u,c,lw}. Fusion : l'état le plus avancé gagne, personne n'écrase le coup de l'autre.
(function(){
 "use strict";
 const C=window.rmJeuxCore;if(!C)return;
 const G=C.G,H=C.H,META=C.META,ORDER=C.ORDER;
 const LSA="rm_jx_ai_v1",AIID="ia",AI_IDLE=14*864e5,AI_DONE=3*864e5,AI_MAX=6,AI_DONEMAX=5,LVN=["","Facile","Moyen","Costaud"],LUCK={ser:1};
 const LS="rm_jx_v1",MAXACT=8,INVITE_MS=5*864e5,IDLE_MS=21*864e5,KEEP_MS=30*864e5,STRIP_MS=3*864e5,HIDE_MS=2*864e5,MAXG=150;
 const $=id=>document.getElementById(id);
 const toast=t=>{try{showToast(t)}catch(e){}};
 const esc=s=>{try{return escapeHTML(String(s==null?"":s))}catch(e){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};
 const save=()=>{try{saveState()}catch(e){}};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const isF=u=>window.rmIsFriend?window.rmIsFriend(u):(!!u&&u.realm==="amis");
 const me0=()=>{try{return getCurrentUser()}catch(e){return null}};
 const isAdm=()=>{const m=me0();return !!(m&&(m.role==="admin"||state.isAdminSession||m.id==="u-fred")&&!isF(m))};
 const side=()=>{try{return window.rmSide?window.rmSide():"coin"}catch(e){return "coin"}};
 // joueur = voisin approuvé du côté Coin (l’administrateur compte comme un voisin)
 const player=()=>{const m=me0();return(m&&m.status==="approved"&&!isF(m)&&side()==="coin")?m:null};
 const uname=id=>{if(id===AIID)return "L’ordinateur";const u=(state.users||[]).find(x=>x&&x.id===id);return u&&u.name?u.name:"un voisin"};
 const games=()=>{if(!state.gm||typeof state.gm!=="object"||Array.isArray(state.gm))state.gm={};return state.gm};
 // parties contre l’ordinateur : elles restent sur cet appareil (rien n’est envoyé au serveur)
 const aiRead=()=>{try{const o=JSON.parse(localStorage.getItem(LSA)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}};
 let AIG=aiRead();
 function aiClean(){
  const now=Date.now();
  Object.keys(AIG).forEach(id=>{
   const g=AIG[id];
   if(!g||typeof g!=="object"||g.id!==id||!META[g.k]||!Array.isArray(g.p)||g.p.length!==2||g.p[1]!==AIID||!(g.lv>=1&&g.lv<=3)){delete AIG[id];return}
   const age=now-(+g.u||0);
   if(g.s==="p"&&age>AI_IDLE)delete AIG[id];
   else if(g.s==="d"&&age>AI_DONE)delete AIG[id];
  });
  const dn=Object.keys(AIG).filter(id=>AIG[id].s==="d").sort((a,b)=>(+AIG[b].u||0)-(+AIG[a].u||0));
  dn.slice(AI_DONEMAX).forEach(id=>delete AIG[id]);
 }
 function aiSave(){aiClean();try{localStorage.setItem(LSA,JSON.stringify(AIG))}catch(e){}}
 const aiMine=m=>Object.values(AIG).filter(g=>g&&Array.isArray(g.p)&&g.p[0]===m.id);
 const closed=()=>!!(state.go&&state.go.off);
 const blocked=id=>!!(state.gb&&state.gb[id]&&state.gb[id].b);
 const lget=()=>{try{const o=JSON.parse(localStorage.getItem(LS)||"{}");return{seen:o.seen&&typeof o.seen==="object"?o.seen:{},hide:o.hide&&typeof o.hide==="object"?o.hide:{},first:+o.first||0}}catch(e){return{seen:{},hide:{},first:0}}};
 const lset=o=>{try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}};
 const ago=t=>{const s=Math.max(0,(Date.now()-(+t||0))/1000);if(s<90)return "à l’instant";if(s<3600)return "il y a "+Math.round(s/60)+" min";if(s<86400)return "il y a "+Math.round(s/3600)+" h";const d=Math.round(s/86400);return "il y a "+d+" jour"+(d>1?"s":"")};
 const radioRec=()=>{try{return !!(window.__radioRec&&window.__radioRec())}catch(e){return false}};
 // l’arcade (jeux solo + classement) vit dans arcade.js ; ici on la branche seulement dans le salon
 const AR=()=>window.rmArcade||null;
 const MM=k=>META[k]||(AR()&&AR().meta(k))||null;

 // ---------- fusion entre appareils ----------
 const rk=g=>g.s==="i"?0:g.s==="p"?1:2;
 const better=(a,b)=>{const ra=rk(a),rb=rk(b);if(ra!==rb)return ra>rb;if((+a.n||0)!==(+b.n||0))return(+a.n||0)>(+b.n||0);return(+a.u||0)>(+b.u||0)};
 function clean(map,live,now){
  Object.keys(map).forEach(id=>{
   const g=map[id];
   if(!g||typeof g!=="object"||!/^[A-Za-z0-9_-]{1,40}$/.test(id)||g.id!==id||!Array.isArray(g.p)||g.p.length!==2||!META[g.k]){delete map[id];return}
   if(!live.has(g.p[0])||!live.has(g.p[1])){delete map[id];return}
   const age=now-(+g.u||0);
   if(g.hd){if(age>HIDE_MS)delete map[id];return}
   if(g.s==="i"&&age>INVITE_MS){delete map[id];return}
   if(g.s==="p"&&age>IDLE_MS){map[id]=Object.assign({},g,{s:"x",u:(+g.u||0)+IDLE_MS,ex:1});return}
   if((g.s==="d"||g.s==="x")&&age>KEEP_MS){delete map[id];return}
   if(g.s==="d"&&age>STRIP_MS&&g.d)map[id]=Object.assign({},g,{d:null});
  });
  const ids=Object.keys(map);
  if(ids.length>MAXG){ids.sort((a,b)=>(rk(map[a])-rk(map[b]))||((+map[a].u||0)-(+map[b].u||0)));ids.slice(0,ids.length-MAXG).forEach(id=>{if(rk(map[id])===2)delete map[id]})}
 }
 let healT=0,healLast=0;
 function healSoon(){if(healT||Date.now()-healLast<20000)return;healT=setTimeout(()=>{healT=0;healLast=Date.now();save()},2500)}
 const am=window.rmAfterMerge;
 window.rmAfterMerge=function(m){
  m=am?am(m):m;
  try{
   const live=new Set((m.users||[]).filter(u=>u&&u.status!=="banned"&&u.status!=="left").map(u=>u.id));
   const rg=m.gm&&typeof m.gm==="object"&&!Array.isArray(m.gm)?m.gm:{},lg=state.gm&&typeof state.gm==="object"?state.gm:{},out={};
   [rg,lg].forEach(o=>Object.keys(o).forEach(id=>{const g=o[id];if(!g||typeof g!=="object")return;const c=out[id];if(!c||better(g,c))out[id]=g}));
   clean(out,live,Date.now());
   let heal=false;
   Object.keys(out).forEach(id=>{const r=rg[id],o=out[id];if(o===lg[id]&&(!r||better(o,r)))heal=true});
   if(Object.keys(out).length||m.gm)m.gm=out;
   const mo=(a,b)=>{if(!a)return b;if(!b)return a;return(+b.t||0)>(+a.t||0)?b:a};
   const go=mo(m.go,state.go);if(go)m.go=go;
   const gb={};
   [m.gb,state.gb].forEach(o=>{if(o&&typeof o==="object")Object.keys(o).forEach(k=>{const e=o[k];if(!e||!(+e.t>0))return;const c=gb[k];if(!c||+e.t>+c.t)gb[k]=e})});
   Object.keys(gb).forEach(k=>{if(!live.has(k)||(!gb[k].b&&Date.now()-gb[k].t>14*864e5))delete gb[k]});
   if(Object.keys(gb).length||m.gb)m.gb=gb;
   if(heal)healSoon();
  }catch(e){}
  return m;
 };

 // ---------- gestes sur les parties ----------
 async function fresh(){try{if(typeof pullStateFromActiveBackend==="function")await Promise.race([pullStateFromActiveBackend(false),sleep(2500)])}catch(e){}}
 const gid=()=>"g"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const mine=(m)=>Object.values(games()).filter(g=>g&&Array.isArray(g.p)&&g.p.indexOf(m.id)>=0&&!g.hd);
 const mark=(g)=>{const l=lget();l.seen[g.id]=g.s+":"+g.n;lset(l)};
 function why(){const m=player();if(!m)return "Les jeux sont réservés aux voisins du Coin.";if(closed())return "Les jeux sont fermés pour le moment.";if(blocked(m.id))return "L’accès aux jeux est fermé pour toi pour le moment. Écris à l’administrateur si tu as une question.";return ""}
 async function challenge(k,opId){
  const w=why();if(w){toast(w);return}
  if(!META[k]||!opId){toast("Choisis un jeu et un voisin.");return}
  await fresh();
  const m=player();if(!m)return;
  const op=(state.users||[]).find(u=>u&&u.id===opId);
  if(!op||op.status!=="approved"||isF(op)||op.id===m.id||blocked(op.id)){toast("Ce voisin n’est pas disponible pour jouer.");return}
  const act=mine(m).filter(g=>g.s==="i"||g.s==="p");
  if(act.length>=MAXACT){toast("Tu as déjà "+MAXACT+" parties en cours : termine-en une avant d’en lancer une autre.");return}
  if(act.some(g=>g.k===k&&g.p.indexOf(opId)>=0)){toast("Tu as déjà une partie de "+META[k].n+" avec "+op.name+".");return}
  const act2=Object.values(games()).filter(g=>g&&g.p&&g.p.indexOf(opId)>=0&&(g.s==="i"||g.s==="p")&&!g.hd);
  if(act2.length>=MAXACT){toast(op.name+" a déjà beaucoup de parties en cours. Réessaie plus tard.");return}
  const g={id:gid(),k:k,p:[m.id,opId],s:"i",n:0,tp:-1,d:null,w:"",u:Date.now(),c:Date.now(),lw:m.id};
  games()[g.id]=g;mark(g);save();
  toast("🎲 Défi envoyé à "+op.name+" ! Tu verras sa réponse ici.");
  V.pk="";V.op="";render(true);
 }
 async function accept(id){
  const w=why();if(w){toast(w);return}
  await fresh();const m=player(),g=games()[id];
  if(!m||!g||g.s!=="i"||g.p[1]!==m.id){toast("Ce défi n’existe plus.");render(true);return}
  const act=mine(m).filter(x=>x.s==="p");
  if(act.length>=MAXACT){toast("Tu as déjà "+MAXACT+" parties en cours.");return}
  g.d=G[g.k].init(Math.random);g.s="p";g.n=1;g.tp=Math.random()<.5?0:1;g.u=Date.now();g.lw=m.id;
  mark(g);save();V.m="game";V.gid=id;render(true);
  toast(g.p[g.tp]===m.id?"C’est toi qui commences !":uname(g.p[g.tp])+" commence.");
 }
 async function endInvite(id,why2){
  await fresh();const m=player(),g=games()[id];if(!m||!g||g.s!=="i")return;
  g.s="x";g.u=Date.now();g.lw=m.id;if(why2==="dec")g.dc=1;else g.cx=1;
  mark(g);save();render(true);
  toast(why2==="dec"?"Défi refusé.":"Défi annulé.");
 }
 async function commit(id,mv){
  const w=why();if(w){toast(w);return}
  if(AIG[id]){commitAI(AIG[id],mv);return}
  await fresh();const m=player(),g=games()[id];
  if(!m||!g||g.s!=="p"){toast("Cette partie n’est plus en cours.");render(true);return}
  const i=g.p.indexOf(m.id);
  if(i<0||g.tp!==i){toast("Ce n’est pas (ou plus) ton tour.");render(true);return}
  const r=G[g.k].move(g.d,i,mv);
  if(!r.ok){toast(r.err||"Coup refusé.");render(true);return}
  g.d=r.d;g.n=(+g.n||0)+1;g.u=Date.now();g.lw=m.id;
  if(r.over){g.s="d";g.w=r.over.w;g.tp=-1}else g.tp=r.next;
  mark(g);save();render(true);
  if(r.over)toast(r.over.w===i?"🏆 Bravo, tu as gagné !":r.over.w==="="?"🤝 Égalité !":"Partie terminée.");
 }
 async function resign(id){
  const ga=AIG[id];
  if(ga){
   if(ga.s==="p"){ga.s="d";ga.w=1;ga.r=1;ga.n=(+ga.n||0)+1;ga.u=Date.now();ga.tp=-1;aiSave();render(true);toast("Tu as abandonné la partie.")}
   return;
  }
  await fresh();const m=player(),g=games()[id];
  if(!m||!g||g.s!=="p")return;
  const i=g.p.indexOf(m.id);if(i<0)return;
  g.s="d";g.w=1-i;g.r=1;g.n=(+g.n||0)+1;g.u=Date.now();g.lw=m.id;g.tp=-1;
  mark(g);save();render(true);
  toast("Tu as abandonné la partie.");
 }
 // ---------- jouer contre l’ordinateur ----------
 const aiTm={};
 function aiApply(g,r){
  g.d=r.d;g.n=(+g.n||0)+1;g.u=Date.now();
  if(r.over){g.s="d";g.w=r.over.w;g.tp=-1}else g.tp=r.next;
 }
 function aiSchedule(id,ms){if(aiTm[id])return;const f=typeof window.__jxDelay==="number"?window.__jxDelay:1;aiTm[id]=setTimeout(()=>{delete aiTm[id];aiStep(id)},(ms==null?750:ms)*f)}
 function aiKick(g,ms){if(g&&g.s==="p"&&g.p[g.tp]===AIID)aiSchedule(g.id,ms)}
 const here=id=>visible()&&V.m==="game"&&V.gid===id;
 function aiStep(id){
  const g=AIG[id],m=player();
  if(!g||!m||g.s!=="p"||g.p[g.tp]!==AIID||g.p[0]!==m.id)return;
  if(why())return;
  if(radioRec()){aiSchedule(id,4000);return}
  const A=window.rmJeuxAI;let r=null;
  try{
   const mv=A.move(g.k,g.d,g.tp,g.lv,Math.random,g.st||(g.st={}));
   r=G[g.k].move(g.d,g.tp,mv);
  }catch(e){console.warn("Jeux IA:",e)}
  if(!r||!r.ok){g.s="d";g.w=0;g.r=1;g.n=(+g.n||0)+1;g.u=Date.now();g.tp=-1;aiSave();render(true);if(here(id))toast("L’ordinateur a eu un petit problème : la partie t’est donnée.");return}
  aiApply(g,r);
  if(g.s==="p"&&g.n>4000){g.s="d";g.w="=";g.tp=-1}
  aiSave();render(true);
  if(g.s==="d"){if(here(id))toast(g.w===0?"🏆 Bravo, tu as gagné !":g.w==="="?"🤝 Égalité !":"Partie terminée.")}
  else aiKick(g,650);
 }
 function commitAI(g,mv){
  const m=player();
  if(!m||g.s!=="p"||g.p[0]!==m.id){render(true);return}
  if(g.tp!==0){toast("Attends : c’est à l’ordinateur de jouer.");render(true);return}
  const r=G[g.k].move(g.d,0,mv);
  if(!r.ok){toast(r.err||"Coup refusé.");render(true);return}
  aiApply(g,r);aiSave();render(true);
  if(g.s==="d")toast(g.w===0?"🏆 Bravo, tu as gagné !":g.w==="="?"🤝 Égalité !":"Partie terminée.");
  else aiKick(g);
 }
 function newAI(k,lv){
  const w=why();if(w){toast(w);return}
  const m=player();if(!m)return;
  const A=window.rmJeuxAI;
  if(!META[k]||!A||!A.has(k)){toast("Ce jeu n’est pas encore disponible contre l’ordinateur.");return}
  lv=Math.max(1,Math.min(3,lv|0||2));
  const mine1=aiMine(m).filter(g=>g.s==="p");
  const dup=mine1.find(g=>g.k===k);
  if(dup){toast("Tu as déjà une partie de "+META[k].n+" contre l’ordinateur : la voilà !");V.m="game";V.gid=dup.id;V.pk="";render(true);aiKick(dup);return}
  if(mine1.length>=AI_MAX){toast("Tu as déjà "+AI_MAX+" parties contre l’ordinateur en cours : termine-en une avant d’en lancer une autre.");return}
  const t=Date.now();
  const g={id:"ia"+gid(),k:k,p:[m.id,AIID],s:"p",n:1,tp:Math.random()<.5?0:1,d:G[k].init(Math.random),w:"",u:t,c:t,lw:"",ai:1,lv:lv,st:{}};
  AIG[g.id]=g;aiSave();
  V.m="game";V.gid=g.id;V.pk="";V.rl=false;V.ask="";
  render(true);try{window.scrollTo(0,0)}catch(e){}
  toast(g.tp===0?"C’est toi qui commences !":"L’ordinateur commence.");
  aiKick(g,900);
 }
 // ---------- état de l’écran ----------
 const V={m:"lobby",gid:"",pk:"",op:"",rl:false,ask:"",who:"",cat:"",lv:2};
 const LOC={};
 const locOf=g=>{let l=LOC[g.id];if(!l||l.n!==g.n){l=LOC[g.id]={n:g.n}}return l};
 let lastSig="";
 const visible=()=>{const v=$("jeux-view");return !!(v&&!v.classList.contains("hidden"))};
 function counts(m){
  let inv=0,turn=0;
  mine(m).forEach(g=>{if(g.s==="i"&&g.p[1]===m.id)inv++;else if(g.s==="p"&&g.p[g.tp]===m.id)turn++});
  return{inv:inv,turn:turn,n:inv+turn};
 }
 function badge(){
  const b=document.querySelector('[data-nav-mode="jeux"]');if(!b)return;
  let s=b.querySelector(".jx-bd");
  const m=player(),n=m&&!closed()&&!blocked(m.id)?counts(m).n:0;
  if(!s){s=document.createElement("span");s.className="jx-bd";b.appendChild(s)}
  s.hidden=!n;s.textContent=n?String(n):"";
  b.setAttribute("aria-label","La salle des jeux"+(n?" : "+n+" à toi":""));
 }
 // petites nouvelles (une seule fois chacune)
 function scan(){
  const m=player();if(!m||closed())return;
  const l=lget(),S=l.seen,evs=[],first=!l.first;
  const all=mine(m),ids=new Set(all.map(g=>g.id));
  all.forEach(g=>{
   const key=g.s+":"+g.n;if(S[g.id]===key)return;
   S[g.id]=key;
   if(first||g.lw===m.id)return;
   if(visible()&&V.m==="game"&&V.gid===g.id)return;
   const i=g.p.indexOf(m.id),o=uname(g.p[1-i]),K=META[g.k].n;
   if(g.s==="i"&&g.p[1]===m.id)evs.push("🎲 "+o+" te défie à "+K+" ! Va dans « Jeux » pour répondre.");
   else if(g.s==="p"&&g.n===1&&g.p[0]===m.id)evs.push("🎲 "+o+" a accepté ton défi à "+K+(g.tp===i?" : c’est à toi de commencer !":" : "+o+" commence."));
   else if(g.s==="p"&&g.tp===i)evs.push("🎲 "+o+" a joué à "+K+" : c’est à toi !");
   else if(g.s==="d")evs.push(g.r?"🎲 "+o+" a abandonné la partie de "+K+" : tu gagnes !":"🎲 Partie de "+K+" terminée contre "+o+(g.w===i?" : tu as gagné !":g.w==="="?" : égalité.":" : "+o+" a gagné."));
   else if(g.s==="x"&&g.dc&&g.p[0]===m.id)evs.push("🎲 "+o+" a refusé ton défi à "+K+".");
  });
  Object.keys(S).forEach(k=>{if(!ids.has(k))delete S[k]});
  if(first)l.first=Date.now();
  lset(l);
  if(evs.length===1)toast(evs[0]);else if(evs.length>1)toast("🎲 "+evs.length+" nouveautés dans tes jeux !");
 }

 // ---------- salon ----------
 function resText(g,i){
  if(g.s!=="d")return "";
  if(g.w==="=")return "🤝 Égalité";
  const win=g.w===i;
  return(win?"🏆 Gagnée":"Perdue")+(g.r?" (abandon)":"");
 }
 function card(g,m,kind){
  const K=META[g.k],i=g.p.indexOf(m.id),o=esc(uname(g.p[1-i]))+(g.ai?" ("+LVN[g.lv]+")":"");
  let sub="",btn="";
  if(kind==="inv"){sub=o+" te défie ! · "+ago(g.u);btn='<button type="button" class="jx-btn jx-pri" data-act="acc" data-id="'+esc(g.id)+'">Accepter</button><button type="button" class="jx-btn" data-act="dec" data-id="'+esc(g.id)+'">Refuser</button>'}
  else if(kind==="out"){sub="Défi envoyé à "+o+" · "+ago(g.u);btn='<button type="button" class="jx-btn" data-act="cx" data-id="'+esc(g.id)+'">Annuler</button>'}
  else if(kind==="my"){sub="Contre "+o+" · "+ago(g.u);btn='<button type="button" class="jx-btn jx-pri" data-act="open" data-id="'+esc(g.id)+'">Jouer</button>'}
  else if(kind==="wait"){sub="Contre "+o+" · "+o+" doit jouer · "+ago(g.u);btn='<button type="button" class="jx-btn" data-act="open" data-id="'+esc(g.id)+'">Voir</button>'}
  else{sub="Contre "+o+" · "+resText(g,i)+" · "+ago(g.u);btn='<button type="button" class="jx-btn" data-act="open" data-id="'+esc(g.id)+'">Voir</button><button type="button" class="jx-btn" data-act="rev" data-id="'+esc(g.id)+'" title="Rejouer contre le même voisin">Revanche</button><button type="button" class="jx-btn jx-quiet" data-act="hide" data-id="'+esc(g.id)+'" aria-label="Retirer de la liste">✕</button>'}
  return '<div class="jx-card'+(kind==="my"||kind==="inv"?" jx-hot":"")+'"><div class="jx-ic" aria-hidden="true">'+K.e+'</div><div class="jx-tx"><b>'+esc(K.n)+'</b><small>'+sub+'</small></div><div class="jx-bt">'+btn+'</div></div>';
 }
 function rank(){
  const T={},now=Date.now();
  Object.values(games()).forEach(g=>{
   if(!g||g.s!=="d"||g.hd||now-(+g.u||0)>KEEP_MS)return;
   g.p.forEach((id,i)=>{const t=T[id]||(T[id]={id:id,w:0,l:0,e:0});if(g.w==="=")t.e++;else if(g.w===i)t.w++;else t.l++});
  });
  return Object.values(T).sort((a,b)=>b.w-a.w||a.l-b.l||b.e-a.e).slice(0,6);
 }
 function lobby(m){
  const L=lget(),all=mine(m).concat(aiMine(m));
  const inv=all.filter(g=>g.s==="i"&&g.p[1]===m.id).sort((a,b)=>b.u-a.u);
  const out=all.filter(g=>g.s==="i"&&g.p[0]===m.id).sort((a,b)=>b.u-a.u);
  const act=all.filter(g=>g.s==="p");
  const my=act.filter(g=>g.p[g.tp]===m.id).sort((a,b)=>a.u-b.u);
  const wait=act.filter(g=>g.p[g.tp]!==m.id).sort((a,b)=>b.u-a.u);
  const done=all.filter(g=>g.s==="d"&&!L.hide[g.id]).sort((a,b)=>b.u-a.u).slice(0,8);
  let h='<h2 class="jx-h2">🎲 La salle des jeux</h2><p class="jx-sub"><i>Vivre et laisser vivre.</i> On joue à tour de rôle : tu fais ton coup, et l’autre voisin le voit quand il passe sur le site. <b>Pas de clavardage</b>, juste le plaisir de jouer. Tu peux aussi jouer <b>tout seul contre l’ordinateur</b>, ou battre des records à <b>l’arcade</b> avec un classement entre voisins. Les jeux sont gratuits, comme tout le reste.</p>';
  const w=why();
  if(w)h+='<div class="jx-warn">'+esc(w)+'</div>';
  if(my.length||inv.length){
   h+='<section class="jx-sec"><h3>👉 À ton tour <span class="jx-n">'+(my.length+inv.length)+'</span></h3>'+inv.map(g=>card(g,m,"inv")).join("")+my.map(g=>card(g,m,"my")).join("")+'</section>';
  }
  if(wait.length||out.length){
   h+='<section class="jx-sec"><h3>⏳ On attend l’autre <span class="jx-n">'+(wait.length+out.length)+'</span></h3>'+out.map(g=>card(g,m,"out")).join("")+wait.map(g=>card(g,m,"wait")).join("")+'</section>';
  }
  if(!my.length&&!inv.length&&!wait.length&&!out.length)h+='<div class="jx-empty">Aucune partie en cours. Choisis un jeu juste en dessous : contre un voisin ou contre l’ordinateur.</div>';
  // défier
  const others=(state.users||[]).filter(u=>u&&u.status==="approved"&&!isF(u)&&u.id!==m.id&&!blocked(u.id)).sort((a,b)=>String(a.name).localeCompare(String(b.name),"fr"));
  const arc=AR()?AR().list():[];
  const CT=(C.CATS||[]).concat(arc.length?[{id:"arc",e:"🎯",n:"Arcade"}]:[]);
  const lst=ORDER.concat(arc.map(a=>a.k)).filter(k=>!V.cat||MM(k).cat===V.cat);
  h+='<section class="jx-sec"><h3>🎲 Choisis un jeu</h3>';
  if(CT.length>1)h+='<div class="jx-chips" role="group" aria-label="Catégories de jeux"><button type="button" class="jx-chip'+(!V.cat?" on":"")+'" data-act="cat" data-c="" aria-pressed="'+(!V.cat)+'">Tous <small>'+(ORDER.length+arc.length)+'</small></button>'+CT.map(c=>'<button type="button" class="jx-chip'+(V.cat===c.id?" on":"")+'" data-act="cat" data-c="'+esc(c.id)+'" aria-pressed="'+(V.cat===c.id)+'"><span aria-hidden="true">'+c.e+'</span> '+esc(c.n)+' <small>'+ORDER.concat(arc.map(a=>a.k)).filter(k=>MM(k).cat===c.id).length+'</small></button>').join("")+'</div>';
  h+='<div class="jx-tiles" role="group" aria-label="Choisis un jeu">'+lst.map(k=>'<button type="button" class="jx-tile'+(V.pk===k?" on":"")+'" data-act="pick" data-k="'+k+'" aria-pressed="'+(V.pk===k)+'"><span class="jx-te" aria-hidden="true">'+MM(k).e+'</span><b>'+esc(MM(k).n)+'</b><small>'+esc(MM(k).b)+'</small></button>').join("")+'</div>';
  if(V.pk&&!META[V.pk]&&AR()&&AR().has(V.pk))h+=AR().panel(V.pk,m);
  else if(V.pk&&META[V.pk]){
   const A=window.rmJeuxAI,canAI=!!(A&&A.has(V.pk));
   h+='<p class="jx-rule"><b>'+esc(META[V.pk].n)+' :</b> '+esc(META[V.pk].r)+'</p>';
   h+='<div class="jx-modes">';
   h+='<div class="jx-mode"><h4>👥 Contre un voisin</h4>';
   if(others.length)h+='<div class="jx-row"><label for="jx-op">Contre qui ?</label><select id="jx-op" class="jx-sel"><option value="">— Choisis un voisin —</option>'+others.map(u=>'<option value="'+esc(u.id)+'"'+(V.op===u.id?" selected":"")+'>'+esc(u.name)+'</option>').join("")+'</select><button type="button" class="jx-btn jx-pri" data-act="send">Envoyer le défi</button></div>';
   else h+='<p class="jx-empty">Aucun autre voisin n’est disponible pour le moment.</p>';
   h+='</div>';
   if(canAI){
    h+='<div class="jx-mode"><h4>🤖 Tout seul contre l’ordinateur</h4><div class="jx-lvs" role="group" aria-label="Niveau de l’ordinateur">'+[1,2,3].map(n=>'<button type="button" class="jx-lv'+(V.lv===n?" on":"")+'" data-act="lv" data-n="'+n+'" aria-pressed="'+(V.lv===n)+'">'+LVN[n]+'</button>').join("")+'</div>';
    h+='<p class="jx-hint2">'+(LUCK[V.pk]?"Ici, c’est surtout la chance : le niveau change peu de choses.":V.lv===1?"Il fait des erreurs : parfait pour apprendre ou se détendre.":V.lv===2?"Il se défend bien, mais on peut le battre.":"Il joue sérieusement : bonne chance !")+' Pas besoin d’attendre personne, et la partie reste sur ton appareil.</p>';
    h+='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-act="play-ai">Jouer contre l’ordinateur</button></div></div>';
   }
   h+='</div>';
  }else h+='<p class="jx-hint2">Touche un jeu pour voir comment on y joue, puis choisis « contre un voisin » ou « contre l’ordinateur ».</p>';
  h+='</section>';
  if(done.length)h+='<section class="jx-sec"><h3>📜 Parties terminées</h3>'+done.map(g=>card(g,m,"done")).join("")+'</section>';
  const R=rank();
  if(R.length)h+='<section class="jx-sec"><h3>🏅 Classement amical <small>(30 derniers jours)</small></h3><ol class="jx-rank">'+R.map(t=>'<li'+(t.id===m.id?' class="me"':'')+'><b>'+esc(uname(t.id))+(t.id===m.id?" (toi)":"")+'</b><span>'+t.w+" victoire"+(t.w>1?"s":"")+" · "+t.l+" défaite"+(t.l>1?"s":"")+(t.e?" · "+t.e+" nulle"+(t.e>1?"s":""):"")+'</span></li>').join("")+'</ol></section>';
  if(isAdm())h+=adminBox();
  return h;
 }
 function adminBox(){
  const gs=Object.values(games()).filter(g=>g&&!g.hd),act=gs.filter(g=>g.s==="i"||g.s==="p"),fin=gs.filter(g=>g.s==="d"||g.s==="x");
  const nb=(state.users||[]).filter(u=>u&&u.status==="approved"&&!isF(u)).sort((a,b)=>String(a.name).localeCompare(String(b.name),"fr"));
  let h='<details class="jx-adm"'+(V.adm?" open":"")+'><summary>🛠️ Jeux — outils de l’administrateur'+(closed()?" · <b>fermés</b>":"")+'</summary><div class="jx-ab">';
  h+='<p>'+act.length+' partie'+(act.length>1?"s":"")+' en cours · '+fin.length+' terminée'+(fin.length>1?"s":"")+' gardée'+(fin.length>1?"s":"")+' (nettoyées toutes seules).</p>';
  h+='<div class="jx-row"><button type="button" class="jx-btn" data-act="a-close">'+(closed()?"Rouvrir les jeux pour tous":"Fermer les jeux pour tous")+'</button>';
  h+='<button type="button" class="jx-btn" data-act="a-clear">'+(V.ask==="clear"?"Oui, tout effacer":"Effacer toutes les parties")+'</button></div>';
  if(act.length)h+='<div class="jx-aL"><b>Parties en cours</b>'+act.slice(0,20).map(g=>'<div>'+META[g.k].e+' '+esc(META[g.k].n)+' : '+esc(uname(g.p[0]))+' contre '+esc(uname(g.p[1]))+(g.s==="i"?" (défi)":"")+' <button type="button" class="jx-btn jx-quiet" data-act="a-del" data-id="'+esc(g.id)+'">Annuler</button></div>').join("")+'</div>';
  if(AR())h+=AR().adminHTML(V);
  if(nb.length)h+='<div class="jx-aL"><b>Accès aux jeux par voisin</b>'+nb.map(u=>'<div>'+esc(u.name)+(blocked(u.id)?' <i>(accès fermé)</i>':'')+' <button type="button" class="jx-btn jx-quiet" data-act="a-blk" data-id="'+esc(u.id)+'">'+(blocked(u.id)?"Rendre l’accès":"Fermer l’accès")+'</button></div>').join("")+'</div>';
  return h+'</div></details>';
 }
 // ---------- écran d’une partie ----------
 const UI=window.rmJeuxUI={};
 function gameScreen(m,g){
  const K=META[g.k],i=g.p.indexOf(m.id),o=uname(g.p[1-i]);
  const myTurn=g.s==="p"&&g.tp===i&&!why();
  let st="",cls="";
  if(g.s==="p"){st=myTurn?"👉 À toi de jouer !":(g.tp===i?"⏸ Les jeux sont en pause pour toi.":(g.ai?(why()?"⏸ Les jeux sont en pause pour toi.":"🤔 L’ordinateur réfléchit…"):"⏳ On attend "+o+"… Tu verras son coup ici dès qu’il aura joué."));cls=myTurn?"jx-mine":"jx-wait"}
  else if(g.s==="d"){
   if(g.w==="="){st="🤝 Égalité !";cls="jx-eq"}
   else if(g.w===i){st="🏆 Bravo, tu as gagné"+(g.r?" ("+o+" a abandonné)":"")+" !";cls="jx-win"}
   else{st="😅 "+o+" a gagné cette fois"+(g.r?" (abandon)":"")+". Une revanche ?";cls="jx-lose"}
  }else if(g.s==="i"){st=g.p[1]===m.id?o+" te défie !":"En attente de la réponse de "+o+".";cls="jx-wait"}
  else{st="Cette partie est terminée.";cls="jx-eq"}
  let h='<div class="jx-bar"><button type="button" class="jx-btn" data-act="back">← Les jeux</button><div class="jx-gt">'+K.e+' '+esc(K.n)+'</div></div>';
  h+='<div class="jx-vs"><span class="jx-nm jx-n'+i+'">Toi</span><span> contre </span><span class="jx-nm jx-n'+(1-i)+'">'+esc(o)+'</span>'+(g.ai?' <small class="jx-lvt">· niveau '+LVN[g.lv]+'</small>':'')+'</div>';
  h+='<div class="jx-st '+cls+'" role="status" aria-live="polite">'+st+'</div>';
  if(g.s==="i"){
   h+='<div class="jx-row">'+(g.p[1]===m.id?'<button type="button" class="jx-btn jx-pri" data-act="acc" data-id="'+esc(g.id)+'">Accepter</button><button type="button" class="jx-btn" data-act="dec" data-id="'+esc(g.id)+'">Refuser</button>':'<button type="button" class="jx-btn" data-act="cx" data-id="'+esc(g.id)+'">Annuler le défi</button>')+'</div>';
  }else if(g.d){
   h+='<div id="jx-board" class="jx-board jx-bd-'+g.k+'"></div>';
  }else h+='<div class="jx-empty">Le plateau de cette ancienne partie a été effacé pour faire de la place.</div>';
  h+='<div class="jx-bt2">';
  if(g.s==="p")h+='<button type="button" class="jx-btn jx-danger" data-act="resign" data-id="'+esc(g.id)+'">'+(V.ask==="r"+g.id?"Oui, abandonner":"Abandonner")+'</button>';
  if(g.s==="d")h+='<button type="button" class="jx-btn jx-pri" data-act="rev" data-id="'+esc(g.id)+'">Revanche</button>';
  h+='</div><details class="jx-rl"'+(V.rl?" open":"")+'><summary>Comment jouer</summary><p>'+esc(K.r)+'</p></details>';
  return h;
 }
 function paintBoard(m,g){
  const host=$("jx-board");if(!host||!g.d)return;
  const i=g.p.indexOf(m.id),o=uname(g.p[1-i]);
  const ctx={g:g,d:g.d,i:i,o:o,names:i===0?["Toi",o]:[o,"Toi"],myTurn:g.s==="p"&&g.tp===i&&!why(),over:g.s==="d",loc:locOf(g),play:mv=>commit(g.id,mv),redraw:()=>render(true)};
  try{UI[g.k](host,ctx)}catch(e){console.warn("Jeux:",e);host.innerHTML='<div class="jx-empty">Ce plateau ne s’affiche pas. Retourne au salon et reviens.</div>'}
 }
 // petits outils d’affichage
 const glyph=(k,p)=>({tic:["✕","◯"],p4:["●","◆"],pc:["★","◆"],oth:["",""],dam:["",""]}[k]||["",""])[p];
 const legend=(c,a,b)=>'<div class="jx-leg"><span class="jx-lg jx-n'+c.i+'">'+(c.i===0?a:b)+' Toi</span><span class="jx-lg jx-n'+(1-c.i)+'">'+(c.i===0?b:a)+' '+esc(c.o)+'</span></div>';
 const info=t=>t?'<div class="jx-info">'+t+'</div>':"";

 UI.tic=(h,c)=>{
  const b=c.d.b,line=H.ticLine(b)||[];
  let s='<div class="jx-grid" style="--cols:3">';
  for(let k=0;k<9;k++){const ch=b[k],p=ch==="X"?0:ch==="O"?1:-1;
   s+='<button type="button" class="jx-cell jx-big'+(p>=0?" jx-n"+p:"")+(line.indexOf(k)>=0?" jx-hl":"")+(c.d.l===k?" jx-last":"")+(p<0&&c.myTurn?" jx-can":"")+'" data-i="'+k+'"'+(p>=0?" disabled":"")+' aria-label="Case '+(k+1)+(p>=0?" : "+(p===0?"croix":"rond"):" : libre")+'">'+(p>=0?glyph("tic",p):"")+'</button>';}
  h.innerHTML=s+'</div>'+legend(c,"✕","◯");
  h.onclick=e=>{const b=e.target.closest("[data-i]");if(b&&c.myTurn&&!b.disabled)c.play(+b.dataset.i)};
 };
 UI.p4=(h,c)=>{
  const b=c.d.b,win=H.p4Win(b,c.d.l>=0?c.d.l:0)||[];
  let s='<div class="jx-p4">';
  for(let col=0;col<7;col++){
   s+='<button type="button" class="jx-col'+(c.myTurn?" jx-can":"")+'" data-c="'+col+'" aria-label="Colonne '+(col+1)+'">';
   for(let r=0;r<6;r++){const k=r*7+col,ch=b[k],p=ch==="X"?0:ch==="O"?1:-1;
    s+='<span class="jx-disc'+(p>=0?" jx-d"+p:"")+(c.d.l===k?" jx-last":"")+(win.indexOf(k)>=0&&c.over?" jx-hl":"")+'">'+(p>=0?glyph("p4",p):"")+'</span>';}
   s+='</button>';
  }
  h.innerHTML=s+'</div><div class="jx-leg"><span class="jx-lg"><span class="jx-sw jx-sw'+c.i+'">'+glyph("p4",c.i)+'</span> Toi</span><span class="jx-lg"><span class="jx-sw jx-sw'+(1-c.i)+'">'+glyph("p4",1-c.i)+'</span> '+esc(c.o)+'</span></div>';
  h.onclick=e=>{const b=e.target.closest("[data-c]");if(b&&c.myTurn)c.play(+b.dataset.c)};
 };
 UI.dam=(h,c)=>{
  const L=c.myTurn?H.damMoves(c.d,c.i):[],loc=c.loc;
  let pre=loc.pre||[];
  let cand=L.filter(m=>pre.every((v,k)=>m.p[k]===v));
  if(pre.length&&!cand.length){pre=loc.pre=[];cand=L}
  const starts=new Set(L.map(m=>m.p[0])),nexts=new Set(pre.length?cand.map(m=>m.p[pre.length]).filter(x=>x!=null):[]);
  const flip=c.i===1,last=c.d.l||[],B=c.d.b,must=L.length&&L[0].x.length;
  let s='<div class="jx-dam">';
  for(let j=0;j<64;j++){
   const q=flip?63-j:j,r=(q/8)|0,k=q%8,dark=(r+k)%2===1,ch=B[q];
   let inner="";
   if(ch!=="."){const p=(ch==="w"||ch==="W")?0:1,K=(ch==="W"||ch==="B");inner='<span class="jx-pc jx-pc'+p+(K?" jx-k":"")+'">'+(K?"♛":"")+'</span>'}
   const cl="jx-sq"+(dark?" jx-dk":" jx-lt")+(pre.indexOf(q)>=0?" jx-sel":"")+(nexts.has(q)?" jx-tg":"")+(!pre.length&&starts.has(q)?" jx-mv":"")+(last.indexOf(q)>=0?" jx-last":"");
   s+=dark?'<button type="button" class="'+cl+'" data-q="'+q+'" aria-label="Case '+"ABCDEFGH"[k]+(8-r)+(ch!=="."?", "+((ch==="w"||ch==="W")===(c.i===0)?"ton":"son")+" pion"+((ch==="W"||ch==="B")?" (dame)":""):"")+'">'+inner+'</button>':'<span class="'+cl+'"></span>';
  }
  const nw=(B.match(/[wW]/g)||[]).length,nb=(B.match(/[bB]/g)||[]).length;
  h.innerHTML=(must&&c.myTurn?info("⚠️ Tu dois capturer : un saut est obligatoire."):"")+s+'</div><div class="jx-leg"><span class="jx-lg jx-n'+c.i+'"><span class="jx-pc jx-pc'+c.i+'"></span> Toi : '+(c.i===0?nw:nb)+' pion'+((c.i===0?nw:nb)>1?"s":"")+'</span><span class="jx-lg jx-n'+(1-c.i)+'"><span class="jx-pc jx-pc'+(1-c.i)+'"></span> '+esc(c.o)+' : '+(c.i===0?nb:nw)+'</span></div>'+(c.myTurn&&!pre.length?info("Touche un de tes pions (ils s’éclairent), puis la case où il va."):"");
  h.onclick=e=>{
   const b=e.target.closest("[data-q]");if(!b||!c.myTurn)return;
   const q=+b.dataset.q;
   if(!pre.length){if(starts.has(q)){loc.pre=[q];c.redraw()}return}
   if(nexts.has(q)){
    const np=pre.concat(q),full=L.find(m=>m.p.length===np.length&&m.p.every((v,k)=>v===np[k]));
    if(full){loc.pre=[];c.play(np)}else{loc.pre=np;c.redraw()}
    return;
   }
   if(starts.has(q)&&pre.length===1&&q!==pre[0]){loc.pre=[q];c.redraw();return}
   loc.pre=[];c.redraw();
  };
 };
 const SHIPN=["Porte-avions","Croiseur","Contre-torpilleur","Sous-marin","Torpilleur"];
 UI.nav=(h,c)=>{
  const d=c.d,i=c.i,myS=d.s[i],foS=d.s[1-i],myF=d.f[i],foF=d.f[1-i],loc=c.loc;
  const free=(myS.match(/\./g)||[]).length,need=Math.min(H.SALVO,free);
  loc.sel=(loc.sel||[]).filter(x=>myS[x]===".");
  const sunkFoe=H.navSunk(foF,myS),sunkMe=H.navSunk(myF,foS);
  const lastBy=c.g.lw===c.g.p[i]?i:1-i,lastSet=new Set(d.l||[]);
  const head='<div class="jx-nvh">'+'ABCDEFGHIJ'.split("").map(x=>'<i>'+x+'</i>').join("")+'</div>';
  const cellsTop=[],cellsBot=[];
  for(let k=0;k<100;k++){
   const r=(k/10)|0,cc=k%10,nm="ABCDEFGHIJ"[cc]+(r+1);
   // mes tirs sur la flotte de l’autre
   const sh=myS[k],ship=foF[k]!==".",sunk=ship&&sunkFoe.indexOf(foF[k])>=0;
   let cl="jx-nc"+(sh==="x"?" jx-hit":sh==="o"?" jx-mis":"")+(sunk?" jx-snk":"")+(c.over&&ship&&sh!=="x"?" jx-rev":"")+(loc.sel.indexOf(k)>=0?" jx-sel":"")+(lastBy===i&&lastSet.has(k)?" jx-last":"")+(c.myTurn&&sh==="."?" jx-can":"");
   cellsTop.push('<button type="button" class="'+cl+'" data-k="'+k+'"'+(sh!=="."?" disabled":"")+' aria-label="'+nm+(sh==="x"?" : touché":sh==="o"?" : raté":loc.sel.indexOf(k)>=0?" : choisi":"")+'">'+(sh==="x"?"✹":sh==="o"?"•":loc.sel.indexOf(k)>=0?"◎":"")+'</button>');
   // ma flotte
   const f=myF[k],fs=foS[k];
   cellsBot.push('<span class="jx-nc jx-me'+(f!=="."?" jx-sh":"")+(fs==="x"?" jx-hit":fs==="o"?" jx-mis":"")+(lastBy!==i&&lastSet.has(k)?" jx-last":"")+'" title="'+"ABCDEFGHIJ"[cc]+(r+1)+'">'+(fs==="x"?"✹":fs==="o"?"•":"")+'</span>');
  }
  const shipsFoe=SHIPN.map((n,k)=>'<li class="'+(sunkFoe.indexOf(String(k+1))>=0?"jx-gone":"")+'">'+n+' ('+H.SHIPS[k]+')'+(sunkFoe.indexOf(String(k+1))>=0?" ✔ coulé":"")+'</li>').join("");
  const shipsMe=SHIPN.map((n,k)=>'<li class="'+(sunkMe.indexOf(String(k+1))>=0?"jx-gone":"")+'">'+n+(sunkMe.indexOf(String(k+1))>=0?" ✖ coulé":"")+'</li>').join("");
  const nHit=(myS.match(/x/g)||[]).length,nHitMe=(foS.match(/x/g)||[]).length;
  let lastTxt="";
  if(d.l&&d.l.length){const arr=lastBy===i?myS:foS,hits=d.l.filter(k=>arr[k]==="x").length;lastTxt=(lastBy===i?"Ton dernier tir : ":esc(c.o)+" a tiré : ")+hits+" touché"+(hits>1?"s":"")+", "+(d.l.length-hits)+" raté"+((d.l.length-hits)>1?"s":"")+".";}
  h.innerHTML=info(lastTxt)+
   '<h4 class="jx-h4">🎯 Tes tirs <small>('+nHit+'/17 touchés)</small></h4>'+(c.myTurn?'<p class="jx-hint">Choisis <b>'+need+'</b> case'+(need>1?"s":"")+' où tirer : <b id="jx-cnt">'+loc.sel.length+'/'+need+'</b></p>':"")+
   '<div class="jx-nv">'+head+'<div class="jx-ngrid" id="jx-ng">'+cellsTop.join("")+'</div></div>'+
   (c.myTurn?'<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-fire="1"'+(loc.sel.length===need?"":" disabled")+'>🔥 Tirer !</button><button type="button" class="jx-btn" data-clr="1"'+(loc.sel.length?"":" disabled")+'>Effacer mon choix</button></div>':"")+
   '<ul class="jx-ships">'+shipsFoe+'</ul>'+
   '<h4 class="jx-h4">🛟 Ta flotte <small>('+nHitMe+'/17 touchés)</small></h4><div class="jx-nv">'+head+'<div class="jx-ngrid">'+cellsBot.join("")+'</div></div><ul class="jx-ships">'+shipsMe+'</ul>';
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-fire]")){if(loc.sel.length===need){const mv=loc.sel.slice();loc.sel=[];c.play(mv)}return}
   if(e.target.closest("[data-clr]")){loc.sel=[];c.redraw();return}
   const b=e.target.closest("[data-k]");if(!b||b.disabled)return;
   const k=+b.dataset.k,x=loc.sel.indexOf(k);
   if(x>=0)loc.sel.splice(x,1);else if(loc.sel.length<need)loc.sel.push(k);else{toast("Tu as déjà choisi "+need+" cases. Touche-en une pour la retirer.");return}
   c.redraw();
  };
 };
 const GALLOWS='<svg class="jx-gal" viewBox="0 0 120 140" role="img" aria-label="Le dessin du pendu">';
 UI.pen=(h,c)=>{
  const d=c.d,M=Array.isArray(d.m)?d.m:[+d.m||0,0],done=c.over,word=d.w;
  const show=word.split("").map(x=>d.g.indexOf(x)>=0||done?'<span class="jx-ltr'+(d.g.indexOf(x)<0?" jx-miss":"")+'">'+esc(x)+'</span>':'<span class="jx-ltr">&nbsp;</span>').join("");
  const parts=['<circle cx="80" cy="40" r="10"/>','<line x1="80" y1="50" x2="80" y2="88"/>','<line x1="80" y1="60" x2="64" y2="76"/>','<line x1="80" y1="60" x2="96" y2="76"/>','<line x1="80" y1="88" x2="66" y2="114"/>','<line x1="80" y1="88" x2="94" y2="114"/>','<path d="M74 36l4 4m0-4l-4 4M82 36l4 4m0-4l-4 4" />'];
  const HH=Array.isArray(d.h)?d.h:[0,0];const gal=(m,lab,hh)=>'<figure class="jx-gf">'+GALLOWS+'<g class="jx-g0"><line x1="10" y1="130" x2="110" y2="130"/><line x1="30" y1="130" x2="30" y2="12"/><line x1="30" y1="12" x2="80" y2="12"/><line x1="80" y1="12" x2="80" y2="30"/></g><g class="jx-g1">'+parts.slice(0,m).join("")+'</g></svg><figcaption>'+lab+' : <b>'+m+'/7</b> erreurs · <b>'+hh+'</b> bonne'+(hh>1?'s':'')+' lettre'+(hh>1?'s':'')+'</figcaption></figure>';
  const svg='<div class="jx-gals">'+gal(M[c.i],"Toi",HH[c.i])+gal(M[1-c.i],esc(c.o),HH[1-c.i])+'</div>';
  let kb="";
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(L=>{
   const used=d.g.indexOf(L)>=0,hit=used&&word.indexOf(L)>=0;
   kb+='<button type="button" class="jx-key'+(used?(hit?" jx-ok":" jx-no"):"")+'" data-l="'+L+'"'+(used||!c.myTurn?" disabled":"")+'>'+L+'</button>';
  });
  const l=d.l;let lt="";
  if(l)lt=(l.p===c.i?"Ta dernière lettre":esc(c.o)+" a essayé")+" : <b>"+l.c+"</b> — "+(l.h?"✔ bonne lettre":"✖ pas dans le mot")+".";
  h.innerHTML=info(lt)+'<div class="jx-penrow">'+svg+'<div><div class="jx-word" aria-label="Le mot caché">'+show+'</div><p class="jx-hint">Indice : <b>'+esc(d.t)+'</b> · '+word.length+' lettres</p></div></div><div class="jx-kb" role="group" aria-label="Clavier">'+kb+'</div>'+(c.myTurn?'<p class="jx-hint">Bonne lettre : tu rejoues. Mauvaise lettre : c’est à l’autre et ton pendu avance. À 7 erreurs, celui qui a trouvé le plus de bonnes lettres gagne.</p>':"");
  h.onclick=e=>{const b=e.target.closest("[data-l]");if(b&&c.myTurn&&!b.disabled)c.play(b.dataset.l)};
 };
 const MCOL=["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7","#ec4899"],MSYM=["●","▲","■","◆","★","♥"],MNAM=["rouge","orange","vert","bleu","mauve","rose"];
 const peg=(k,cls)=>'<span class="jx-mp'+(cls?" "+cls:"")+'" style="background:'+MCOL[k]+'" title="'+MNAM[k]+'"><i aria-hidden="true">'+MSYM[k]+'</i><span class="jx-vh">'+MNAM[k]+'</span></span>';
 UI.mas=(h,c)=>{
  const d=c.d,loc=c.loc;loc.cur=loc.cur||[];
  let rows=d.h.map((e,k)=>'<tr><td>'+(k+1)+'</td><td class="jx-n'+e[3]+'">'+(e[3]===c.i?"Toi":esc(c.o))+'</td><td>'+e[0].split("").map(x=>peg(+x)).join("")+'</td><td><b>'+e[1]+'</b> bien placée'+(e[1]>1?"s":"")+' · <b>'+e[2]+'</b> mal placée'+(e[2]>1?"s":"")+'</td></tr>').join("");
  const left=H.MMAX-d.h.length;
  let build="";
  if(c.myTurn){
   build='<div class="jx-mb"><div class="jx-slots" role="group" aria-label="Ton essai">'+[0,1,2,3].map(k=>'<button type="button" class="jx-slot" data-s="'+k+'" aria-label="Position '+(k+1)+(loc.cur[k]!=null?" : "+MNAM[loc.cur[k]]+" (toucher pour retirer)":" : vide")+'">'+(loc.cur[k]!=null?peg(loc.cur[k]):"")+'</button>').join("")+'</div><div class="jx-pal" role="group" aria-label="Couleurs">'+MCOL.map((x,k)=>'<button type="button" class="jx-pk" data-p="'+k+'" aria-label="'+MNAM[k]+'">'+peg(k)+'</button>').join("")+'</div><div class="jx-row"><button type="button" class="jx-btn jx-pri" data-ok="1"'+(loc.cur.length===4?"":" disabled")+'>Valider mon essai</button><button type="button" class="jx-btn" data-clr="1"'+(loc.cur.length?"":" disabled")+'>Effacer</button></div></div>';
  }
  const code=c.over?'<div class="jx-info">Le code secret était : '+d.c.map(x=>peg(x)).join("")+'</div>':"";
  h.innerHTML=code+build+'<p class="jx-hint">Essais restants (en tout) : <b>'+left+'</b>. Les essais des deux voisins sont visibles : on s’aide… sans le vouloir !</p>'+(rows?'<table class="jx-tbl"><thead><tr><th>#</th><th>Qui</th><th>Essai</th><th>Résultat</th></tr></thead><tbody>'+rows+'</tbody></table>':'<p class="jx-empty">Aucun essai pour l’instant.</p>');
  h.onclick=e=>{
   if(!c.myTurn)return;
   const p=e.target.closest("[data-p]");
   if(p){if(loc.cur.length<4){loc.cur.push(+p.dataset.p);c.redraw()}return}
   const s=e.target.closest("[data-s]");
   if(s){const k=+s.dataset.s;if(k<loc.cur.length){loc.cur.splice(k,1);c.redraw()}return}
   if(e.target.closest("[data-clr]")){loc.cur=[];c.redraw();return}
   if(e.target.closest("[data-ok]")&&loc.cur.length===4){const mv=loc.cur.slice();loc.cur=[];c.play(mv)}
  };
 };
 const MEMO=["🍁","🍟","🧀","🏒","⛄","🛶","🌲","🎿","🐻","🦆"];
 UI.mem=(h,c)=>{
  const d=c.d,loc=c.loc;loc.f=loc.f||[];
  const lastSet=new Set(!loc.f.length&&d.l?[d.l[0],d.l[1]]:[]);
  let s='<div class="jx-mem">';
  for(let k=0;k<d.c.length;k++){
   const o=d.o[k],up=o!=="."||loc.f.indexOf(k)>=0||lastSet.has(k);
   s+='<button type="button" class="jx-mc'+(up?" jx-up":"")+(o!=="."?" jx-n"+o:"")+(lastSet.has(k)?" jx-last":"")+'" data-k="'+k+'"'+(o!=="."||!c.myTurn||loc.lock?" disabled":"")+' aria-label="Carte '+(k+1)+(up?" : "+MEMO[d.c[k]]:" : face cachée")+'"><span>'+(up?MEMO[d.c[k]]:"?")+'</span></button>';
  }
  s+='</div>';
  const t=d.l?(d.l[2]===c.i?"Ton dernier essai":esc(c.o)+" a retourné deux cartes")+" : pas de paire (les cartes en jaune)."+(c.myTurn?" Retiens-les !":""):"";
  h.innerHTML=info(t)+'<div class="jx-leg"><span class="jx-lg jx-n'+c.i+'">Toi : '+d.s[c.i]+' paire'+(d.s[c.i]>1?"s":"")+'</span><span class="jx-lg jx-n'+(1-c.i)+'">'+esc(c.o)+' : '+d.s[1-c.i]+'</span></div>'+s+(c.myTurn?'<p class="jx-hint">Retourne 2 cartes. Une paire : tu la gardes et tu rejoues.</p>':"");
  h.onclick=e=>{
   const b=e.target.closest("[data-k]");if(!b||!c.myTurn||loc.lock||b.disabled)return;
   const k=+b.dataset.k;if(loc.f.indexOf(k)>=0)return;
   loc.f.push(k);
   if(loc.f.length<2){c.redraw();return}
   loc.lock=true;c.redraw();
   setTimeout(()=>{const mv=loc.f.slice();loc.f=[];loc.lock=false;c.play(mv)},1200);
  };
 };
 UI.pc=(h,c)=>{
  const d=c.d;
  let s='<div class="jx-pcg" role="group" aria-label="Plateau de points et carrés">';
  for(let R=0;R<7;R++)for(let K=0;K<7;K++){
   if(R%2===0&&K%2===0)s+='<span class="jx-dot"></span>';
   else if(R%2===0){const r=R/2,cc=(K-1)/2,e=r*3+cc,o=d.e[e];s+='<button type="button" class="jx-ed jx-eh'+(o!=="."?" jx-n"+o:"")+(d.l===e?" jx-last":"")+'" data-e="'+e+'"'+(o!=="."||!c.myTurn?" disabled":"")+' aria-label="Trait horizontal, rangée '+(r+1)+', colonne '+(cc+1)+(o!=="."?" : tracé":" : libre")+'"></button>'}
   else if(K%2===0){const r=(R-1)/2,cc=K/2,e=12+r*4+cc,o=d.e[e];s+='<button type="button" class="jx-ed jx-ev'+(o!=="."?" jx-n"+o:"")+(d.l===e?" jx-last":"")+'" data-e="'+e+'"'+(o!=="."||!c.myTurn?" disabled":"")+' aria-label="Trait vertical, rangée '+(r+1)+', colonne '+(cc+1)+(o!=="."?" : tracé":" : libre")+'"></button>'}
   else{const r=(R-1)/2,cc=(K-1)/2,o=d.o[r*3+cc];s+='<span class="jx-bx'+(o!=="."?" jx-n"+o:"")+'">'+(o!=="."?glyph("pc",+o):"")+'</span>'}
  }
  s+='</div>';
  h.innerHTML=s+'<div class="jx-leg"><span class="jx-lg jx-n'+c.i+'">'+glyph("pc",c.i)+' Toi : '+d.s[c.i]+' carré'+(d.s[c.i]>1?"s":"")+'</span><span class="jx-lg jx-n'+(1-c.i)+'">'+glyph("pc",1-c.i)+' '+esc(c.o)+' : '+d.s[1-c.i]+'</span></div>'+(c.myTurn?'<p class="jx-hint">Touche un trait pour le tracer. Tu fermes un carré ? Il est à toi et tu rejoues.</p>':"");
  h.onclick=e=>{const b=e.target.closest("[data-e]");if(b&&c.myTurn&&!b.disabled)c.play(+b.dataset.e)};
 };
 UI.oth=(h,c)=>{
  const d=c.d,b=d.b,mv=c.myTurn?H.othMoves(b,c.i):[],set=new Set(mv);
  let s='<div class="jx-oth">';
  for(let k=0;k<36;k++){const ch=b[k];
   s+='<button type="button" class="jx-oc'+(set.has(k)?" jx-can":"")+(d.l===k?" jx-last":"")+'" data-k="'+k+'"'+(ch!=="."||!set.has(k)?" disabled":"")+' aria-label="Case '+"ABCDEF"[k%6]+((k/6|0)+1)+(ch!=="."?" : "+(+ch===c.i?"ton pion":"pion de "+c.o):set.has(k)?" : coup possible":"")+'">'+(ch!=="."?'<span class="jx-od jx-o'+ch+'"></span>':set.has(k)?'<span class="jx-hintdot"></span>':"")+'</button>';}
  const n0=(b.match(/0/g)||[]).length,n1=(b.match(/1/g)||[]).length;
  h.innerHTML=(d.ps&&!c.over?info(c.myTurn?esc(c.o)+" n’avait aucun coup à jouer : tu rejoues !":"Tu n’avais aucun coup à jouer : "+esc(c.o)+" rejoue."):"")+s+'</div><div class="jx-leg"><span class="jx-lg jx-n'+c.i+'"><span class="jx-od jx-o'+c.i+' jx-sm"></span> Toi : '+(c.i===0?n0:n1)+'</span><span class="jx-lg jx-n'+(1-c.i)+'"><span class="jx-od jx-o'+(1-c.i)+' jx-sm"></span> '+esc(c.o)+' : '+(c.i===0?n1:n0)+'</span></div>'+(c.myTurn?'<p class="jx-hint">Les points verts montrent où tu peux jouer. Tu changes la couleur des pions que tu encercles.</p>':"");
  h.onclick=e=>{const x=e.target.closest("[data-k]");if(x&&c.myTurn&&!x.disabled)c.play(+x.dataset.k)};
 };
 const DIE=["⚀","⚁","⚂","⚃","⚄","⚅"];
 UI.yum=(h,c)=>{
  const d=c.d,loc=c.loc;
  loc.r=loc.r||0;loc.dice=loc.dice||[0,0,0,0,0];loc.hold=loc.hold||[false,false,false,false,false];
  const mine=d.s[c.i],foe=d.s[1-c.i],rolled=loc.r>0;
  let dice="";
  const lastInfo=d.l?'<div class="jx-info">'+(d.l.p===c.i?"Ton dernier tour":esc(c.o)+" a joué")+' : '+d.l.d.map(v=>DIE[v-1]).join(" ")+' → <b>'+d.l.v+'</b> point'+(d.l.v>1?"s":"")+' dans « '+H.yNames[d.l.c]+' ».</div>':"";
  if(c.myTurn){
   dice=lastInfo+'<div class="jx-dice" role="group" aria-label="Tes dés">'+loc.dice.map((v,k)=>'<button type="button" class="jx-die'+(loc.hold[k]?" jx-held":"")+'" data-d="'+k+'"'+(rolled?"":" disabled")+' aria-label="Dé '+(v||"pas lancé")+(loc.hold[k]?", gardé":"")+'" aria-pressed="'+loc.hold[k]+'"><span class="jx-df">'+(v?DIE[v-1]:"?")+'</span><small>'+(v||"")+'</small></button>').join("")+'</div><div class="jx-row"><button type="button" class="jx-btn jx-pri" data-roll="1"'+(loc.r>=3?" disabled":"")+'>🎲 '+(loc.r?"Relancer":"Lancer les dés")+' <small>('+(3-loc.r)+' lancer'+(3-loc.r>1?"s":"")+' restant'+(3-loc.r>1?"s":"")+')</small></button></div><p class="jx-hint">'+(rolled?"Touche un dé pour le <b>garder</b>, relance les autres, puis <b>touche une case</b> de ta feuille pour inscrire ton résultat.":"Lance tes 5 dés pour commencer ton tour.")+'</p>';
  }else dice=lastInfo;
  const totals=[H.yTotal(d.s[0]),H.yTotal(d.s[1])];
  let rows="";
  H.YC.forEach((k,idx)=>{
   const sepa=idx===6?' class="jx-sep"':"";
   const pot=(c.myTurn&&rolled&&mine[k]==null)?H.yScore(k,loc.dice):null;
   rows+='<tr'+sepa+'><th scope="row">'+H.yNames[k]+'</th><td class="jx-yme">'+(mine[k]!=null?'<b>'+mine[k]+'</b>':(pot!=null?'<button type="button" class="jx-yp" data-c="'+k+'" aria-label="Inscrire '+pot+' dans '+H.yNames[k]+'">'+pot+'</button>':""))+'</td><td class="jx-yfo">'+(foe[k]!=null?foe[k]:"")+'</td></tr>';
   if(idx===5)rows+='<tr class="jx-ybn"><th scope="row">Bonus (63 ou plus en haut : +35)</th><td>'+H.yUp(d.s[c.i])+'/63'+(H.yUp(d.s[c.i])>=63?" ✔ +35":"")+'</td><td>'+H.yUp(d.s[1-c.i])+'/63'+(H.yUp(d.s[1-c.i])>=63?" ✔ +35":"")+'</td></tr>';
  });
  rows+='<tr class="jx-ytot"><th scope="row">Total</th><td>'+totals[c.i]+'</td><td>'+totals[1-c.i]+'</td></tr>';
  h.innerHTML=dice+'<table class="jx-tbl jx-yt"><thead><tr><th>Feuille</th><th class="jx-n'+c.i+'">Toi</th><th class="jx-n'+(1-c.i)+'">'+esc(c.o)+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-roll]")){
    if(loc.r>=3)return;
    for(let k=0;k<5;k++)if(!loc.hold[k]||!loc.r)loc.dice[k]=1+Math.floor(Math.random()*6);
    loc.r++;c.redraw();return;
   }
   const dd=e.target.closest("[data-d]");
   if(dd&&rolled){const k=+dd.dataset.d;loc.hold[k]=!loc.hold[k];c.redraw();return}
   const cat=e.target.closest("[data-c]");
   if(cat&&rolled){const mv={c:cat.dataset.c,d:loc.dice.slice()};loc.r=0;loc.dice=[0,0,0,0,0];loc.hold=[false,false,false,false,false];c.play(mv)}
  };
 };

 window.rmJeuxKit={esc:esc,info:info,legend:legend,toast:toast,DIE:DIE};
 // ---------- dessin de l’écran ----------
 function render(force){
  const root=$("jx-root");if(!root)return;
  badge();
  if(!visible())return;
  const m=player();
  if(!m){const s0="x:"+(isAdm()?"a":"n");if(!force&&lastSig===s0)return;lastSig=s0;root.innerHTML='<h2 class="jx-h2">🎲 La salle des jeux</h2><div class="jx-warn">Les jeux sont réservés aux voisins du Coin.</div>';return}
  if(V.m==="arc"){if(AR()&&AR().has(V.gid)){AR().screen(root,m,V.gid,force);return}V.m="lobby";V.gid=""}
  let g=V.m==="game"?(games()[V.gid]||AIG[V.gid]):null;
  if(V.m==="game"&&(!g||g.hd||g.p.indexOf(m.id)<0)){V.m="lobby";V.gid="";g=null}
  let sig;
  if(g)sig="g:"+g.id+":"+g.s+":"+g.n+":"+g.tp+":"+(g.d?1:0)+":"+closed()+":"+blocked(m.id)+":"+V.rl+":"+V.ask+":"+m.id;
  else{
   const L=lget();
   sig="l:"+m.id+":"+mine(m).map(x=>x.id+x.s+x.n+x.tp+(L.hide[x.id]?"h":"")).join(",")+":"+V.pk+":"+V.cat+":"+V.lv+":"+aiMine(m).map(x=>x.id+x.s+x.n).join(",")+":"+V.op+":"+closed()+":"+blocked(m.id)+":"+V.ask+":"+(V.adm?1:0)+":"+((state.users||[]).length)+":"+Object.keys(games()).length+":"+(AR()?AR().sig():"")+":"+Object.keys(state.gb||{}).filter(k=>state.gb[k]&&state.gb[k].b).join(",");
  }
  if(!force&&sig===lastSig)return;
  lastSig=sig;
  const keepY=window.scrollY;
  if(g){root.innerHTML='<div class="jx-wrap">'+gameScreen(m,g)+'</div>';paintBoard(m,g);if(g.ai)aiKick(g)}
  else root.innerHTML='<div class="jx-wrap">'+lobby(m)+'</div>';
  try{window.scrollTo(0,keepY)}catch(e){}
 }
 // ---------- clics ----------
 function onClick(e){
  const b=e.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act,id=b.dataset.id||"";
  const m=player();
  if(a==="back"){if(AR())AR().leave();V.m="lobby";V.gid="";V.ask="";lastSig="";render(true);return}
  if(a==="arc-play"){if(why()){toast(why());return}V.m="arc";V.gid=b.dataset.k||"";V.ask="";lastSig="";render(true);try{window.scrollTo(0,0)}catch(x){}return}
  if(a==="arc-again"){if(AR())AR().again();return}
  if(a==="open"){if(AR())AR().leave();V.m="game";V.gid=id;V.ask="";V.rl=false;render(true);try{window.scrollTo(0,0)}catch(x){}return}
  if(a==="pick"){V.pk=V.pk===b.dataset.k?"":b.dataset.k;render(true);return}
  if(a==="cat"){V.cat=b.dataset.c||"";if(V.pk&&V.cat&&MM(V.pk)&&MM(V.pk).cat!==V.cat)V.pk="";render(true);return}
  if(a==="lv"){V.lv=+b.dataset.n||2;render(true);return}
  if(a==="play-ai"){newAI(V.pk,V.lv);return}
  if(a==="send"){const s=$("jx-op");V.op=s?s.value:V.op;challenge(V.pk,V.op);return}
  if(a==="acc"){accept(id);return}
  if(a==="dec"){endInvite(id,"dec");return}
  if(a==="cx"){endInvite(id,"cx");return}
  if(a==="hide"){if(AIG[id]){delete AIG[id];aiSave();render(true);return}const l=lget();l.hide[id]=1;lset(l);render(true);return}
  if(a==="rev"&&AIG[id]){const ga=AIG[id];V.m="lobby";V.gid="";newAI(ga.k,ga.lv);return}
  if(a==="rev"){const g=games()[id];if(g&&m){const o=g.p[0]===m.id?g.p[1]:g.p[0];V.m="lobby";V.gid="";challenge(g.k,o)}return}
  if(a==="resign"){if(V.ask!=="r"+id){V.ask="r"+id;render(true);setTimeout(()=>{if(V.ask==="r"+id){V.ask="";render(true)}},4000);return}V.ask="";resign(id);return}
  // outils de l’administrateur
  if(!isAdm())return;
  if(a==="a-sc-del"||a==="a-sc-zero"){const r=AR()?AR().adminAct(a,b.dataset.k||"",id,V):false;if(r){V.adm=true;render(true)}return}
  if(a==="a-close"){state.go={t:Date.now(),off:closed()?0:1};save();toast(closed()?"Les jeux sont fermés pour tout le monde.":"Les jeux sont rouverts.");V.adm=true;render(true);return}
  if(a==="a-clear"){
   if(V.ask!=="clear"){V.ask="clear";V.adm=true;render(true);setTimeout(()=>{if(V.ask==="clear"){V.ask="";render(true)}},4000);return}
   V.ask="";const now=Date.now(),me=me0();
   Object.values(games()).forEach(g=>{if(g&&!g.hd){g.hd=1;g.s=g.s==="d"?"d":"x";g.u=now;g.lw=me?me.id:"";g.n=(+g.n||0)+1}});
   save();toast("Toutes les parties ont été effacées.");V.adm=true;render(true);return;
  }
  if(a==="a-del"){const g=games()[id];if(g&&!g.hd){g.hd=1;if(g.s!=="d")g.s="x";g.u=Date.now();g.n=(+g.n||0)+1;g.lw=(me0()||{}).id;save();toast("Partie annulée.");V.adm=true;render(true)}return}
  if(a==="a-blk"){const on=blocked(id);state.gb=state.gb&&typeof state.gb==="object"?state.gb:{};state.gb[id]={t:Date.now(),b:on?0:1};save();toast(on?"L’accès aux jeux est rendu.":"L’accès aux jeux est fermé pour ce voisin.");V.adm=true;render(true);return}
 }
 function onChange(e){
  if(e.target&&e.target.id==="jx-op"){V.op=e.target.value}
  const d=e.target&&e.target.closest&&e.target.closest("details.jx-rl");
  if(d)V.rl=d.open;
 }
 function init(){
  const root=$("jx-root");if(!root||root.__jx)return;root.__jx=1;
  root.addEventListener("click",onClick);
  root.addEventListener("change",onChange);
  root.addEventListener("toggle",e=>{const t=e.target;if(t&&t.classList){if(t.classList.contains("jx-rl"))V.rl=t.open;if(t.classList.contains("jx-adm"))V.adm=t.open}},true);
 }
 init();
 // ouverture de l’onglet
 window.openJeuxTab=function(){init();if(!Object.keys(aiTm).length)AIG=aiRead();lastSig="";render(true);try{window.scrollTo(0,0)}catch(e){}poll()};
 // petite vérification plus rapide pendant qu’on attend l’autre (légère : rien n’est retéléchargé s’il n’y a rien de nouveau)
 function waiting(){
  const m=player();if(!m||closed())return false;
  return mine(m).some(g=>(g.s==="i"&&g.p[0]===m.id)||(g.s==="p"&&g.p[g.tp]!==m.id));
 }
 let pT=0;
 function poll(){
  if(pT)return;
  pT=setInterval(()=>{
   if(!visible()||document.hidden){if(!visible()){clearInterval(pT);pT=0}return}
   if(radioRec())return;
   if(waiting()){try{if(typeof pullStateFromActiveBackend==="function")pullStateFromActiveBackend(false)}catch(e){}}
  },10000);
 }
 // à chaque redessin général du site
 const ra0=window.renderAll;
 if(typeof ra0==="function")window.renderAll=function(){const r=ra0.apply(this,arguments);try{badge();scan();render(false)}catch(e){console.warn("Jeux:",e)}return r};
 window.rmJeux={V:V,games:games,render:render,why:why,player:player,counts:counts,META:META,LOC:LOC,visible:visible,AIG:()=>AIG,newAI:newAI,commit:commit};
 try{badge()}catch(e){}
})();
;
// ===== 🎲 Jeux entre voisins : les écrans de la 2e vague (10 jeux de plus) =====
(function(){
 "use strict";
 const UI=window.rmJeuxUI,K=window.rmJeuxKit,C=window.rmJeuxCore;
 if(!UI||!K||!C||!C.G.ech)return;
 const H=C.H,esc=K.esc,info=K.info,toast=K.toast;
 const rd=()=>1+Math.floor(Math.random()*6);
 const DIE=["⚀","⚁","⚂","⚃","⚄","⚅"];
 const leg=(c,a,b)=>'<div class="jx-leg"><span class="jx-lg jx-n'+c.i+'">'+a+'</span><span class="jx-lg jx-n'+(1-c.i)+'">'+b+'</span></div>';
 const who=(c,p)=>p===c.i?"Toi":esc(c.o);
 const plur=(n,s,p)=>n+" "+(n>1?(p||s+"s"):s);

 // ---------- 11. Allumettes ----------
 UI.all=(h,c)=>{
  const d=c.d,loc=c.loc,sel=loc.sel||null;
  let s='<div class="jx-nim" role="group" aria-label="Les allumettes">';
  for(let r=0;r<4;r++){
   s+='<div class="jx-nrow">';
   for(let k=0;k<d.r[r];k++){
    const on=sel&&sel.row===r&&k>=sel.from;
    s+='<button type="button" class="jx-mt'+(on?" jx-on":"")+'" data-r="'+r+'" data-k="'+k+'"'+(c.myTurn?"":" disabled")+' aria-label="Rangée '+(r+1)+', allumette '+(k+1)+(on?" : choisie":"")+'"><i></i></button>';
   }
   if(!d.r[r])s+='<span class="jx-nz">vide</span>';
   s+='</div>';
  }
  s+='</div>';
  const n=sel?d.r[sel.row]-sel.from:0,total=d.r.reduce((a,b)=>a+b,0);
  const lastTxt=d.l?(d.l.p===c.i?"Tu as pris ":esc(c.o)+" a pris ")+plur(d.l.n,"allumette")+" dans la rangée "+(d.l.row+1)+".":"";
  h.innerHTML=info(lastTxt)+s+
   (c.myTurn?'<p class="jx-hint">Touche une allumette : elle et toutes celles à sa <b>droite</b>, dans la même rangée, seront prises. '+(total===1?"<b>Il n’en reste qu’une : si tu la prends, tu perds !</b>":"Celui qui prend la toute dernière allumette perd.")+'</p><div class="jx-row"><button type="button" class="jx-btn jx-pri" data-take="1"'+(n?"":" disabled")+'>🔥 Prendre '+(n?plur(n,"allumette"):"…")+'</button></div>':'<p class="jx-hint">Il reste '+plur(total,"allumette")+'.</p>');
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-take]")){if(sel&&n){loc.sel=null;c.play([sel.row,n])}return}
   const b=e.target.closest("[data-r]");if(!b||b.disabled)return;
   const row=+b.dataset.r,from=+b.dataset.k;
   loc.sel=(sel&&sel.row===row&&sel.from===from)?null:{row:row,from:from};
   c.redraw();
  };
 };

 // ---------- 12. Cinq en ligne ----------
 UI.c5=(h,c)=>{
  const d=c.d,N=H.c5N,win=(d.l>=0?H.c5Win(d.b,d.l):null)||[];
  let s='<div class="jx-c5" style="--n:'+N+'" role="group" aria-label="Plateau de 13 par 13">';
  for(let k=0;k<N*N;k++){
   const ch=d.b[k],p=ch==="X"?0:ch==="O"?1:-1,r=(k/N|0)+1,cc=k%N+1;
   s+='<button type="button" class="jx-g5'+(c.myTurn&&p<0?" jx-can":"")+'" data-k="'+k+'"'+(p>=0||!c.myTurn?" disabled":"")+' aria-label="Ligne '+r+', colonne '+cc+(p>=0?" : "+(p===c.i?"ton pion":"pion de "+c.o):" : libre")+'">'+(p>=0?'<span class="jx-s5 jx-s'+p+(d.l===k?" jx-last":"")+(c.over&&win.indexOf(k)>=0?" jx-hl":"")+'"></span>':"")+'</button>';
  }
  s+='</div>';
  const mk=p=>'<span class="jx-s5 jx-s'+p+' jx-sm"></span> ';
  h.innerHTML=s+leg(c,mk(c.i)+"Toi",mk(1-c.i)+esc(c.o))+(c.myTurn?'<p class="jx-hint">Touche une intersection libre. Le premier qui aligne <b>5 pions</b> gagne.</p>':"");
  h.onclick=e=>{const b=e.target.closest("[data-k]");if(b&&c.myTurn&&!b.disabled)c.play(+b.dataset.k)};
 };

 // ---------- 13. Awalé ----------
 UI.awa=(h,c)=>{
  const d=c.d,i=c.i,legal=c.myTurn?H.awMoves(d.p,i):[];
  const bottom=[],top=[];
  for(let k=0;k<6;k++){bottom.push(i*6+k);top.push((1-i)*6+(5-k))}
  const pit=(q,mine)=>{
   const n=d.p[q],can=mine&&legal.indexOf(q)>=0,cp=(d.cp||[]).indexOf(q)>=0;
   let dots="";for(let k=0;k<Math.min(n,18);k++)dots+="<i></i>";
   return '<button type="button" class="jx-pit jx-pn'+(mine?i:1-i)+(can?" jx-can":"")+(d.l===q?" jx-last":"")+(cp?" jx-cap":"")+'" data-q="'+q+'"'+(can?"":" disabled")+' aria-label="Trou '+(mine?"à toi":"de "+esc(c.o))+' : '+plur(n,"graine")+(can?", jouable":"")+'"><span class="jx-sd">'+dots+'</span><b>'+n+'</b></button>';
  };
  const left=d.p.reduce((a,b)=>a+b,0);
  const lastTxt=(d.l>=0)?((Math.floor(d.l/6)===i?"Ton dernier coup":esc(c.o)+" a joué")+" : trou "+(d.l%6+1)+(d.cp&&d.cp.length?" — des graines ont été prises !":"")+"."):"";
  h.innerHTML=info(c.over&&d.fin?"Fin de partie : chacun garde les graines de son côté.":lastTxt)+
   '<div class="jx-awa"><div class="jx-arow">'+top.map(q=>pit(q,false)).join("")+'</div><div class="jx-arow">'+bottom.map(q=>pit(q,true)).join("")+'</div></div>'+
   leg(c,'Toi : <b>'+d.s[i]+'</b> graine'+(d.s[i]>1?"s":""),esc(c.o)+' : <b>'+d.s[1-i]+'</b>')+
   '<p class="jx-hint">Les graines se sèment vers la <b>droite</b> en bas et vers la <b>gauche</b> en haut. Il en reste '+left+' dans les trous · 25 pour gagner.'+(c.myTurn?" Touche un de tes trous (en bas).":"")+'</p>';
  h.onclick=e=>{const b=e.target.closest("[data-q]");if(b&&c.myTurn&&!b.disabled)c.play(+b.dataset.q)};
 };

 // ---------- 14. Serpents et échelles ----------
 UI.ser=(h,c)=>{
  const d=c.d,i=c.i,N=H.SN,J=H.serJump;
  let s='<div class="jx-sb" role="group" aria-label="Plateau de serpents et échelles">';
  for(let row=6;row>=0;row--){
   for(let col=0;col<7;col++){
    const n=row%2===0?row*7+col+1:row*7+(7-col);
    const j=J[n],tokens=[0,1].filter(p=>d.p[p]===n);
    s+='<div class="jx-sc'+(j?(j>n?" jx-lad":" jx-snk"):"")+(n===N?" jx-fin":"")+'" title="Case '+n+'"><small>'+n+'</small>'+(j?'<span>'+(j>n?"🪜":"🐍")+'→'+j+'</span>':(n===N?'<span>🏁</span>':""))+(tokens.length?'<em>'+tokens.map(p=>'<i class="jx-tk jx-t'+p+'"></i>').join("")+'</em>':"")+'</div>';
   }
  }
  s+='</div>';
  const l=d.l;let lt="";
  if(l){
   const sum=l.r[0]+l.r[1],who2=l.p===i?"Tu as lancé":esc(c.o)+" a lancé";
   lt=who2+" "+DIE[l.r[0]-1]+" "+DIE[l.r[1]-1]+" (<b>"+sum+"</b>)";
   if(l.from+sum>N)lt+=" : trop loin, "+(l.p===i?"tu recules":"recule")+" jusqu’à la case "+l.via;
   else lt+=" : case "+l.via;
   if(l.to>l.via)lt+=" — 🪜 échelle ! monte à la case "+l.to;
   else if(l.to<l.via)lt+=" — 🐍 serpent ! redescend à la case "+l.to;
   lt+=".";
  }
  h.innerHTML=info(lt)+s+leg(c,'<span class="jx-tk jx-t'+i+'"></span> Toi : case '+(d.p[i]||"départ"),'<span class="jx-tk jx-t'+(1-i)+'"></span> '+esc(c.o)+' : case '+(d.p[1-i]||"départ"))+
   (c.myTurn?'<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-roll="1">🎲 Lancer les dés</button></div><p class="jx-hint">Il faut arriver <b>pile</b> sur la case 49. Les échelles 🪜 te font monter, les serpents 🐍 te font redescendre.</p>':"");
  h.onclick=e=>{if(c.myTurn&&e.target.closest("[data-roll]"))c.play({r:[rd(),rd()]})};
 };

 // ---------- 15. Dominos ----------
 const PIPS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
 const half=n=>'<span class="jx-hf" aria-hidden="true">'+[0,1,2,3,4,5,6,7,8].map(k=>'<i'+(PIPS[n].indexOf(k)>=0?' class="on"':"")+'></i>').join("")+'</span>';
 const tileH=(a,b)=>half(a)+'<b class="jx-dv"></b>'+half(b);
 UI.dom=(h,c)=>{
  const d=c.d,i=c.i,loc=c.loc,mine=d.h[i],foeN=d.h[1-i].length;
  const can=c.myTurn?H.domCan(mine,d.c):[],e=H.domEnds(d.c);
  const sides=t=>{if(!e)return["R"];const o=[];if(+t[0]===e[0]||+t[1]===e[0])o.push("L");if(+t[0]===e[1]||+t[1]===e[1])o.push("R");return o};
  const chain=d.c.length?d.c.map((t,k)=>'<span class="jx-dt jx-ch'+(d.l&&d.l.t&&((d.l.e==="L"&&k===0)||(d.l.e==="R"&&k===d.c.length-1)||d.c.length===1)?" jx-last":"")+'" aria-label="'+t[0]+" et "+t[1]+'">'+tileH(t[0],t[1])+'</span>').join(""):'<span class="jx-nz">Aucune pièce posée</span>';
  const hand=mine.slice().sort().map(t=>{
   const ok=can.indexOf(t)>=0;
   return '<button type="button" class="jx-dt jx-hd'+(ok?" jx-can":"")+(loc.sel===t?" jx-on":"")+'" data-t="'+t+'"'+(ok?"":" disabled")+' aria-label="Pièce '+t[0]+" et "+t[1]+(ok?", jouable":"")+'">'+tileH(t[0],t[1])+'</button>';
  }).join("");
  let backs="";for(let k=0;k<foeN;k++)backs+='<span class="jx-dt jx-bk"></span>';
  const l=d.l;let lt="";
  if(l){const w=l.p===i?"Tu":esc(c.o);lt=l.dr?(l.p===i?"Tu as pigé une pièce.":esc(c.o)+" a pigé une pièce."):l.ps?w+(l.p===i?" as passé ton tour.":" a passé son tour."):(l.p===i?"Tu as posé ":esc(c.o)+" a posé ")+"la pièce "+l.t[0]+"-"+l.t[1]+"."}
  const ends=e?'<p class="jx-hint">Bouts de la rangée : <b>'+e[0]+'</b> à gauche, <b>'+e[1]+'</b> à droite.</p>':"";
  let act="";
  if(c.myTurn){
   if(loc.sel){const sd=sides(loc.sel);act='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-e="L"'+(sd.indexOf("L")<0?" disabled":"")+'>⬅ À gauche ('+e[0]+')</button><button type="button" class="jx-btn jx-pri" data-e="R"'+(sd.indexOf("R")<0?" disabled":"")+'>À droite ('+e[1]+') ➡</button></div>'}
   else if(!can.length)act=d.y.length?'<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-a="draw">🧱 Piger une pièce</button></div><p class="jx-hint">Tu n’as aucune pièce à jouer : pige jusqu’à en avoir une.</p>':'<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-a="pass">Passer mon tour</button></div><p class="jx-hint">Plus aucune pièce à piger et rien à jouer : tu passes.</p>';
   else act='<p class="jx-hint">Touche une de tes pièces jouables (en couleur).</p>';
  }
  h.innerHTML=info(lt)+'<h4 class="jx-h4">La rangée</h4><div class="jx-chain" role="group" aria-label="La rangée de dominos">'+chain+'</div>'+ends+
   '<h4 class="jx-h4">'+esc(c.o)+' <small>('+plur(foeN,"pièce")+' · pioche : '+d.y.length+')</small></h4><div class="jx-backs">'+backs+'</div>'+
   '<h4 class="jx-h4">Tes pièces <small>('+mine.length+')</small></h4><div class="jx-hand">'+hand+'</div>'+act;
  h.onclick=e2=>{
   if(!c.myTurn)return;
   const a=e2.target.closest("[data-a]");if(a){c.play({a:a.dataset.a});return}
   const sd=e2.target.closest("[data-e]");if(sd&&loc.sel){const t=loc.sel;loc.sel=null;c.play({t:t,e:sd.dataset.e});return}
   const b=e2.target.closest("[data-t]");if(!b||b.disabled)return;
   const t=b.dataset.t,s2=sides(t);
   if(s2.length===1){c.play({t:t,e:s2[0]});return}
   loc.sel=loc.sel===t?null:t;c.redraw();
  };
 };

 // ---------- 16. Huit fou ----------
 const SUY={S:"♠",H:"♥",D:"♦",C:"♣"},SUN={S:"pique",H:"cœur",D:"carreau",C:"trèfle"};
 const rk=c=>c[0]==="T"?"10":c[0];
 const RNM={A:"as",T:"10",J:"valet",Q:"dame",K:"roi"},rnm=c=>RNM[c[0]]||c[0];
 const cardH=(c,cls,attr)=>'<span class="jx-cd'+((c[1]==="H"||c[1]==="D")?" jx-red":"")+(cls?" "+cls:"")+'"'+(attr||"")+'><b>'+rk(c)+'</b><i>'+SUY[c[1]]+'</i></span>';
 const cardB=(c,cls,dis,extra)=>'<button type="button" class="jx-cd'+((c[1]==="H"||c[1]==="D")?" jx-red":"")+(cls?" "+cls:"")+'" data-c="'+c+'"'+(dis?" disabled":"")+' aria-label="'+rnm(c)+" de "+SUN[c[1]]+(extra||"")+'"><b>'+rk(c)+'</b><i>'+SUY[c[1]]+'</i></button>';
 UI.hf=(h,c)=>{
  const d=c.d,i=c.i,loc=c.loc,mine=d.h[i],foeN=d.h[1-i].length;
  const can=c.myTurn?H.hfCan(mine,d.t,d.s):[];
  const so=a=>a.slice().sort((x,y)=>x[1].localeCompare(y[1])||H.RANKS.indexOf(x[0])-H.RANKS.indexOf(y[0]));
  const hand=so(mine).map(x=>cardB(x,(can.indexOf(x)>=0?"jx-can":"")+(loc.p8===x?" jx-on":""),can.indexOf(x)<0,can.indexOf(x)>=0?", jouable":"")).join("");
  let backs="";for(let k=0;k<foeN;k++)backs+='<span class="jx-cd jx-cb"></span>';
  const l=d.l;let lt="";
  if(l){if(l.dr)lt=(l.p===i?"Tu as pigé une carte.":esc(c.o)+" a pigé une carte.");else if(l.ps)lt=(l.p===i?"Tu as passé ton tour.":esc(c.o)+" a passé son tour.");else lt=(l.p===i?"Tu as joué ":esc(c.o)+" a joué ")+rk(l.c)+SUY[l.c[1]]+(l.c[0]==="8"?" et choisi "+SUY[l.s]+" ("+SUN[l.s]+")":"")+"."}
  let act="";
  if(c.myTurn){
   if(loc.p8)act='<p class="jx-hint">Tu joues un 8 : choisis la <b>nouvelle couleur</b>.</p><div class="jx-row jx-suits">'+"SHDC".split("").map(x=>'<button type="button" class="jx-btn'+((x==="H"||x==="D")?" jx-red":"")+'" data-s="'+x+'" aria-label="'+SUN[x]+'">'+SUY[x]+'</button>').join("")+'<button type="button" class="jx-btn jx-quiet" data-cancel="1">Annuler</button></div>';
   else if(!can.length)act=d.y.length?'<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-a="draw">🂠 Piger une carte</button></div><p class="jx-hint">Aucune carte à jouer : pige jusqu’à en avoir une.</p>':'<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-a="pass">Passer mon tour</button></div><p class="jx-hint">Plus de cartes à piger et rien à jouer : tu passes.</p>';
   else act='<p class="jx-hint">Joue une carte de la <b>même couleur</b> ou de la <b>même valeur</b>. Un <b>8</b> va sur tout et change la couleur.</p>';
  }
  h.innerHTML=info(lt)+'<h4 class="jx-h4">'+esc(c.o)+' <small>('+plur(foeN,"carte")+')</small></h4><div class="jx-backs">'+backs+'</div>'+
   '<div class="jx-table"><div class="jx-pile"><span class="jx-cd jx-cb"></span><small>pioche : '+d.y.length+'</small></div><div class="jx-pile">'+cardH(d.t,"jx-big")+'<small>couleur demandée : <b class="'+((d.s==="H"||d.s==="D")?"jx-redt":"")+'">'+SUY[d.s]+' '+SUN[d.s]+'</b></small></div></div>'+
   '<h4 class="jx-h4">Ta main <small>('+mine.length+')</small></h4><div class="jx-hand">'+hand+'</div>'+act;
  h.onclick=e=>{
   if(!c.myTurn)return;
   const a=e.target.closest("[data-a]");if(a){c.play({a:a.dataset.a});return}
   if(e.target.closest("[data-cancel]")){loc.p8=null;c.redraw();return}
   const s=e.target.closest("[data-s]");if(s&&loc.p8){const x=loc.p8;loc.p8=null;c.play({c:x,s:s.dataset.s});return}
   const b=e.target.closest("[data-c]");if(!b||b.disabled)return;
   const x=b.dataset.c;
   if(x[0]==="8"){loc.p8=loc.p8===x?null:x;c.redraw();return}
   c.play({c:x});
  };
 };

 // ---------- 17. Dix mille ----------
 UI.dix=(h,c)=>{
  const d=c.d,i=c.i,loc=c.loc;loc.ds=loc.ds||[];
  const sc=d.sc,on=d.on;
  const ro=d.ro;
  const selVals=ro?loc.ds.filter(k=>k<ro.length).map(k=>ro[k]):[];
  const pts=selVals.length?H.dixScore(selVals):0;
  const tot=d.t+pts;
  const l=d.l;let lt="";
  if(l){
   const w=l.p===i?"Toi":esc(c.o);
   if(l.f)lt='<span class="jx-bad">💥 '+(l.p===i?"Aucun dé ne compte : tu perds":esc(c.o)+" n’a eu aucun dé qui compte et perd")+" ses "+(l.lost||0)+" points de ce tour.</span> "+(l.ro?'<span class="jx-dd">'+l.ro.map(v=>DIE[v-1]).join(" ")+'</span>':"");
   else if(l.bank!=null)lt=w+" "+(l.p===i?"as inscrit":"a inscrit")+" <b>"+l.bank+"</b> points. ";
   else if(l.hot)lt="🔥 Dés chauds ! "+w+(l.p===i?" relances":" relance")+" les 6 dés.";
  }
  const dice=ro?ro.map((v,k)=>'<button type="button" class="jx-die jx-dx'+(loc.ds.indexOf(k)>=0?" jx-held":"")+'" data-d="'+k+'"'+(c.myTurn?"":" disabled")+' aria-pressed="'+(loc.ds.indexOf(k)>=0)+'" aria-label="Dé '+v+(loc.ds.indexOf(k)>=0?", gardé":"")+'"><span class="jx-df">'+DIE[v-1]+'</span><small>'+v+'</small></button>').join(""):"";
  const score=(p)=>'<span class="jx-lg jx-n'+p+'">'+(p===i?"Toi":esc(c.o))+' : <b>'+sc[p]+'</b> / '+H.DIX+(on[p]?"":' <small>(pas encore inscrit)</small>')+'</span>';
  let act="";
  if(c.myTurn){
   if(!ro)act='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-roll="1">🎲 Lancer '+(d.n===6?"les 6 dés":d.n+" dé"+(d.n>1?"s":""))+'</button></div><p class="jx-hint">'+(d.t?'Points de ton tour jusqu’ici : <b>'+d.t+'</b>.':"Lance les dés pour commencer ton tour.")+'</p>';
   else{
    const left=d.n-loc.ds.length,canBank=on[i]||tot>=H.DMIN;
    act='<p class="jx-hint">Touche les dés qui <b>comptent</b> (1, 5, trois pareils, suite, trois paires) pour les garder.'+(d.t?' Déjà <b>'+d.t+'</b> points dans ce tour.':"")+'</p>'+
     '<div class="jx-info">'+(loc.ds.length?(pts?'Tu gardes <b>'+pts+'</b> points'+(d.t?" (total du tour : <b>"+tot+"</b>)":"")+'.':'⚠️ Un des dés choisis ne compte pas.'):'Choisis au moins un dé.')+'</div>'+
     '<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-keep="r"'+(pts?"":" disabled")+'>🎲 Garder et relancer '+(left>0?plur(left,"dé"):"les 6 dés")+'</button><button type="button" class="jx-btn" data-keep="b"'+(pts&&canBank?"":" disabled")+'>✅ Garder et inscrire '+(pts?tot:"")+'</button></div>'+
     (pts&&!canBank?'<p class="jx-hint">Il faut au moins <b>'+H.DMIN+'</b> points dans un même tour pour commencer à inscrire.</p>':"");
   }
  }else if(ro)act='<p class="jx-hint">'+esc(c.o)+' garde des dés…</p>';
  h.innerHTML=info(lt)+'<div class="jx-leg">'+score(i)+score(1-i)+'</div>'+
   (ro?'<h4 class="jx-h4">'+(c.myTurn?"Ton lancer":"Son lancer")+'</h4><div class="jx-dice">'+dice+'</div>':"")+act;
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-roll]")){c.play({a:"roll",r:Array.from({length:d.n},rd)});return}
   const dd=e.target.closest("[data-d]");
   if(dd){const k=+dd.dataset.d,x=loc.ds.indexOf(k);if(x>=0)loc.ds.splice(x,1);else loc.ds.push(k);c.redraw();return}
   const kp=e.target.closest("[data-keep]");
   if(kp&&pts){
    const k=loc.ds.slice().sort((a,b)=>a-b);
    if(kp.dataset.keep==="b"){if(!(on[i]||tot>=H.DMIN))return;loc.ds=[];c.play({a:"keep",k:k,b:1})}
    else{let n=d.n-k.length;if(n===0)n=6;loc.ds=[];c.play({a:"keep",k:k,r:Array.from({length:n},rd)})}
   }
  };
 };

 // ---------- 18. Crib ----------
 UI.cri=(h,c)=>{
  const d=c.d,i=c.i,loc=c.loc;loc.cs=loc.cs||[];
  const me=d.h[i],isD=d.dl===i,so=a=>a.slice().sort((x,y)=>H.cRi(x)-H.cRi(y)||x[1].localeCompare(y[1]));
  const prog=p=>'<div class="jx-pg"><div class="jx-pgb" style="width:'+Math.min(100,Math.round(d.sc[p]/H.WIN_CRI*100))+'%"></div></div>';
  const head='<div class="jx-leg"><span class="jx-lg jx-n'+i+'">Toi : <b>'+d.sc[i]+'</b> / '+H.WIN_CRI+prog(i)+'</span><span class="jx-lg jx-n'+(1-i)+'">'+esc(c.o)+' : <b>'+d.sc[1-i]+'</b>'+prog(1-i)+'</span></div><p class="jx-hint">Donneur : <b>'+(isD?"toi":esc(c.o))+'</b> (la boîte est à '+(isD?"toi":"lui/elle")+').</p>';
  // dernière manche
  let lr="";
  if(d.lr){
   lr='<details class="jx-lr"'+(c.over?" open":"")+'><summary>📋 Comptage de la manche précédente</summary><p>Carte de départ : '+cardH(d.lr.st)+'</p>'+d.lr.hands.map(x=>'<div class="jx-lrh"><b>'+(x.crib?"Boîte":"Main")+' de '+who(c,x.p)+'</b> : '+x.c.map(y=>cardH(y)).join("")+' = <b>'+x.pts+'</b> point'+(x.pts>1?"s":"")+(x.items.length?'<br><small>'+x.items.map(y=>esc(y[0])+" : "+y[1]).join(" · ")+'</small>':"")+'</div>').join("")+'</details>';
  }
  const l=d.l;let lt="";
  if(l){
   if(l.heels)lt=(l.p===i?"Tu as":esc(c.o)+" a")+" gagné <b>2 points</b> : valet retourné (« les talons »).";
   else if(l.disc)lt=(l.p===i?"Tu as":esc(c.o)+" a")+" jeté 2 cartes dans la boîte.";
   else if(l.c)lt=(l.p===i?"Tu as joué ":esc(c.o)+" a joué ")+cardH(l.c)+(l.pts?" : <b>+"+l.pts+"</b> ("+esc(l.why.join(", "))+")":"")+".";
  }
  let body="";
  if(d.ph==="d"){
   const done=me.length===4;
   body='<h4 class="jx-h4">Ta main</h4><div class="jx-hand">'+so(me).map(x=>cardB(x,(loc.cs.indexOf(x)>=0?"jx-on":"")+(c.myTurn&&!done?" jx-can":""),!c.myTurn||done,loc.cs.indexOf(x)>=0?", choisie":"")).join("")+'</div>'+
    (c.myTurn&&!done?'<p class="jx-hint">Choisis <b>2 cartes</b> à jeter dans la boîte'+(isD?" (elle est à toi : garde-lui de bonnes cartes)":" (elle est à l’autre : jette-lui des cartes sans valeur)")+' : '+loc.cs.length+'/2</p><div class="jx-row"><button type="button" class="jx-btn jx-pri" data-disc="1"'+(loc.cs.length===2?"":" disabled")+'>Jeter ces 2 cartes</button></div>':'<p class="jx-hint">'+(done?"Tu as jeté tes cartes. On attend "+esc(c.o)+".":"")+'</p>');
  }else{
   const rem=H.criRem(d,i),can=c.myTurn?H.criCan(d,i):[],foeRem=H.criRem(d,1-i).length;
   let backs="";for(let k=0;k<foeRem;k++)backs+='<span class="jx-cd jx-cb"></span>';
   body='<div class="jx-table"><div class="jx-pile">'+cardH(d.st,"jx-big")+'<small>carte de départ</small></div><div class="jx-pile"><b class="jx-tot">'+d.pt+'</b><small>total (max 31)</small></div></div>'+
    '<div class="jx-seq">'+(d.pc.length?d.pc.map(x=>cardH(x)).join(""):'<span class="jx-nz">Nouvelle séquence : le total repart à 0</span>')+'</div>'+
    '<h4 class="jx-h4">'+esc(c.o)+' <small>('+plur(foeRem,"carte")+' en main)</small></h4><div class="jx-backs">'+backs+'</div>'+
    '<h4 class="jx-h4">Tes cartes <small>('+rem.length+')</small></h4><div class="jx-hand">'+so(rem).map(x=>cardB(x,can.indexOf(x)>=0?"jx-can":"",can.indexOf(x)<0,can.indexOf(x)>=0?", jouable":"")).join("")+'</div>'+
    (c.myTurn?'<p class="jx-hint">Touche une carte pour la jouer (le total ne doit pas dépasser 31). 15 ou 31 = 2 points, paires et suites comptent aussi.</p>':"");
  }
  h.innerHTML=info(lt)+head+lr+body;
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-disc]")){if(loc.cs.length===2){const x=loc.cs.slice();loc.cs=[];c.play({a:"disc",c:x})}return}
   const b=e.target.closest("[data-c]");if(!b||b.disabled)return;
   const x=b.dataset.c;
   if(d.ph==="d"){const k=loc.cs.indexOf(x);if(k>=0)loc.cs.splice(k,1);else if(loc.cs.length<2)loc.cs.push(x);else{toast("Tu as déjà choisi 2 cartes. Touche-en une pour la retirer.");return}c.redraw()}
   else c.play({a:"play",c:x});
  };
 };

 // ---------- 19. Échecs ----------
 const PG={K:"♚",Q:"♛",R:"♜",B:"♝",N:"♞",P:"♟"},PN={K:"roi",Q:"dame",R:"tour",B:"fou",N:"cavalier",P:"pion"};
 const gl=ch=>PG[ch.toUpperCase()]+"︎";
 UI.ech=(h,c)=>{
  const d=c.d,i=c.i,loc=c.loc,B=d.b;
  const wp=d.wp!=null?d.wp:c.g.tp,myWhite=wp===i;
  const L=c.myTurn?H.chLegal(d,myWhite):[];
  const sources=new Set(L.map(m=>m.f));
  let sel=loc.sel!=null&&sources.has(loc.sel)?loc.sel:null;if(sel==null)loc.sel=null;
  const targets=new Set(sel!=null?L.filter(m=>m.f===sel).map(m=>m.t):[]);
  const last=d.l||[];
  let chkWhite=null;
  if(c.g.s==="p")chkWhite=(c.g.tp===wp);
  else if(c.over&&(c.g.w===0||c.g.w===1)&&!c.g.r)chkWhite=(c.g.w!==wp);
  const chk=chkWhite!=null&&H.chInCheck(d,chkWhite);
  const kpos=chk?B.indexOf(chkWhite?"K":"k"):-1;
  const flip=!myWhite;
  let s='<div class="jx-chb" role="group" aria-label="Échiquier">';
  for(let j=0;j<64;j++){
   const q=flip?63-j:j,r=q>>3,k=q&7,ch=B[q],dark=(r+k)%2===1;
   const name="abcdefgh"[k]+(8-r);
   const isT=targets.has(q),isS=sources.has(q);
   s+='<button type="button" class="jx-es '+(dark?"jx-dk":"jx-lt")+(sel===q?" jx-sel":"")+(isT?" jx-tg":"")+(sel==null&&isS?" jx-mv":"")+(last.indexOf(q)>=0?" jx-last":"")+(kpos===q?" jx-chk":"")+'" data-q="'+q+'"'+(c.myTurn&&(isS||isT)?"":" disabled")+' aria-label="'+name+(ch!=="."?" : "+PN[ch.toUpperCase()]+" "+((ch===ch.toUpperCase())?"blanc":"noir"):" : vide")+(isT?", destination possible":"")+'">'+(ch!=="."?'<span class="jx-pcs '+(ch===ch.toUpperCase()?"jx-wp":"jx-bp")+'">'+gl(ch)+'</span>':(isT?'<span class="jx-dot2"></span>':""))+(k===(flip?7:0)?'<small class="jx-rk">'+(8-r)+'</small>':"")+(r===(flip?0:7)?'<small class="jx-fl">'+"abcdefgh"[k]+'</small>':"")+'</button>';
  }
  s+='</div>';
  let promo="";
  if(loc.promo)promo='<p class="jx-hint">Ton pion arrive au bout ! Choisis sa nouvelle pièce :</p><div class="jx-row jx-suits">'+["Q","R","B","N"].map(x=>'<button type="button" class="jx-btn" data-pr="'+x+'" aria-label="'+PN[x]+'"><span class="jx-pcs '+(myWhite?"jx-wp":"jx-bp")+'">'+gl(x)+'</span> '+PN[x]+'</button>').join("")+'<button type="button" class="jx-btn jx-quiet" data-cancel="1">Annuler</button></div>';
  const col=myWhite?"blancs":"noirs";
  h.innerHTML=(chk&&!c.over?info("♚ <b>Échec !</b> "+(c.myTurn?"Ton roi est menacé : protège-le.":"Le roi de "+esc(c.o)+" est menacé."))+"":"")+s+promo+
   leg(c,'<span class="jx-pcs '+(myWhite?"jx-wp":"jx-bp")+'">♚︎</span> Toi : '+col,'<span class="jx-pcs '+(myWhite?"jx-bp":"jx-wp")+'">♚︎</span> '+esc(c.o)+' : '+(myWhite?"noirs":"blancs"))+
   (c.myTurn&&!loc.promo?'<p class="jx-hint">Touche une de tes pièces (elles s’éclairent), puis la case où elle va.'+(c.g.n<=2&&!d.m?" Les blancs commencent.":"")+'</p>':"");
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-cancel]")){loc.promo=null;loc.sel=null;c.redraw();return}
   const p=e.target.closest("[data-pr]");
   if(p&&loc.promo){const m=loc.promo;loc.promo=null;loc.sel=null;c.play([m.f,m.t,p.dataset.pr]);return}
   const b=e.target.closest("[data-q]");if(!b||b.disabled||loc.promo)return;
   const q=+b.dataset.q;
   if(sel!=null&&targets.has(q)){
    if(L.some(m=>m.f===sel&&m.t===q&&m.p)){loc.promo={f:sel,t:q};c.redraw();return}
    loc.sel=null;c.play([sel,q]);return;
   }
   loc.sel=(sel===q)?null:(sources.has(q)?q:null);
   c.redraw();
  };
 };

 // ---------- 20. Backgammon ----------
 const pnum=(p,x)=>x===24?"la barre":x==="off"?"la sortie":(p===0?x+1:24-x);
 UI.bac=(h,c)=>{
  const d=c.d,i=c.i,loc=c.loc;
  const L=c.myTurn&&d.ph==="m"?H.bgLegal(d,i,d.dc):[];
  const src=new Set(L.map(m=>m.f));
  let sel=loc.sel!=null&&src.has(loc.sel)?loc.sel:null;if(sel==null)loc.sel=null;
  const tg=new Map();if(sel!=null)L.filter(m=>m.f===sel).forEach(m=>{if(!tg.has(m.t)||m.d<tg.get(m.t))tg.set(m.t,m.d)});
  const bot=[],top=[];
  for(let k=0;k<12;k++){if(i===0){bot.push(11-k);top.push(12+k)}else{bot.push(12+k);top.push(11-k)}}
  const stack=(n,owner)=>{
   let o="";const show=Math.min(n,5);
   for(let k=0;k<show;k++)o+='<span class="jx-ck jx-ck'+owner+'">'+(k===show-1&&n>5?'<b>'+n+'</b>':"")+'</span>';
   return o;
  };
  const cell=(idx,isTop)=>{
   const v=d.pt[idx],owner=v>0?0:v<0?1:-1,n=Math.abs(v);
   const isSrc=src.has(idx),isT=tg.has(idx);
   const alt=(idx%2===0);
   return '<button type="button" class="jx-pt '+(isTop?"jx-up":"jx-dn")+(alt?" jx-a1":" jx-a2")+(sel===idx?" jx-sel":"")+(isT?" jx-tg":"")+(isSrc&&sel==null?" jx-mv":"")+'" data-p="'+idx+'"'+(c.myTurn&&(isSrc||isT)?"":" disabled")+' aria-label="Pointe '+pnum(i,idx)+(n?" : "+plur(n,"pion")+" "+(owner===i?"à toi":"de "+esc(c.o)):" : vide")+(isT?", destination possible":"")+'"><span class="jx-pn">'+pnum(i,idx)+'</span><span class="jx-stk">'+stack(n,owner)+'</span></button>';
  };
  const barCell=(owner)=>{const n=d.br[owner];return '<button type="button" class="jx-bar2'+(owner===i&&src.has(24)?(sel===24?" jx-sel":" jx-mv"):"")+'" data-p="24"'+(owner===i&&c.myTurn&&src.has(24)?"":" disabled")+' aria-label="Barre : '+plur(n,"pion")+' '+(owner===i?"à toi":"de "+esc(c.o))+'"><span class="jx-stk">'+stack(n,owner)+'</span></button>'};
  const half=(arr,isTop,a,b)=>arr.slice(a,b).map(x=>cell(x,isTop)).join("");
  const board='<div class="jx-bg" role="group" aria-label="Plateau de backgammon">'+
   '<div class="jx-brow">'+half(top,true,0,6)+barCell(1-i)+half(top,true,6,12)+'</div>'+
   '<div class="jx-brow">'+half(bot,false,0,6)+barCell(i)+half(bot,false,6,12)+'</div></div>';
  const offOk=sel!=null&&tg.has("off");
  let dice="";
  if(d.ph==="m"&&d.ro){
   const all=d.ro[0]===d.ro[1]?[d.ro[0],d.ro[0],d.ro[0],d.ro[0]]:d.ro.slice(),rem=d.dc.slice();
   dice='<div class="jx-dice jx-bdice">'+all.map(v=>{const x=rem.indexOf(v),free=x>=0;if(free)rem.splice(x,1);return '<span class="jx-df2'+(free?"":" jx-used")+'" aria-label="Dé '+v+(free?"":", déjà joué")+'">'+DIE[v-1]+'</span>'}).join("")+'</div>';
  }
  const l=d.l;let lt="";
  if(l){
   const w=l.p===i?"Tu as":esc(c.o)+" a";
   if(l.pass)lt=w+" lancé "+l.r.map(v=>DIE[v-1]).join(" ")+" mais "+(l.p===i?"tu ne pouvais":"ne pouvait")+" rien jouer.";
   else if(l.mv&&l.mv.length)lt=w+" lancé "+l.r.map(v=>DIE[v-1]).join(" ")+" : "+l.mv.map(m=>pnum(l.p,m.f)+" → "+pnum(l.p,m.t)+(m.h?" (pion mangé !)":"")).join(" ; ")+".";
  }
  let act="";
  if(c.myTurn){
   if(d.ph==="r")act='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-roll="1">🎲 Lancer les dés</button></div>';
   else{
    act='<p class="jx-hint">'+(sel==null?(d.br[i]>0?"Tu as un pion sur la <b>barre</b> : touche-le pour le rentrer.":"Touche un de tes pions éclairés, puis la pointe où il va."):"Touche une pointe éclairée pour y déplacer ton pion"+(offOk?", ou « Sortir » :":"."))+'</p>';
    if(offOk)act+='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-off="1">🏁 Sortir ce pion</button></div>';
   }
  }
  h.innerHTML=info(lt)+dice+board+leg(c,'<span class="jx-ck jx-ck'+i+' jx-cs"></span> Toi : '+d.of[i]+'/15 sortis',' <span class="jx-ck jx-ck'+(1-i)+' jx-cs"></span> '+esc(c.o)+' : '+d.of[1-i]+'/15')+act+
   '<p class="jx-hint jx-small">Tes pions vont vers ta maison (en bas à droite) : les numéros sont ceux de <b>ton</b> côté.</p>';
  h.onclick=e=>{
   if(!c.myTurn)return;
   if(e.target.closest("[data-roll]")){c.play({a:"roll",r:[rd(),rd()]});return}
   if(e.target.closest("[data-off]")&&offOk){const f=sel;loc.sel=null;c.play({a:"mv",f:f,t:"off",d:tg.get("off")});return}
   const b=e.target.closest("[data-p]");if(!b||b.disabled)return;
   const q=+b.dataset.p;
   if(sel!=null&&tg.has(q)){const f=sel;loc.sel=null;c.play({a:"mv",f:f,t:q,d:tg.get(q)});return}
   loc.sel=(sel===q)?null:(src.has(q)?q:null);
   c.redraw();
  };
 };
})();
;
// ===== 🎯 L’arcade : les règles seulement (aucun affichage ici, rien n’est lu dans la page) =====
// Tir à la cible : 30 secondes, des cibles apparaissent et disparaissent ; on touche les bonnes, on évite les rouges.
// Tout le déroulé d’une manche est fixé à l’avance par la « graine » : deux personnes qui jouent la même graine
// voient exactement les mêmes cibles (utile plus tard pour des défis de score à deux).
(function(root){
 "use strict";
 const W=360,H=480,DUR=30,TOUCH=8; // zone de jeu logique ; TOUCH = tolérance du doigt (en pixels logiques)
 function mkRng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 const P_BULL=10,P_MID=6,P_OUT=3,P_GOLD=25,P_BAD=10,MULT_MAX=5;
 // moment d’apparition de chaque cible : de plus en plus serré (0,82 s au début → 0,36 s à la fin)
 const ivl=t=>0.82-0.46*(t/DUR);
 const SCHED=(()=>{const a=[];let t=0.5;while(t<DUR-0.6){a.push(t);t+=ivl(t)}return a})();
 const N=SCHED.length;
 const life=t=>1.7-0.8*(t/DUR);          // durée de vie : 1,7 s → 0,9 s
 const rad=t=>36-10*(t/DUR);              // rayon : 36 → 26
 // plan complet de la manche (ne dépend que de la graine)
 function plan(seed){
  const r=mkRng(seed),pl=[];
  for(let i=0;i<N;i++){
   const t=SCHED[i];
   let k="n";
   const u=r(),v=r();
   if(t>4&&v<0.14)k="b";else if(i>=3&&u<0.09)k="g";
   const rr=rad(t)*(k==="g"?0.72:1),lf=life(t)*(k==="g"?0.78:1);
   let x=0,y=0;
   for(let a=0;a<14;a++){
    x=Math.round(rr+6+r()*(W-2*rr-12));y=Math.round(rr+6+r()*(H-2*rr-12));
    let okp=true;
    for(let j=pl.length-1;j>=0&&okp;j--){
     const o=pl[j];if(o.t+o.life<t)continue; // déjà disparue : pas de gêne
     if(Math.hypot(o.x-x,o.y-y)<o.r+rr+8)okp=false;
    }
    if(okp)break;
   }
   pl.push({t:t,x:x,y:y,r:Math.round(rr*10)/10,life:Math.round(lf*1000)/1000,k:k});
  }
  return pl;
 }
 // plafond théorique : toutes les cibles dorées touchées avec le multiplicateur maximum (sert à écarter les scores impossibles)
 const CAP=N*P_GOLD*MULT_MAX;
 const mult=c=>1+Math.min(MULT_MAX-1,Math.floor(c/4));
 const cib={
  W:W,H:H,DUR:DUR,N:N,CAP:CAP,TOUCH:TOUCH,plan:plan,mult:mult,
  init(seed){
   seed=(seed>>>0)||1;
   return{seed:seed,t:0,over:false,score:0,combo:0,maxCombo:0,hits:0,gold:0,miss:0,bad:0,exp:0,pl:plan(seed),i:0,tg:[],ev:[]};
  },
  step(s,dt){
   if(s.over||!(dt>0))return s;
   s.t=Math.min(DUR,s.t+dt);
   while(s.i<s.pl.length&&s.pl[s.i].t<=s.t){s.tg.push(Object.assign({id:s.i,dead:0},s.pl[s.i]));s.i++}
   const keep=[];
   for(const g of s.tg){
    if(g.dead)continue;
    if(s.t>=g.t+g.life){
     if(g.k!=="b"){s.exp++;if(s.combo>0)s.combo=0;s.ev.push({e:"exp",x:g.x,y:g.y})}
     continue;
    }
    keep.push(g);
   }
   s.tg=keep;
   if(s.t>=DUR-1e-9){s.t=DUR;s.over=true;s.tg=[]}
   return s;
  },
  // un tir à (x,y) ; renvoie ce qui s’est passé (ou null si la manche n’est pas en cours)
  tap(s,x,y){
   if(s.over)return null;
   let best=null,bd=1e9;
   for(const g of s.tg){
    if(g.dead||s.t<g.t||s.t>=g.t+g.life)continue;
    const d=Math.hypot(g.x-x,g.y-y);
    if(d<=g.r+TOUCH&&d/g.r<bd){bd=d/g.r;best=g}
   }
   if(!best){s.miss++;s.combo=0;const e={e:"miss",x:x,y:y,p:0};s.ev.push(e);return e}
   best.dead=1;
   let p=0,e;
   if(best.k==="b"){
    p=-P_BAD;s.bad++;s.combo=0;
    s.score=Math.max(0,s.score+p);
    e={e:"bad",x:best.x,y:best.y,p:p};
   }else{
    const m=mult(s.combo);
    const base=best.k==="g"?P_GOLD:(bd<=0.3?P_BULL:bd<=0.65?P_MID:P_OUT);
    p=base*m;s.score+=p;s.hits++;if(best.k==="g")s.gold++;
    s.combo++;if(s.combo>s.maxCombo)s.maxCombo=s.combo;
    e={e:best.k==="g"?"gold":bd<=0.3?"bull":"hit",x:best.x,y:best.y,p:p,m:m};
   }
   s.ev.push(e);
   return e;
  },
  stats(s){
   const shots=s.hits+s.miss+s.bad;
   return{score:s.score,hits:s.hits,gold:s.gold,miss:s.miss,bad:s.bad,exp:s.exp,maxCombo:s.maxCombo,acc:shots?Math.round(100*s.hits/shots):0};
  }
 };
 const R={cib:cib,mkRng:mkRng};
 root.rmArcadeCore=R;
 if(typeof module!=="undefined"&&module.exports)module.exports=R;
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🍁 Trio : aligne 3 pareils (les règles seulement, aucun affichage ici) =====
// Grille 7×7, 6 sortes de tuiles. On échange deux tuiles voisines si ça forme au moins un alignement de 3 ou plus.
// Les alignements disparaissent, le reste tombe, de nouvelles tuiles arrivent par le haut (tirées de la « graine »),
// et les réactions en chaîne rapportent de plus en plus. Même graine + mêmes échanges = exactement la même partie.
(function(root){
 "use strict";
 const R=root.rmArcadeCore||(root.rmArcadeCore={});
 const N=7,K=6,TOT=N*N,CAP=150000;
 const KINDS=["🍁","🍩","🧀","🏒","❄️","🌲"];
 const NAMES=["érable","beigne","fromage","hockey","neige","sapin"];
 // petit générateur dont l’état tient dans un nombre (la partie reste facile à copier / comparer)
 function nxt(s){s.rs=(s.rs+0x6D2B79F5)>>>0;let t=s.rs;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 const pick=s=>Math.floor(nxt(s)*K);
 // alignements : renvoie les cases à retirer et les longueurs des lignes trouvées
 function find(b){
  const out=new Set(),runs=[];
  for(let r=0;r<N;r++){
   let c=0;
   while(c<N){
    let e=c+1;const k=b[r*N+c]&&b[r*N+c].k;
    while(k!=null&&e<N&&b[r*N+e]&&b[r*N+e].k===k)e++;
    if(k!=null&&e-c>=3){runs.push(e-c);for(let x=c;x<e;x++)out.add(r*N+x)}
    c=e;
   }
  }
  for(let c=0;c<N;c++){
   let r=0;
   while(r<N){
    let e=r+1;const k=b[r*N+c]&&b[r*N+c].k;
    while(k!=null&&e<N&&b[e*N+c]&&b[e*N+c].k===k)e++;
    if(k!=null&&e-r>=3){runs.push(e-r);for(let y=r;y<e;y++)out.add(y*N+c)}
    r=e;
   }
  }
  return{cells:out,runs:runs};
 }
 const adj=(i,j)=>{const a=Math.abs(i-j);return(a===N)||(a===1&&Math.floor(i/N)===Math.floor(j/N))};
 function trySwap(b,i,j){
  const t=b[i];b[i]=b[j];b[j]=t;
  const f=find(b).cells.size>0;
  const u=b[i];b[i]=b[j];b[j]=u;
  return f;
 }
 function moves(b){
  const m=[];
  for(let i=0;i<TOT;i++){
   const c=i%N;
   if(c<N-1&&trySwap(b,i,i+1))m.push([i,i+1]);
   if(i+N<TOT&&trySwap(b,i,i+N))m.push([i,i+N]);
  }
  return m;
 }
 function fill(s){
  const b=new Array(TOT);
  for(let i=0;i<TOT;i++){
   const r=Math.floor(i/N),c=i%N;
   let k=pick(s),guard=0;
   while(guard++<20&&((c>=2&&b[i-1].k===k&&b[i-2].k===k)||(r>=2&&b[i-N].k===k&&b[i-2*N].k===k)))k=pick(s);
   if(guard>=20){for(k=0;k<K;k++)if(!((c>=2&&b[i-1].k===k&&b[i-2].k===k)||(r>=2&&b[i-N].k===k&&b[i-2*N].k===k)))break}
   b[i]={k:k,id:s.nid++};
  }
  return b;
 }
 const tri={
  N:N,K:K,CAP:CAP,KINDS:KINDS,NAMES:NAMES,find:find,moves:moves,
  init(seed){
   const s={seed:(seed>>>0)||1,rs:(seed>>>0)||1,nid:1,score:0,nm:0,best:0,b:null};
   let b=fill(s),g=0;
   while(moves(b).length===0&&g++<50)b=fill(s);
   s.b=b;
   return s;
  },
  // échange les cases i et j ; ok=false si ça ne forme rien (rien ne change) ; sinon la liste des étapes à animer
  swap(s,i,j){
   if(!(i>=0&&j>=0&&i<TOT&&j<TOT)||!adj(i,j))return{ok:false,why:"loin"};
   const b=s.b;
   if(!trySwap(b,i,j))return{ok:false,why:"rien"};
   const t=b[i];b[i]=b[j];b[j]=t;
   const steps=[];let total=0,chain=0;
   for(;;){
    const F=find(b);
    if(!F.cells.size)break;
    chain++;
    let pts=F.cells.size*10*chain;
    F.runs.forEach(L=>{if(L===4)pts+=30;else if(L>=5)pts+=80});
    total+=pts;
    const clear=[];F.cells.forEach(ix=>{clear.push(b[ix].id);b[ix]=null});
    const fall=[],spawn=[];
    for(let c=0;c<N;c++){
     let w=N-1;
     for(let r=N-1;r>=0;r--){
      const cell=b[r*N+c];
      if(cell){if(w!==r){b[w*N+c]=cell;b[r*N+c]=null;fall.push({id:cell.id,to:w*N+c})}w--}
     }
     const n=w+1;
     for(let r=0;r<n;r++){const k=pick(s);const cell={k:k,id:s.nid++};b[r*N+c]=cell;spawn.push({id:cell.id,k:k,to:r*N+c,from:r-n})}
    }
    steps.push({chain:chain,clear:clear,pts:pts,fall:fall,spawn:spawn});
   }
   s.score+=total;s.nm++;if(chain>s.best)s.best=chain;
   // plus aucun coup possible : on remélange les tuiles (même graine = même mélange)
   if(moves(b).length===0){
    let g=0,ok=false;
    while(!ok&&g++<200){
     const ids=b.slice();
     for(let x=TOT-1;x>0;x--){const y=Math.floor(nxt(s)*(x+1));const t2=ids[x];ids[x]=ids[y];ids[y]=t2}
     if(find(ids).cells.size===0&&moves(ids).length>0){for(let x=0;x<TOT;x++)b[x]=ids[x];ok=true}
    }
    if(!ok){const nb=fill(s);for(let x=0;x<TOT;x++)b[x]=nb[x]}
    steps.push({shuffle:b.map((c,x)=>({id:c.id,k:c.k,to:x}))});
   }
   return{ok:true,steps:steps,pts:total,chain:chain};
  },
  hint(s){const m=moves(s.b);return m.length?m[0]:null},
  stats(s){return{score:s.score,moves:s.nm,chain:s.best}}
 };
 R.tri=tri;
 if(typeof module!=="undefined"&&module.exports){module.exports=R}
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🦝 Défense des bacs : les règles seulement (aucun affichage ici) =====
// Des ratons laveurs, des mouffettes et un ours veulent fouiller les bacs de la rue. On place des défenses le long du chemin.
// Aucun hasard : mêmes gestes = même partie. Le temps avance par petits pas fixes de 0,05 s,
// donc la partie est identique quelle que soit la vitesse de l’appareil (et le ×2 ne change rien aux règles).
(function(root){
 "use strict";
 const R=root.rmArcadeCore||(root.rmArcadeCore={});
 const CS=40,COLS=9,ROWS=12,W=COLS*CS,H=ROWS*CS,DT=0.05,WAVES_N=12,LIVES0=10,MONEY0=120,WAVE_BONUS=20;
 // chemin (en cases) : entre par la gauche, ressort par le bas (là où sont les bacs)
 const WP=[[-1,1],[7,1],[7,4],[1,4],[1,7],[7,7],[7,10],[2,10],[2,12]];
 const PT=WP.map(p=>({x:p[0]*CS+CS/2,y:p[1]*CS+CS/2}));
 const SEG=[];let PLEN=0;
 for(let i=0;i<PT.length-1;i++){const a=PT[i],b=PT[i+1],l=Math.abs(b.x-a.x)+Math.abs(b.y-a.y);SEG.push({a:a,b:b,l:l,s:PLEN});PLEN+=l}
 const pathCells=new Set();
 for(let i=0;i<WP.length-1;i++){
  const a=WP[i],b=WP[i+1],dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);
  let c=a[0],r=a[1];
  for(;;){pathCells.add(c+","+r);if(c===b[0]&&r===b[1])break;c+=dx;r+=dy}
 }
 const onPath=(c,r)=>pathCells.has(c+","+r);
 const inGrid=(c,r)=>Number.isInteger(c)&&Number.isInteger(r)&&c>=0&&r>=0&&c<COLS&&r<ROWS;
 function pos(d){
  if(d<=0)return{x:PT[0].x,y:PT[0].y};
  if(d>=PLEN){const p=PT[PT.length-1];return{x:p.x,y:p.y}}
  let i=0;while(i<SEG.length-1&&d>SEG[i].s+SEG[i].l)i++;
  const g=SEG[i],f=(d-g.s)/g.l;
  return{x:g.a.x+(g.b.x-g.a.x)*f,y:g.a.y+(g.b.y-g.a.y)*f};
 }
 // ----- les envahisseurs -----
 //   hp de base, vitesse (px/s), sous gagnés, points, vies perdues en arrivant, résiste au ralentissement ?
 const EN={
  r:{n:"Raton",e:"🦝",hp:12,sp:40,m:3,p:10,l:1,sz:13},
  v:{n:"Jeune raton",e:"🦝",hp:8,sp:72,m:2,p:12,l:1,sz:10},
  g:{n:"Gros raton",e:"🦝",hp:46,sp:30,m:6,p:25,l:1,sz:17},
  m:{n:"Mouffette",e:"🦨",hp:26,sp:44,m:4,p:20,l:1,sz:13,ns:true},
  o:{n:"Ours",e:"🐻",hp:230,sp:26,m:33,p:150,l:3,sz:21,boss:true}
 };
 // chaque groupe : [sorte, nombre, écart (s), délai de départ (s)]
 const WV=[
  [["r",6,1.4,0]],
  [["r",9,1.2,0]],
  [["r",6,1.2,0],["v",6,0.8,8]],
  [["r",10,1.0,0],["g",2,3.0,6]],
  [["o",1,1,0],["r",8,1.2,3]],
  [["v",16,0.6,0],["r",6,1.0,10]],
  [["g",6,2.2,0],["m",6,1.4,5]],
  [["m",10,1.1,0],["v",12,0.6,6]],
  [["g",10,1.5,0],["r",14,0.9,5]],
  [["o",2,12,0],["g",6,2,4],["m",8,1.0,10]],
  [["m",14,0.9,0],["g",10,1.4,6],["v",16,0.5,14]],
  [["o",1,1,0],["g",10,1.3,3],["m",12,0.8,8],["o",2,14,20]]
 ];
 const TUNE={hg:0.26};
 const hpMul=w=>1+TUNE.hg*(w-1);          // les envahisseurs sont plus costauds à chaque vague
 // ----- les défenses -----
 const TW={
  l:{n:"Lampe",e:"🔦",c:40,rg:75,dm:4,cd:0.5,t:"Éclaire et fait fuir les petits. Pas chère, tire vite."},
  a:{n:"Arroseur",e:"💦",c:60,rg:62,dm:1,cd:0.2,sl:true,t:"Ralentit tout le monde qu’il arrose (sauf les mouffettes)."},
  b:{n:"Lance-balles",e:"🎾",c:100,rg:120,dm:16,cd:1.3,t:"Très loin, très fort, mais lent. Bon contre les gros."}
 };
 const LVM={dm:[1,1.7,2.6],rg:[1,1.1,1.2],cd:[1,0.9,0.8]};
 const upCost=(k,lv)=>Math.round(TW[k].c*(lv===1?0.9:1.4)); // prix pour passer du niveau lv au suivant (lv = niveau actuel : 1 ou 2)
 const tdm=t=>TW[t.k].dm*LVM.dm[t.lv-1],trg=t=>TW[t.k].rg*LVM.rg[t.lv-1],tcd=t=>TW[t.k].cd*LVM.cd[t.lv-1];
 const sellVal=t=>Math.floor(t.inv*0.6);
 // plafond : on ne peut jamais dépasser tout ce que la partie peut rapporter
 let CAP=0;
 WV.forEach(w=>w.forEach(g=>{CAP+=g[1]*EN[g[0]].p}));
 CAP+=40*WAVES_N+300+LIVES0*30;

 function init(){
  return{w:0,money:MONEY0,lives:LIVES0,t:0,acc:0,nid:1,en:[],tw:[],sp:[],left:{},score:0,kills:0,leaks:0,shots:0,spent:0,over:false,win:false,ev:[],ws:[]};
 }
 const tAt=(s,c,r)=>s.tw.find(t=>t.c===c&&t.r===r);
 function place(s,k,c,r){
  if(s.over)return{ok:false,why:"over"};
  if(!TW[k])return{ok:false,why:"type"};
  if(!inGrid(c,r))return{ok:false,why:"hors"};
  if(onPath(c,r))return{ok:false,why:"chemin"};
  if(tAt(s,c,r))return{ok:false,why:"occupe"};
  if(s.money<TW[k].c)return{ok:false,why:"sous"};
  s.money-=TW[k].c;s.spent+=TW[k].c;
  const t={id:s.nid++,k:k,c:c,r:r,lv:1,cd:0,inv:TW[k].c};
  s.tw.push(t);
  return{ok:true,t:t};
 }
 function upgrade(s,id){
  const t=s.tw.find(x=>x.id===id);
  if(!t||s.over)return{ok:false,why:"aucune"};
  if(t.lv>=3)return{ok:false,why:"max"};
  const c=upCost(t.k,t.lv);
  if(s.money<c)return{ok:false,why:"sous",c:c};
  s.money-=c;s.spent+=c;t.inv+=c;t.lv++;
  return{ok:true,c:c};
 }
 function sell(s,id){
  const i=s.tw.findIndex(x=>x.id===id);
  if(i<0||s.over)return{ok:false,why:"aucune"};
  const v=sellVal(s.tw[i]);s.money+=v;s.tw.splice(i,1);
  return{ok:true,v:v};
 }
 function startWave(s){
  if(s.over||s.w>=WAVES_N)return{ok:false};
  const w=s.w+1,hm=hpMul(w);
  s.w=w;s.money+=WAVE_BONUS;
  let n=0;
  WV[w-1].forEach(g=>{s.sp.push({wv:w,k:g[0],left:g[1],gap:g[2],t:g[3],hm:hm});n+=g[1]});
  s.left[w]=n;
  s.ev.push({e:"wave",n:w});
  return{ok:true,w:w};
 }
 function resolved(s,wv){
  // un envahisseur de la vague wv vient de disparaître (tué ou arrivé aux bacs)
  s.left[wv]--;
  if(s.left[wv]===0&&!s.over){s.score+=40;s.ev.push({e:"waveok",n:wv,p:40})}
 }
 function finish(s,win){
  if(s.over)return;
  s.over=true;s.win=!!win;
  if(win){const b=300+s.lives*30;s.score+=b;s.ev.push({e:"win",p:b})}else s.ev.push({e:"lose"});
 }
 function tick(s){
  s.t+=DT;
  // arrivées
  s.sp.forEach(g=>{
   g.t-=DT;
   while(g.t<=1e-9&&g.left>0){
    const b=EN[g.k],hp=Math.round(b.hp*g.hm);
    s.en.push({id:s.nid++,k:g.k,hp:hp,mh:hp,d:0,sl:0,wv:g.wv});
    g.left--;g.t+=g.gap;
   }
  });
  s.sp=s.sp.filter(g=>g.left>0);
  // déplacement
  for(let i=0;i<s.en.length;i++){
   const e=s.en[i],b=EN[e.k];
   if(e.sl>0)e.sl-=DT;
   e.d+=b.sp*((e.sl>0&&!b.ns)?0.6:1)*DT;
  }
  // arrivée aux bacs
  const keep=[];
  s.en.forEach(e=>{
   if(e.d>=PLEN){
    const b=EN[e.k];s.lives=Math.max(0,s.lives-b.l);s.leaks++;
    s.ev.push({e:"leak",n:b.l,k:e.k});
    resolved(s,e.wv);
   }else keep.push(e);
  });
  s.en=keep;
  if(s.lives<=0){finish(s,false);return}
  // tirs
  s.tw.forEach(t=>{
   t.cd-=DT;
   if(t.cd>0)return;
   const tx=t.c*CS+CS/2,ty=t.r*CS+CS/2,rg=trg(t);
   let best=null,bp=null;
   for(let i=0;i<s.en.length;i++){
    const e=s.en[i];if(e.hp<=0)continue;
    const p=pos(e.d),dx=p.x-tx,dy=p.y-ty;
    if(dx*dx+dy*dy<=rg*rg&&(!best||e.d>best.d)){best=e;bp=p}
   }
   if(!best){t.cd=0;return}
   t.cd+=tcd(t);s.shots++;
   best.hp-=tdm(t);
   if(TW[t.k].sl&&!EN[best.k].ns)best.sl=1.5;
   s.ev.push({e:"shot",x1:tx,y1:ty,x2:bp.x,y2:bp.y,k:t.k});
   if(best.hp<=0){
    const b=EN[best.k];
    s.score+=b.p;s.money+=b.m;s.kills++;
    s.ev.push({e:"kill",x:bp.x,y:bp.y,p:b.p,m:b.m,k:best.k});
    resolved(s,best.wv);
   }
  });
  s.en=s.en.filter(e=>e.hp>0);
  if(s.w>=WAVES_N&&!s.sp.length&&!s.en.length&&!s.over)finish(s,true);
 }
 // fait avancer le temps de dt secondes (par pas fixes)
 function step(s,dt){
  if(s.over)return;
  s.acc+=Math.max(0,Math.min(dt,0.5));
  let n=0;
  while(s.acc>=DT-1e-9&&!s.over&&n<40){s.acc-=DT;tick(s);n++}
  if(s.acc<0)s.acc=0;
 }
 function stats(s){return{w:s.w,kills:s.kills,leaks:s.leaks,lives:s.lives,towers:s.tw.length,win:s.win}}
 // contrôle d’une sauvegarde lue dans le téléphone : forme correcte, sinon on repart à zéro
 function sane(s){
  try{
   if(!s||typeof s!=="object"||s.over)return false;
   if(!Array.isArray(s.en)||!Array.isArray(s.tw)||!Array.isArray(s.sp))return false;
   if(!(s.w>=0&&s.w<=WAVES_N)||!(s.lives>0&&s.lives<=LIVES0)||!(s.money>=0&&s.money<1e6)||!(s.score>=0&&s.score<=CAP))return false;
   if(s.en.length>400||s.tw.length>COLS*ROWS||s.sp.length>40)return false;
   if(!s.en.every(e=>EN[e.k]&&e.hp>0&&e.d>=0&&e.d<PLEN))return false;
   const seen={};
   if(!s.tw.every(t=>{const q=t.c+","+t.r;if(seen[q]||!TW[t.k]||!inGrid(t.c,t.r)||onPath(t.c,t.r)||!(t.lv>=1&&t.lv<=3))return false;seen[q]=1;return true}))return false;
   if(!s.sp.every(g=>EN[g.k]&&g.left>0&&g.left<=60&&isFinite(g.t)&&isFinite(g.gap)&&g.hm>0&&g.hm<10))return false;
   if(typeof s.left!=="object"||!s.left)return false;
   s.ev=[];s.acc=0;
   return true;
  }catch(e){return false}
 }
 R.def={CS:CS,COLS:COLS,ROWS:ROWS,W:W,H:H,DT:DT,WAVES:WAVES_N,LIVES:LIVES0,PLEN:PLEN,PT:PT,EN:EN,TW:TW,WV:WV,CAP:CAP,
  hpMul:hpMul,TUNE:TUNE,pos:pos,onPath:onPath,inGrid:inGrid,tAt:tAt,upCost:upCost,sellVal:sellVal,tdm:tdm,trg:trg,tcd:tcd,
  init:init,place:place,upgrade:upgrade,sell:sell,startWave:startWave,step:step,stats:stats,sane:sane};
 if(typeof module!=="undefined"&&module.exports)module.exports=R;
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 📅 Mot du jour : les règles seulement (aucun affichage ici) =====
// Un mot de 5 lettres par jour, le même pour tout le monde (selon la date locale). 6 essais.
// La liste ci-dessous NE DOIT JAMAIS CHANGER après la sortie (sinon le mot de chaque jour changerait pour tout le monde).
// Elle est simplement décalée d’une lettre pour qu’on ne lise pas les réponses en ouvrant le code. Ce n’est pas de la sécurité.
(function(root){
 "use strict";
 const R=root.rmArcadeCore||(root.rmArcadeCore={});
 const ENC="hêbou!qbmnf!tjhof!gbjsf!spvhf!wjmmf!êqjdf!pckfu!cbttf!wpjmf!sbzpo!ofwfv!wbdif!nvtêf!qmpnc!ovbhf!hbmpq!gjdif!ujusf!dibjs!ifscf!djwjm!esõmf!sboep!kpvfu!mbqjo!nbsej!qfsmf!êubhf!êdmbu!qëdif!qmbhf!dpsef!nfmpo!ejoef!dpmjt!iêspt!cmfvf!néusf!dmbjs!kbncf!ujhsf!nfsdj!cpjsf!qsjnf!gmput!btusf!qfsev!sjdif!qbujo!gmbjs!tbmvu!hvjef!obhfs!wbhvf!dpvef!csvju!dzhof!gsbod!psrvf!dsjtf!dpsqt!sbnqf!mjmbt!mphfs!eêmbj!ufojs!dbefu!eêhfm!upubm!npjot!cbhfm!cbhvf!cvujo!ibmmf!usõof!qpénf!kbvof!tpoef!tfnfs!bwbsf!tbmmf!qpvdf!lpbmb!hb{po!qmbje!nbmjo!efotf!diëof!hvëqf!ufssf!bdjfs!dbsuf!qpsuf!npoef!wbtuf!gmpsf!qbsuj!dsfvy!wbmfu!ofjhf!gpsdf!csbwp!ubqjt!dbsqf!mbnqf!gsfjo!dpouf!jnbhf!gpjsf!wjhof!fodsf!qpdif!bjhmf!psbhf!ufovf!gfouf!csvnf!êqjof!uvzbv!bqsét!ejhvf!êdifd!qjtuf!npstf!mvuuf!dbopu!nbjsf!bnpvs!dsbcf!hjwsf!tdpvu!wpmfu!ubouf!qj{{b!ujttv!kvtuf!cpïuf!bohmf!hmpcf!qboeb!espju!mpvse!gspje!dbcbt!dibnq!qmvjf!nvmfu!svdif!eêdps!bwbou!êqpvy!pdêbo!nfvmf!qibsf!qfmmf!gpmjf!êdpmf!gbvof!dijfo!tuzmp!dpmmf!dpupo!ojdif!gjobm!gsvju!êdbsu!sjwbm!qbzfs!cbscf!dsëqf!dbmnf!ipnnf!têsjf!hsbjo!eïofs!kfvof!wfssf!qptuf!tvdsf!epv{f!qpëmf!séhmf!tjohf!tdéof!dãmjo!csbwf!wjusf!cãupo!bhfou!opzbv!ubttf!cbjft!tuzmf!dpcsb!pohmf!qpjsf!ibdif!tjéhf!npzfo!esbnf!mbsnf!mvfvs!gfnnf!pshvf!wpusf!mpdbm!qbuuf!dvjsf!bjnfs!bqqfm!gbvuf!sbejp!wfojs!podmf!evoft!iõufm!bmpst!ebotf!nbujo!wjtpo!gsbjt!qjéhf!tbmpo!qsjtf!dsjfs!nbsjo!bupnf!pvstf!qpnnf!rvfvf!tvkfu!ijwfs!dprvf!ifvsf!qbttf!tpvqf!nfsmf!qvsêf!qpjet!tufbl!rvëuf!tbmjs!opcmf!dbobm!qptfs!qpvmf!booêf!mbtfs!opjsf!qpvmt!tpohf!usbjo!cbmbj!qipup!ivbse!nbvwf!êdsju!mvujo!svhcz!qvjut!gvtêf!tvjuf!cmbod!gsjuf!dfsof!upbtu!bvusf!dsvfm!sivnf!tbqjo!mvoej!mjttf!qjouf!ufnqt!tfvjm!btjmf!tfmmf!sbejt!cmpoe!qibtf!pqêsb!vujmf!{écsf!pefvs!eêtjs!cjdif!xbhpo!mjusf!mjhof!qjbop!bjefs!hfopv!nédif!tqpsu!tljfs!npufm!foovj!wpmfs!ufyuf!dbesf!dpnnf!dpvsu!qfouf!sfoof!qfjof!hbsfs!gpsëu!usbdf!qãuft!bejfv!vtjof!qmbdf!êdsbo!ujsfs!upoof!tfssf!gsésf!dzdmf!ijcpv!tubef!qpofz!upsev!dibve!obwfu!ojédf!mjcsf!gvjuf!qfuju!tbouê!zbdiu!kpvfs!qjrvf!bssëu!tbvmf!gpsnf!wfouf!usbju!ubmpo!cjohp!sêdju!bodsf!ujfst!tupsf!sfqbt!diptf!sbupo!wjfvy!gvnêf!dpohê!tjspq!nbnbo!dsénf!hmbdf!dpqjf!mbjof!qspvf!uiénf!fowjf!uvrvf!gspou!upjmf!jhmpp!mêhfs!dpvst!cfjhf!cbdpo!lbzbl!bmmfs!qsvof!qpjou!gmfvs!hsbwf!ubvqf!cüdif!nbsêf!êuboh!tpmef!wftuf!evsêf!qjujê!spvuf!nbudi!bsõnf!bwsjm!spdif!cbmmf!efuuf!gbcmf!npuuf!déesf!qbjsf!ebuuf!cêupo!ibsqf!bdujg!njodf!gbsdf!qmfjo!bscsf!tubhf!mjohf!epjhu!cbssf!fousf!bnqmf!dspjy!mfèpo!pmjwf!djcmf!gjhvf!sfjof!ujéef!gvsfu!dibou!gjmmf!vtbhf!mjwsf!mjbof!ufouf!gpvmf!wjeêp!qmjfs!gsjsf!nbhjf!bwjpo!kvhfs!qjédf!qbvtf!tbcmf!hbout!qftfs!pbtjt!bjotj!ufsnf!pncsf!sëwfs!cjtpv!svcbo!ubcmf!gpzfs!dmpxo!tipsu!dbssê!dpvqf!mbwfs!dijpu!eêcvu!ibcju!njfvy!npjof!nêusp!dbvtf!cpvsh!cjtpo!rvbsu!spcpu!êqbjt!sfqpt!ivjmf!kfvej!uspod!qmvnf!gmüuf!wjwsf!gfsnf!cpvmf!jeêbm!tpsuf!sbebs!fttbj!mbshf!bhjmf!mzdêf!uvjmf!cvmmf!nbttf!wfjof!fggfu!êméwf!hpnnf!qpéuf!êdvnf!cpuuf!ipvmf!gjmfu!hftuf!mpvwf!psesf!hsboe!êwjfs!hsëmf!tbvdf!tbcpu!qboof!ubsuf!pvujm!cjkpv!cfshf!dãcmf!spodf!wbmtf!qjodf!tbwpo";
 const LIST=ENC.split("").map(c=>String.fromCharCode(c.charCodeAt(0)-1)).join("").split(" ");
 const N=LIST.length,K=169,C=7,BASE=Date.UTC(2026,11,1),MAXD=420;
 const strip=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
 // numéro du jour (0 = 1er décembre 2026), d’après la date locale de l’appareil
 function dayIdx(t){const d=new Date(t==null?Date.now():t);return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-BASE)/864e5)}
 const dow=t=>(new Date(t==null?Date.now():t).getDay()+6)%7; // lundi = 0
 function wordAt(idx){const i=(((idx*K+C)%N)+N)%N,d=LIST[i];return{n:strip(d),d:d}}
 // « v » = bien placée, « j » = dans le mot mais ailleurs, « x » = absente (les lettres doubles sont comptées comme au Wordle)
 function grade(g,a){
  const out=["x","x","x","x","x"],left={};
  for(let i=0;i<5;i++){if(g[i]===a[i])out[i]="v";else left[a[i]]=(left[a[i]]||0)+1}
  for(let i=0;i<5;i++){if(out[i]==="v")continue;if(left[g[i]]>0){out[i]="j";left[g[i]]--}}
  return out;
 }
 const pts=t=>(t>=1&&t<=6)?70-10*t:0;
 // l’historique d’un voisin : une chaîne, un caractère par jour depuis le jour 0 : 0 = pas joué, 1 à 6 = trouvé en tant d’essais, 7 = raté
 function clean(m,z){
  m=typeof m==="string"?m:"";
  let o="";
  for(let i=0;i<Math.min(m.length,MAXD);i++){const c=m[i];o+=(i>=z&&c>="0"&&c<="7")?c:"0"}
  return o.replace(/0+$/,"");
 }
 function norm(e){
  if(!e||typeof e!=="object"||Array.isArray(e))return null;
  let z=Math.round(+e.z);if(!isFinite(z)||z<0)z=0;if(z>MAXD+400)z=MAXD+400;
  return{m:clean(e.m,z),z:z};
 }
 function merge(a,b){
  if(!a)return b;if(!b)return a;
  const z=Math.max(a.z,b.z),L=Math.max(a.m.length,b.m.length);let m="";
  for(let i=0;i<L;i++){
   if(i<z){m+="0";continue}
   const x=a.m[i]||"0",y=b.m[i]||"0";
   // deux appareils pour le même jour : on garde le moins bon (rejouer ailleurs n’améliore pas le résultat)
   m+=(x==="0")?y:(y==="0")?x:(x>y?x:y);
  }
  return{m:clean(m,z),z:z};
 }
 const dig=(e,i)=>{const c=e&&e.m&&e.m[i];return c&&c>="0"&&c<="7"?+c:0};
 function setDay(e,i,d){
  e=norm(e)||{m:"",z:0};
  if(!(i>=0&&i<MAXD)||i<e.z||!(d>=1&&d<=7))return e;
  let m=e.m;while(m.length<=i)m+="0";
  m=m.slice(0,i)+d+m.slice(i+1);
  return{m:clean(m,e.z),z:e.z};
 }
 // série en cours : jours de suite gagnés, jusqu’à aujourd’hui (ou hier si aujourd’hui n’est pas encore joué)
 function streak(e,today){
  let i=today;const d=dig(e,i);
  if(d===0)i--;else if(d===7)return 0;
  let n=0;
  while(i>=0&&dig(e,i)>=1&&dig(e,i)<=6){n++;i--}
  return n;
 }
 function week(e,today,wd){
  let p=0;const s=today-wd;
  for(let i=s;i<=today;i++){const d=dig(e,i);if(d>=1&&d<=6)p+=pts(d)}
  return p;
 }
 function stats(e,today){
  let played=0,wins=0,sum=0;
  for(let i=0;i<=Math.min(today+1,MAXD-1);i++){const d=dig(e,i);if(d){played++;if(d<=6){wins++;sum+=d}}}
  return{played:played,wins:wins,avg:wins?Math.round(sum/wins*10)/10:0};
 }
 function dead(e,today){return!/[1-7]/.test(e.m)&&(e.z===0||today-e.z>120)}
 R.mot={N:N,LIST:LIST,dayIdx:dayIdx,dow:dow,wordAt:wordAt,grade:grade,pts:pts,norm:norm,merge:merge,setDay:setDay,dig:dig,streak:streak,week:week,stats:stats,dead:dead,strip:strip,MAXD:MAXD,BASE:BASE};
 if(typeof module!=="undefined"&&module.exports)module.exports=R;
})(typeof window!=="undefined"?window:globalThis);
;
// ===== 🎯 L’arcade : jeux en solo + classement des voisins (dans « La salle des jeux ») =====
// Les scores vivent dans state.sc = { jeu: { idVoisin: {b,t,wb,wt,w,n,z} } } et suivent la synchro habituelle.
//   b/t = meilleur score de tous les temps et son moment ; wb/wt/w = meilleur de la semaine (w = numéro de semaine) ;
//   n = nombre de parties ; z = « remise à zéro » par l’administrateur (tout score plus vieux que z ne compte plus).
// Fusion entre appareils : le meilleur score gagne, personne n’écrase le score de l’autre. Les scores sont sur l’honneur
// (le site ne peut pas les vérifier) : on écarte seulement les scores impossibles, et l’administrateur peut en retirer.
(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 const toast=t=>{try{showToast(t)}catch(e){}};
 const esc=s=>{try{return escapeHTML(String(s==null?"":s))}catch(e){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};
 const save=()=>{try{saveState()}catch(e){}};
 const J=()=>window.rmJeux||{};
 const player=()=>{try{return J().player?J().player():null}catch(e){return null}};
 const why=()=>{try{return J().why?J().why():""}catch(e){return ""}};
 const isF=u=>window.rmIsFriend?window.rmIsFriend(u):(!!u&&u.realm==="amis");
 const uname=id=>{const u=(state.users||[]).find(x=>x&&x.id===id);return u&&u.name?u.name:"un voisin"};
 const isObj=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
 const BADK=k=>k==="__proto__"||!/^[A-Za-z0-9_.-]{1,80}$/.test(k);
 const GAMES={},ORD=[];
 let inst=null; // la partie en cours à l’écran

 // ---------- semaine (du lundi au dimanche, heure locale) ----------
 function weekId(t){const d=new Date(t||Date.now());const dow=(d.getDay()+6)%7;return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()-dow)/864e5)}

 // ---------- données ----------
 const scAll=()=>{if(!isObj(state.sc))state.sc={};return state.sc};
 const num=(v,max)=>{v=Math.round(+v);return isFinite(v)&&v>0?(max?Math.min(v,max):v):0};
 function normEnt(e,cap){
  if(!isObj(e))return null;
  const o={b:num(e.b),t:num(e.t),wb:num(e.wb),wt:num(e.wt),w:num(e.w),n:num(e.n),z:num(e.z)};
  if(o.b>cap){o.b=0;o.t=0}
  if(o.wb>cap){o.wb=0;o.wt=0}
  return o;
 }
 function mergeEnt(a,b,cap){
  if(!a)return b;if(!b)return a;
  const z=Math.max(a.z,b.z),o={z:z,n:Math.max(a.n,b.n),b:0,t:0,wb:0,wt:0,w:Math.max(a.w,b.w)};
  const ca=[a,b].filter(e=>e.b>0&&e.b<=cap&&e.t>z).sort((x,y)=>y.b-x.b||y.t-x.t)[0];
  if(ca){o.b=ca.b;o.t=ca.t}
  const cw=[a,b].filter(e=>e.wb>0&&e.wb<=cap&&e.wt>z).sort((x,y)=>y.w-x.w||y.wb-x.wb||y.wt-x.wt)[0];
  if(cw){o.w=cw.w;o.wb=cw.wb;o.wt=cw.wt}
  return o;
 }
 function mergeAll(r,l,live){
  const out={};
  [r,l].forEach(src=>{
   if(!isObj(src))return;
   Object.keys(src).forEach(k=>{
    if(BADK(k)||!isObj(src[k]))return;
    const cap=GAMES[k]?GAMES[k].cap:1e12,hk=GAMES[k]&&GAMES[k].hooks,dst=out[k]||(out[k]={}),gs=src[k];
    Object.keys(gs).forEach(uid=>{
     if(BADK(uid))return;
     const e=hk?hk.norm(gs[uid]):normEnt(gs[uid],cap);if(!e)return;
     const had=Object.prototype.hasOwnProperty.call(dst,uid);
     dst[uid]=hk?(had?hk.merge(dst[uid],e):e):mergeEnt(had?dst[uid]:null,e,cap);
    });
   });
  });
  const now=Date.now();
  Object.keys(out).forEach(k=>{
   Object.keys(out[k]).forEach(uid=>{
    const e=out[k][uid];
    if(live&&!live.has(uid)){delete out[k][uid];return}
    const hk=GAMES[k]&&GAMES[k].hooks;
    if(hk?hk.dead(e,now):(!e.b&&!e.wb&&(!e.z||now-e.z>120*864e5)))delete out[k][uid];
   });
   if(!Object.keys(out[k]).length)delete out[k];
  });
  return out;
 }
 const am=window.rmAfterMerge;
 window.rmAfterMerge=function(m){
  m=am?am(m):m;
  try{
   const live=new Set((m.users||[]).filter(u=>u&&u.status!=="banned"&&u.status!=="left").map(u=>u.id));
   const out=mergeAll(m.sc,state.sc,live);
   if(Object.keys(out).length||m.sc)m.sc=out;
  }catch(e){console.warn("Arcade:",e)}
  return m;
 };
 const liveSet=()=>new Set((state.users||[]).filter(u=>u&&u.status==="approved"&&!isF(u)).map(u=>u.id));
 // lignes du classement : which = "w" (cette semaine) ou "a" (tous les temps)
 function rows(k,which){
  const G=GAMES[k],cap=G?G.cap:1e12,wk=weekId(),gs=isObj(scAll()[k])?scAll()[k]:{},live=liveSet();
  return Object.keys(gs).map(id=>{
   const e=gs[id]||{},z=+e.z||0;let v=0,t=0;
   if(which==="a"){if(+e.t>z){v=+e.b||0;t=+e.t}}
   else if(+e.w===wk&&+e.wt>z){v=+e.wb||0;t=+e.wt}
   return{id:id,v:v,t:t};
  }).filter(r=>r.v>0&&r.v<=cap&&live.has(r.id)).sort((a,b)=>b.v-a.v||a.t-b.t);
 }
 const mine=(k,id,which)=>{const r=rows(k,which).find(x=>x.id===id);return r?r.v:0};
 const ord=n=>n===1?"1<sup>er</sup>":n+"<sup>e</sup>";
 function boardHTML(k,m){
  if(GAMES[k]&&GAMES[k].boardHTML)return GAMES[k].boardHTML(m);
  const col=(title,which)=>{
   const R=rows(k,which);
   let h='<div class="arc-col"><h4>'+title+'</h4>';
   if(!R.length)return h+'<p class="jx-hint2">Personne pour l’instant. Sois le premier !</p></div>';
   const li=(r,i)=>'<li'+(r.id===m.id?' class="me"':'')+'><span class="arc-pos">'+ord(i+1)+'</span><b>'+esc(uname(r.id))+(r.id===m.id?" (toi)":"")+'</b><span class="arc-v">'+r.v+'</span></li>';
   h+='<ol class="arc-rank">'+R.slice(0,5).map(li).join("")+'</ol>';
   const mi=R.findIndex(r=>r.id===m.id);
   if(mi>=5)h+='<ol class="arc-rank arc-mine"><li class="me"><span class="arc-pos">'+ord(mi+1)+'</span><b>Toi</b><span class="arc-v">'+R[mi].v+'</span></li></ol>';
   return h+'</div>';
  };
  return '<div class="arc-cols">'+col("📅 Cette semaine","w")+col("👑 Tous les temps","a")+'</div>';
 }

 // ---------- enregistrer un score ----------
 function submit(k,score){
  const m=player(),G=GAMES[k];
  if(!m||!G||why())return null;
  score=Math.round(+score);
  if(!isFinite(score)||score<0||score>G.cap)return{bad:1};
  const wk=weekId(),gs=scAll()[k]||(scAll()[k]={});
  const e=normEnt(gs[m.id],G.cap)||{b:0,t:0,wb:0,wt:0,w:wk,n:0,z:0};
  const t=Math.max(Date.now(),e.z+1);
  const prevA=e.t>e.z?e.b:0,prevW=(e.w===wk&&e.wt>e.z)?e.wb:0;
  const rec=score>0&&score>prevA,wrec=score>0&&score>prevW;
  e.n++;
  if(rec){e.b=score;e.t=t}
  if(e.w!==wk){e.w=wk;e.wb=0;e.wt=0}
  if(wrec){e.wb=score;e.wt=t}
  gs[m.id]=e;
  save();
  const R=rows(k,"w"),i=R.findIndex(r=>r.id===m.id);
  return{rec:rec,wrec:wrec,rank:i>=0?i+1:0,of:R.length,best:prevA>score?prevA:score};
 }

 // ---------- affichage ----------
 const list=()=>ORD.map(k=>({k:k,n:GAMES[k].n,e:GAMES[k].e,b:GAMES[k].b,r:GAMES[k].r,cat:"arc"}));
 function panel(k,m){
  const G=GAMES[k];if(!G)return"";
  const w=why(),best=mine(k,m.id,"a"),wb=mine(k,m.id,"w");
  let h='<p class="jx-rule"><b>'+esc(G.n)+' :</b> '+esc(G.r)+'</p>';
  h+='<div class="jx-modes"><div class="jx-mode"><h4>'+G.e+' '+esc(G.modeTitle||"Jouer, tout seul")+'</h4>';
  h+='<p class="jx-hint2">'+(G.note?G.note(m):(best?'Ton record : <b>'+best+'</b>'+(wb?' · cette semaine : <b>'+wb+'</b>':''):'Tu n’as pas encore joué à ce jeu.')+' Ton meilleur score s’ajoute au classement des voisins.')+'</p>';
  h+='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-act="arc-play" data-k="'+esc(k)+'"'+(w?" disabled":"")+'>'+esc(G.playLabel||"▶ Jouer")+'</button></div></div></div>';
  h+='<div class="arc-board"><h4 class="arc-h">🏆 Classement des voisins</h4>'+boardHTML(k,m)+'<p class="jx-hint2">Les scores sont sur l’honneur, et ils apparaissent chez les autres voisins après une minute environ.</p></div>';
  return h;
 }
 function leave(){
  if(inst){try{inst.ctl&&inst.ctl.stop&&inst.ctl.stop()}catch(e){}inst=null}
 }
 function begin(k){
  const G=GAMES[k],host=$("arc-host");if(!G||!host)return;
  const mine0={k:k};inst=mine0;
  const w=why();
  if(w){host.innerHTML='<div class="jx-warn">'+esc(w)+'</div>';return}
  const api={
   visible:()=>{try{return !!(J().visible&&J().visible())&&!document.hidden}catch(e){return false}},
   alive:()=>inst===mine0&&host.isConnected,
   done:(score,info)=>{if(inst===mine0)finish(k,score,info)},
   esc:esc
  };
  try{mine0.ctl=G.start(host,api)}catch(e){console.warn("Arcade:",e);host.innerHTML='<div class="jx-empty">Ce jeu ne démarre pas. Retourne au salon et reviens.</div>'}
 }
 function finish(k,score,info){
  const m=player(),res=$("arc-res");if(!m||!res)return;
  const G=GAMES[k];
  if(G.daily){
   res.innerHTML=(info&&info.html||"")+'<div class="jx-row"><button type="button" class="jx-btn" data-act="back">← Les jeux</button></div><div class="arc-board"><h4 class="arc-h">🏆 Classement des voisins</h4>'+boardHTML(k,m)+'</div>';
   return;
  }
  const r=submit(k,score);
  let h='<div class="arc-score"><small>Ton score</small><b>'+esc(Math.round(+score)||0)+'</b></div>';
  if(!r)h+='<div class="jx-warn">Les jeux sont en pause pour toi : ce score n’est pas enregistré.</div>';
  else if(r.bad)h+='<div class="jx-warn">Ce score n’a pas pu être enregistré.</div>';
  else{
   if(r.rec)h+='<div class="arc-flag">🏅 Nouveau record personnel !</div>';
   else if(r.wrec)h+='<div class="arc-flag arc-flag2">⭐ Ton meilleur score de la semaine !</div>';
   if(r.rank)h+='<p class="arc-rk">Cette semaine : tu es <b>'+ord(r.rank)+'</b> sur '+r.of+' voisin'+(r.of>1?"s":"")+'.</p>';
  }
  if(info&&info.txt)h+='<p class="arc-stats">'+esc(info.txt)+'</p>';
  h+='<div class="jx-row"><button type="button" class="jx-btn jx-pri" data-act="arc-again">▶ Rejouer</button><button type="button" class="jx-btn" data-act="back">← Les jeux</button></div>';
  h+='<div class="arc-board"><h4 class="arc-h">🏆 Classement des voisins</h4>'+boardHTML(k,m)+'</div>';
  res.innerHTML=h;
  try{const sc=res.querySelector(".arc-score");if(sc&&sc.scrollIntoView)sc.scrollIntoView({block:"nearest"})}catch(e){}
 }
 function screen(root,m,k,force){
  const G=GAMES[k];
  if(!G){return false}
  const ex=root.querySelector('#arc-screen[data-k="'+k+'"]');
  if(ex&&inst&&inst.k===k&&ex.isConnected)return true; // déjà à l’écran : on n’y touche pas (la manche continue)
  leave();
  root.innerHTML='<div class="jx-wrap"><div class="jx-bar"><button type="button" class="jx-btn" data-act="back">← Les jeux</button><div class="jx-gt">'+G.e+' '+esc(G.n)+'</div></div>'+
   '<div id="arc-screen" class="arc-screen" data-k="'+esc(k)+'"><div id="arc-host" class="arc-host"></div><div id="arc-res" class="arc-res" role="status" aria-live="polite"></div></div>'+
   '<details class="jx-rl"><summary>Comment jouer</summary><p>'+esc(G.r)+'</p></details></div>';
  begin(k);
  return true;
 }
 function again(){
  if(!inst)return;
  const k=inst.k,res=$("arc-res"),host=$("arc-host");
  if(res)res.innerHTML="";
  try{inst.ctl&&inst.ctl.stop&&inst.ctl.stop()}catch(e){}
  if(host)host.innerHTML="";
  begin(k);
  try{if(host&&host.scrollIntoView)host.scrollIntoView({block:"start"})}catch(e){}
 }
 function sig(){
  let s=0;const all=isObj(state.sc)?state.sc:{};
  Object.keys(all).forEach(k=>{const g=all[k];if(isObj(g))Object.keys(g).forEach(id=>{const e=g[id]||{};s+=(GAMES[k]&&GAMES[k].sigOf)?GAMES[k].sigOf(e):(+e.b||0)+(+e.wb||0)+(+e.z||0)%9973+(+e.n||0)})});
  return s+":"+weekId();
 }

 // ---------- outils de l’administrateur ----------
 function adminHTML(V){
  if(!ORD.length)return"";
  let h='<div class="jx-aL"><b>Classements de l’arcade</b>';
  ORD.forEach(k=>{
   const G=GAMES[k],lines=G.adminRows?G.adminRows():null,ids=new Set(lines?lines.map(r=>r.id):rows(k,"a").map(r=>r.id).concat(rows(k,"w").map(r=>r.id)));
   h+='<div class="arc-adm"><i>'+G.e+' '+esc(G.n)+'</i>';
   if(!ids.size)h+=' <span class="jx-hint2">aucun score pour l’instant</span>';
   else{
    ids.forEach(id=>{const ln=lines&&lines.find(r=>r.id===id);h+='<div>'+esc(uname(id))+' : '+(ln?esc(ln.txt):'record '+mine(k,id,"a")+(mine(k,id,"w")?' · semaine '+mine(k,id,"w"):""))+' <button type="button" class="jx-btn jx-quiet" data-act="a-sc-del" data-k="'+esc(k)+'" data-id="'+esc(id)+'">Retirer ses scores</button></div>'});
    h+='<div class="jx-row"><button type="button" class="jx-btn" data-act="a-sc-zero" data-k="'+esc(k)+'">'+(V&&V.ask==="sc0"+k?"Oui, tout remettre à zéro":"Remettre ce classement à zéro")+'</button></div>';
   }
   h+='</div>';
  });
  return h+'</div>';
 }
 function adminAct(a,k,id,V){
  if(a!=="a-sc-del"&&a!=="a-sc-zero")return false;
  if(!GAMES[k])return true;
  const gs=scAll()[k]||(scAll()[k]={}),z=Date.now();
  if(GAMES[k].adminAct){const r=GAMES[k].adminAct(a,id,V);if(r!=="ask"){save()}return r}
  if(a==="a-sc-del"){
   const e=normEnt(gs[id],GAMES[k].cap)||{b:0,t:0,wb:0,wt:0,w:0,n:0,z:0};
   e.z=Math.max(z,e.z+1);gs[id]=e;save();toast("Les scores de "+uname(id)+" ont été retirés.");return true;
  }
  if(V.ask!=="sc0"+k){V.ask="sc0"+k;V.adm=true;setTimeout(()=>{if(V.ask==="sc0"+k){V.ask="";try{J().render(true)}catch(e){}}},4000);return"ask"}
  V.ask="";
  Object.keys(gs).forEach(uid=>{const e=normEnt(gs[uid],GAMES[k].cap);if(e){e.z=Math.max(z,e.z+1);gs[uid]=e}});
  save();toast("Le classement a été remis à zéro.");return true;
 }

 function register(g){
  if(!g||!g.k||typeof g.start!=="function"||!(g.cap>0))return;
  GAMES[g.k]=g;if(ORD.indexOf(g.k)<0)ORD.push(g.k);
 }
 window.rmArcade={
  register:register,list:list,has:k=>!!GAMES[k],meta:k=>GAMES[k]?{n:GAMES[k].n,e:GAMES[k].e,b:GAMES[k].b,r:GAMES[k].r,cat:"arc"}:null,
  panel:panel,screen:screen,leave:leave,again:again,sig:sig,adminHTML:adminHTML,adminAct:adminAct,
  submit:submit,rows:rows,weekId:weekId,mergeAll:mergeAll,inst:()=>inst,cur:null
 };
})();
;
// ===== 🎯 Tir à la cible : l’écran tactile (dessin sur canvas). Les règles sont dans arcadecore.js =====
(function(){
 "use strict";
 const AR=window.rmArcade,CORE=window.rmArcadeCore&&window.rmArcadeCore.cib;
 if(!AR||!CORE)return;
 const RM=(()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}})();
 const W=CORE.W,H=CORE.H;
 function start(host,api){
  host.innerHTML='<div class="arc-hud" aria-hidden="true"><span class="arc-t">⏱ <b>'+CORE.DUR+'</b></span><span class="arc-s">Score <b>0</b></span><span class="arc-m">Combo <b>×1</b></span></div>'+
   '<div class="arc-cv"><canvas class="arc-c" role="img" aria-label="Zone de tir : touche les cibles qui apparaissent"></canvas><div class="arc-ov"></div></div>'+
   '<p class="arc-help">Au toucher ou à la souris. Le centre rapporte plus · l’or vaut gros · évite les cibles barrées d’un ✖.</p>';
  const cv=host.querySelector(".arc-c"),ov=host.querySelector(".arc-ov"),wrap=host.querySelector(".arc-cv");
  const hT=host.querySelector(".arc-t b"),hS=host.querySelector(".arc-s b"),hM=host.querySelector(".arc-m b");
  const ctx=cv.getContext("2d");
  let sc=1,raf=0,tmo=0,last=0,ph="ready",cd=0,S=null,fx=[],dead=false,flash=0,endAt=0,shown={t:-1,s:-1,m:""};
  const now=()=>performance.now();
  function fit(){
   const maxH=Math.max(260,(window.innerHeight||700)-230);
   const w=Math.max(220,Math.floor(Math.min(host.clientWidth||340,430,maxH*W/H)));
   const dpr=Math.min(2.5,window.devicePixelRatio||1);
   cv.width=Math.round(w*dpr);cv.height=Math.round(w*dpr*H/W);
   cv.style.width=w+"px";cv.style.height=Math.round(w*H/W)+"px";wrap.style.width=w+"px";
   sc=cv.width/W;
  }
  function hud(){
   if(!S)return;
   const t=Math.max(0,Math.ceil(CORE.DUR-S.t-1e-9)),m="×"+CORE.mult(S.combo);
   if(t!==shown.t){shown.t=t;hT.textContent=t}
   if(S.score!==shown.s){shown.s=S.score;hS.textContent=S.score}
   const mm=m+(S.combo>1?" ("+S.combo+")":"");
   if(mm!==shown.m){shown.m=mm;hM.textContent=mm}
  }
  function setOv(html){ov.innerHTML=html||"";ov.style.display=html?"flex":"none"}
  function readyOv(){setOv('<div class="arc-ovb"><b>🎯 Tir à la cible</b><p>'+CORE.DUR+' secondes. Touche les cibles avant qu’elles disparaissent !</p><button type="button" class="jx-btn jx-pri" data-arc="go">▶ Commencer</button></div>')}
  function newRound(){
   S=CORE.init((Math.random()*4294967295)>>>0||7);fx=[];flash=0;shown={t:-1,s:-1,m:""};hud();
  }
  // sur téléphone, l’en-tête du site prend de la place : on remonte le jeu en haut de l’écran pour qu’il soit entièrement visible
  function view(){try{host.scrollIntoView({block:"start"})}catch(e){}}
  function begin(len){ph="count";cd=len;setOv("");view();}
  function pause(){if(ph==="play"||ph==="count"){ph="pause";setOv('<div class="arc-ovb"><b>⏸ En pause</b><p>La manche est arrêtée tant que tu n’es pas revenu.</p><button type="button" class="jx-btn jx-pri" data-arc="resume">▶ Reprendre</button></div>')}}
  function addFx(e){
   const t=now();
   if(e.e==="miss")fx.push({k:"ring",x:e.x,y:e.y,t:t,d:380,c:"#94a3b8"});
   else if(e.e==="bad"){fx.push({k:"txt",x:e.x,y:e.y,t:t,d:800,c:"#fb7185",s:"−"+Math.abs(e.p)});flash=t}
   else if(e.e==="exp")fx.push({k:"ring",x:e.x,y:e.y,t:t,d:420,c:"#64748b"});
   else fx.push({k:"txt",x:e.x,y:e.y,t:t,d:750,c:e.e==="gold"?"#fde047":e.e==="bull"?"#fbbf24":"#f8fafc",s:"+"+e.p});
   if(fx.length>30)fx.splice(0,fx.length-30);
  }
  function drain(){if(S&&S.ev.length){S.ev.forEach(addFx);S.ev.length=0}}
  // ----- dessin -----
  function disc(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,Math.max(0.5,r),0,6.2832);ctx.fillStyle=fill;ctx.fill()}
  function drawTarget(g){
   const age=S.t-g.t,rem=Math.max(0,1-age/g.life),pop=Math.min(1,age/0.12);
   const r=g.r*(RM?1:0.55+0.45*(1-(1-pop)*(1-pop)));
   ctx.globalAlpha=rem<0.2?Math.max(0.35,rem/0.2):1;
   if(g.k==="n"){
    disc(g.x,g.y,r+2,"#0f172a");disc(g.x,g.y,r,"#e11d48");disc(g.x,g.y,r*0.65,"#f8fafc");disc(g.x,g.y,r*0.3,"#e11d48");
   }else if(g.k==="g"){
    const gr=ctx.createRadialGradient(g.x-r*0.3,g.y-r*0.3,r*0.1,g.x,g.y,r);gr.addColorStop(0,"#fff7c2");gr.addColorStop(1,"#f59e0b");
    disc(g.x,g.y,r+2.5,"#fff7d6");disc(g.x,g.y,r,gr);
    ctx.fillStyle="#7c2d12";ctx.font="900 "+Math.round(r*1.3)+"px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("★",g.x,g.y+r*0.06);
   }else{
    disc(g.x,g.y,r+2,"#0f172a");disc(g.x,g.y,r,"#1e1b4b");
    ctx.save();ctx.setLineDash([5,4]);ctx.lineWidth=3;ctx.strokeStyle="#fb7185";ctx.beginPath();ctx.arc(g.x,g.y,r-2,0,6.2832);ctx.stroke();ctx.restore();
    ctx.fillStyle="#fb7185";ctx.font="900 "+Math.round(r*1.15)+"px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("✖",g.x,g.y+r*0.05);
   }
   // anneau du temps qui reste
   ctx.lineWidth=3;ctx.strokeStyle=g.k==="b"?"#fb7185":"#fde68a";ctx.lineCap="round";
   ctx.beginPath();ctx.arc(g.x,g.y,r+6,-1.5708,-1.5708+6.2832*rem);ctx.stroke();
   ctx.globalAlpha=1;
  }
  function draw(){
   ctx.setTransform(sc,0,0,sc,0,0);
   const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#0b1b33");bg.addColorStop(1,"#12305a");
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
   ctx.strokeStyle="rgba(148,163,184,.08)";ctx.lineWidth=1;ctx.beginPath();
   for(let x=40;x<W;x+=40){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let y=40;y<H;y+=40){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
   if(S&&ph!=="ready")S.tg.forEach(drawTarget);
   const t=now();
   fx=fx.filter(f=>t-f.t<f.d);
   fx.forEach(f=>{
    const p=(t-f.t)/f.d;
    if(f.k==="ring"){ctx.globalAlpha=1-p;ctx.strokeStyle=f.c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(f.x,f.y,6+(RM?8:p*18),0,6.2832);ctx.stroke();ctx.globalAlpha=1}
    else{ctx.globalAlpha=1-p*p;ctx.fillStyle=f.c;ctx.strokeStyle="#0f172a";ctx.lineWidth=4;ctx.font="900 22px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";const yy=f.y-(RM?18:12+p*26);ctx.strokeText(f.s,f.x,yy);ctx.fillText(f.s,f.x,yy);ctx.globalAlpha=1}
   });
   if(flash&&t-flash<260){ctx.fillStyle="rgba(251,113,133,"+(0.28*(1-(t-flash)/260))+")";ctx.fillRect(0,0,W,H)}
   if(ph==="count"){
    const n=Math.max(1,Math.ceil(cd/0.6));ctx.fillStyle="rgba(15,23,42,.55)";ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#fde68a";ctx.font="900 110px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(n),W/2,H/2);
   }
  }
  function loop(){
   raf=0;tmo=0;
   if(dead)return;
   if(!cv.isConnected||!api.alive()){stop();return}
   if(!api.visible()){
    if(ph==="play"||ph==="count")pause();
    last=0;tmo=setTimeout(()=>{tmo=0;if(!dead)raf=requestAnimationFrame(loop)},400);return;
   }
   const t0=now(),dt=last?Math.min(0.05,(t0-last)/1000):0;last=t0;
   if(ph==="count"){cd-=dt;if(cd<=0)ph="play"}
   else if(ph==="play"&&S){
    const TS=(+window.__arcTS>0)?+window.__arcTS:1;
    CORE.step(S,dt*TS);drain();hud();
    if(S.over){
     ph="end";endAt=t0;
     setOv('<div class="arc-ovb"><b>⏱ Temps écoulé !</b></div>');
    }
   }else if(ph==="end"&&t0-endAt>900){
    ph="done";setOv('<div class="arc-ovb arc-fin"><b>🏁 Manche terminée</b></div>');
    const st=CORE.stats(S);
    api.done(S.score,{txt:"Précision "+st.acc+" % · "+st.hits+" cible"+(st.hits>1?"s":"")+" touchée"+(st.hits>1?"s":"")+(st.gold?" dont "+st.gold+" en or":"")+" · combo max "+st.maxCombo+(st.bad?" · "+st.bad+" à éviter touchée"+(st.bad>1?"s":""):"")});
   }
   draw();
   if(ph!=="done")raf=requestAnimationFrame(loop);else draw();
  }
  function stop(){dead=true;if(raf)cancelAnimationFrame(raf);if(tmo)clearTimeout(tmo);raf=tmo=0;window.removeEventListener("resize",onResize);if(AR.cur&&AR.cur.cv===cv)AR.cur=null}
  function onResize(){if(!dead){fit();draw()}}
  window.addEventListener("resize",onResize);
  cv.addEventListener("pointerdown",e=>{
   if(ph!=="play"||!S)return;
   e.preventDefault();
   const r=cv.getBoundingClientRect();
   CORE.tap(S,(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);
   drain();hud();
  });
  cv.addEventListener("contextmenu",e=>e.preventDefault());
  host.addEventListener("click",e=>{
   const b=e.target.closest("[data-arc]");if(!b)return;
   if(b.dataset.arc==="go"){newRound();begin(1.8)}
   else if(b.dataset.arc==="resume"){begin(1.2)}
  });
  fit();newRound();readyOv();draw();
  AR.cur={cv:cv,get S(){return S},get ph(){return ph},scale:()=>cv.getBoundingClientRect().width/W};
  raf=requestAnimationFrame(loop);
  return{stop:stop};
 }
 AR.register({
  k:"cib",n:"Tir à la cible",e:"🎯",b:"30 s · vite et juste",cap:CORE.CAP,
  r:"Des cibles apparaissent et disparaissent vite : touche-les ! Plus tu vises le centre, plus tu gagnes de points. Les cibles dorées valent gros. Évite les cibles sombres barrées d’un ✖ : elles te font perdre des points. Enchaîne les touches sans rater pour faire monter ton multiplicateur (jusqu’à ×5). La manche dure 30 secondes, et ton meilleur score va au classement des voisins.",
  start:start
 });
})();
;
// ===== 🍁 Trio : l’écran (tuiles, glisser / toucher, animations). Les règles sont dans arcade_tri.js =====
(function(){
 "use strict";
 const AR=window.rmArcade,CORE=window.rmArcadeCore&&window.rmArcadeCore.tri;
 if(!AR||!CORE)return;
 const N=CORE.N,DUR=60;
 const RM=(()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}})();
 const AN=()=>{const f=+window.__arcAnim;return(f>0?f:1)*(RM?3:1)}; // vitesse des animations (les tests l’accélèrent)
 const pos=i=>"translate("+(i%N)*100+"%,"+Math.floor(i/N)*100+"%)";
 function start(host,api){
  host.innerHTML='<div class="arc-hud" aria-hidden="true"><span class="arc-t">⏱ <b>'+DUR+'</b></span><span class="arc-s">Score <b>0</b></span><span class="arc-m">Chaîne <b>–</b></span></div>'+
   '<div class="arc-cv tri-cv"><div class="tri-bd" role="group" aria-label="Plateau de jeu, 7 par 7"></div><div class="arc-ov"></div><div class="tri-pop" aria-hidden="true"></div></div>'+
   '<p class="arc-help">Glisse une tuile, ou touche-en deux voisines, pour aligner 3 pareilles ou plus. Les chaînes rapportent gros !</p>';
  const wrap=host.querySelector(".tri-cv"),bd=host.querySelector(".tri-bd"),ov=host.querySelector(".arc-ov"),pop=host.querySelector(".tri-pop");
  const hT=host.querySelector(".arc-t b"),hS=host.querySelector(".arc-s b"),hM=host.querySelector(".arc-m b");
  let S=null,ph="ready",cd=0,left=DUR,last=0,raf=0,tmo=0,dead=false,busy=false,sel=-1,idle=0,hinted=false,shown=0,endAt=0,cdShown=0,down=null;
  let grid=[],els=new Map(),timers=new Set();
  const wait=ms=>new Promise(r=>{const t=setTimeout(()=>{timers.delete(t);r()},ms/AN());timers.add(t)});
  const alive=()=>!dead&&bd.isConnected;
  function fit(){
   const maxH=Math.max(260,(window.innerHeight||700)-250);
   const w=Math.max(230,Math.floor(Math.min(host.clientWidth||340,420,maxH)));
   wrap.style.width=w+"px";bd.style.width=w+"px";bd.style.height=w+"px";bd.style.setProperty("--tw",(w/N)+"px");
  }
  function hud(){
   const t=Math.max(0,Math.ceil(left-1e-9));
   if(hT.textContent!==String(t))hT.textContent=t;
   if(hS.textContent!==String(shown))hS.textContent=shown;
  }
  function setOv(html){ov.innerHTML=html||"";ov.style.display=html?"flex":"none"}
  function readyOv(){setOv('<div class="arc-ovb"><b>🍁 Trio</b><p>'+DUR+' secondes. Aligne 3 tuiles pareilles ou plus : plus il y a de réactions en chaîne, plus tu gagnes !</p><button type="button" class="jx-btn jx-pri" data-arc="go">▶ Commencer</button></div>')}
  // ----- plateau -----
  function mkTile(c,i,from){
   const el=document.createElement("button");
   el.type="button";el.className="tri-t k"+c.k;el.dataset.id=c.id;
   el.setAttribute("aria-label",CORE.NAMES[c.k]);
   el.innerHTML='<span>'+CORE.KINDS[c.k]+'</span>';
   el.style.transform=from==null?pos(i):"translate("+(i%N)*100+"%,"+from*100+"%)";
   bd.appendChild(el);els.set(c.id,el);
   return el;
  }
  function build(){
   bd.innerHTML="";els=new Map();grid=new Array(N*N).fill(0);
   S.b.forEach((c,i)=>{mkTile(c,i);grid[i]=c.id});
  }
  const idxOf=id=>grid.indexOf(id);
  function clearMarks(){els.forEach(e=>e.classList.remove("sel","hint"));hinted=false}
  function showHint(){
   const h=CORE.hint(S);if(!h)return;
   hinted=true;[h[0],h[1]].forEach(i=>{const e=els.get(grid[i]);if(e)e.classList.add("hint")});
  }
  function say(txt){pop.textContent=txt;pop.classList.remove("on");void pop.offsetWidth;pop.classList.add("on")}
  function float(idxs,pts,chain){
   if(!idxs.length)return;
   let x=0,y=0;idxs.forEach(i=>{x+=i%N;y+=Math.floor(i/N)});x=x/idxs.length+0.5;y=y/idxs.length+0.5;
   const f=document.createElement("div");f.className="tri-f";f.textContent="+"+pts+(chain>1?" ×"+chain:"");
   f.style.left=(x*100/N)+"%";f.style.top=(y*100/N)+"%";
   bd.appendChild(f);setTimeout(()=>f.remove(),900/AN());
  }
  async function swapAnim(i,j,back){
   const a=els.get(grid[i]),b=els.get(grid[j]);if(!a||!b)return;
   const ia=grid[i],ib=grid[j];
   a.style.transform=pos(j);b.style.transform=pos(i);
   grid[i]=ib;grid[j]=ia;
   await wait(170);
   if(back&&alive()){a.style.transform=pos(i);b.style.transform=pos(j);grid[i]=ia;grid[j]=ib;a.classList.add("no");b.classList.add("no");await wait(190);a.classList.remove("no");b.classList.remove("no")}
  }
  async function playSteps(steps){
   for(const st of steps){
    if(!alive())return;
    if(st.shuffle){
     say("Plus de coups : on mélange !");
     st.shuffle.forEach(e=>{const el=els.get(e.id);if(el)el.style.transform=pos(e.to)});
     grid=new Array(N*N).fill(0);st.shuffle.forEach(e=>{grid[e.to]=e.id});
     await wait(420);continue;
    }
    const cleared=st.clear.map(idxOf);
    st.clear.forEach(id=>{const e=els.get(id);if(e)e.classList.add("pop")});
    float(cleared,st.pts,st.chain);
    shown+=st.pts;hud();
    if(st.chain>=2){hM.textContent="×"+st.chain;if(st.chain>=3)say("Chaîne ×"+st.chain+" !")}
    await wait(210);
    if(!alive())return;
    st.clear.forEach(id=>{const e=els.get(id);if(e)e.remove();els.delete(id);const x=grid.indexOf(id);if(x>=0)grid[x]=0});
    st.fall.forEach(f=>{const x=grid.indexOf(f.id);if(x>=0)grid[x]=0});
    st.fall.forEach(f=>{grid[f.to]=f.id;const e=els.get(f.id);if(e)e.style.transform=pos(f.to)});
    st.spawn.forEach(sp=>{
     const e=mkTile({id:sp.id,k:sp.k},sp.to,sp.from);
     e.style.opacity="0";grid[sp.to]=sp.id;
    });
    void bd.offsetWidth;
    st.spawn.forEach(sp=>{const e=els.get(sp.id);if(e){e.style.opacity="";e.style.transform=pos(sp.to)}});
    await wait(270);
   }
  }
  async function attempt(i,j){
   if(busy||ph!=="play"||!S)return;
   clearMarks();sel=-1;idle=0;
   const r=CORE.swap(S,i,j);
   busy=true;
   try{
    if(!r.ok){await swapAnim(i,j,true)}
    else{await swapAnim(i,j,false);await playSteps(r.steps)}
   }finally{busy=false}
  }
  // ----- toucher / glisser -----
  function tileIdx(t){const el=t&&t.closest&&t.closest(".tri-t");return el?idxOf(+el.dataset.id):-1}
  function tapSel(i){
   if(i<0)return;
   if(sel<0){sel=i;const e=els.get(grid[i]);if(e)e.classList.add("sel");return}
   if(sel===i){clearMarks();sel=-1;return}
   const a=sel,adjc=(Math.abs(a-i)===N)||(Math.abs(a-i)===1&&Math.floor(a/N)===Math.floor(i/N));
   if(adjc){attempt(a,i)}
   else{clearMarks();sel=i;const e=els.get(grid[i]);if(e)e.classList.add("sel")}
  }
  bd.addEventListener("pointerdown",e=>{
   if(ph!=="play"||busy)return;
   const i=tileIdx(e.target);if(i<0)return;
   e.preventDefault();
   down={i:i,x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  bd.addEventListener("pointermove",e=>{
   if(!down||e.pointerId!==down.id)return;
   const r=bd.getBoundingClientRect(),cell=r.width/N,dx=e.clientX-down.x,dy=e.clientY-down.y;
   if(Math.max(Math.abs(dx),Math.abs(dy))<cell*0.38)return;
   const i=down.i,c=i%N,rw=Math.floor(i/N);
   let j=-1;
   if(Math.abs(dx)>Math.abs(dy)){if(dx>0&&c<N-1)j=i+1;else if(dx<0&&c>0)j=i-1}
   else{if(dy>0&&rw<N-1)j=i+N;else if(dy<0&&rw>0)j=i-N}
   down=null;
   if(j>=0)attempt(i,j);
  });
  bd.addEventListener("pointerup",e=>{if(down&&e.pointerId===down.id){const i=down.i;down=null;if(ph==="play"&&!busy)tapSel(i)}});
  bd.addEventListener("pointercancel",()=>{down=null});
  bd.addEventListener("contextmenu",e=>e.preventDefault());
  // ----- phases -----
  function newRound(){
   S=CORE.init((Math.random()*4294967295)>>>0||5);left=DUR;shown=0;sel=-1;idle=0;hinted=false;busy=false;hM.textContent="–";build();hud();
  }
  function view(){try{host.scrollIntoView({block:"start"})}catch(e){}}
  function begin(len){ph="count";cd=len;cdShown=0;setOv("");view()}
  function pause(){
   if(ph==="play"||ph==="count"){ph="pause";setOv('<div class="arc-ovb"><b>⏸ En pause</b><p>Le temps est arrêté tant que tu n’es pas revenu.</p><button type="button" class="jx-btn jx-pri" data-arc="resume">▶ Reprendre</button></div>')}
  }
  function loop(){
   raf=0;tmo=0;
   if(dead)return;
   if(!bd.isConnected||!api.alive()){stop();return}
   if(!api.visible()){
    if(ph==="play"||ph==="count")pause();
    last=0;tmo=setTimeout(()=>{tmo=0;if(!dead)raf=requestAnimationFrame(loop)},400);return;
   }
   const t0=performance.now(),dt=last?Math.min(0.1,(t0-last)/1000):0;last=t0;
   if(ph==="count"){
    cd-=dt;if(cd<=0){ph="play";setOv("");idle=0}
    else{const n=Math.max(1,Math.ceil(cd/0.6));if(n!==cdShown){cdShown=n;setOv('<div class="arc-count">'+n+'</div>')}}
   }else if(ph==="play"){
    const TS=(+window.__arcTS>0)?+window.__arcTS:1;
    left-=dt*TS;idle+=dt;
    if(idle>6&&!busy&&!hinted)showHint();
    if(left<=0){left=0;ph="end";endAt=t0;clearMarks();setOv('<div class="arc-ovb"><b>⏱ Temps écoulé !</b></div>')}
    hud();
   }else if(ph==="end"&&!busy&&t0-endAt>900){
    ph="done";hud();
    setOv('<div class="arc-ovb arc-fin"><b>🏁 Manche terminée</b></div>');
    const st=CORE.stats(S);
    api.done(S.score,{txt:st.moves+" échange"+(st.moves>1?"s":"")+" réussi"+(st.moves>1?"s":"")+(st.chain>1?" · meilleure chaîne ×"+st.chain:"")});
   }
   if(ph!=="done")raf=requestAnimationFrame(loop);
  }
  function stop(){dead=true;if(raf)cancelAnimationFrame(raf);if(tmo)clearTimeout(tmo);timers.forEach(clearTimeout);timers.clear();raf=tmo=0;window.removeEventListener("resize",fit);if(AR.cur&&AR.cur.bd===bd)AR.cur=null}
  window.addEventListener("resize",fit);
  host.addEventListener("click",e=>{
   const b=e.target.closest("[data-arc]");if(!b)return;
   if(b.dataset.arc==="go"){newRound();begin(1.8)}
   else if(b.dataset.arc==="resume"){begin(1.2)}
  });
  fit();newRound();readyOv();
  AR.cur={bd:bd,get S(){return S},get ph(){return ph},get busy(){return busy},idx:id=>grid.indexOf(id),
   rect:i=>{const r=bd.getBoundingClientRect(),c=r.width/N;return{x:r.left+(i%N+0.5)*c,y:r.top+(Math.floor(i/N)+0.5)*c,c:c}}};
  raf=requestAnimationFrame(loop);
  return{stop:stop};
 }
 AR.register({
  k:"tri",n:"Trio",e:"🍁",b:"60 s · aligne 3 pareils",cap:CORE.CAP,
  r:"Aligne 3 tuiles pareilles ou plus : glisse une tuile d’un cran, ou touche-en deux voisines pour les échanger. Les alignements disparaissent, le reste tombe, et chaque réaction en chaîne vaut de plus en plus de points. Les lignes de 4 et de 5 donnent un bonus. S’il n’y a plus de coup possible, on mélange pour toi. La manche dure 60 secondes, et ton meilleur score va au classement des voisins.",
  start:start
 });
})();
;
// ===== 🦝 Défense des bacs : l’écran tactile (dessin sur canvas). Les règles sont dans arcade_def.js =====
(function(){
 "use strict";
 const AR=window.rmArcade,CORE=window.rmArcadeCore&&window.rmArcadeCore.def;
 if(!AR||!CORE)return;
 const RM=(()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}})();
 const W=CORE.W,H=CORE.H,CS=CORE.CS,LSK="rm_arc_td_v1";
 const PL={r:"ratons",v:"rapides",g:"gros",m:"mouffettes",o:"ours"};
 const TCOL={l:"#facc15",a:"#38bdf8",b:"#fb923c"};
 const lsGet=()=>{try{return JSON.parse(localStorage.getItem(LSK)||"null")}catch(e){return null}};
 const lsSet=v=>{try{if(v)localStorage.setItem(LSK,JSON.stringify(v));else localStorage.removeItem(LSK)}catch(e){}};
 const uid=()=>{try{const m=window.rmJeux&&window.rmJeux.player&&window.rmJeux.player();return m&&m.id||""}catch(e){return""}};
 function waveTxt(w){
  if(w>=CORE.WAVES)return"Dernière vague lancée !";
  const g=CORE.WV[w],o={};g.forEach(x=>{o[x[0]]=(o[x[0]]||0)+x[1]});
  return"Prochaine : "+Object.keys(o).map(k=>o[k]+" "+(o[k]>1?PL[k]:CORE.EN[k].n.toLowerCase())).join(" + ");
 }
 function start(host,api){
  host.innerHTML='<div class="arc-hud td-hud" aria-hidden="true"><span class="td-l">❤ <b>10</b></span><span class="td-m">🪙 <b>0</b></span><span class="td-w">Vague <b>0</b>/'+CORE.WAVES+'</span><span class="arc-s">Score <b>0</b></span></div>'+
   '<div class="arc-cv"><canvas class="arc-c" role="img" aria-label="Rue avec le chemin des envahisseurs : touche une case libre pour placer une défense"></canvas><div class="arc-ov"></div></div>'+
   '<div class="td-bar" role="group" aria-label="Choisir une défense à placer"></div>'+
   '<div class="td-info" aria-live="polite"></div>'+
   '<div class="td-ctl"><button type="button" class="jx-btn jx-pri" data-arc="wave">▶ Vague suivante</button><button type="button" class="jx-btn" data-arc="speed" aria-label="Vitesse du jeu">⏩ ×1</button><button type="button" class="jx-btn" data-arc="pause">⏸ Pause</button></div>'+
   '<p class="arc-help td-next"></p>';
  const cv=host.querySelector(".arc-c"),ov=host.querySelector(".arc-ov"),wrap=host.querySelector(".arc-cv"),bar=host.querySelector(".td-bar"),info=host.querySelector(".td-info"),nextP=host.querySelector(".td-next");
  const hL=host.querySelector(".td-l b"),hM=host.querySelector(".td-m b"),hW=host.querySelector(".td-w b"),hS=host.querySelector(".arc-s b");
  const bWave=host.querySelector('[data-arc="wave"]'),bSpeed=host.querySelector('[data-arc="speed"]');
  const ctx=cv.getContext("2d");
  let sc=1,raf=0,tmo=0,last=0,ph="ready",S=null,fx=[],shots=[],dead=false,flash=0,endAt=0,speed=1,build="",sel=0,saveAt=0,msg="",msgT=0,shown={};
  const now=()=>performance.now();
  const me=uid();
  function fit(){
   const maxH=Math.max(260,(window.innerHeight||700)-330);
   const w=Math.max(220,Math.floor(Math.min(host.clientWidth||340,430,maxH*W/H)));
   const dpr=Math.min(2.5,window.devicePixelRatio||1);
   cv.width=Math.round(w*dpr);cv.height=Math.round(w*dpr*H/W);
   cv.style.width=w+"px";cv.style.height=Math.round(w*H/W)+"px";wrap.style.width=w+"px";
   sc=cv.width/W;
  }
  function say(t){msg=t;msgT=now()}
  function save(force){
   if(!S||S.over){return}
   const t=now();if(!force&&t-saveAt<3500)return;saveAt=t;
   const c=JSON.parse(JSON.stringify(S));c.ev=[];lsSet({u:me,s:c});
  }
  function selT(){return sel?S.tw.find(t=>t.id===sel):null}
  function barHTML(){
   return Object.keys(CORE.TW).map(k=>{const T=CORE.TW[k];
    return'<button type="button" class="td-tw'+(build===k?' on':'')+'" data-tw="'+k+'" aria-pressed="'+(build===k)+'" title="'+AR_esc(T.t)+'"'+(S&&S.money<T.c?' data-poor="1"':'')+'><span class="td-e">'+T.e+'</span><b>'+T.n+'</b><i>🪙 '+T.c+'</i></button>';
   }).join("");
  }
  const AR_esc=s=>api.esc?api.esc(s):String(s);
  bar.innerHTML=barHTML();
  function infoHTML(){
   const t=selT();
   if(t){
    const T=CORE.TW[t.k],up=t.lv<3?CORE.upCost(t.k,t.lv):0;
    return'<div class="td-sel"><b>'+T.e+' '+T.n+' · niveau '+t.lv+'/3</b><span>Dégâts '+(Math.round(CORE.tdm(t)*10)/10)+' · portée '+Math.round(CORE.trg(t))+' · '+(Math.round(10/CORE.tcd(t))/10)+' tirs/s</span>'+
     '<div class="td-sb">'+(t.lv<3?'<button type="button" class="jx-btn jx-pri" data-arc="up"'+(S.money<up?' disabled':'')+'>⬆ Améliorer · 🪙 '+up+'</button>':'<button type="button" class="jx-btn" disabled>Niveau max</button>')+
     '<button type="button" class="jx-btn" data-arc="sell">💰 Vendre · +'+CORE.sellVal(t)+'</button><button type="button" class="jx-btn" data-arc="desel" aria-label="Fermer">✕</button></div></div>';
   }
   if(build){const T=CORE.TW[build];return'<div class="td-sel"><b>'+T.e+' '+T.n+'</b><span>'+AR_esc(T.t)+' Touche une case libre pour la placer.</span></div>'}
   return'<div class="td-sel td-dim"><span>Choisis une défense, puis touche une case libre (pas sur le chemin). Touche une défense posée pour l’améliorer ou la vendre.</span></div>';
  }
  function hud(force){
   if(!S)return;
   // on ne reconstruit pas les boutons à chaque pièce gagnée : un toucher pourrait se perdre au passage
   const k=[S.lives,S.money,S.w,S.score,build,sel,ph,speed].join("|");
   if(!force&&shown.k===k)return;
   shown.k=k;
   const sT=selT(),ik=[build,sel,sT?sT.lv:0,sT&&sT.lv<3&&S.money>=CORE.upCost(sT.k,sT.lv)?1:0].join("|");
   if(shown.i!==ik||force){shown.i=ik;info.innerHTML=infoHTML()}
   hL.textContent=S.lives;hM.textContent=S.money;hW.textContent=S.w;hS.textContent=S.score;
   bar.querySelectorAll("[data-tw]").forEach(b=>{const on=b.dataset.tw===build;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");if(S.money<CORE.TW[b.dataset.tw].c)b.setAttribute("data-poor","1");else b.removeAttribute("data-poor")});
   const wt=waveTxt(S.w);if(shown.w!==wt){shown.w=wt;nextP.textContent=wt}
   bWave.disabled=S.over||S.w>=CORE.WAVES||ph!=="play";
   const bt=S.w===0?"▶ Lancer la 1re vague":S.w>=CORE.WAVES?"Dernière vague en cours":"▶ Vague suivante ("+(S.w+1)+")";
   if(shown.b!==bt){shown.b=bt;bWave.textContent=bt}
   const st="⏩ ×"+speed;if(shown.s!==st){shown.s=st;bSpeed.textContent=st}
  }
  function setOv(html){ov.innerHTML=html||"";ov.style.display=html?"flex":"none"}
  const HOW='<p>Des ratons, des mouffettes et même un ours veulent fouiller les bacs ! Place des défenses le long du chemin. 12 vagues, 10 vies. Lance les vagues quand tu es prêt : il n’y a pas de chrono.</p>';
  function readyOv(){
   const sv=lsGet(),ok=sv&&sv.u===me&&CORE.sane(sv.s);
   setOv('<div class="arc-ovb"><b>🦝 Défense des bacs</b>'+HOW+
    (ok?'<button type="button" class="jx-btn jx-pri" data-arc="cont">▶ Reprendre (vague '+sv.s.w+' · ❤ '+sv.s.lives+')</button><button type="button" class="jx-btn" data-arc="go">Nouvelle partie</button>':'<button type="button" class="jx-btn jx-pri" data-arc="go">▶ Commencer</button>')+'</div>');
  }
  function newGame(){S=CORE.init();fx=[];shots=[];flash=0;build="";sel=0;speed=1;shown={};lsSet(null);saveAt=0}
  function view(){try{host.scrollIntoView({block:"start"})}catch(e){}}
  function begin(){ph="play";setOv("");view();hud(true)}
  function pause(){if(ph==="play"){ph="pause";save(true);setOv('<div class="arc-ovb"><b>⏸ En pause</b><p>Le jeu est arrêté tant que tu n’es pas revenu.</p><button type="button" class="jx-btn jx-pri" data-arc="resume">▶ Reprendre</button></div>');hud(true)}}
  function addFx(e){
   const t=now();
   if(e.e==="shot")shots.push({x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2,k:e.k,t:t});
   else if(e.e==="kill")fx.push({k:"txt",x:e.x,y:e.y,t:t,d:700,c:"#fde68a",s:"+"+e.p});
   else if(e.e==="leak"){flash=t;fx.push({k:"txt",x:100,y:H-52,t:t,d:900,c:"#fb7185",s:"−"+e.n+" ❤"})}
   else if(e.e==="waveok")fx.push({k:"txt",x:W/2,y:H/2,t:t,d:1100,c:"#86efac",s:"Vague "+e.n+" repoussée ! +"+e.p});
   else if(e.e==="wave")say("Vague "+e.n+" !");
   if(shots.length>40)shots.splice(0,shots.length-40);
   if(fx.length>24)fx.splice(0,fx.length-24);
  }
  function drain(){if(S&&S.ev.length){S.ev.forEach(addFx);S.ev.length=0}}
  // ----- dessin -----
  function disc(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,Math.max(0.5,r),0,6.2832);ctx.fillStyle=fill;ctx.fill()}
  function emoji(s,x,y,px){ctx.font=Math.round(px)+"px system-ui,'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";ctx.fillText(s,x,y)}
  function drawMap(){
   const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#183a24");g.addColorStop(1,"#12301e");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   ctx.strokeStyle="rgba(190,242,100,.07)";ctx.lineWidth=1;ctx.beginPath();
   for(let x=CS;x<W;x+=CS){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let y=CS;y<H;y+=CS){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
   const P=CORE.PT;
   ctx.lineJoin="round";ctx.lineCap="butt";
   ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
   ctx.strokeStyle="#3b2f1f";ctx.lineWidth=CS-2;ctx.stroke();
   ctx.strokeStyle="#7a6444";ctx.lineWidth=CS-8;ctx.stroke();
   ctx.setLineDash([6,10]);ctx.strokeStyle="rgba(253,230,138,.28)";ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
   emoji("🗑️",64,H-30,26);emoji("🗑️",100,H-30,26);emoji("🗑️",136,H-30,26);
   ctx.fillStyle="rgba(253,230,138,.8)";ctx.font="900 15px system-ui,sans-serif";ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillText("▶",4,CS+CS/2);
  }
  function drawTower(t){
   const x=t.c*CS+CS/2,y=t.r*CS+CS/2,T=CORE.TW[t.k];
   disc(x,y,17,"rgba(8,15,28,.82)");
   ctx.lineWidth=2.5;ctx.strokeStyle=TCOL[t.k];ctx.beginPath();ctx.arc(x,y,17,0,6.2832);ctx.stroke();
   emoji(T.e,x,y+1,22);
   for(let i=0;i<t.lv;i++)disc(x-(t.lv-1)*4+i*8,y+15,2.6,"#fde68a");
  }
  function drawEnemy(e){
   const b=CORE.EN[e.k],p=CORE.pos(e.d),r=b.sz;
   if(e.sl>0){ctx.globalAlpha=.7;disc(p.x,p.y,r+3,"rgba(56,189,248,.45)");ctx.globalAlpha=1}
   emoji(b.e,p.x,p.y,r*1.7);
   if(e.hp<e.mh){
    const w=Math.max(18,r*1.8),f=Math.max(0,e.hp/e.mh);
    ctx.fillStyle="rgba(8,15,28,.85)";ctx.fillRect(p.x-w/2-1,p.y-r-9,w+2,5);
    ctx.fillStyle=f>0.5?"#4ade80":f>0.25?"#facc15":"#f87171";ctx.fillRect(p.x-w/2,p.y-r-8,w*f,3);
   }
  }
  function draw(){
   ctx.setTransform(sc,0,0,sc,0,0);
   drawMap();
   if(!S)return;
   const t=now(),s0=selT();
   if(s0){const x=s0.c*CS+CS/2,y=s0.r*CS+CS/2;ctx.fillStyle="rgba(248,250,252,.1)";ctx.strokeStyle="rgba(248,250,252,.55)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,CORE.trg(s0),0,6.2832);ctx.fill();ctx.stroke()}
   S.tw.forEach(drawTower);
   if(s0){const x=s0.c*CS+CS/2,y=s0.r*CS+CS/2;ctx.strokeStyle="#fde68a";ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,20,0,6.2832);ctx.stroke()}
   S.en.forEach(drawEnemy);
   shots=shots.filter(h=>t-h.t<110);
   shots.forEach(h=>{ctx.globalAlpha=1-(t-h.t)/110;ctx.strokeStyle=h.k==="a"?"#7dd3fc":h.k==="b"?"#fdba74":"#fef08a";ctx.lineWidth=h.k==="b"?4:2.5;ctx.beginPath();ctx.moveTo(h.x1,h.y1);ctx.lineTo(h.x2,h.y2);ctx.stroke();ctx.globalAlpha=1;disc(h.x2,h.y2,h.k==="b"?5:3,h.k==="a"?"#bae6fd":"#fff7c2")});
   fx=fx.filter(f=>t-f.t<f.d);
   fx.forEach(f=>{const p=(t-f.t)/f.d;ctx.globalAlpha=1-p*p;ctx.fillStyle=f.c;ctx.strokeStyle="#0f172a";ctx.lineWidth=4;ctx.font="900 "+(f.d>1000?18:16)+"px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";const yy=f.y-(RM?10:6+p*22);ctx.strokeText(f.s,f.x,yy);ctx.fillText(f.s,f.x,yy);ctx.globalAlpha=1});
   if(flash&&t-flash<280){ctx.fillStyle="rgba(251,113,133,"+(0.3*(1-(t-flash)/280))+")";ctx.fillRect(0,0,W,H)}
   if(msg&&t-msgT<1400){ctx.globalAlpha=Math.min(1,(1400-(t-msgT))/400);ctx.fillStyle="rgba(8,15,28,.82)";ctx.fillRect(10,H-34,W-20,26);ctx.fillStyle="#fde68a";ctx.font="800 15px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(msg,W/2,H-21);ctx.globalAlpha=1}
  }
  function loop(){
   raf=0;tmo=0;
   if(dead)return;
   if(!cv.isConnected||!api.alive()){stop();return}
   if(!api.visible()){
    if(ph==="play")pause();
    last=0;tmo=setTimeout(()=>{tmo=0;if(!dead)raf=requestAnimationFrame(loop)},400);return;
   }
   const t0=now(),dt=last?Math.min(0.05,(t0-last)/1000):0;last=t0;
   if(ph==="play"&&S){
    const TS=(+window.__arcTS>0)?+window.__arcTS:1;
    CORE.step(S,dt*speed*TS);drain();hud();save(false);
    if(S.over){
     ph="end";endAt=t0;lsSet(null);hud(true);
     setOv(S.win?'<div class="arc-ovb"><b>🏆 Les bacs sont sauvés !</b></div>':'<div class="arc-ovb"><b>💥 Les bacs sont fouillés…</b></div>');
    }
   }else if(ph==="end"&&t0-endAt>1100){
    ph="done";setOv('<div class="arc-ovb arc-fin"><b>'+(S.win?'🏆 Bacs sauvés !':'🏁 Partie terminée')+'</b></div>');
    const st=CORE.stats(S);
    api.done(S.score,{txt:(S.win?"Victoire avec "+S.lives+" vie"+(S.lives>1?"s":"")+" · ":"Les bacs sont tombés à la vague "+S.w+"/"+CORE.WAVES+" · ")+st.kills+" envahisseur"+(st.kills>1?"s":"")+" arrêté"+(st.kills>1?"s":"")+" · "+st.towers+" défense"+(st.towers>1?"s":"")+" en place"});
   }
   draw();
   if(ph!=="done")raf=requestAnimationFrame(loop);else draw();
  }
  function stop(){
   if(!dead&&S&&!S.over&&(ph==="play"||ph==="pause")&&S.w>0)save(true);
   dead=true;if(raf)cancelAnimationFrame(raf);if(tmo)clearTimeout(tmo);raf=tmo=0;window.removeEventListener("resize",onResize);if(AR.cur&&AR.cur.cv===cv)AR.cur=null;
  }
  function onResize(){if(!dead){fit();draw()}}
  window.addEventListener("resize",onResize);
  function cellAt(e){const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left)*W/r.width/CS),Math.floor((e.clientY-r.top)*H/r.height/CS)]}
  cv.addEventListener("pointerdown",e=>{
   if(ph!=="play"||!S)return;
   e.preventDefault();
   const c=cellAt(e)[0],r=cellAt(e)[1];
   if(!CORE.inGrid(c,r))return;
   const t=CORE.tAt(S,c,r);
   if(t){sel=t.id;build="";hud(true);return}
   if(build){
    const res=CORE.place(S,build,c,r);
    if(res.ok){sel=0;if(S.money<CORE.TW[build].c)build="";say(CORE.TW[res.t.k].n+" posée");save(true)}
    else say(res.why==="sous"?"Pas assez de sous":res.why==="chemin"?"Pas sur le chemin !":"Case occupée");
    hud(true);return;
   }
   sel=0;hud(true);
  });
  cv.addEventListener("contextmenu",e=>e.preventDefault());
  host.addEventListener("click",e=>{
   const tw=e.target.closest("[data-tw]");
   if(tw&&S&&ph==="play"){const k=tw.dataset.tw;build=build===k?"":k;sel=0;hud(true);return}
   const b=e.target.closest("[data-arc]");if(!b)return;
   const a=b.dataset.arc;
   if(a==="go"){newGame();begin()}
   else if(a==="cont"){const sv=lsGet();if(sv&&sv.u===me&&CORE.sane(sv.s)){S=sv.s;fx=[];shots=[];build="";sel=0;speed=1;shown={};saveAt=0;begin()}else{newGame();begin()}}
   else if(a==="resume"){if(ph==="pause"){ph="play";setOv("");view();hud(true)}}
   else if(!S||ph!=="play")return;
   else if(a==="wave"){if(CORE.startWave(S).ok){drain();save(true);hud(true)}}
   else if(a==="speed"){speed=speed===1?2:1;hud(true)}
   else if(a==="pause")pause();
   else if(a==="up"){const t=selT();if(t){const r=CORE.upgrade(S,t.id);if(r.ok){say("Amélioration !");save(true)}else say("Pas assez de sous")}hud(true)}
   else if(a==="sell"){const t=selT();if(t){const r=CORE.sell(S,t.id);if(r.ok){say("Vendue +"+r.v);sel=0;save(true)}}hud(true)}
   else if(a==="desel"){sel=0;hud(true)}
  });
  fit();S=CORE.init();readyOv();hud(true);draw();
  AR.cur={cv:cv,get S(){return S},get ph(){return ph},get sel(){return sel},get build(){return build},get speed(){return speed},
   cell:(c,r)=>{const b=cv.getBoundingClientRect();return{x:b.left+(c*CS+CS/2)*b.width/W,y:b.top+(r*CS+CS/2)*b.height/H}}};
  raf=requestAnimationFrame(loop);
  return{stop:stop};
 }
 AR.register({
  k:"def",n:"Défense des bacs",e:"🦝",b:"12 vagues · protège les bacs",cap:CORE.CAP,
  r:"Des ratons laveurs, des mouffettes et même un ours veulent fouiller les bacs de la rue ! Place des défenses (lampe, arroseur, lance-balles) le long du chemin, améliore-les et lance les vagues quand tu es prêt. Tu as 10 vies : un envahisseur qui arrive aux bacs en fait perdre une (l’ours, trois). Ton score compte chaque envahisseur arrêté, chaque vague repoussée et un gros bonus si tu sauves les bacs. Pas de chrono : prends ton temps. Ta partie en cours est gardée sur ton appareil si tu quittes.",
  start:start
 });
})();
;
// ===== 📅 Mot du jour : l’écran (grille + clavier) et le classement des voisins. Les règles sont dans arcade_mot.js =====
(function(){
 "use strict";
 const AR=window.rmArcade,CORE=window.rmArcadeCore&&window.rmArcadeCore.mot;
 if(!AR||!CORE)return;
 const LSK="rm_arc_mot_v1";
 const RM=(()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}})();
 const esc=s=>{try{return escapeHTML(String(s==null?"":s))}catch(e){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};
 const isObj=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
 const player=()=>{try{return window.rmJeux&&window.rmJeux.player?window.rmJeux.player():null}catch(e){return null}};
 const uname=id=>{const u=(state.users||[]).find(x=>x&&x.id===id);return u&&u.name?u.name:"un voisin"};
 const isF=u=>window.rmIsFriend?window.rmIsFriend(u):(!!u&&u.realm==="amis");
 const toast=t=>{try{showToast(t)}catch(e){}};
 const persist=()=>{try{saveState()}catch(e){}};
 const nowMs=()=>(+window.__motNow>0?+window.__motNow:Date.now()); // __motNow : seulement pour les tests
 const today=()=>CORE.dayIdx(nowMs());
 const lsGet=()=>{try{const o=JSON.parse(localStorage.getItem(LSK)||"null");return isObj(o)?o:null}catch(e){return null}};
 const lsSet=o=>{try{localStorage.setItem(LSK,JSON.stringify(o))}catch(e){}};
 const group=()=>{if(!isObj(state.sc))state.sc={};if(!isObj(state.sc.mot))state.sc.mot={};return state.sc.mot};
 const entry=id=>CORE.norm(group()[id])||{m:"",z:0};
 const ord=n=>n===1?"1<sup>er</sup>":n+"<sup>e</sup>";
 const live=()=>new Set((state.users||[]).filter(u=>u&&u.status==="approved"&&!isF(u)).map(u=>u.id));
 // ----- classements -----
 function table(){
  const t=today(),wd=CORE.dow(nowMs()),L=live(),g=isObj(state.sc&&state.sc.mot)?state.sc.mot:{};
  return Object.keys(g).filter(id=>L.has(id)).map(id=>{
   const e=CORE.norm(g[id]);if(!e)return null;
   return{id:id,pts:CORE.week(e,t,wd),st:CORE.streak(e,t),td:CORE.dig(e,t)>0,e:e};
  }).filter(Boolean);
 }
 function boardHTML(m){
  const R=table(),col=(title,rows,unit)=>{
   let h='<div class="arc-col"><h4>'+title+'</h4>';
   if(!rows.length)return h+'<p class="jx-hint2">Personne pour l’instant.</p></div>';
   const li=(r,i)=>'<li'+(r.id===m.id?' class="me"':'')+'><span class="arc-pos">'+ord(i+1)+'</span><b>'+esc(uname(r.id))+(r.id===m.id?" (toi)":"")+(r.td?' <span title="A joué aujourd’hui">✓</span>':"")+'</b><span class="arc-v">'+unit(r)+'</span></li>';
   h+='<ol class="arc-rank">'+rows.slice(0,5).map(li).join("")+'</ol>';
   const mi=rows.findIndex(r=>r.id===m.id);
   if(mi>=5)h+='<ol class="arc-rank arc-mine"><li class="me"><span class="arc-pos">'+ord(mi+1)+'</span><b>Toi</b><span class="arc-v">'+unit(rows[mi])+'</span></li></ol>';
   return h+'</div>';
  };
  const wk=R.filter(r=>r.pts>0).sort((a,b)=>b.pts-a.pts||b.st-a.st),sr=R.filter(r=>r.st>0).sort((a,b)=>b.st-a.st||b.pts-a.pts);
  return'<div class="arc-cols">'+col("📅 Cette semaine",wk,r=>r.pts)+col("🔥 Séries",sr,r=>r.st+(r.st>1?" jours":" jour"))+'</div>'+
   '<p class="jx-hint2">Un mot par jour, le même pour tous. Gagner vaut de 60 points (1<sup>er</sup> essai) à 10 points (6<sup>e</sup>). Les scores sont sur l’honneur et apparaissent chez les autres voisins après la synchronisation (environ une minute).</p>';
 }
 function note(m){
  const t=today(),e=entry(m.id),d=CORE.dig(e,t),s=CORE.streak(e,t),w=CORE.wordAt(t);
  const sr=s>0?' · série en cours : <b>🔥 '+s+' jour'+(s>1?"s":"")+'</b>':"";
  if(d>=1&&d<=6)return'Aujourd’hui : trouvé en <b>'+d+' essai'+(d>1?"s":"")+'</b> (+'+CORE.pts(d)+' points)'+sr+'. Reviens demain pour le prochain mot !';
  if(d===7)return'Aujourd’hui : raté, le mot était <b>'+esc(w.d.toUpperCase())+'</b>. Un nouveau mot demain !';
  return'Pas encore joué aujourd’hui : 6 essais pour trouver le mot de 5 lettres'+sr+'.';
 }
 // ----- l’écran -----
 const ROWS=["AZERTYUIOP","QSDFGHJKLM","WXCVBN"];
 function start(host,api){
  const m=player(),uid=m&&m.id||"",t=today(),W=CORE.wordAt(t);
  const prior=CORE.dig(entry(uid),t);
  let g=[],cur="",busy=false,done=false,stat={},dead=false,tmo=[];
  const sv=lsGet();
  if(sv&&sv.u===uid&&sv.d===t&&Array.isArray(sv.g)&&sv.g.length<=6&&sv.g.every(x=>typeof x==="string"&&/^[A-Z]{5}$/.test(x)))g=sv.g.slice();
  host.innerHTML='<div class="mot-wrap"><div class="mot-grid" role="group" aria-label="Grille : 6 essais de 5 lettres">'+
   [0,1,2,3,4,5].map(r=>'<div class="mot-row">'+[0,1,2,3,4].map(c=>'<div class="mot-c" data-r="'+r+'" data-c="'+c+'"></div>').join("")+'</div>').join("")+'</div>'+
   '<p class="mot-msg" role="status" aria-live="polite"></p>'+
   '<div class="mot-kb" role="group" aria-label="Clavier">'+ROWS.map((r,i)=>'<div class="mot-kr">'+(i===2?'<button type="button" class="mot-k mot-w" data-k="ENTER">Entrer</button>':'')+r.split("").map(c=>'<button type="button" class="mot-k" data-k="'+c+'">'+c+'</button>').join("")+(i===2?'<button type="button" class="mot-k mot-w" data-k="BACK" aria-label="Effacer">⌫</button>':'')+'</div>').join("")+'</div></div>';
  const cell=(r,c)=>host.querySelector('.mot-c[data-r="'+r+'"][data-c="'+c+'"]');
  const msg=host.querySelector(".mot-msg");
  const say=s=>{msg.textContent=s||""};
  const animOn=()=>!RM&&window.__motAnim!==0;
  function paintRow(r,word,res,anim){
   for(let c=0;c<5;c++){
    const e=cell(r,c);e.textContent=word[c]||"";e.className="mot-c"+(word[c]?" f":"");
    if(res){e.classList.add("rv",res[c]);if(anim)e.style.animationDelay=(c*0.22)+"s";else e.style.animation="none"}
   }
  }
  function keyPaint(){
   host.querySelectorAll(".mot-k[data-k]").forEach(b=>{const k=b.dataset.k;b.classList.remove("v","j","x");if(stat[k])b.classList.add(stat[k])});
  }
  const rank={x:1,j:2,v:3};
  function addStat(word,res){for(let i=0;i<5;i++){const k=word[i];if(!stat[k]||rank[res[i]]>rank[stat[k]])stat[k]=res[i]}}
  function typing(){paintRow(g.length,cur,null,false)}
  // état d’avant : on redessine les essais déjà faits
  g.forEach((w,i)=>{const res=CORE.grade(w,W.n);paintRow(i,w,res,false);addStat(w,res)});
  keyPaint();
  function emojiGrid(){return g.map(w=>CORE.grade(w,W.n).map(x=>x==="v"?"🟩":x==="j"?"🟨":"⬛").join("")).join("<br>")}
  function finish(){
   if(done)return;done=true;
   const win=g.length>0&&g[g.length-1]===W.n,tries=win?g.length:7;
   host.classList.add("mot-done");
   // on enregistre une seule fois (une fois le résultat connu), même si la page est rechargée ensuite
   if(prior===0&&uid){
    const grp=group(),e=CORE.setDay(grp[uid],t,tries);grp[uid]=e;persist();
   }
   const shown=prior>0?prior:tries,sw=shown<=6;
   const html='<div class="mot-res"><b>'+(sw?'🎉 Bravo ! Trouvé en '+shown+' essai'+(shown>1?"s":"")+' · +'+CORE.pts(shown)+' points':'😅 Raté pour aujourd’hui')+'</b><span>Le mot du jour était <b>'+esc(W.d.toUpperCase())+'</b>.</span>'+(g.length?'<div class="mot-emo" aria-hidden="true">'+emojiGrid()+'</div>':'')+'<span>Reviens demain pour un nouveau mot.</span></div>';
   api.done(sw?CORE.pts(shown):0,{html:html});
  }
  function submit(){
   if(busy||done)return;
   if(cur.length<5){say("Il manque des lettres");const r=host.querySelector('.mot-row:nth-child('+(g.length+1)+')');if(r&&animOn()){r.classList.remove("no");void r.offsetWidth;r.classList.add("no")}return}
   const w=cur,res=CORE.grade(w,W.n),r=g.length;
   g.push(w);cur="";say("");
   lsSet({u:uid,d:t,g:g});
   paintRow(r,w,res,animOn());addStat(w,res);
   const ending=(w===W.n||g.length>=6),wait=animOn()?1300:0;
   busy=true;
   tmo.push(setTimeout(()=>{busy=false;keyPaint();if(ending&&!dead)finish()},wait));
  }
  function press(k){
   if(done||busy||dead)return;
   if(k==="ENTER")return submit();
   if(k==="BACK"){if(cur.length){cur=cur.slice(0,-1);say("");typing()}return}
   if(/^[A-Z]$/.test(k)&&cur.length<5){cur+=k;say("");typing()}
  }
  host.addEventListener("mousedown",e=>{if(e.target.closest(".mot-k"))e.preventDefault()});
  host.addEventListener("click",e=>{const b=e.target.closest(".mot-k");if(b){press(b.dataset.k);try{b.blur()}catch(x){}}});
  function onKey(e){
   if(dead||e.ctrlKey||e.metaKey||e.altKey)return;
   const tg=e.target&&e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(e.target&&e.target.isContentEditable))return;
   if(!api.visible())return;
   if(e.key==="Enter"){e.preventDefault();press("ENTER")}
   else if(e.key==="Backspace"){e.preventDefault();press("BACK")}
   else if(e.key&&e.key.length===1){const k=CORE.strip(e.key);if(/^[A-Z]$/.test(k)){e.preventDefault();press(k)}}
  }
  document.addEventListener("keydown",onKey);
  function stop(){dead=true;tmo.forEach(clearTimeout);document.removeEventListener("keydown",onKey);if(AR.cur&&AR.cur.mot===host)AR.cur=null}
  // le jour est déjà joué (ou la grille est déjà finie) : on montre le résultat
  const full=g.length>0&&(g[g.length-1]===W.n||g.length>=6);
  if(prior>0||full){setTimeout(()=>{if(!dead)finish()},0)}
  else{try{host.scrollIntoView({block:"start"})}catch(e){}}
  AR.cur={mot:host,day:t,answer:W.n,get g(){return g},get done(){return done}};
  return{stop:stop};
 }
 // ----- outils de l’administrateur -----
 function adminRows(){
  const t=today(),wd=CORE.dow(nowMs()),L=live(),g=isObj(state.sc&&state.sc.mot)?state.sc.mot:{};
  return Object.keys(g).filter(id=>L.has(id)).map(id=>{
   const e=CORE.norm(g[id]);if(!e)return null;const s=CORE.stats(e,t);
   if(!s.played)return null;
   return{id:id,txt:s.played+" jour"+(s.played>1?"s":"")+" joué"+(s.played>1?"s":"")+" · semaine "+CORE.week(e,t,wd)+" pts · série "+CORE.streak(e,t)};
  }).filter(Boolean);
 }
 function adminAct(a,id,V){
  const g=group(),z=today()+1;
  if(a==="a-sc-del"){g[id]=CORE.norm({m:"",z:z});toast("Les résultats de "+uname(id)+" ont été retirés.");return true}
  if(V.ask!=="sc0mot"){V.ask="sc0mot";V.adm=true;setTimeout(()=>{if(V.ask==="sc0mot"){V.ask="";try{window.rmJeux.render(true)}catch(e){}}},4000);return"ask"}
  V.ask="";
  Object.keys(g).forEach(uid=>{g[uid]=CORE.norm({m:"",z:z})});
  toast("Le classement a été remis à zéro.");return true;
 }
 AR.register({
  k:"mot",n:"Mot du jour",e:"📅",b:"1 mot par jour · 6 essais",cap:1,daily:true,
  r:"Chaque jour, un mot de 5 lettres à trouver en 6 essais, le même pour tous les voisins. Après chaque essai : une case verte = bonne lettre au bon endroit, jaune = la lettre est dans le mot mais ailleurs, grise = elle n’y est pas. Tu peux écrire n’importe quelle suite de 5 lettres (le jeu ne vérifie pas les mots). Un seul essai de 6 par jour : ta partie est gardée sur ton appareil si tu quittes. Gagner rapporte de 60 points (du premier coup) à 10 points, et les jours gagnés de suite forment une série 🔥.",
  modeTitle:"Le mot d’aujourd’hui",playLabel:"▶ Jouer le mot du jour",
  note:note,boardHTML:boardHTML,adminRows:adminRows,adminAct:adminAct,
  sigOf:e=>{const n=CORE.norm(e);return n?(n.m.length*7+n.z+(n.m.match(/[1-7]/g)||[]).length*13+(n.m.split("").reduce((a,c)=>a+(+c||0),0)))%100003:0},
  hooks:{norm:CORE.norm,merge:CORE.merge,dead:(e,now)=>CORE.dead(e,CORE.dayIdx(now))},
  start:start
 });
})();
