# où passe le temps du processeur : profil Chrome pendant qu'on roule dans le village
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json,os
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,int(os.environ.get('PORT','8996')),larg=560,haut=720);ev=p.evaluate
        await ev("()=>{__j.R.setAnimationLoop(null)}");await ev("async()=>{const J=__j;await J.allerRoute('route');const X=J.chemin.X;J.voyager(X+245,-685,0);await J.chemin.preparer(X+245,-685);for(let i=0;i<40;i++)J.avancer(1,.05);J.montrer()}")
        for i in range(8):
            await p.wait_for_timeout(200);await ev("()=>{for(let i=0;i<10;i++)__j.avancer(1,.05)}")
        c=await p.context.new_cdp_session(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{'interval':200});await c.send('Profiler.start')
        t=await ev("()=>{const J=__j,R=J.R;R.setPixelRatio(.3);let a=0,d=0;for(let i=0;i<60;i++){let t=performance.now();J.avancer(1,.033);a+=performance.now()-t;t=performance.now();J.montrer();d+=performance.now()-t}let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;let n=0,v=0;S.traverse(()=>n++);S.traverseVisible(()=>v++);const t0=performance.now();for(let i=0;i<20;i++)S.updateMatrixWorld();return{logique:+(a/60).toFixed(2),dessin:+(d/60).toFixed(2),objets:n,visibles:v,matrices:+((performance.now()-t0)/20).toFixed(2),appels:R.info.render.calls,tri:R.info.render.triangles,prog:R.info.programs.length}}")
        print(t);P=(await c.send('Profiler.stop'))['profile'];dt=P['timeDeltas'];S={};N={n['id']:n for n in P['nodes']}
        for i,s in enumerate(P['samples']):S[s]=S.get(s,0)+dt[i]
        F={}
        for k,v in S.items():
            f=N[k]['callFrame'];n=f['functionName']+' '+f['url'].split('/')[-1].split('?')[0]+':'+str(f['lineNumber']);F[n]=F.get(n,0)+v
        T=sum(F.values())
        for n,v in sorted(F.items(),key=lambda a:-a[1])[:26]:print(f'{100*v/T:5.1f}%  {v/60000:6.2f} ms/im  {n}')
        await b.close()
asyncio.run(main())
