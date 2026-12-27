exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import json,time
# python3 voir.py '[["nom",[x,y,z],[vx,vy,vz]],…]'  (coordonnées de la carte du village)
L=json.loads(sys.argv[1])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,int(sys.argv[2]) if len(sys.argv)>2 else 8958,larg=1100,haut=620);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));p.on('console',lambda m:print('C',m.text[:300],flush=True) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        for n,a,c in L:
            await ev("([x,z,v])=>{__j.voyager(5000+x,z,Math.atan2(v[0]-x,v[1]-z));__j.avancer(4,.05)}",[a[0],a[2],[c[0],c[2]]]);await p.wait_for_timeout(1500)
            await ev("()=>__j.avancer(12,.05)");t=time.time();await vue(p,[5000+a[0],a[1],a[2]],[5000+c[0],c[1],c[2]],f'/tmp/v_{n}.jpg');print(n,round(time.time()-t,1),'s',await ev("()=>[__j.proches?.nombre(),__j.R.info.render.calls,__j.R.info.render.triangles]"),flush=True)
        await b.close()
asyncio.run(main())
