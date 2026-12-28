exec(open('/home/claude/drift/L.py').read())
QUOI=sys.argv[1:] or ['vue','lave','pein','montre']
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=25): await p.wait_for_function("f=>{__j.avancer(1,.05);return (0,eval)(f)}",arg=f,polling=110,timeout=s*1000)
        async def va(x,z,c,n=7):
            await ev("([x,z,c])=>{__j.voyager_(920+x,z,c)}",[x,z,c])
            for _ in range(n): await ev(A,2);await p.wait_for_timeout(90)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",50);await ev("()=>__j.grand.sansTrajet(true)");D=await ev("()=>__j.grand.D")
        if 'vue' in QUOI:
            await va(0,-D+52,3.1416);await photo(p,'s0');await va(0,-D+38,3.1416);await photo(p,'s1');await va(0,-D+22.5,3.1416);await photo(p,'s2');await va(1.2,-D+9.2,2.55);await photo(p,'s3');await va(-1,-D+8.8,-2.4);await photo(p,'s4');await va(0,-D+38,3.1416,3);await ev("()=>document.querySelector('#vact button:last-child').click()");await ev(A,2);await photo(p,'s5');await ev("()=>__j.grand.fermerPano()");print(await ev("()=>{__j.montrer&&0;return[__j.R.info.render.calls,__j.R.info.render.triangles]}"))
        async def amene(cle,q): await ev("([c,q])=>{const G=__j.grand;G.finir?.();document.getElementById('gfini')?.click();G.amener(G.places().find(p=>p.cle===c),q)}",[cle,q]);await att("__j.grand.modif()?.poste==='%s'"%q,40);await p.wait_for_timeout(500);await ev(A,6)
        if 'lave' in QUOI:
            await ev("()=>{const u=1;void u}");await amene('coupe','lave');await ev("()=>{const u=__j.grand.modif().g.userData.int.userData.usure;(u.embouer?u.embouer(.8):u.salir(.9))}");await ev(A,4);await photo(p,'v0')
            await ev("()=>document.getElementById('glcomplet').click()");await ev(A,44);await photo(p,'v1');await ev(A,72);await photo(p,'v2');await ev(A,95);await photo(p,'v3');await ev(A,140);await photo(p,'v4');e=await ev("()=>__j.grand.etatDe('coupe')");ok('propre après le lavage',not any('sale' in x for x in e),e)
        if 'pein' in QUOI:
            await amene('coupe','pein');await ev("()=>document.querySelector('#ggar [data-c=\"#ff5a1f\"]').click()");await ev("()=>document.getElementById('gpeinturer').click()");await ev(A,48);await photo(p,'p0');await ev(A,96);await photo(p,'p1');await ev(A,78);await photo(p,'p2');await ev(A,60);await photo(p,'p3');ok('nouvelle couleur',await ev("()=>__j.reglages?.coupe?.pc===parseInt('ff5a1f',16)+1||JSON.stringify(__j.grand.donner().veh.coupe)"),await ev("()=>JSON.stringify(__j.grand.donner().veh.coupe)"))
        if 'montre' in QUOI:
            await amene('turbo','montre');await ev(A,50);await photo(p,'m0');await ev(A,150);await photo(p,'m1');await ev(A,140);await photo(p,'m2');await ev(A,170);await photo(p,'m3');print(await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"))
            await ev("()=>document.getElementById('gplace').click()");await p.wait_for_timeout(700);await ev(A,10);ok('remis à sa place',await ev("()=>{const q=__j.grand.places().find(q=>q.cle==='turbo');return !q.poste&&Math.abs(q.x)>5}"))
        ok('aucune erreur',not erreurs(),erreurs()[:5]);print(sum(B),'/',len(B));await b.close()
jouer(main)
