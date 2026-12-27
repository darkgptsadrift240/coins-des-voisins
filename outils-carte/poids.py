exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        for m in(1,3):
            b,p=await ouvrir(pw,9420+m,prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:%d,n:%d}));"%(m,m),larg=1000,haut=640);ev=p.evaluate;E=[];p.on('pageerror',lambda e:E.append(str(e)[:300]));p.on('console',lambda m:E.append(m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and '404' not in m.text and 'GPU' not in m.text else None)
            await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
            for nom,x,z,c in(('village',-60,-210,0),('devant Raymond',-222,3932,2.2),('dans la cour A',-215,3882,2.0),('porte B',-300,4240,.1),('dans la cour B',-290,4290,.5)):
                r=await ev("""async([x,z,c])=>{const J=__j,R=J.R,X=J.chemin.X;J.voyager(X+x,z,c);await J.chemin.preparer(X+x,z);for(let i=0;i<40;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,30))}R.info.autoReset=false;R.info.reset();J.avancer(1,.05);J.montrer();const i=R.info.render;const o={appels:i.calls,tri:Math.round(i.triangles/1000)+'k',niv:J.qual.niveau,tex:R.info.memory.textures,geo:R.info.memory.geometries};R.info.autoReset=true;return o}""",[x,z,c]);print(m,nom,r)
            print('erreurs',E[:6]);await b.close()
asyncio.run(main())
