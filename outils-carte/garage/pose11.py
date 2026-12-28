D='/home/claude/drift/jeu-essai/'
def ouvre(f):
    global t,F_;F_=f;t=open(D+f,encoding='utf-8').read()
def ferme():open(D+F_,'w',encoding='utf-8').write(t)
def r(a,b,c=1):
    global t
    n=t.count(a);assert n==c,(F_,n,a[:140]);t=t.replace(a,b)
ouvre('mecano.js')
r("function piece(k,vieux){const c=k+(vieux?'v':'');","function piece(k,vieux,cle=''){if(k==='pneus'&&/^moto/.test(cle))k='chenille';const c=k+(vieux?'v':'');")
r(" else if(k==='pneus'){"," else if(k==='chenille'){/* une chenille de motoneige, tendue en ovale */const n=44,L=.62,R_=.13,tot=4*L+2*PI*R_;for(let i=0;i<n;i++){let s=i/n*tot,y,z,a;if(s<2*L){z=-L+s;y=R_;a=0}else if(s<2*L+PI*R_){const q=(s-2*L)/R_;z=L+Math.sin(q)*R_;y=Math.cos(q)*R_;a=q}else if(s<4*L+PI*R_){z=L-(s-2*L-PI*R_);y=-R_;a=PI}else{const q=(s-4*L-PI*R_)/R_;z=-L-Math.sin(q)*R_;y=-Math.cos(q)*R_;a=PI+q}A.b(vieux?'fond':'pneu',.38,.014,tot/n*1.08,0,y,z,a);A.b(vieux?'fond':'pneu',.35,.034,.014,0,y+Math.cos(a)*.022,z+Math.sin(a)*.022,a)}}\n else if(k==='pneus'){")
t=t.replace("piece(pi,true)","piece(pi,true,p.cle)").replace("piece(pi,false)","piece(pi,false,p.cle)")
ferme()
ouvre('grandgarage.js')
r("['rep','🔩','Méca'],['lave','🧽','Laver'],['montre','✨','Montre']]","['rep','🔩','Méca'],['lave','🧽','Laver'],['montre','✨','Montre'],['essai','🏁','Essai']]")
r("[['ver','📋','Versions'],['pein','🎨','Peinture'],['mod','⚙️','Modifier'],['cons','🎯','Conseils'],['dyno','📈','Dyno'],","[['ver','📋','Versions'],['mod','⚙️','Modifier'],['pein','🎨','Peinture'],['cons','🎯','Conseils'],['dyno','📈','Dyno'],")
r("#ggar .o{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}","#ggar .o{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:5px}#ggar .li2{display:grid;gap:6px}#ggar .li2 button{display:grid;grid-template-columns:1fr auto;gap:1px 10px;text-align:left;padding:10px 12px;line-height:1.3}#ggar .li2 small{grid-column:1;opacity:.72;font-weight:500}#ggar .li2 em{font-style:normal;color:#ffcf5a;grid-row:1/3;grid-column:2;align-self:center;font-size:12.5px}#ggar table{width:100%;border-collapse:collapse;font-size:13px}#ggar td,#ggar th{padding:5px 6px;text-align:left;border-bottom:1px solid #ffffff14}#ggar th{opacity:.6;font-weight:600;font-size:12px}#ggar td:last-child{text-align:right;font-weight:800}")
r("  else if(page==='lave'){const sur=","""  else if(page==='essai'){const L=k.essai?.lieux(cle)||[],H=lireJ('chezmoi_essais',{})[cle]||[];c.append(el('div','Choisis où tu veux l’essayer. Il part tel quel, avec les réglages que t’as là. Quand t’as fini, « Retour au garage » te ramène ici.'));const g_=el('div',null,'li2');for(const[id,n,s,ch]of L){const b=el('button');b.dataset.essai=id;b.append(el('b',n),el('small',s));if(ch)b.append(el('em',ch));b.onclick=()=>partirEssai(p,id);g_.append(b)}c.append(g_);
   if(H.length){c.append(el('b','Tes essais avec ce char'));const T=el('table'),h=el('tr');for(const q of['Où','Version','Meilleur tour'])h.append(el('th',q));T.append(h);const mieux={};for(const q of H)if(q.t&&(!mieux[q.l]||q.t<mieux[q.l]))mieux[q.l]=q.t;for(const q of[...H].reverse().slice(0,8)){const r_=el('tr'),d=q.t?q.t-mieux[q.l]:0;r_.append(el('td',q.n),el('td',q.v),el('td',q.t?minute(q.t)+(d>.005?' (+'+d.toFixed(2).replace('.',',')+')':' 🏆'):'—'));if(q.t&&d<=.005)r_.lastChild.style.color='#7fe0a0';T.append(r_)}c.append(T)}}
  else if(page==='lave'){const sur=""")
