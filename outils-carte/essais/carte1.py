exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8968,larg=1100,haut=620);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:700]));p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text and print('C',m.text[:900]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(2,.05)}")
        t=await ev("async()=>{const t=performance.now();await __j.chemin.charger();return performance.now()-t}");print('charger',round(t),'ms')
        t=await ev("async()=>{const t=performance.now();await __j.allerRoute('route');return performance.now()-t}");print('aller',round(t),'ms')
        print(await ev("()=>{const s=__j.chemin.etat();return s}"))
        X=await ev("()=>__j.chemin.X")
        lieux=[l.split(',') for l in sys.argv[1].split(';')] if len(sys.argv)>1 else [['depart']]
        for n,l in enumerate(lieux):
            if l[0]!='depart':
                x,z,c=map(float,l[:3]);h=float(l[3]) if len(l)>3 else 2.2;r=float(l[4]) if len(l)>4 else 14
                t=await ev("async([x,z,c])=>{const J=__j,t=performance.now();J.voyager(x,z,c);J.avancer(2,.05);await J.chemin.preparer(x,z);J.avancer(6,.05);return performance.now()-t}",[X+x,z,c]);print(l,round(t),'ms')
                import math
                await ev("()=>{for(let i=0;i<14;i++)__j.avancer(1,.05)}");s,k=math.sin(c),math.cos(c);await vue(p,[X+x-s*5,h,z-k*5],[X+x+s*r,h*.55,z+k*r],f'/tmp/v{n}.jpg')
            else:
                await ev("()=>{for(let i=0;i<14;i++)__j.avancer(1,.05)}");q=await ev("()=>{const p=__j.persos.dehors;return[p.g.position.x,p.g.position.z,p.cap]}");import math;s,k=math.sin(q[2]),math.cos(q[2]);await vue(p,[q[0]-s*5,2.3,q[1]-k*5],[q[0]+s*14,1.3,q[1]+k*14],f'/tmp/v{n}.jpg')
            print(await ev("()=>{const i=__j.R.info.render;return [i.calls,i.triangles]}"))
        await b.close()
asyncio.run(main())
