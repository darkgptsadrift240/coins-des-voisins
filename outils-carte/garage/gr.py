exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        sa=(sys.argv+['3'])[1]
        b,p=await chezmoi(pw,1000,563,prep="localStorage.setItem('chezmoi_saison','"+sa+"');");ev=p.evaluate
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(80):
            await p.wait_for_timeout(400);await ev("()=>__j.avancer(1,.05)")
            if await ev("()=>window.f_"):break
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05)}")
        G=await ev("()=>__j.granges.liste()");print(len(G),[(round(g['x']),round(g['z']),round(g['t'],2),g['rue']) for g in G]);print(await ev("()=>{const p=__j.persos.dehors.g.position;return __j.granges.indice(p.x-7000,p.z)}"))
        import math
        for i in [int(x) for x in (sys.argv+['','0,1'])[2].split(',')] if len(sys.argv)>2 else [0,1]:
            g=G[i];s,c=math.sin(g['t']),math.cos(g['t'])
            await ev("([x,z,c])=>__j.voyager_(7000+x,z,c)",[g['x']+s*15+c*7,g['z']+c*15-s*7,g['t']+math.pi+.42])
            for _ in range(30): await ev("()=>{for(let i=0;i<4;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(260)
            await ev("()=>__j.montrer()");await photo(p,f'gr{i}a')
            await ev("([x,z,c])=>{const P=__j.persos.dehors;P.g.position.x=7000+x;P.g.position.z=z;P.cap=P.yaw=c;for(let i=0;i<30;i++)__j.avancer(1,.05)}",[g['char'][0]+s*3.9,g['char'][1]+c*3.9,g['t']+math.pi]);await photo(p,f'gr{i}b');print(i,await ev("()=>[JSON.stringify(__j.granges.etat()),document.getElementById('ract').textContent]"))
            await ev("()=>{const L=__j.granges.actions(__j.persos.dehors.g.position.x-7000,__j.persos.dehors.g.position.z);L[0]&&L[0][1]();for(let i=0;i<12;i++)__j.avancer(1,.05)}");await photo(p,f'gr{i}c')
            await ev("()=>{for(let i=0;i<30;i++)__j.avancer(1,.05)}");await photo(p,f'gr{i}d')
        print(erreurs()[:4]);await b.close()
jouer(main)