r(" function modifier(p,pg='ver'){",""" const minute=t=>{const m=Math.floor(t/60);return m+':'+(t-m*60).toFixed(2).padStart(5,'0').replace('.',',')};
 /* l’essai libre : on embarque, on s’en va, pis on revient à la même place avec le temps */
 async function partirEssai(p,id){if(occ||visite)return;const v=nomVersion(p.cle);finModif(true);liberer(p);await embarquer(p,true);if(!k.auto())return;k.essai.partir(p.cle,id,v)}
 async function revenir(e){if(e.t||e.fait){const H=lireJ('chezmoi_essais',{}),L=H[e.cle]||(H[e.cle]=[]);L.push({l:e.id,n:e.nom,v:e.v,t:e.t?+e.t.toFixed(2):0});if(L.length>14)L.splice(0,L.length-14);garderJ('chezmoi_essais',H)}await entrer(retour||rRue(),false);const p=P.find(q=>q.cle===e.cle);if(!la||!p)return;const a=aCote(p);k.aller(X0+a[0],a[1],Math.atan2(p.x-a[0],p.z-a[1]));tScan=0;scan(k.position());dire(e.t?'🏁 '+e.nom+' : '+minute(e.t)+' avec « '+e.v+' »':'🏠 De retour au garage',4000);modifier(p,'essai')}
 function modifier(p,pg='ver'){""")
r("async function embarquer(p){","async function embarquer(p,muet){")
r("k.monter(g);dire('🚪 Roule","k.monter(g);if(!muet)dire('🚪 Roule")
r("return{SE,ME,","return{revenir,partirEssai,SE,ME,")
ferme()
ouvre('sauvegarde.js');r("'chezmoi_mecanique',","'chezmoi_mecanique','chezmoi_essais',");ferme()
ouvre('index.html')
r("ding,boucle:q=>pro.sons?.boucle(q),","ding,essai:{lieux:c=>lieuxEssai(c),partir:(...a)=>partirEssai(...a)},boucle:q=>pro.sons?.boucle(q),")
r("function retourMaison(){if(pret_)rendrePret();","function retourMaison(){if(essaiG){retourGarage();return}if(pret_)rendrePret();")
r("/* la course entre voisins : mon char,","""/* ---------- l’essai libre à partir du gros garage : on part avec, on revient avec le temps ---------- */
var essaiG=null;const lieuxEssai=c=>{const L=[],simple=SIMPLES.has(c),rude=/^(trail_|cote_)/.test(c)||BONS.includes(c)||/^moto/.test(c);if(!simple){let m={};try{m=JSON.parse(localStorage.getItem('chezmoi_circuit'))?.tours||{}}catch(e){}for(const[id,n,s,d]of pistes.CIRCUITS)L.push([id,n,s+' · '+d,m[id]?'🏆 '+Math.floor(m[id]/60)+':'+(m[id]%60).toFixed(2).padStart(5,'0').replace('.',','):''])}const lac_=['lac','🧊 Le lac gelé','glace vive · grand comme ça','']; const bois=['trail','🛞 Le chemin des poteaux','bouette, roches, ruisseau',''];if(rude)L.unshift(bois);L.push(lac_);return L};
async function partirEssai(cle,id,v){const nom=lieuxEssai(cle).find(q=>q[0]===id)?.[1].replace(/^\\S+ /,'')||id;essaiG={cle,id,nom,v,t:0,la:false,t0:performance.now()};bRet.hidden=false;try{if(id==='lac')await allerLac();else if(id==='trail')await allerTrail(null);else await allerCircuit(id,'essai');essaiG&&(essaiG.la=true)}catch(e){console.warn('essai',e)}}
const bRet=document.createElement('button');bRet.id='bretgar';bRet.textContent='🏠 Retour au garage';bRet.hidden=true;bRet.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:max(58px,env(safe-area-inset-top));z-index:8;background:#1f7a48;border:1px solid #6fd19a;padding:10px 16px;font-size:14px;border-radius:99px';bRet.onclick=()=>retourGarage();document.body.append(bRet);
function suivreEssai(){const e=essaiG;if(!e){if(!bRet.hidden)bRet.hidden=true;return}const x=persos.dehors.g.position.x;if(pistes.la()){const m=pistes.jeu?.mt;if(m&&m<1e8&&(!e.t||m<e.t))e.t=m}/* parti ailleurs par un autre chemin : l’essai est fini */if(e.la&&!enRoute&&!surCircuit(x)&&!surLac(x)&&!surTrail(x)){essaiG=null;bRet.hidden=true}}
async function retourGarage(){const e=essaiG;if(!e||enRoute)return;essaiG=null;bRet.hidden=true;e.fait=performance.now()-e.t0>15e3;lac.arreter();const g=char_.actif()?char_.objet():items.dehors.find(o=>o.userData.cle===e.cle&&!o.userData.pret);if(char_.actif())char_.debarquer();if(g){scenes.dehors.remove(g);const i=items.dehors.indexOf(g);if(i>=0)items.dehors.splice(i,1)}if(penteAv){pente=penteAv;penteAv=0}reposer();await grand_.revenir(e);sauver()}
/* la course entre voisins : mon char,""")
r("function majRue(dt){","function majRue(dt){suivreEssai();")
ferme()
