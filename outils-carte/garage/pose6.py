D='/home/claude/drift/jeu-essai/'
def rep(f,L):
    t=open(D+f,encoding='utf-8').read()
    for a,b in L:
        n=t.count(a);assert n==1,(f,n,a[:110]);t=t.replace(a,b)
    open(D+f,'w',encoding='utf-8').write(t)
rep('grandgarage.js',[
 ("async function batir(){const banderoles=ranger();","const souffle=()=>new Promise(r=>setTimeout(r,la||occ?0:30));\n async function batir(){const banderoles=ranger();"),
 ("  /* les lignes des places, pis l’allée */","  await souffle();\n  /* les lignes des places, pis l’allée */"),
 ("  /* les rangées annoncées au-dessus de l’allée */","  await souffle();\n  /* les rangées annoncées au-dessus de l’allée */"),
 ("  banc(t,al,no);machines(zf);MD=","  await souffle();banc(t,al,no);await souffle();machines(zf);await souffle();MD="),
 ("  /* les housses : un seul objet pour toutes","  await souffle();\n  /* les housses : un seul objet pour toutes"),
 ("  P.forEach((p,i)=>drap(p,i));try{","  P.forEach((p,i)=>drap(p,i));await souffle();try{"),
 ("  /* ce que la peinture des chars réfléchit : les longs tubes du plafond */","  await souffle();\n  /* ce que la peinture des chars réfléchit : les longs tubes du plafond */"),
 (" const charger=()=>pret||("," /* d’avance, tranquillement, pendant que t’es chez vous : la salle se bâtit pis la carte graphique se prépare. La porte ouvre vite après */let chaud=0,tChez=0;async function prechauffer(){if(chaud||la||occ)return;chaud=1;try{await charger();await k.compiler(G)}catch(e){console.warn('garage d’avance',e)}chaud=2}\n const charger=()=>pret||("),
 ("await k.noircir(async()=>{await charger();const o=enChar?","const at=document.createElement('div');at.style.cssText='position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;color:#eef3ff;font:700 19px system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .3s';at.textContent='🚪 La porte ouvre…';document.body.append(at);const tA=setTimeout(()=>{at.style.opacity=1},700);const mar={d:performance.now()};await k.noircir(async()=>{await charger();mar.bati=performance.now();if(chaud!==2){await k.compiler(G);chaud=2}mar.compile=performance.now();const o=enChar?"),
 ("tScan=0;scan(k.position())});if(!deja&&!visite)","tScan=0;scan(k.position());mar.pret=performance.now()}).finally(()=>{clearTimeout(tA);at.remove()});temps={bati:Math.round(mar.bati-mar.d),compile:Math.round(mar.compile-mar.bati),entree:Math.round(mar.pret-mar.compile)};if(!deja&&!visite)"),
 ("function suivreFile(dt){const p=file;if(!p)return;p.t+=dt;if(p.g.getObjectByName('reserve')&&p.t<14)return;p.etat=2;file=null;tScan=0;try{mesurer(p)}catch(e){}p.g.visible=p.occ;","let temps=null;function suivreFile(dt){const p=file;if(!p)return;p.t+=dt;if(p.g.getObjectByName('reserve')&&p.t<14)return;/* la peinture se prépare en arrière, sans figer l’image */if(!p.cuit){p.cuit=1;const g=p.g;k.compiler(g).catch(()=>{}).then(()=>{if(p.g===g)p.cuit=2});return}if(p.cuit===1&&p.t<20)return;p.etat=2;file=null;tScan=0;try{mesurer(p)}catch(e){}p.g.visible=p.occ;"),
 ("p.g?.removeFromParent();p.g=null;p.etat=0;","p.g?.removeFromParent();p.g=null;p.cuit=0;p.etat=0;"),
 ("   if(!la){const s=patron()&&k.surRue(p.x)?","   if(!la&&!chaud&&patron()&&k.surRue(p.x)&&k.rue.pret()){tChez+=dt;if(tChez>5)prechauffer()}\n   if(!la){const s=patron()&&k.surRue(p.x)?"),
 ("return{monterDyno,","return{temps:()=>temps,chaud:()=>chaud,prechauffer,monterDyno,"),
 ("const combien=()=>petit?4:[12,9,7,5][Math.min(3,niv())],loin=()=>petit?11:[21,17,14,11][Math.min(3,niv())];","const combien=()=>petit?4:[12,9,7,5][Math.min(3,niv())],loin=()=>petit?11:[21,17,14,11.5][Math.min(3,niv())];"),
])
rep('index.html',[("montrerMoi:v=>{persos.dehors.g.visible=v},","montrerMoi:v=>{persos.dehors.g.visible=v},compiler:g=>R.compileAsync&&R.extensions.has('KHR_parallel_shader_compile')?R.compileAsync(g,cam,scenes.dehors):Promise.resolve(),")])
