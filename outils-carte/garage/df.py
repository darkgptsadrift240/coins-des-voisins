exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        ok=[0,0]
        def T(n,v,x=''):
            ok[1]+=1;ok[0]+=bool(v);print('  ok ' if v else 'ÉCHEC',n,'' if v else x)
        b,p=await chezmoi(pw,900,560);ev=p.evaluate
        T('défi choisi',(d:=await ev("()=>__j.defi.defi")) and len(d)==5,d);print(d)
        await ev("()=>{document.getElementById('bdefi').click()}");await p.wait_for_timeout(300);await photo(p,'defi')
        T('carte ouverte',await ev("()=>!document.getElementById('defi').hidden"));await ev("()=>document.querySelector('#defi button').click()")
        s0=await ev("()=>__j.bourse.solde()")
        await ev("()=>{__j.defi.forcer('marche')}")
        r=await ev("()=>{const p=__j.persos.dehors.g.position,x=p.x;const D=__j.defi;let k=0;const q=p.clone();for(let i=0;i<400&&!D.etat.fini;i++){p.x+=6.5*Math.sin(i<200?1:-1)*.99;D.maj(1.01)}return D.etat}");T('marcher compte',r['fini'],r)
        T('points donnés',await ev("()=>__j.bourse.solde()")>=s0+150)
        await ev("()=>{__j.defi.forcer('kayak');__j.defi.fait('peche',3)}");T('un autre sport compte pas',not (await ev("()=>__j.defi.etat.fini")))
        await ev("()=>__j.defi.fait('kayak',400)");T('kayak réussi',await ev("()=>__j.defi.etat.fini"))
        T('gardé',await ev("()=>JSON.parse(localStorage.getItem('chezmoi_defi')).fini"))
        T('aucune erreur',not erreurs(),erreurs()[:3]);print(ok[0],'/',ok[1]);await b.close()
jouer(main)
