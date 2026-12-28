exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40);await ev("()=>__j.grand.sansTrajet(true)");D=await ev("()=>__j.grand.D")
        await ev("()=>{localStorage.setItem('x',1);__j.voyager_(920,-__j.grand.D+27,Math.PI)}")
        for _ in range(8): await ev(A,2);await p.wait_for_timeout(110)
        await photo(p,'l0')
        # abîmer pis réparer
        await ev("()=>{const G=__j.grand;G.monterLift(G.places().find(q=>q.cle==='coupe'))}");await att("__j.grand.modif()?.lift",30);await ev(A,60)
        ok('sur le lift, monté',await ev("()=>__j.grand.lift().haut")>1);await photo(p,'l1')
        await ev("()=>{const u=__j.grand.lift().p.g.userData.int.userData.usure;for(let i=0;i<4;i++)u.cogner(.6,.8,.9);u.cogner(-.7,-.5,.8)}");e=await ev("()=>__j.grand.etatDe('coupe')");ok('les bosses se voient dans l’état',len(e)>0,e)
        await ev("()=>document.getElementById('gfini').click()");await ev("()=>{const G=__j.grand;G.modifier(G.lift().p,'rep')}");await ev("()=>document.getElementById('grtout').click()");await ev(A,30);await photo(p,'l2');await ev(A,80);e=await ev("()=>__j.grand.etatDe('coupe')");ok('réparé au complet',e==[],e)
        await ev("()=>document.getElementById('gliftx').click()");await p.wait_for_timeout(700);await ev(A,10);ok('remis à sa place',await ev("()=>!__j.grand.lift().p&&__j.grand.places().find(q=>q.cle==='coupe').z>10"))
        # dyno au fond, trois courbes
        await ev("()=>{const G=__j.grand;G.monterDyno(G.places().find(q=>q.cle==='turbo'))}");await att("__j.grand.modif()?.dyno",30)
        await ev("()=>document.getElementById('glancer').click()");await ev(A,195)
        await ev("()=>{document.querySelector('#ggar [data-page=cons]').click();document.querySelector('#ggar [data-style=route]').click();document.getElementById('gconseil').click();document.getElementById('gconsgarde').click();document.querySelector('#ggar [data-page=dyno]').click();document.getElementById('glancer').click()}");await ev(A,195)
        await ev("()=>{document.querySelector('#ggar [data-page=cons]').click();document.querySelector('#ggar [data-style=drag]').click();document.getElementById('gconseil').click();document.getElementById('gconsgarde').click();document.querySelector('#ggar [data-page=dyno]').click();document.getElementById('glancer').click()}");await ev(A,195)
        r=await ev("()=>{const d=__j.grand.dyno();return[d.or.f.hp,d.av?.f.hp,d.cur.f.hp]}");ok('origine, avant, maintenant',r[0]<r[1]<r[2],r);await photo(p,'l3')
        # le panneau
        w0=await ev("()=>document.getElementById('ggar').getBoundingClientRect().width");await ev("()=>document.querySelector('#ggar [data-taille=\"1\"]').click()");w1=await ev("()=>document.getElementById('ggar').getBoundingClientRect().width");ok('le panneau grossit',w1>w0+60,[w0,w1]);await photo(p,'l4')
        x=await ev("()=>{const r=document.querySelector('#ggar .t').getBoundingClientRect();return[r.left+60,r.top+15]}");await p.mouse.move(*x);await p.mouse.down();await p.mouse.move(x[0]-300,x[1]+60,steps=5);await p.mouse.up();r=await ev("()=>{const r=document.getElementById('ggar').getBoundingClientRect();return[r.left,r.top,JSON.parse(localStorage.getItem('chezmoi_panneau'))]}");ok('le panneau se déplace pis se souvient',r[1]>40 and r[2]['y']>40,r)
        x=await ev("()=>{const r=document.querySelector('#ggar .coin').getBoundingClientRect();return[r.left+12,r.top+12]}");a=await ev("()=>document.getElementById('ggar').getBoundingClientRect().width");await p.mouse.move(*x);await p.mouse.down();await p.mouse.move(x[0]+140,x[1]-40,steps=5);await p.mouse.up();c=await ev("()=>document.getElementById('ggar').getBoundingClientRect().width");ok('le coin le rapetisse',c<a-80,[a,c])
        await ev("()=>document.getElementById('gdescendre').click()");await p.wait_for_timeout(700);await ev(A,6)
        await ev("()=>{const q=__j.grand.places().find(q=>q.cle==='turbo'),s=Math.sin(q.cap),k=Math.cos(q.cap);__j.voyager_(920+q.x+s*(q.d[1]+1.6),q.z+k*(q.d[1]+1.6),Math.atan2(-s,-k))}")
        for _ in range(8): await ev(A,2);await p.wait_for_timeout(80)
        t=await ev("()=>document.getElementById('vact').textContent");ok('les versions à choisir debout devant le char','D’origine' in t and 'Drag' in t and 'Balade' in t,t)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>b.textContent==='Balade').click()");await ev(A,8);ok('un clic change le char pis sa fiche',(await ev("()=>__j.grand.nomVersion('turbo')"))=='Balade');await photo(p,'l5')
        ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));await b.close()
jouer(main)
