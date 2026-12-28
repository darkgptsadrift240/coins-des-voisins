exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720,prep="localStorage.setItem('chezmoi_saison','3');localStorage.removeItem('chezmoi_neige');");ev=p.evaluate
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(1500)
        await ev("()=>document.getElementById('bneige').click()");await ev("()=>__j.montrer()");await photo(p,'ra0')
        await ev("()=>document.getElementById('npelle').click()");await p.wait_for_timeout(4000)
        await ev("()=>{for(let i=0;i<30;i++)__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(400);await photo(p,'ra1')
        print(await ev("()=>document.getElementById('neige').innerText"))
        L=await ev("()=>__j.neige?__j.neige.reste().length+' '+JSON.stringify(__j.neige.reste().slice(0,3)):'pas de __j.neige'");print(L)
        await ev("""()=>{const t=__j.neige.reste(),q=t[Math.floor(t.length/3)];(P=>{P.g.position.x=q[0]-3.5;P.g.position.z=q[1];P.cap=Math.PI/2;if(P.yaw!==undefined)P.yaw=Math.PI/2})(__j.persos.dehors);for(let i=0;i<10;i++)__j.avancer(1,.05);__j.montrer()}""");await photo(p,'ra2')
        await p.keyboard.down('ArrowUp');await ev("()=>{for(let i=0;i<50;i++)__j.avancer(1,.05);__j.montrer()}");await p.keyboard.up('ArrowUp');await photo(p,'ra3')
        print(await ev("()=>document.getElementById('neige').innerText"))
        print(erreurs()[:3]);await b.close()
jouer(main)
