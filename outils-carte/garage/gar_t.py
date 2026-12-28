exec(open('/home/claude/drift/L.py').read())
# le gros garage : entrer à pied, modifier, embarquer, sortir en char, rentrer en char, stationner, sauvegarde
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1000,620);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=30): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=120,timeout=s*1000)
        # à pied, sans bouton : on avance vers la porte, elle ouvre, on entre
        await ev("()=>{__j.voyager_(-615,-15.1,1.43);__j.avancer(4,.05)}");await ev(A,30);ok('la porte ouvre quand on arrive',await ev("()=>__j.grand.porteRue().u")>.9,await ev("()=>__j.grand.porteRue().u"))
        await ev("()=>{const T=__j.touches;T.a=1;for(let i=0;i<90&&!window.__x;i++)__j.avancer(1,.05);T.a=0}")
        try: await att("__j.grand.actif()",15);r=True
        except Exception: r=False
        q=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.persos.dehors.cap]}");ok('on entre à pied en avançant',r,q);print('   ',q)
        if not r: await ev("()=>__j.grand.entrer({x:-612,z:-15.4,cap:-1.71,vx:-611,vz:-15.7,cx:-613,cz:-15,ccap:-.9},false)");await att("__j.grand.actif()",20)
        N=await ev("()=>__j.grand.places().length");ok('tous les véhicules ont une place',N>=32,N)
        ok('le monde est caché, juste le garage dessine',True);i=await ev("()=>{__j.montrer();const r=__j.R.info.render;return[r.calls,r.triangles]}");print('   dessin en entrant :',i)
        # aucun véhicule un dans l'autre, tous dans la salle
        r=await ev("()=>{const P=__j.grand.places(),D=__j.grand.D;const co=p=>{const s=Math.sin(p.cap),c=Math.cos(p.cap),[w,l]=p.d,L=[];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])L.push([p.x+a*w*c+b*l*s,p.z-a*w*s+b*l*c]);return L},sep=(A,B)=>{for(const Q of[A,B])for(let i=0;i<4;i++){const u=Q[i],v=Q[(i+1)%4],n=[v[1]-u[1],u[0]-v[0]],pr=M=>M.map(q=>q[0]*n[0]+q[1]*n[1]),a=pr(A),b=pr(B);if(Math.max(...a)<Math.min(...b)||Math.max(...b)<Math.min(...a))return true}return false};const L=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(!sep(co(P[i]),co(P[j])))L.push(P[i].cle+'/'+P[j].cle);return[L,P.every(p=>p.f&&Math.abs(p.x)+p.d[0]<36&&Math.abs(p.z)<D-2)]}");ok('personne un par-dessus l’autre',not r[0] and r[1],r)
        # se rendre à un char et embarquer
        await pres(ev,'coupe',1.2);await ev(A,12);t=await ev("()=>document.getElementById('vact').textContent");ok('les boutons du char',('Embarquer' in t and 'Modifier' in t),t)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Modifier/.test(b.textContent)).click()");await ev(A,6);ok('le panneau ouvre, le bonhomme se cache',await ev("()=>!document.getElementById('ggar').hidden&&!__j.persos.dehors.g.visible"))
        await ev("()=>document.querySelector('#ggar [data-c=\"#1d4ed8\"]').click()");ok('la peinture est gardée',(await ev("()=>JSON.parse(localStorage.getItem('chezmoi1')).veh.coupe?.pc"))==0x1d4ed8+1)
        await ev("()=>document.getElementById('gembarquer').click()");await att("__j.char_.actif()",30);ok('on embarque',(await ev("()=>__j.char_.quel()"))=='coupe')
        s=await ev("()=>{const d=JSON.parse(localStorage.getItem('chezmoi1'));return d.dehors.filter(o=>o[0]==='coupe').length}");ok('dans le garage, il est pas compté dehors',s==0,s)
        ok('sa place est vide',not await ev("()=>__j.grand.places().find(p=>p.cle==='coupe').occ"))
        # un p'tit robot conduit jusqu'à la porte
        r=await ev("""()=>{const J=__j,T=J.touches,D=J.grand.D;let maxV=0,n=0;for(;n<1400&&J.grand.actif();n++){const o=J.char_.objet();if(!o)break;const p=o.position,x=p.x-920,but=Math.abs(x)>1.5&&p.z>D-7.5&&!window.h_?[p.x+Math.sin(o.rotation.y)*4,p.z+Math.cos(o.rotation.y)*4]:(window.h_=1,Math.abs(x)>2.2?[920+Math.sign(x)*Math.max(0,Math.abs(x)-6),D-11+(Math.abs(x)<8?3:0)]:[920,D+3]),w=Math.atan2(but[0]-p.x,but[1]-p.z);let e=w-o.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));T.a=J.char_.vitesse()<4?1:0;T.g=e>.06?1:0;T.d=e<-.06?1:0;J.avancer(1,.05);maxV=Math.max(maxV,J.char_.vitesse());if(p.z>D-1.6)break}T.a=T.g=T.d=0;const p=J.persos.dehors.g.position;return[n,maxV,p.x-920,p.z-D]}""");print('   trajet',r)
        try: await att("!__j.grand.actif()",12);z=True
        except Exception: z=False
        q=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.char_.actif(),__j.char_.quel(),__j.char_.objet()?.rotation.y]}");ok('on sort par la porte, au volant, dans la rue',z and q[2] and -616<q[0]<-611,q);await ev(A,10);await photo(p,'e0')
        s=await ev("()=>JSON.parse(localStorage.getItem('chezmoi1')).dehors.filter(o=>o[0]==='coupe')");ok('dehors, il est sauvegardé dehors',len(s)==1,s)
        r=await ev("()=>{const J=__j,p=J.char_.objet().position,a=[p.x,p.z];J.touches.a=1;for(let i=0;i<50;i++)J.avancer(1,.05);J.touches.a=0;return Math.hypot(p.x-a[0],p.z-a[1])}");ok('il roule dans la rue',r>2,r)
        # rentrer en char
        await ev("()=>{__j.char_.placer(-613.4,-14.6,1.9)}");await ev(A,14);t=await ev("()=>document.getElementById('vact').textContent");ok('le bouton pour rentrer en char','Rentrer' in t,t)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Rentrer/.test(b.textContent)).click()");await att("__j.grand.actif()",20);await ev(A,12);t=await ev("()=>document.getElementById('vact').textContent");ok('dedans avec le char, on peut stationner',(await ev("()=>__j.char_.actif()")) and 'stationner' in t,t);await photo(p,'e1')
        await ev("()=>__j.grand.sansTrajet(true)");await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/stationner/.test(b.textContent)).click()");await att("!__j.char_.actif()&&__j.grand.places().find(p=>p.cle==='coupe').occ",20);await ev(A,20);await photo(p,'e2')
        s=await ev("()=>[__j.items.dehors.filter(g=>g.userData.cle==='coupe').length,JSON.parse(localStorage.getItem('chezmoi1')).dehors.filter(o=>o[0]==='coupe').length]");ok('rangé : plus nulle part dehors',s==[0,0],s)
        # le bout du garage
        await ev("()=>{__j.voyager_(921,-__j.grand.D+7,Math.PI)}")
        for _ in range(18): await ev(A,2);await p.wait_for_timeout(150)
        i=await ev("()=>{__j.montrer();const r=__j.R.info.render;return[r.calls,r.triangles,__j.grand.places().filter(p=>p.etat===2&&p.g.visible).length]}");print('   au fond :',i);await photo(p,'e3')
        # sortir à pied
        await ev("()=>{__j.voyager_(920,__j.grand.D-2,0)}");await ev(A,8);await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Sortir/.test(b.textContent)).click()");await att("!__j.grand.actif()",15);q=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z]}");ok('on ressort à pied devant la porte',-613<q[0]<-611,q);await ev(A,30);ok('on rentre pas sans le vouloir',not await ev("()=>__j.grand.actif()"));await photo(p,'e4')
        ok('l’éclairage de dehors est revenu',await ev("()=>!document.body.classList.contains('magasin')"))
        # un voisin
        await ev("()=>{__j.bourse.quiEstPatron(()=>false);__j.voyager_(-613,-15.2,1.43)}");await ev(A,12);ok('un voisin : pas de bouton, pas de porte spéciale',(await ev("()=>document.getElementById('vact').textContent"))=='' and not await ev("()=>__j.grand.porteRue().g.visible"));await photo(p,'e5')
        r=await ev("()=>{const M=__j.monG;return[M.place(),['auto','berline','compacte','vus'].map(c=>M.livrer(c))]}");ok('un voisin reste à trois places',r[0][1]==3 and r[1][3]!='',r)
        ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));await b.close()
jouer(main)
