exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,560);ev=p.evaluate
        for c in ['coupe','berline','camion','turbo','trail_loup','vtt']:
            try:
                await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager_(-612,-10,2);const g=j.creer?1:0;j.voyager(3,11.5,0);j.ajouter(c);const q=j.items.dehors.at(-1);q.position.set(6,0,11.5);j.choisir(null)}",c)
                await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
                await ev("()=>{const J=__j;J.char_.prendre(J.items.dehors.at(-1));J.avancer(2,.02);J.char_.placer(-600,8,0)}")
                r=await ev("""()=>{const J=__j,o=J.char_.objet(),L=[];for(const cap of [0,1.57,3.14,-1.57]){J.char_.placer(-613.4,-9,cap);J.avancer(6,.05);const p=o.position,a=[p.x,p.z];J.touches.a=1;const v=[];for(let i=0;i<50;i++){J.avancer(1,.05);if(i%10==9)v.push(+(J.char_.vitesse()*6.2).toFixed(1))}J.touches.a=0;J.touches.r=1;for(let i=0;i<20;i++)J.avancer(1,.05);J.touches.r=0;L.push([+cap.toFixed(1),v.join(' '),+Math.hypot(p.x-a[0],p.z-a[1]).toFixed(1)])}return L}""");print(c,r)
            except Exception as e: print(c,'ERR',str(e)[:200])
        print(erreurs()[:4]);await b.close()
jouer(main)
