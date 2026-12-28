exec(open('/home/claude/drift/L.py').read())
# les vues du char : vu.py chars vues  (0 poursuite 1 loin 2 capot 3 pare-chocs 4 interieur 5 cote 6 helico 7 tele)
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,coupe,glisse,panda,rotor,auto,camion,vus').split(',');VU=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '4').split(',')]
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate
        await ev("()=>{const s=document.createElement('style');s.textContent='#haut,#pad,.pad,#joy,#tbar,#ract,#vact,#mini,#tabl,#aide,#zoom,.dit,#dire{visibility:hidden!important}';document.head.append(s)}")
        async def att(f,s=25,pas=1): await p.wait_for_function("([f,n])=>{__j.avancer(n,.05);return (0,eval)(f)}",arg=[f,pas],polling=60,timeout=s*1000)
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.43);__j.avancer(20,.05);document.querySelector('#vact button').click()}");await att("__j.grand.actif()",40);await ev("()=>__j.grand.sansTrajet(true)")
        for c in QUI:
            try:
                await ev("c=>{const G=__j.grand;if(__j.char_.actif()){G.stationner()}}",c);await att("!__j.char_.actif()",20);await ev("()=>__j.avancer(6,.05)")
                await pres(ev,c,1.6);await att("__j.grand.places().find(p=>p.cle==='%s').etat===2"%c,30)
                await ev("c=>{const G=__j.grand;G.embarquer(G.places().find(p=>p.cle===c))}",c);await att("__j.char_.actif()",40);await ev("()=>{__j.char_.placer(920,2,Math.PI)}")
                h=await ev("()=>{const u=__j.char_.objet().userData.int;let H=null;u.traverse(q=>{if(!H&&q.userData.habitacle)H=1});return[!!H,!!u.userData.pentures]}")
                for v in VU:
                    await ev("v=>__j.voirC(v)",v)
                    for _ in range(14): await ev("()=>{__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(60)
                    await p.screenshot(path=f'/tmp/im/vu_{c}_{v}.jpg',type='jpeg',quality=86)
                print(c,'habitacle',h,await ev("()=>{const m=__j.cam,o=__j.char_.objet(),d=new m.position.constructor();m.getWorldDirection(d);let H=null;o.userData.int.traverse(q=>{if(!H&&q.userData.habitacle)H=q.userData.habitacle});const G=H?.G;return{oeil:[m.position.x-o.position.x,m.position.y,m.position.z-o.position.z].map(v=>+v.toFixed(2)),pique:+(Math.asin(d.y)*57.3).toFixed(1),ech:G&&G.scale.toArray().map(v=>+v.toFixed(2)),pos:G&&G.position.toArray().map(v=>+v.toFixed(2)),haut:+o.userData.int.children.length}}"))
            except Exception as e: print(c,'ERR',str(e)[:300])
        print(erreurs()[:4]);await b.close()
jouer(main)
