exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import json,time
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8961,larg=1100,haut=620);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        S=await ev("()=>__j.chemin.lots().filter(l=>l.pompes).map(l=>({st:l.style||'station',x:l.x,z:l.z,t:l.t,d:l.d,zP:l.zPompe,tx:l.tx,tz:l.tz,b:l.tb}))")
        for q in S:print(json.dumps(q))
        json.dump(S,open('/tmp/stations.json','w'))
        import math
        for i,q in enumerate(S):
            lz=q['d']/2+q['zP']+q['tz'];s,c=math.sin(q['t']),math.cos(q['t']);W=lambda x,z:(q['x']+x*c+z*s,q['z']-x*s+z*c)
            T=W(q['tx'],lz);O=W(q['tx']+(9 if q['tx']>0 else -9),lz+15);n=q['st']
            await ev("([x,z,v])=>{__j.voyager(7000+x,z,Math.atan2(v[0]-x,v[1]-z));__j.avancer(4,.05)}",[O[0],O[1],T]);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(14,.05)")
            await vue(p,[7000+O[0],5.2,O[1]],[7000+T[0],1.8,T[1]],f'/tmp/pan_{i}.jpg');print(n,'photo')
        await b.close()
asyncio.run(main())
