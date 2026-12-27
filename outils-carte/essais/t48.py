# la voiturette de golf
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8871,larg=1180,haut=660);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])))
        await ev("()=>__j.allerGolf()");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05)}")
        # les sentiers des neuf trous : jamais dans l'eau, le sable ni sur le vert
        r=await ev("()=>{const G=__j.golf,o=[];for(let i=0;i<9;i++){G.allerTrou(i);const h=G.charger1(),P=h.sentier,m=P.filter(q=>['eau','sable','vert','frange'].includes(h.sorte(...q))).length;let pas=0;for(let j=1;j<P.length;j++)pas=Math.max(pas,Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));o.push([i+1,P.length,m,+pas.toFixed(1),P.at(-1).map(Math.round),Math.round(Math.max(...P.map(q=>Math.abs(q[0]))))])}return o}");print(r);ok('les neuf sentiers sont au sec',all(q[2]==0 and q[3]<6 for q in r),r)
        await ev("()=>{__j.golf.commencer();__j.avancer(6,.05);__j.golf.etat.vent=[0,0];__j.golf.frapper(.95,0);let g=0;while(__j.golf.etat.e!=='kart'&&g++<900)__j.avancer(1,.05)}")
        r=await ev("()=>{const J=__j.golf.etat;return[J.e,J.k.but,Math.round(J.k.total),document.body.className,document.getElementById('golf').className]}");ok('après un long coup : dans la voiturette',r[0]=='kart' and r[1]=='balle',r)
        await ev("()=>{__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path='/tmp/k1.jpg',type='jpeg',quality=84)
        # au clavier : la flèche avance pour vrai, pis tourne
        await p.keyboard.down('ArrowUp');r=await ev("()=>{const k=__j.golf.kart,x=k.position.x,z=k.position.z,c=k.userData.c;__j.avancer(60,.05);return[Math.hypot(k.position.x-x,k.position.z-z),__j.golf.etat.k?.v,c]}");ok('au clavier : ça avance, autour de 25 à 36 km/h',r[0]>8 and 5<r[1]<10.5,r)
        await p.keyboard.down('ArrowLeft');r=await ev("()=>{const k=__j.golf.kart,c=k.userData.c;__j.avancer(20,.05);return[c,k.userData.c]}");await p.keyboard.up('ArrowLeft');await p.keyboard.up('ArrowUp');import math;d=math.atan2(math.sin(r[1]-r[0]),math.cos(r[1]-r[0]));ok('la flèche gauche tourne à gauche',d>.4,r)
        await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/k2.jpg',type='jpeg',quality=84)
        # un pilote (moi) vise la balise
        P="""()=>{const G=__j.golf,T=__j.touches;let g=0;const b=G.etat.k?.but,n0=G.trouN();while(G.etat.e==='kart'&&G.etat.k&&G.etat.k.but===b&&!G.etat.k.fige&&g++<1800){const k=G.kart,q=G.etat.k.q,h=G.charger1();let t=q;const d=Math.hypot(q[0]-k.position.x,q[1]-k.position.z);if(d>26){const[,a]=h.surSentier(k.position.x,k.position.z),[,c]=h.surSentier(...q);if(Math.abs(a-c)>6)t=h.sentier[a+Math.sign(c-a)*5]}let e=Math.atan2(t[0]-k.position.x,t[1]-k.position.z)-k.userData.c;e=Math.atan2(Math.sin(e),Math.cos(e));T.a=1;T.g=e>.07?1:0;T.d=e<-.07?1:0;__j.avancer(1,.05)}T.a=T.g=T.d=0;return[g*.05,G.etat.e,G.etat.k?.but,b]}"""
        r=await ev(P);print(r);ok('rendu à la balle, on débarque pis on vise',r[1]=='vise' and r[0]<45,r)
        await ev("()=>{__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path='/tmp/k3.jpg',type='jpeg',quality=84)
        r=await ev("()=>{const J=__j.golf.etat,k=__j.golf.kart;const d=Math.hypot(k.position.x-J.b.x,k.position.z-J.b.z);const c=[k.position.x,k.position.z];J.a;__j.golf.viserA(J.a+.5);__j.avancer(3,.05);return[d,Math.hypot(k.position.x-c[0],k.position.z-c[1])]}");ok('la voiturette reste stationnée quand on vise',r[0]>5 and r[1]<.05,r)
        # calé : on roule jusqu'au prochain trou
        await ev("()=>{const G=__j.golf,J=G.etat,H=G.charger1();J.b.x=H.trou[0]+.2;J.b.z=H.trou[1];J.b.y=H.haut(J.b.x,J.b.z);J.e='repos';J.pause=0;J.av={...J.b};J.coups=3;let g=0;while(G.etat.e!=='kart'&&g++<200)__j.avancer(1,.05)}")
        r=await ev("()=>[__j.golf.etat.e,__j.golf.etat.k?.but,document.querySelector('#golf .h').textContent]");ok('après le trou : en route vers le prochain départ',r[1]=='sortie' and 'trou 2' in r[2],r)
        r=await ev(P);await ev("()=>__j.avancer(10,.05)");q=await ev("()=>[__j.golf.trouN(),__j.golf.etat.e,__j.golf.etat.k?.but]");ok('au bout du sentier : le trou 2, encore en voiturette',q[0]==1 and q[1]=='kart' and q[2]=='depart',[r,q])
        await ev("()=>{__j.avancer(14,.05);__j.montrer()}");await p.screenshot(path='/tmp/k4.jpg',type='jpeg',quality=84)
        r=await ev(P);q=await ev("()=>[__j.golf.etat.e,__j.golf.etat.lie,__j.golf.etat.coups,document.body.classList.contains('caddie')]");ok('stationné au départ du trou 2',q[0]=='vise' and q[1]=='depart' and q[2]==0 and not q[3],[r,q])
        # Gaston chauffe tout seul, pis le bouton « tout de suite »
        for i in range(1,9):
            r=await ev("""i=>{const G=__j.golf;G.allerTrou(i);__j.avancer(2,.05);const J=G.etat,H=G.charger1(),s=H.seg[Math.round(H.seg.length*.62)];J.av={x:0,z:0,y:0};J.b.x=s[0];J.b.z=s[1];J.b.y=H.haut(...s);J.e='repos';J.pause=0;J.coups=1;__j.avancer(2,.05);if(G.etat.e!=='kart')return['pas de voiturette',G.etat.e,Math.hypot(...s)];G.etat.k.auto=true;let g=0,co=0;while(G.etat.e==='kart'&&g++<1500){__j.avancer(1,.05);co=Math.max(co,G.etat.k?.coince||0)}return[G.etat.e,+(g*.05).toFixed(1),+co.toFixed(1),Math.round(Math.hypot(...s))]}""",i);print(i+1,r)
            if r[0]!='pas de voiturette':ok(f'Gaston se rend à la balle, trou {i+1}',r[0]=='vise' and r[1]<60 and r[2]<2.3,r)
        r=await ev("()=>{const G=__j.golf,J=G.etat;J.av={x:0,z:0,y:0};J.e='repos';J.pause=0;J.b.x=0;J.b.z=60;__j.avancer(2,.05);document.getElementById('gvite').click();__j.avancer(2,.05);return[G.etat.e,document.body.classList.contains('caddie')]}");ok('« tout de suite » : on y est',r[0]=='vise' and not r[1],r)
        # quitter en pleine route
        r=await ev("()=>{const G=__j.golf,J=G.etat;J.av={x:0,z:0,y:0};J.e='repos';J.pause=0;__j.avancer(6,.05);const a=G.etat.e;document.querySelector('#golf .q').click();__j.avancer(6,.05);return[a,document.body.className,__j.persos.dehors.g.position.x,!!__j.persos.dehors.assis]}");ok('laisser faire en pleine route : tout est refermé',r[0]=='kart' and 'caddie' not in r[1] and 'golf' not in r[1] and not r[3],r)
        ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())
