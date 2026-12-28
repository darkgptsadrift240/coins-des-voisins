exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import time,json
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8903,larg=900,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}")
        L=await ev("""async()=>{const J=__j;const m=await import('./autos.js?v=2612280323');const L=[...m.VEHICULES],o=[];
          for(const c of L){const v=J.creerVehicule(c,J.reglages[c]||null);if(!v){o.push([c,null]);continue}const t0=performance.now();for(let i=0;i<150&&v.obj.getObjectByName('reserve');i++)await new Promise(r=>setTimeout(r,100));
            let n=0,tri=0,tex=new Set(),geo=new Set();v.obj.updateMatrixWorld(true);v.obj.traverse(q=>{if(q.isMesh&&q.visible){n++;const g=q.geometry;geo.add(g.uuid);tri+=(g.index?g.index.count:g.attributes.position.count)/3*(q.count||1);for(const mm of[].concat(q.material))if(mm.map)tex.add(mm.map.uuid)}});
            o.push([c,J.defs?.[c]?.nom||'',n,Math.round(tri),tex.size,Math.round(performance.now()-t0)])}return o}""")
        for q in L:print(q)
        print(len(L),'véhicules');await b.close()
asyncio.run(main())
