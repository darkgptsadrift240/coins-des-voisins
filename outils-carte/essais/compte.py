exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
P=int(sys.argv[1]);N=sys.argv[2]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,P,prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:3,n:3}))",larg=830,haut=913);ev=p.evaluate
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        await ev("()=>__j.voyager(7560,-2900,0)")
        for _ in range(18):await p.wait_for_timeout(500);await ev("()=>__j.avancer(6,.05)")
        r=await ev("""()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const R=__j.R,C=new Map();const o=R.renderBufferDirect;R.renderBufferDirect=function(cam,s,g,m,ob,gr){const n=(ob.name||m.name||'?')+(cam.isOrthographicCamera?' (ombre)':'');const q=C.get(n)||C.set(n,[0,0]).get(n);const a=R.info.render.triangles;o.call(this,cam,s,g,m,ob,gr);q[0]++;q[1]+=R.info.render.triangles-a};__j.montrer();R.render(sc,__j.cam);R.renderBufferDirect=o;return[R.info.render.calls,R.info.render.triangles,[...C].map(([k,v])=>[k,...v]).sort((a,b)=>b[1]-a[1])]}""")
        json.dump(r,open(f'/tmp/cpt_{N}.json','w'));print(N,r[0],r[1]);await b.close()
import json
asyncio.run(main())
