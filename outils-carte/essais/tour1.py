exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8991);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.allerRive('x')}");await p.wait_for_function("()=>__j.bord.bar?.perso&&__j.bord.gens.length>14",timeout=90000);await ev("()=>__j.avancer(60,.05)");await p.wait_for_timeout(2500);await ev("()=>{__j.bord.choisirMoment('soir');__j.avancer(5,.05)}")
        D={};N=0
        for z in range(-9,34):
            L=await ev("""z=>{const J=__j,L=[];for(let x=-24;x<=27;x+=1){if(!J.bord.permis(2400+x,z))continue;J.persos.dehors.g.position.set(2400+x,0,z);J.avancer(2,.03);L.push([x,z,[...document.querySelectorAll('#ract button')].map(b=>b.textContent)])}return L}""",z)
            for x,z_,bs in L:
                N+=1
                for t in bs:D.setdefault(t,[]).append((x,z_))
        print(N,'places visitées ·',len(D),'boutons');
        for t,l in sorted(D.items(),key=lambda a:-len(a[1])):print(f'{t:55s} {len(l):4d}  ex. {l[len(l)//2]}')
        print('sans rien à faire :',sum(1 for _ in ()));json.dump(D,open('/tmp/boutons.json','w'));print('erreurs',er[:4]);await b.close()
asyncio.run(main())
