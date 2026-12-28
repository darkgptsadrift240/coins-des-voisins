exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8905,larg=1100,haut=640,prep="localStorage.setItem('chezmoi_depart','rue')");ev=p.evaluate
        await p.wait_for_function("()=>__j.persos.dehors.g.position.x<-400",timeout=120000,polling=500);await p.wait_for_timeout(2000)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05);__j.montrer()}")
        print(await ev("""async()=>{const T=await import('three');const J=__j;let S=J.persos.dehors.g;while(S.parent)S=S.parent;S.updateMatrixWorld(true);const o=[];const rc=new T.Raycaster();const G=J.rue.groupe;
          for(const y of [.3,1,2,2.3,2.5,2.7,2.9])for(let x=1;x<6;x+=.25){rc.set(new T.Vector3(-600+x,y,-.9),new T.Vector3(0,0,-1));const h=rc.intersectObject(G,true)[0];o.push(h&&h.point.z>-4?h.point.z.toFixed(2):'  .  ')}
          let s='';for(let i=0;i<7;i++)s+=o.slice(i*20,i*20+20).join(' ')+'\\n';return s}"""));await b.close()
asyncio.run(main())
