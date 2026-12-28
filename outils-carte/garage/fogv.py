exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,640,360,prep="localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        await ev("()=>{for(let i=0;i<10;i++)__j.avancer(1,.05);__j.montrer()}")
        print(await ev("()=>{let s=__j.persos.dehors.g;while(s.parent)s=s.parent;return [s.fog.near,s.fog.far,__j.cam.far,__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z]}"));await b.close()
jouer(main)
